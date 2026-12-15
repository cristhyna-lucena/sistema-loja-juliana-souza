import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@sistema/db";
import type { CupomInput, CupomDTO, CupomAplicadoDTO } from "@sistema/shared";
import type { Identity } from "../auth/auth.service";
import { DatabaseService } from "../database.service";
import { ComercialService, Dinheiro } from "../comercial/comercial.service";
import { EstoqueService } from "../gestao/estoque.service";
import { dataLoja } from "../gestao/data-loja";

type Cupom = Prisma.CupomGetPayload<object>;
export type CupomAvaliado = {
  cupom: Cupom;
  desconto: InstanceType<typeof Dinheiro>;
  brinde: CupomAplicadoDTO["brinde"];
};
const dia = (data: Date | null) => (data ? data.toISOString().slice(0, 10) : null);
const dataBanco = (data: string | null) => (data ? new Date(data + "T00:00:00Z") : null);

@Injectable()
export class CuponsService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(ComercialService) private readonly comercial: ComercialService,
    @Inject(EstoqueService) private readonly estoque: EstoqueService,
  ) {}

  /** Pedidos que contam como uso do cupom: os não cancelados nem expirados. */
  private usosWhere(empresaId: string, cupomId: string, clienteId?: string): Prisma.PedidoOnlineWhereInput {
    return {
      empresaId,
      cupomId,
      ...(clienteId ? { clienteId } : {}),
      status: { notIn: ["CANCELADO", "EXPIRADO", "REEMBOLSADO"] },
      NOT: { status: "AGUARDANDO_PAGAMENTO", expiresAt: { lt: new Date() } },
    };
  }

  /** Confere o cupom para o carrinho e calcula o desconto e o brinde. Mensagens são para a cliente. */
  async avaliarTx(
    tx: Prisma.TransactionClient,
    empresaId: string,
    clienteId: string | null,
    codigo: string,
    subtotal: InstanceType<typeof Dinheiro>,
    carrinho: { produtoId: string; quantidade: number }[],
  ): Promise<CupomAvaliado> {
    const cupom = await tx.cupom.findFirst({ where: { empresaId, codigo: codigo.trim().toUpperCase() } });
    const hoje = dataLoja();
    if (!cupom || !cupom.ativo) throw new BadRequestException("Cupom inválido.");
    if (cupom.validoDe && dia(cupom.validoDe)! > hoje) throw new BadRequestException("Este cupom ainda não começou a valer.");
    if (cupom.validoAte && dia(cupom.validoAte)! < hoje) throw new BadRequestException("Este cupom já venceu.");
    if (subtotal.lessThan(cupom.pedidoMinimo.toString()))
      throw new BadRequestException("Este cupom vale para compras a partir de R$ " + cupom.pedidoMinimo.toFixed(2).replace(".", ",") + " em produtos.");
    if (cupom.limiteUsos !== null && (await tx.pedidoOnline.count({ where: this.usosWhere(empresaId, cupom.id) })) >= cupom.limiteUsos)
      throw new BadRequestException("Este cupom esgotou.");
    if (clienteId && (await tx.pedidoOnline.count({ where: this.usosWhere(empresaId, cupom.id, clienteId) })) >= cupom.usosPorCliente)
      throw new BadRequestException("Você já usou este cupom.");
    let desconto = new Dinheiro(0);
    if (cupom.tipoDesconto && cupom.valorDesconto) {
      desconto = cupom.tipoDesconto === "PERCENTUAL"
        ? subtotal.times(cupom.valorDesconto.toString()).div(100).toDecimalPlaces(2)
        : new Dinheiro(cupom.valorDesconto.toString());
      // O pedido nunca fica de graça: sobra ao menos R$ 0,01 nos produtos.
      const maximo = subtotal.minus("0.01");
      if (desconto.greaterThan(maximo)) desconto = maximo;
    }
    let brinde: CupomAplicadoDTO["brinde"] = null;
    if (cupom.brindeProdutoId) {
      const produto = await tx.produto.findFirst({ where: { empresaId, id: cupom.brindeProdutoId, ativo: true } });
      const noCarrinho = carrinho.filter((item) => item.produtoId === cupom.brindeProdutoId).reduce((s, item) => s + item.quantidade, 0);
      if (!produto || (await this.estoque.disponivelTx(tx, empresaId, produto.id)).lessThan(noCarrinho + 1))
        throw new BadRequestException("O brinde deste cupom acabou.");
      brinde = { tipo: "PRODUTO", id: produto.id, nome: produto.nome };
    } else if (cupom.brindeServicoId) {
      const servico = await tx.servico.findFirst({ where: { empresaId, id: cupom.brindeServicoId, ativo: true } });
      if (!servico) throw new BadRequestException("O brinde deste cupom não está mais disponível.");
      brinde = { tipo: "SERVICO", id: servico.id, nome: servico.nome };
    }
    return { cupom, desconto, brinde };
  }

  private async dto(tx: Prisma.TransactionClient, cupom: Cupom): Promise<CupomDTO> {
    const produto = cupom.brindeProdutoId ? await tx.produto.findFirst({ where: { empresaId: cupom.empresaId, id: cupom.brindeProdutoId }, select: { nome: true } }) : null;
    const servico = cupom.brindeServicoId ? await tx.servico.findFirst({ where: { empresaId: cupom.empresaId, id: cupom.brindeServicoId }, select: { nome: true } }) : null;
    return {
      id: cupom.id,
      codigo: cupom.codigo,
      descricao: cupom.descricao,
      tipoDesconto: cupom.tipoDesconto as CupomDTO["tipoDesconto"],
      valorDesconto: cupom.valorDesconto?.toFixed(2) ?? null,
      brindeProdutoId: cupom.brindeProdutoId,
      brindeServicoId: cupom.brindeServicoId,
      brindeNome: produto?.nome ?? servico?.nome ?? null,
      pedidoMinimo: cupom.pedidoMinimo.toFixed(2),
      validoDe: dia(cupom.validoDe),
      validoAte: dia(cupom.validoAte),
      limiteUsos: cupom.limiteUsos,
      usosPorCliente: cupom.usosPorCliente,
      ativo: cupom.ativo,
      usos: await tx.pedidoOnline.count({ where: this.usosWhere(cupom.empresaId, cupom.id) }),
      versao: cupom.versao,
      createdAt: cupom.createdAt.toISOString(),
    };
  }

  listar(empresaId: string) {
    return this.db.client.$transaction(async (tx) => {
      const rows = await tx.cupom.findMany({ where: { empresaId }, orderBy: [{ ativo: "desc" }, { createdAt: "desc" }], take: 200 });
      const itens: CupomDTO[] = [];
      for (const row of rows) itens.push(await this.dto(tx, row));
      return itens;
    });
  }

  private async conferirBrinde(tx: Prisma.TransactionClient, empresaId: string, input: CupomInput) {
    if (input.brindeProdutoId && !(await tx.produto.findFirst({ where: { empresaId, id: input.brindeProdutoId, ativo: true } })))
      throw new BadRequestException("Produto do brinde inválido ou inativo.");
    if (input.brindeServicoId && !(await tx.servico.findFirst({ where: { empresaId, id: input.brindeServicoId, ativo: true } })))
      throw new BadRequestException("Serviço do brinde inválido ou inativo.");
  }
  private dados(input: CupomInput) {
    return {
      codigo: input.codigo,
      descricao: input.descricao,
      tipoDesconto: input.tipoDesconto,
      valorDesconto: input.tipoDesconto ? input.valorDesconto : null,
      brindeProdutoId: input.brindeProdutoId,
      brindeServicoId: input.brindeServicoId,
      pedidoMinimo: input.pedidoMinimo,
      validoDe: dataBanco(input.validoDe),
      validoAte: dataBanco(input.validoAte),
      limiteUsos: input.limiteUsos,
      usosPorCliente: input.usosPorCliente,
      ativo: input.ativo,
    };
  }

  criar(user: Identity, input: CupomInput) {
    return this.db.client.$transaction(async (tx) => {
      await this.conferirBrinde(tx, user.empresaId, input);
      if (await tx.cupom.findFirst({ where: { empresaId: user.empresaId, codigo: input.codigo } }))
        throw new ConflictException("Já existe um cupom com este código.");
      const cupom = await tx.cupom.create({ data: { empresaId: user.empresaId, ...this.dados(input) } });
      await this.comercial.auditar(tx, user, "Cupom", cupom.id, "CRIAR", { codigo: cupom.codigo });
      return this.dto(tx, cupom);
    });
  }

  editar(user: Identity, id: string, input: CupomInput & { versao: number }) {
    return this.db.client.$transaction(async (tx) => {
      const atual = await tx.cupom.findFirst({ where: { empresaId: user.empresaId, id } });
      if (!atual) throw new NotFoundException("Cupom não encontrado.");
      if (atual.versao !== input.versao) throw new ConflictException("Este cupom foi alterado por outra pessoa. Recarregue a página.");
      await this.conferirBrinde(tx, user.empresaId, input);
      if (input.codigo !== atual.codigo && (await tx.cupom.findFirst({ where: { empresaId: user.empresaId, codigo: input.codigo } })))
        throw new ConflictException("Já existe um cupom com este código.");
      const cupom = await tx.cupom.update({ where: { id }, data: { ...this.dados(input), versao: { increment: 1 } } });
      await this.comercial.auditar(tx, user, "Cupom", cupom.id, "EDITAR", { codigo: cupom.codigo, ativo: cupom.ativo });
      return this.dto(tx, cupom);
    });
  }
}

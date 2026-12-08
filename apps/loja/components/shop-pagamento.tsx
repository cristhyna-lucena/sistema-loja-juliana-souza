"use client";
import { useEffect } from "react";
import {
  NOMES_FORMAS_PAGAMENTO_MANUAL,
  type FormaPagamentoManual,
} from "@sistema/shared";
import { ShopPaymentMethods } from "./shop-common";

export type ConfigPagamento = {
  gateways: { codigo: string; nome: string; disponivel: boolean }[];
  pagamentoManual?: { formas: FormaPagamentoManual[]; instrucoes: string | null };
  enderecoRetirada?: string | null;
  retiradaAtiva?: boolean;
  entregaCombinarAtiva?: boolean;
};

// Mostra só as formas que a loja ativou. Pagamento combinado: a cliente escolhe Pix, cartão etc.
export function ShopEscolhaPagamento({
  config,
  gateway,
  setGateway,
  forma,
  setForma,
  id,
}: {
  config: ConfigPagamento | null | undefined;
  gateway: string;
  setGateway: (value: string) => void;
  forma: FormaPagamentoManual | "";
  setForma: (value: FormaPagamentoManual) => void;
  id: string;
}) {
  const disponiveis = config?.gateways.filter((item) => item.disponivel) ?? [];
  const primeiro = disponiveis[0]?.codigo ?? "";
  const valido = disponiveis.some((item) => item.codigo === gateway);
  useEffect(() => {
    if (!valido && primeiro) setGateway(primeiro);
  }, [valido, primeiro, setGateway]);
  return (
    <>
      {disponiveis.length > 1 && (
        <>
          <label htmlFor={id}>Como prefere pagar</label>
          <select
            id={id}
            value={gateway}
            onChange={(event) => setGateway(event.target.value)}
          >
            {disponiveis.map((item) => (
              <option key={item.codigo} value={item.codigo}>
                {item.nome}
              </option>
            ))}
          </select>
        </>
      )}
      {gateway === "MANUAL" && config?.pagamentoManual && (
        <fieldset className="shop-formas">
          <legend>Escolha a forma de pagamento</legend>
          {config.pagamentoManual.formas.map((item) => (
            <label className="shop-checkbox" key={item}>
              <input
                type="radio"
                name={id + "-forma"}
                required
                value={item}
                checked={forma === item}
                onChange={() => setForma(item)}
              />
              {NOMES_FORMAS_PAGAMENTO_MANUAL[item]}
            </label>
          ))}
          <p>
            Você finaliza o pedido agora e paga direto à loja. Os itens ficam
            reservados por 3 dias; as instruções de pagamento aparecem na
            próxima tela e chegam por e-mail.
          </p>
        </fieldset>
      )}
      <ShopPaymentMethods
        manual={gateway === "MANUAL"}
        configurado={config ? disponiveis.length > 0 : null}
      />
    </>
  );
}
// Botão de finalizar: só libera com um pagamento ativo e, no combinado, com a forma escolhida.
export function pagamentoPronto(
  config: ConfigPagamento | null | undefined,
  gateway: string,
  forma: string,
) {
  return (
    !!config?.gateways.some((item) => item.codigo === gateway && item.disponivel) &&
    (gateway !== "MANUAL" || !!forma)
  );
}

// Conteúdo do manual do sistema (aba "Manual" do painel).
// Cada seção tem blocos com passos numerados e dicas. Mantenha os nomes de botões iguais aos da tela.
export type BlocoManual = { titulo: string; texto?: string; passos?: string[]; dicas?: string[]; tabela?: { cabecalho: string[]; linhas: string[][] } };
export type SecaoManual = { id: string; titulo: string; resumo: string; blocos: BlocoManual[] };

export const MANUAL: SecaoManual[] = [
  {
    id: "primeiros-passos",
    titulo: "Primeiros passos",
    resumo: "Como entrar, navegar pelo painel e sair com segurança.",
    blocos: [
      { titulo: "Entrar no painel", passos: [
        "Abra painel.julianasouzaoficial.com.br no navegador (computador ou celular).",
        "Digite o e-mail e a senha do seu usuário e clique em Entrar.",
        "Esqueceu a senha? Clique em Esqueci minha senha, informe o E-mail cadastrado e clique em Enviar instruções. Abra o e-mail recebido, digite a Nova senha duas vezes e clique em Salvar nova senha.",
      ] },
      { titulo: "Conhecer o menu", texto: "No computador o menu fica à esquerda; no celular, logo abaixo do topo. Cada perfil de usuário vê só as áreas que pode usar.", passos: [
        "Início: resumo do catálogo e atalhos.",
        "Produtos e Categorias: o catálogo da loja.",
        "Financeiro, Fiscal e Relatórios: dinheiro, notas fiscais e números do negócio.",
        "Operação: abre Vendas, Pedidos da loja, Cupons (administrador), Compras, Serviços, Atendimentos, Clientes, Fornecedores e Estoque.",
        "Configurações: dados da empresa, notas fiscais, pagamentos, entrega e usuários (só administrador).",
        "Manual: esta página.",
      ] },
      { titulo: "Botões do topo", passos: [
        "Buscar produtos: vai direto para a busca do catálogo.",
        "Atualizar painel (seta circular): recarrega os números da tela sem perder o que está aberto.",
        "Sair: encerra a sessão. Use sempre em computador compartilhado.",
      ] },
      { titulo: "Regras que valem em todas as telas", dicas: [
        "Campos com borda destacada e a mensagem “Confira os campos destacados” precisam ser corrigidos antes de salvar.",
        "Tabelas largas podem ser roladas para o lado (“Deslize a tabela para ver todas as colunas”).",
        "Listas longas têm os botões Anterior e Próxima no fim.",
        "Se a internet cair no meio de uma operação, aparece o botão Reenviar: clique nele. O sistema não duplica a operação.",
        "Nada é apagado de verdade: vendas, compras, contas e notas são canceladas ou estornadas, e tudo fica no histórico.",
      ] },
    ],
  },
  {
    id: "usuarios",
    titulo: "Usuários e permissões",
    resumo: "Cadastrar quem usa o sistema e o que cada pessoa pode fazer.",
    blocos: [
      { titulo: "Perfis de acesso", tabela: { cabecalho: ["Perfil", "O que pode fazer"], linhas: [
        ["Administrador", "Tudo, inclusive Configurações e usuários."],
        ["Operador", "Catálogo, estoque, vendas, pedidos, compras, serviços, serviços vendidos, clientes e fornecedores. Não vê Financeiro, Fiscal, Relatórios nem Configurações."],
        ["Contadora", "Financeiro, Fiscal (inclusive exportar XMLs) e Relatórios. Não mexe no catálogo nem na operação."],
      ] } },
      { titulo: "Cadastrar um usuário", passos: [
        "Menu Configurações → aba Usuários.",
        "Preencha Nome do usuário, E-mail do usuário e Senha inicial (mínimo de 12 caracteres).",
        "Escolha o Perfil do usuário e deixe marcado Usuário ativo.",
        "Clique em Salvar usuário e passe o e-mail e a senha inicial para a pessoa. Ela pode trocar a senha pelo Esqueci minha senha, na tela de entrada.",
      ] },
      { titulo: "Editar ou bloquear", passos: [
        "Em Configurações → aba Usuários, clique em Editar ao lado do nome da pessoa.",
        "Para bloquear o acesso de quem saiu da loja, desmarque Usuário ativo e salve. O histórico do que a pessoa fez continua guardado.",
      ] },
    ],
  },
  {
    id: "configuracoes",
    titulo: "Configurações da empresa",
    resumo: "Dados da loja, notas fiscais, pagamentos online e entrega, em abas: Empresa, Fiscal, Pagamentos e entrega e Usuários. Só o administrador acessa. O botão Salvar configurações grava todas as abas de uma vez.",
    blocos: [
      { titulo: "Dados da empresa e endereço", passos: [
        "Menu Configurações → aba Empresa.",
        "Confira Nome da loja, Razão social, CNPJ sem pontuação, Inscrição estadual, E-mail e Telefone.",
        "No endereço, preencha CEP de origem (sem pontuação), Logradouro, Número, Bairro, Cidade e o Código IBGE do município (Vera/MT = 5108501).",
        "Clique em Salvar configurações.",
      ], dicas: ["Esses dados saem impressos nas notas fiscais e no cálculo do frete. Só altere se a empresa mudar de fato (ex.: mudança de endereço registrada na Junta e na SEFAZ)."] },
      { titulo: "Aba Fiscal", passos: [
        "Regime tributário: Simples Nacional.",
        "Ambiente fiscal: Produção (notas com valor real). Homologação é só para testes e não vale como nota.",
        "Série NF-e e Série NFC-e: normalmente 1.",
        "Próximo número da NF-e / NFC-e / DPS (NFS-e): o número que a próxima nota vai usar. O sistema avança sozinho a cada nota e não deixa voltar para trás.",
        "SEFAZ direta: notas recebidas deve ficar ligado: é o que busca, de graça, as notas emitidas contra o CNPJ da loja.",
      ], dicas: ["Só mexa na numeração se a contadora pedir (ex.: notas emitidas antes em outro sistema). Pular números sem necessidade obriga a inutilizar a faixa na SEFAZ."] },
      { titulo: "Aba Pagamentos e entrega: pagamentos", passos: [
        "Escolha a Conta financeira dos recebimentos online: é onde caem os pagamentos feitos no site.",
        "Mercado Pago e Pagar.me mostram Credenciais configuradas ou Credenciais pendentes. As chaves são instaladas pelo suporte técnico, nunca digitadas aqui.",
        "Pagamento combinado com a loja (funciona sem provedor online): marque Oferecer pagamento combinado na loja online, escolha as Formas que a cliente pode escolher (Pix, cartão, dinheiro, transferência) e escreva as Instruções (ex.: chave Pix e o WhatsApp para enviar o comprovante).",
      ], dicas: ["No pagamento combinado você confirma cada pagamento em Pedidos da loja → Confirmar pagamento recebido."] },
      { titulo: "Aba Pagamentos e entrega: entrega", passos: [
        "Oferecer \"Retirar na loja\": a cliente busca o pedido no endereço da aba Empresa, sem custo. No carrinho, a opção aparece depois que a cliente digita o CEP e toca em Calcular frete (o site avisa isso).",
        "Oferecer \"Entrega a combinar\": sem custo no site; você combina a entrega com a cliente depois.",
        "Oferecer Correios: liga o cálculo de frete dos Correios no site (precisa das credenciais dos Correios configuradas pelo suporte).",
        "Oferecer frete pela Frenet: cota Correios, Jadlog, Loggi e outras transportadoras de uma vez (precisa da conta Frenet; o suporte instala o token). Usa o CEP de origem e o peso e as medidas de cada produto (aba Fiscal e loja online do produto).",
        "Oferecer frete grátis e Valor mínimo para frete grátis (R$): acima desse valor de compra o frete sai de graça.",
        "Clique em Salvar configurações.",
      ] },
    ],
  },
  {
    id: "conteudo-site",
    titulo: "Conteúdo do site",
    resumo: "Trocar textos e imagens das partes fixas da página inicial: topo, Nossas linhas, faixas, Presentes especiais, vídeos, cadastro de novidades e rodapé.",
    blocos: [
      { titulo: "Editar e publicar", passos: [
        "Menu Conteúdo do site (grupo Catálogo).",
        "Escolha a aba: Topo da página, Nossas linhas, Banners, Vídeos ou Novidades e rodapé.",
        "Altere os textos. Para trocar uma imagem, clique em Escolher arquivo: a prévia aparece ao lado. Voltar para a imagem padrão desfaz a troca.",
        "Clique em Salvar conteúdo do site. Recarregue o site para ver.",
      ], dicas: [
        "Descartar alterações volta ao que está publicado.",
        "Produtos, preços, fotos de produto e categorias não ficam aqui: use os menus Produtos e Categorias.",
      ] },
      { titulo: "Vídeos da seção O cuidado na vida real", passos: [
        "Conteúdo do site → aba Vídeos.",
        "Em cada Vídeo, em Vídeo enviado, clique em Escolher arquivo e escolha o vídeo do celular ou do computador (MP4, MOV ou WebM, até 250 MB).",
        "Espere a barra chegar a 100%: a prévia aparece. Clique em Salvar conteúdo do site.",
        "No site, o quadro mostra o vídeo rodando sozinho, sem som. Clicando, abre grande e com som.",
      ], dicas: [
        "O vídeo enviado é o que aparece. O Link do vídeo (YouTube, Instagram ou TikTok) só é usado quando não há vídeo enviado.",
        "Vídeo do Instagram com música muitas vezes não toca fora do Instagram: prefira enviar o arquivo.",
        "Vídeo de iPhone que não tocar no computador: mande para você mesma pelo WhatsApp, salve e envie de novo (ele vira MP4).",
        "Remover vídeo tira o vídeo do quadro (depois clique em Salvar).",
      ] },
      { titulo: "Carrossel do topo (slides)", passos: [
        "Aba Topo da página. O Slide 1 é o principal; clique em Adicionar slide para criar mais (até 4 além do principal).",
        "Cada slide tem: frase pequena de cima, título, destaque (palavra rosa grande), texto, texto do botão, categoria do botão, foto do produto e etiqueta da foto.",
        "Categoria do botão: escreva o nome igual ao da categoria (ex.: Milagre Capilar) para o botão mostrar os produtos dela. Em branco, o botão leva aos destaques.",
        "Remover este slide tira o slide. Clique em Salvar conteúdo do site e recarregue o site.",
      ], dicas: [
        "Com 2 ou mais slides o topo vira carrossel: troca sozinho a cada 4 segundos, tem bolinhas para escolher e dá para arrastar com o dedo no celular. Para quando a cliente passa o mouse ou toca no topo.",
        "A foto do slide troca só o produto à direita; o fundo (moça e flores) é o mesmo em todos.",
        "A altura do topo é a mesma em todos os slides: a foto se ajusta ao espaço.",
        "Use foto só do produto, com fundo transparente (PNG). Foto com fundo branco aparece como um quadrado branco sobre o fundo rosa.",
      ] },
      { titulo: "Nossas linhas", passos: [
        "Até 6 linhas. Use o mesmo nome da categoria (ex.: Sakura Essencial Care), assim o botão Conhecer produtos mostra os produtos dela.",
        "Benefícios: um por linha, até 4.",
        "Adicionar linha e Remover esta linha mudam a lista no site.",
      ] },
      { titulo: "Vídeos", texto: "Publique o vídeo no YouTube (pode ser como Não listado) e cole o link no painel. No site, o vídeo toca dentro da página. Link do Instagram abre o post. Sem link, o cartão fica só com o texto." },
      { titulo: "Tamanho das imagens", tabela: { cabecalho: ["Imagem", "Ideal"], linhas: [
        ["Foto de cada slide do topo", "Quadrada, 1400 × 1400 px, só o produto, PNG sem fundo"],
        ["Foto de cada linha", "Quadrada, 1200 × 1200 px"],
        ["Presentes especiais", "Quadrada, 900 × 900 px (aparece quadrada no cartão)"],
      ] }, dicas: ["JPG, PNG ou WebP até 15 MB. O painel reduz e converte sozinho para carregar rápido."] },
    ],
  },
  {
    id: "categorias",
    titulo: "Categorias",
    resumo: "Grupos que organizam os produtos no painel e na loja online.",
    blocos: [
      { titulo: "Criar uma categoria", passos: [
        "Menu Categorias → Nova categoria.",
        "Digite o nome (ex.: Capilares, Skincare, Kits).",
        "Deixe marcado Categoria ativa e clique em Salvar categoria.",
      ] },
      { titulo: "Editar ou desativar", passos: [
        "Na lista, use Buscar categoria e clique em Editar.",
        "Para tirar de uso sem perder o histórico, desmarque Categoria ativa e salve.",
      ], dicas: ["Crie as categorias antes dos produtos: fica mais rápido cadastrar o catálogo."] },
    ],
  },
  {
    id: "produtos",
    titulo: "Produtos",
    resumo: "Cadastrar, editar e desativar os itens que a loja vende ou usa nos atendimentos.",
    blocos: [
      { titulo: "Cadastrar um produto", passos: [
        "Menu Produtos → Novo produto.",
        "Nome: como a cliente vai ver (ex.: Sérum Lumine 30 ml).",
        "SKU: código interno único (ex.: LUM-SER-30). Pode ser o código do fornecedor.",
        "Preço de venda (R$).",
        "Tipo: Revenda (vendido para a cliente), Insumo (usado nos atendimentos) ou Revenda e insumo.",
        "Unidade: UN, ML, G, L ou KG. Produto vendido por peça é UN.",
        "Custo de compra de referência (R$): quanto você paga ao fornecedor (o custo médio real é calculado pelo estoque).",
        "Estoque mínimo: abaixo desse saldo o produto aparece em Alertas de estoque.",
        "Categoria e Descrição (aparece na página do produto no site).",
        "Deixe Produto ativo marcado e clique em Salvar produto.",
      ] },
      { titulo: "Formação de preço e lucro real", texto: "No cadastro do produto, a parte Formação de preço soma todos os custos de cada unidade e mostra o preço sugerido e o lucro real no preço que você escolher.", passos: [
        "Custo do produto (compra) (R$): o valor unitário da nota. Ou clique em Usar custo médio das notas: ele já vem com o frete e o imposto da nota divididos entre os itens (nesse caso deixe o imposto da compra em branco).",
        "Frete (R$) e Embalagem (R$): a parte que cabe a cada unidade.",
        "Imposto pago na compra (R$): quando a nota traz imposto em valor (ex.: ICMS-ST + FCP nos dados adicionais). Abra Calcular pela nota, informe o imposto total da nota, o total dos produtos da nota e o valor unitário deste produto, e clique em Usar este valor.",
        "Exemplo: nota com R$ 817,97 de imposto e R$ 2.577,40 de produtos → 31,74%. Um fluido de R$ 24,90 tem R$ 7,90 de imposto por unidade.",
        "Imposto na venda (%): a alíquota do Simples (ME) que você paga ao vender. Peça o percentual à contadora.",
        "Margem de lucro desejada (%): o sistema calcula o Preço sugerido. Ao informar o Preço de venda, ele mostra o lucro em R$ e em %.",
      ], dicas: ["Os números podem ser digitados com ponto de milhar e vírgula (ex.: 2.577,40).", "Mudou o custo nas próximas compras? Atualize o custo (ou use o custo médio) para o lucro continuar real."] },
      { titulo: "Depois de salvar", texto: "Abra o produto de novo (Produtos → Editar). A tela tem três abas: Informações (os dados acima), Fotos e Fiscal e loja online, além do botão Gerenciar estoque no topo. Cada aba tem o seu próprio botão de salvar. Veja as seções seguintes deste manual." },
      { titulo: "Buscar, editar e desativar", passos: [
        "Em Produtos, digite nome ou SKU na busca e use o filtro Status (Todos, Ativos, Inativos).",
        "Clique em Editar para mudar preço, descrição ou categoria.",
        "Produto que não será mais vendido: desmarque Produto ativo. Ele some do site e das vendas, mas o histórico continua.",
      ], dicas: ["Se aparecer aviso de que outra pessoa alterou o cadastro, clique em Recarregar cadastro e faça a mudança de novo."] },
    ],
  },
  {
    id: "fotos",
    titulo: "Fotos dos produtos (como subir imagens)",
    resumo: "Enviar, ordenar, trocar e remover as fotos que aparecem no site.",
    blocos: [
      { titulo: "Enviar fotos", passos: [
        "Salve o produto primeiro. Depois abra Produtos → Editar no produto e clique na aba Fotos.",
        "Escreva a Descrição das novas fotos (ex.: “Frasco do Sérum Lumine 30 ml, frente”). Ela é lida por quem usa leitor de tela e ajuda o Google.",
        "Arraste as fotos para a área indicada ou clique em Adicionar fotos e escolha no computador ou no celular (pode tirar a foto na hora).",
        "Acompanhe a barra Progresso do envio. Aparece “Processando foto…” e, em segundos, “Foto pronta”.",
        "Se algo falhar, clique em Atualizar galeria ou envie de novo.",
      ] },
      { titulo: "Organizar a galeria", passos: [
        "Tornar principal: escolhe a foto que aparece no card do catálogo e no topo da página do produto.",
        "Setas ↑ e ↓: mudam a ordem das demais fotos.",
        "Ampliar foto: mostra a Pré-visualização em três tamanhos: Card do catálogo, Página do produto e Zoom. Use para conferir o enquadramento antes de publicar.",
        "Salvar descrição: corrige o texto de uma foto já enviada.",
        "Trocar arquivo: substitui a imagem mantendo a posição na galeria.",
        "Remover foto: tira do site. Dá para usar Restaurar foto por até sete dias.",
      ] },
    ],
  },
  {
    id: "imagens-site",
    titulo: "Imagens do site: tamanho, formato e onde cada uma aparece",
    resumo: "Características das imagens para o site ficar bonito e rápido.",
    blocos: [
      { titulo: "Regras do sistema para as fotos de produto", tabela: { cabecalho: ["Item", "Regra"], linhas: [
        ["Formatos aceitos", "JPG, PNG, WebP ou HEIC (foto do iPhone)."],
        ["Tamanho do arquivo", "Até 15 MB por foto."],
        ["Resolução máxima", "Até 40 megapixels."],
        ["Quantidade", "Até 8 fotos por produto."],
        ["Formato final", "Quadrado (1:1). Foto retangular é encaixada no quadrado com faixas brancas nas laterais ou em cima e embaixo."],
        ["Fundo", "Transparência do PNG vira fundo branco."],
        ["Giro", "O sistema corrige sozinho foto de celular que fica deitada."],
      ] } },
      { titulo: "Tamanho ideal para enviar", texto: "Envie foto quadrada de 2048 × 2048 pixels (mínimo recomendado: 1200 × 1200). O sistema gera sozinho as versões menores e leves (WebP e AVIF). Foto menor que 1024 px fica borrada no zoom.", dicas: [
        "Produto centralizado, ocupando cerca de 80% do quadro, com um pouco de respiro nas bordas.",
        "Fundo branco ou rosado bem claro e liso: combina com o site e com as faixas brancas automáticas.",
        "Luz natural ou difusa, sem sombra forte e sem reflexo no frasco.",
        "Nada de texto, preço, marca d’água ou moldura na foto: o site já mostra nome e preço.",
        "Mesmo enquadramento e mesmo fundo em todos os produtos deixa o catálogo uniforme.",
        "Primeira foto (principal) de frente; as outras: verso com rótulo, textura, produto em uso, kit aberto.",
      ] },
      { titulo: "Onde cada versão aparece", tabela: { cabecalho: ["Versão gerada", "Largura", "Onde aparece"], linhas: [
        ["Miniatura", "160 px", "Listas do painel e miniaturas da galeria."],
        ["Card", "480 px", "Cards do catálogo, destaques e busca do site."],
        ["Produto", "1024 px", "Imagem grande da página do produto."],
        ["Zoom", "2048 px", "Quando a cliente amplia a foto."],
        ["Compartilhamento", "1024 px (JPG)", "Prévia quando o link do produto é enviado no WhatsApp, Instagram e Facebook."],
      ] } },
      { titulo: "Imagens fixas do site", texto: "O logo, o fundo do topo da página inicial (moça e flores) e os ícones fazem parte do visual do site e não são trocados pelo painel. As fotos de produto do topo, das linhas e do cartão Presentes se trocam em Conteúdo do site. Para mudar alguma delas, envie a nova imagem ao suporte técnico.", dicas: [
        "Logo: arquivo horizontal com fundo transparente (PNG ou SVG), por volta de 1100 × 260 px.",
        "Imagem de abertura: pelo menos 1100 × 1030 px, assunto centralizado.",
        "Ícone da aba do navegador (favicon): quadrado, 512 × 512 px.",
      ] },
    ],
  },
  {
    id: "dados-fiscais",
    titulo: "Dados fiscais do produto e publicação na loja",
    resumo: "O que o produto precisa ter para sair na nota fiscal e aparecer no site.",
    blocos: [
      { titulo: "Preencher os dados fiscais", passos: [
        "Produtos → Editar → aba Fiscal e loja online.",
        "NCM (8 dígitos): vem na nota do fornecedor ou com a contadora. Ex.: cosmético capilar costuma ser 3305.xx.xx.",
        "CFOP de venda: 5102 para mercadoria comprada para revenda vendida dentro de MT; CFOP interestadual: 6102 (venda para outro estado).",
        "CSOSN (Simples Nacional): normalmente 102. Use o que a contadora indicar.",
        "Origem fiscal do produto (0 a 8): 0 = nacional; 1 ou 2 = importado.",
        "CEST e Código de barras (EAN), se o produto tiver.",
        "Em Mostrar campos avançados ficam CST PIS e CST Cofins (no Simples, normalmente 49, ou o que a contadora indicar), alíquotas e os campos IBS/CBS da reforma tributária: deixe em branco até a contadora orientar.",
        "Clique em Salvar dados fiscais e publicação.",
      ], dicas: ["Sem NCM, CFOP e CSOSN o produto não sai em NFC-e nem em NF-e. Peça a lista à contadora uma vez e preencha todos os produtos."] },
      { titulo: "Publicar no site", passos: [
        "Na mesma parte, preencha os Dados de entrega: Peso em gramas, Altura, Largura e Comprimento em cm do produto embalado (usados no frete dos Correios).",
        "Endereço do produto na loja: o final do link (ex.: serum-lumine-30ml). Use letras minúsculas e hífen.",
        "Marque Publicar produto na loja e salve. Para tirar do site, desmarque e salve.",
      ], dicas: ["Aparece no site o produto ativo, do tipo Revenda (ou Revenda e insumo) e com Publicar produto na loja marcado. Insumo nunca aparece. Sem saldo em estoque ele aparece, mas não dá para comprar. Publique só depois de pôr pelo menos uma foto."] },
    ],
  },
  {
    id: "estoque",
    titulo: "Estoque",
    resumo: "Saldos, lotes, validade, entradas, saídas, ajustes e alertas.",
    blocos: [
      { titulo: "Ver o estoque de um produto", passos: [
        "Menu Operação → Estoque (ou, na lista de produtos, Gerenciar estoque).",
        "Aparecem Saldo total, Saldo por lote, Custo médio atual, Valor em estoque e o Histórico de movimentações.",
      ] },
      { titulo: "Cadastrar um lote (produtos com validade)", passos: [
        "Na tela de estoque do produto, parte Cadastrar lote.",
        "Digite o Número do lote (vem impresso na embalagem) e a Validade (opcional).",
        "Clique para cadastrar. Depois registre a entrada nesse lote.",
      ] },
      { titulo: "Colocar, tirar ou corrigir a quantidade", passos: [
        "Na tela de estoque do produto, parte Mexer no estoque, clique no que quer fazer:",
        "Colocar no estoque: digite quantas unidades vão entrar (ex.: 10). Se quiser, informe o Custo unitário da entrada; em branco, usa o custo de referência do produto.",
        "Tirar do estoque: digite quantas unidades vão sair (ex.: 2), sem sinal de menos. Ex.: quebrou, venceu, uso próprio, brinde.",
        "Corrigir pela contagem: conte a prateleira e digite o total que tem (ex.: 47). O sistema mostra quanto tem hoje e calcula sozinho a diferença.",
        "O Motivo é opcional. Clique no botão verde para confirmar.",
        "Produto com lote: escolha o Lote da movimentação (o campo só aparece se o produto tiver lote).",
      ], dicas: ["Vendas e compras já movimentam o estoque sozinhas. Use a movimentação manual só para o que não passou por venda ou compra."] },
      { titulo: "Desfazer uma movimentação", passos: [
        "No Histórico de movimentações, clique em Estornar na linha errada.",
        "Escreva o Motivo do estorno e clique em Confirmar estorno. A movimentação original continua no histórico, com o estorno ao lado.",
      ] },
      { titulo: "Alertas de estoque", passos: [
        "Em Estoque ou Produtos, clique em Alertas de estoque.",
        "Filtre por Tipo de alerta: Reposição (saldo no mínimo ou abaixo), Vencidos ou A vencer (escolha o Prazo de validade).",
        "Clique em Gerenciar estoque para agir em cada produto.",
      ] },
    ],
  },
  {
    id: "clientes-fornecedores",
    titulo: "Clientes e fornecedores",
    resumo: "Cadastros de quem compra e de quem vende para a loja.",
    blocos: [
      { titulo: "Cadastrar cliente", passos: [
        "Operação → Clientes → novo cadastro.",
        "Nome é obrigatório. CPF/CNPJ, E-mail e Telefone são opcionais, mas o CPF/CNPJ é necessário para pôr o nome da cliente na nota.",
        "Deixe Cliente ativo marcado e clique em Salvar.",
      ], dicas: [
        "Para emitir NF-e (venda com entrega), a cliente precisa ter CPF/CNPJ e endereço completo.",
        "Quem compra pelo site é cadastrada automaticamente.",
        "Também dá para cadastrar a cliente na hora da venda, pelo botão Cadastrar cliente.",
      ] },
      { titulo: "Cadastrar fornecedor", passos: [
        "Operação → Fornecedores → novo cadastro.",
        "Informe Nome e o CPF/CNPJ do fornecedor (é ele que liga as notas recebidas ao cadastro), além de E-mail e Telefone.",
        "Salve. Fornecedores das notas recebidas pela SEFAZ podem ser cadastrados direto na tela da nota.",
      ] },
    ],
  },
  {
    id: "compras",
    titulo: "Compras e entrada de mercadorias",
    resumo: "Registrar o que chegou do fornecedor, dar entrada no estoque e lançar as contas a pagar.",
    blocos: [
      { titulo: "Caminho mais fácil: a partir da nota recebida", passos: [
        "Fiscal → Notas recebidas. A nota do fornecedor aparece sozinha (veja a seção Fiscal: notas recebidas).",
        "Abra a nota e clique em Conferir produtos e dar entrada.",
        "Fornecedor: se o CNPJ da nota ainda não está cadastrado, o sistema cadastra o fornecedor sozinho com o nome e o CNPJ da nota. Se já existe, usa o cadastro que existe (nunca duplica).",
        "Para cada item, escolha o Produto do estoque correspondente. Na primeira vez, o sistema guarda o Código no fornecedor e nas próximas notas já liga sozinho.",
        "Se já existe um produto com o SKU igual ao código do fornecedor, o sistema escolhe esse produto sozinho e avisa “Encontrado pelo código do fornecedor”. Se não for o certo, clique em Trocar produto.",
        "Produto novo: clique em Cadastrar como novo produto e depois em Cadastrar e usar neste item. Se o SKU já estiver cadastrado, o sistema mostra o produto que existe e o botão Usar este produto neste item.",
        "Acima dos itens aparece quantos ainda estão sem produto (os pendentes ficam com borda laranja). A compra só é enviada quando todos os itens têm produto.",
        "Conversão: Unidades de estoque por unidade comprada. Ex.: caixa com 12 frascos = 12.",
        "Confira o Custo, informe Número do lote e Validade se houver, ajuste as Parcelas a pagar e clique em Confirmar compra.",
      ] },
      { titulo: "Registrar compra manual (sem nota)", passos: [
        "Operação → Compras → Registrar compra.",
        "Escolha o fornecedor (ou Cadastrar fornecedor), o Número do documento e a Data de emissão. Chave da NF-e é opcional.",
        "Em Adicionar produtos, busque cada produto e informe Quantidade comprada, conversão e Custo por unidade comprada (R$).",
        "Frete, impostos e outras despesas e Desconto da compra entram no custo dos produtos.",
        "Em Parcelas a pagar, informe Vencimento e valor de cada parcela (Adicionar parcela para mais de uma).",
        "Clique em Confirmar compra: o estoque sobe, o custo médio é recalculado e as contas a pagar vão para o Financeiro.",
      ] },
      { titulo: "Cancelar uma compra", passos: [
        "Abra a compra, clique em Cancelar compra e escreva o Motivo.",
        "Os produtos saem do estoque de novo, as contas a pagar são canceladas e os pagamentos já registrados são estornados automaticamente. Se parte da mercadoria já foi vendida e não há saldo, o sistema avisa.",
      ] },
    ],
  },
  {
    id: "vendas",
    titulo: "Vendas no balcão",
    resumo: "Registrar a venda, receber, parcelar e cancelar. A venda baixa o estoque e lança o dinheiro no Financeiro.",
    blocos: [
      { titulo: "Fazer uma venda", passos: [
        "Operação → Vendas → Nova venda.",
        "Em Escolher produtos e serviços, busque pelo nome (ou SKU) e clique em Adicionar. Aparecem produtos e serviços: dá para pôr os dois na mesma venda.",
        "Em Itens da venda, ajuste a quantidade (ou o número de Sessões do serviço) e, se quiser, o Desconto (R$) de cada linha. O valor da linha já aparece com o desconto.",
        "Em Cliente e pagamento, busque a cliente (nome, CPF/CNPJ ou e-mail) ou deixe Consumidor não identificado. Não tem cadastro? Cadastrar cliente.",
        "Desconto geral da venda (R$), opcional: só aparece quando a venda não tem serviço. Com serviço, use o desconto de cada linha.",
        "Condição de pagamento: Receber total agora, Receber parte agora ou Receber depois (com Vencimento do saldo).",
        "Escolha a Conta financeira (Caixa, Banco…) e a Forma de pagamento: Dinheiro, Pix, Cartão de crédito, Cartão de débito, Transferência ou Boleto.",
        "Quer a nota? Marque Emitir nota fiscal ao confirmar: sai a NFC-e dos produtos e uma NFS-e para cada sessão de serviço.",
        "Marque Confirmei o recebimento do valor informado e clique em Confirmar venda.",
      ], dicas: [
        "Venda com serviço exige a cliente cadastrada com CPF (a nota de serviço sai no nome dela). Cada sessão vira um serviço vendido, que aparece em Atendimentos para marcar como atendido.",
        "Para cancelar uma venda com serviço, cancele a venda inteira em Vendas. Se alguma sessão já foi atendida, a venda não pode mais ser cancelada.",
        "Venda com saldo a receber exige cliente identificada.",
        "Se o preço de um produto mudou enquanto a venda estava aberta, clique em Atualizar preços.",
        "Esqueceu de marcar a nota? Abra a venda e, na parte Nota fiscal, clique no botão de cada nota (veja Emitir nota fiscal).",
      ] },
      { titulo: "Receber depois ou em partes", passos: [
        "Operação → Vendas → abra a venda (busque pelo número ou filtre por Status da venda).",
        "Em Registrar recebimento, informe o Valor do recebimento, a conta e a forma, marque Confirmei que este valor foi recebido e salve.",
        "Para dividir o saldo em várias datas: Parcelas da venda → Parcelar saldo da venda → Adicionar parcela → Confirmar parcelas da venda. Cada parcela vira uma conta a receber no Financeiro.",
      ] },
      { titulo: "Cancelar uma venda", passos: [
        "Abra a venda → Cancelar venda.",
        "Escreva o Motivo do cancelamento e clique em Confirmar cancelamento da venda.",
        "Os produtos voltam ao estoque e os recebimentos são estornados. Devolva o dinheiro à cliente pelo mesmo meio.",
      ], dicas: ["Se a venda já tem nota fiscal autorizada, cancele também a nota em Fiscal → Notas emitidas."] },
    ],
  },
  {
    id: "pedidos",
    titulo: "Pedidos da loja online",
    resumo: "Acompanhar as compras feitas no site, do pagamento à entrega.",
    blocos: [
      { titulo: "Situações de um pedido", tabela: { cabecalho: ["Situação", "O que significa"], linhas: [
        ["Aguardando pagamento", "A cliente fechou o pedido e o pagamento ainda não foi aprovado (no pagamento combinado, aguarda você confirmar)."],
        ["Pago", "Pagamento aprovado: emita a nota e separe o produto."],
        ["Nota emitida", "A nota fiscal do pedido foi autorizada; falta enviar."],
        ["Enviado", "Envio registrado com código de rastreio."],
        ["Entregue", "Pedido entregue à cliente."],
        ["Expirado", "O pagamento não foi feito no prazo e o pedido foi encerrado."],
        ["Cancelado / Reembolso", "Pedido cancelado; acompanhe Reembolso pendente, solicitado e Reembolsado."],
      ] } },
      { titulo: "Atender um pedido pago", passos: [
        "Operação → Pedidos da loja → abra o pedido (busque por número ou cliente).",
        "Clique em Emitir e acompanhar nota fiscal para emitir a NF-e da venda com entrega.",
        "Etiqueta dos Correios: informe o Código do serviço contratado, clique em Gerar etiqueta e depois em Baixar etiqueta em PDF para imprimir.",
        "Embale, poste e clique em Registrar envio, informando o Código de rastreio, e em Confirmar envio. A cliente consegue acompanhar o Rastreamento.",
        "Ver venda e recebimentos mostra o pagamento lançado no Financeiro.",
      ] },
      { titulo: "Pagamento combinado (Pix, cartão na maquininha, dinheiro, transferência)", texto: "Quando o pagamento combinado está ligado em Configurações, a cliente escolhe a forma no site, recebe as suas instruções (ex.: chave Pix) na tela e por e-mail, e o pedido fica reservado por 3 dias.", passos: [
        "Operação → Pedidos da loja: a coluna Pagamento mostra \"Combinado com a loja · Pix\" (ou a forma escolhida).",
        "Confira se o dinheiro entrou (extrato, comprovante no WhatsApp ou na maquininha).",
        "Abra o pedido → Confirmar pagamento recebido → OK. A venda é registrada, o estoque baixa, o recebimento entra na Conta financeira dos recebimentos online e a cliente recebe o aviso por e-mail.",
        "Depois siga normalmente: emitir a nota e entregar.",
      ], dicas: ["Só confirme depois de ver o dinheiro: a confirmação registra a venda.", "Se a cliente não pagar em 3 dias, o pedido expira e o estoque volta sozinho."] },
      { titulo: "Retirada na loja e entrega a combinar", passos: [
        "Pedido com Entrega \"Retirar na loja\" ou \"Entrega a combinar\" não usa Correios nem etiqueta.",
        "Com o pedido pago, separe os produtos; na entrega combinada, chame a cliente pelo telefone do pedido.",
        "Quando a cliente receber, abra o pedido → Marcar como entregue.",
      ] },
      { titulo: "Cancelar um pedido", passos: [
        "Abra o pedido → Cancelar pedido → escreva o Motivo do cancelamento → Confirmar cancelamento do pedido.",
        "Se já estava pago por provedor online, o reembolso é pedido ao meio de pagamento; acompanhe a situação até Reembolsado.",
        "No pagamento combinado não há provedor: se a cliente já pagou, devolva o valor direto a ela (Pix ou dinheiro).",
      ] },
    ],
  },
  {
    id: "cupons",
    titulo: "Cupons do site (desconto e brinde)",
    resumo: "Criar um código para divulgar. A cliente digita no carrinho do site e a compra já fecha com o desconto e/ou o brinde.",
    blocos: [
      { titulo: "Criar um cupom", passos: [
        "Menu Cupons (só para administrador).",
        "Código do cupom: o que a cliente vai digitar, sem espaço. Ex.: NATAL10.",
        "Descrição (opcional): aparece para a cliente quando o cupom é aplicado.",
        "Desconto: Em porcentagem (%) ou Em reais (R$), e o valor. Escolha Sem desconto se o cupom for só brinde.",
        "Brinde (opcional): Um produto ou Uma sessão de serviço, e qual. Pode ter desconto e brinde no mesmo cupom.",
        "Compra mínima em produtos, Vale a partir de e Vale até: opcionais.",
        "Quantidade de cupons: quantas compras no total podem usar o cupom. Vazio = sem limite.",
        "Quantas vezes cada cliente pode usar: normalmente 1.",
        "Clique em Criar cupom e divulgue o código.",
      ], dicas: [
        "O desconto vale só para os produtos; o frete não tem desconto.",
        "O brinde de produto sai do estoque como os outros produtos. Se acabar, o cupom avisa a cliente que o brinde acabou.",
        "O brinde de serviço aparece em Atendimentos depois que o pagamento é confirmado, com valor zero.",
        "Para parar um cupom antes da data, clique em Pausar. Para mudar algo, clique em Editar.",
        "A coluna Usos conta as compras feitas com o cupom (pedidos cancelados ou vencidos sem pagamento não contam).",
      ] },
      { titulo: "Como a cliente usa", passos: [
        "No site, na tela de finalizar a compra, em Cupom de desconto, digita o código e clica em Aplicar.",
        "Aparece o desconto e/ou o brinde, e o Total já vem com o desconto.",
        "No pedido (painel → Pedidos da loja e na conta da cliente) aparece o cupom usado. Na venda, o desconto fica em cada produto e o brinde entra com desconto do valor todo.",
      ] },
    ],
  },
  {
    id: "interessados",
    titulo: "Interessados em novidades (cadastro do site)",
    resumo: "Pessoas que se cadastraram no bloco “Cadastre-se e receba novidades” do site.",
    blocos: [
      { titulo: "Como funciona", passos: [
        "No rodapé do site, a cliente informa nome e e-mail, marca o aceite e clica em Eu quero!.",
        "O sistema guarda o cadastro com a data e o texto do consentimento (exigência da LGPD) e envia um e-mail de boas-vindas.",
        "Todo e-mail tem o link para cancelar. Quem cancela deixa de aparecer como Recebendo.",
      ] },
      { titulo: "Ver e exportar a lista", passos: [
        "Menu Operação → Interessados.",
        "Busque por nome ou e-mail e filtre a Situação: Recebendo novidades, Descadastrados ou Todos.",
        "Clique em Exportar CSV para baixar a lista (abre no Excel) e usar numa ferramenta de campanhas.",
      ], dicas: ["Envie campanhas só para quem está Recebendo novidades. Quem se descadastrou não pode receber mais e-mails de propaganda."] },
    ],
  },
  {
    id: "servicos",
    titulo: "Serviços e serviços vendidos",
    resumo: "Procedimentos da estética: cadastro, venda do serviço, atendimento e consumo de insumos.",
    blocos: [
      { titulo: "Cadastrar um serviço", passos: [
        "Operação → Serviços → Cadastrar serviço.",
        "Nome, Preço (R$), Duração em minutos e Descrição.",
        "Prazo para usar o serviço (dias): prazo para a cliente usar o serviço comprado.",
        "Dados para a NFS-e: Item da lista de serviços (00.00) e Alíquota ISS (%), informados pela contadora. Código municipal é opcional.",
        "Ficha de insumos: busque os produtos do tipo Insumo usados em cada atendimento e a quantidade (ex.: 10 ML de máscara). Eles saem do estoque quando o atendimento é registrado.",
        "Publicar serviço na loja: mostra o serviço no site.",
        "Deixe Ativo e clique em Salvar serviço.",
      ] },
      { titulo: "Vender um serviço", passos: [
        "Vendas → Nova venda (a mesma tela dos produtos).",
        "Busque o serviço, clique em Adicionar e informe quantas Sessões e o desconto, se houver.",
        "Escolha a cliente (com CPF), o pagamento e clique em Confirmar venda. Cada sessão aparece em Atendimentos.",
      ] },
      { titulo: "Registrar o atendimento", passos: [
        "Menu Atendimentos: busque pelo código ou serviço.",
        "Clique em Registrar atendimento e depois em Confirmar atendimento e consumir insumos. O serviço fica Atendido e os insumos saem do estoque.",
        "Para emitir a nota do serviço, abra a venda (Ver venda) ou clique em Emitir NFS-e na linha do atendimento.",
      ] },
      { titulo: "Cancelar a venda de um serviço", passos: [
        "Clique em Cancelar venda do serviço, escreva o Motivo ou observação e confirme em Cancelar venda do serviço e estornar.",
        "A conta a receber é cancelada e os recebimentos são estornados.",
      ], dicas: ["Serviço vendido e não usado dentro do prazo fica Expirado.", "Sessão vendida pela Nova venda: cancele pela venda (Ver venda → Cancelar venda)."] },
    ],
  },
  {
    id: "financeiro",
    titulo: "Financeiro",
    resumo: "Caixa, contas a pagar e receber, contas financeiras, transferências e fechamento do caixa.",
    blocos: [
      { titulo: "As três áreas do Financeiro", tabela: { cabecalho: ["Área", "Para que serve"], linhas: [
        ["Caixa e fluxo", "Todos os lançamentos (entradas e saídas) do período, com Resumo financeiro: entradas, saídas, resultado e saldo atual."],
        ["Pagar e receber", "Contas a pagar (fornecedores, aluguel, luz) e a receber (vendas a prazo, serviços vendidos, parcelas)."],
        ["Contas financeiras", "Onde o dinheiro fica: Caixa (dinheiro da loja) e Banco (conta bancária, Pix, maquininha)."],
      ] } },
      { titulo: "Criar uma conta financeira", passos: [
        "Financeiro → Contas financeiras.",
        "Nome da conta financeira (ex.: Caixa da loja, Banco Inter, Maquininha) e Tipo: Caixa ou Banco.",
        "Deixe Conta ativa e salve. Ela passa a aparecer nas vendas e baixas.",
      ] },
      { titulo: "Lançar uma conta a pagar ou a receber", passos: [
        "Financeiro → Nova conta a pagar ou receber.",
        "Tipo da nova conta: A pagar ou A receber.",
        "Valor da conta (R$), Descrição, Vencimento e, se quiser, Categoria financeira e o fornecedor ou cliente.",
        "Clique em Salvar conta a pagar ou receber.",
      ] },
      { titulo: "Pagar ou receber (dar baixa)", passos: [
        "Em Pagar e receber, filtre por tipo e situação (Em aberto, Parcial, Atrasada) e clique em Abrir conta.",
        "Em Registrar pagamento ou Registrar recebimento, informe Valor da baixa, Data da baixa, conta financeira e forma. Taxa do recebimento é a tarifa da maquininha, se houver.",
        "Marque a confirmação e clique em Registrar baixa. Pode baixar em partes.",
        "Errou? No Histórico de lançamentos clique em Estornar lançamento e informe o motivo.",
        "Para cancelar uma conta, estorne antes as baixas e clique em Cancelar conta.",
      ] },
      { titulo: "Conferência financeira", texto: "Financeiro → Conferência financeira reúne as rotinas de controle:", passos: [
        "Ajustar saldo da conta: em Financeiro clique no botão Ajustar saldo (na linha de botões, ao lado de Contas financeiras). Escolha a conta (ex.: NUBANK), Colocar saldo (+) ou Retirar saldo (−), o valor, a data e a justificativa (ex.: saldo que já estava no banco). O ajuste já fica baixado e não conta como receita nem despesa nos relatórios.",
        "Errou um ajuste? Em Ajustes de saldo registrados clique em Estornar ajuste e informe o motivo: o saldo volta ao que era.",
        "Transferir entre contas: ex.: depositar o dinheiro do caixa no banco. Escolha origem, destino, valor, data e motivo e clique em Registrar transferência.",
        "Conferir e fechar caixa: no fim do dia, informe o Dinheiro contado (R$). O sistema mostra Esperado, Contado e Diferença.",
        "Conciliar com extrato: marque os lançamentos que conferem com o extrato do banco (Referência do extrato).",
        "Parcelar saldo de conta manual: divide uma conta em aberto em várias parcelas.",
        "Categorias financeiras: crie categorias de Despesa e Receita (ex.: Aluguel, Energia, Venda de serviços) para os relatórios.",
      ] },
    ],
  },
  {
    id: "emitir-nota",
    titulo: "Fiscal: emitir nota fiscal (NFC-e, NF-e e NFS-e)",
    resumo: "As notas vão direto para a SEFAZ de MT (produtos) e para o emissor nacional (serviços), com o certificado digital da loja.",
    blocos: [
      { titulo: "Qual nota usar", tabela: { cabecalho: ["Modelo", "Quando usar", "Vem de"], linhas: [
        ["NFC-e de venda no balcão", "Venda de produto para consumidor na loja (o “cupom fiscal”).", "Uma venda confirmada"],
        ["NF-e de venda com entrega", "Venda enviada pelos Correios, venda para empresa (CNPJ) ou para outro estado.", "Uma venda confirmada"],
        ["NFS-e de serviço", "Procedimento de estética (serviço).", "Um serviço vendido"],
      ] } },
      { titulo: "Jeito mais rápido: emitir a nota na própria venda", passos: [
        "Produto (e serviço junto): em Vendas → Nova venda, monte a venda e marque Emitir nota fiscal ao confirmar. Ao clicar em Confirmar venda, a NFC-e é emitida e aparece o link Abrir / imprimir DANFE.",
        "Esqueceu de marcar? Abra a venda (Vendas → a venda) e, na parte Nota fiscal, clique em Emitir nota fiscal (NFC-e).",
        "Serviço: venda em Vendas → Nova venda e marque Emitir nota fiscal ao confirmar. Sai uma NFS-e por sessão.",
        "Serviço já vendido? Em Atendimentos clique em Emitir NFS-e e depois em Emitir nota fiscal (NFS-e).",
        "A tela Fiscal continua servindo para consultar, baixar XML, cancelar e exportar as notas para a contadora.",
      ], dicas: ["Cada nota emitida é real e vai para a Receita. Marque a caixinha só quando a venda for de verdade.", "Se a nota for rejeitada, o motivo aparece na hora e também em Fiscal → Notas emitidas."] },
      { titulo: "Códigos da nota de serviço no cadastro do serviço", texto: "Preencha uma vez em Serviços → editar o serviço, e a NFS-e usa sozinha:", passos: [
        "Código do serviço na nota (00.00.00): ex.: 06.02.01 para estética.",
        "Código NBS: ex.: 1.2602.30.00 (bem-estar físico).",
        "Alíquota da nota (%): ex.: 6 (Simples, informado pela contadora).",
      ], dicas: ["Confirme os códigos de cada serviço com a contadora.", "Na tela Fiscal, deixar os códigos em branco faz o sistema usar os do cadastro."] },
      { titulo: "Antes da primeira nota (uma vez só)", dicas: [
        "Todos os produtos vendidos precisam de NCM, CFOP e CSOSN (veja Dados fiscais do produto).",
        "Para NF-e, a cliente precisa de CPF/CNPJ e endereço completo.",
        "Para NFS-e, peça à contadora o código de tributação nacional do serviço (formato 00.00.00, ex.: 06.02.01) e o NBS, e grave no cadastro do serviço.",
        "A emissão de NF-e (modelo 55) precisa estar liberada (credenciada) na SEFAZ-MT para o CNPJ. A NFC-e já está liberada.",
      ] },
      { titulo: "Emitir", passos: [
        "Primeiro registre e confirme a venda (produtos e serviços, em Vendas → Nova venda).",
        "Menu Fiscal → parte Emitir nota fiscal.",
        "Modelo: escolha NFC-e, NF-e ou NFS-e.",
        "Venda (ou Serviço vendido): escolha na lista (aparecem as vendas confirmadas e os serviços vendidos ativos mais recentes, pelo número e nome da cliente).",
        "Na NFS-e, preencha também o Código do serviço (NFS-e Nacional).",
        "Clique em Solicitar emissão. A mensagem “Solicitação enviada para a fila” aparece e em poucos segundos a nota fica Autorizada em Notas emitidas.",
      ], dicas: [
        "Clique em Atualizar notas para ver a situação mais recente.",
        "Pedidos do site: dá para emitir pelo próprio pedido, em Emitir e acompanhar nota fiscal.",
        "A numeração é automática e segue a sequência configurada em Configurações.",
      ] },
      { titulo: "Situações da nota", tabela: { cabecalho: ["Situação", "O que fazer"], linhas: [
        ["Na fila", "Aguarde alguns segundos e clique em Atualizar notas."],
        ["Em processamento", "A SEFAZ ainda não respondeu. Use Consultar para perguntar de novo (o sistema também pergunta sozinho depois de 10 minutos)."],
        ["Autorizada", "Nota válida. Entregue o DANFE à cliente."],
        ["Requer revisão", "A SEFAZ recusou. Leia a coluna Retorno (ex.: NCM inválido, CPF errado), corrija o cadastro e emita de novo."],
        ["Cancelada", "Nota cancelada na SEFAZ; não vale mais."],
      ] } },
    ],
  },
  {
    id: "notas-emitidas",
    titulo: "Fiscal: notas emitidas, DANFE, cancelamento e correção",
    resumo: "Imprimir, enviar, consultar, cancelar e corrigir notas já emitidas.",
    blocos: [
      { titulo: "Ver e entregar a nota", passos: [
        "Fiscal → Notas emitidas. Cada linha mostra Modelo e referência, Situação, Retorno e Documentos e ações.",
        "Abrir DANFE: abre o PDF para imprimir ou enviar por WhatsApp/e-mail (NFC-e sai em formato de cupom com QR Code; NF-e em folha A4).",
        "Baixar XML: o arquivo oficial da nota. Guarde-o: a lei exige por 5 anos (o sistema já guarda também).",
      ] },
      { titulo: "Para que serve o Consultar", texto: "Aparece só em nota Na fila ou Em processamento. Pergunta à SEFAZ se a nota já foi autorizada, útil quando a internet ou a SEFAZ caiu no meio da emissão. Nota já autorizada não precisa de consulta." },
      { titulo: "Cancelar uma nota", passos: [
        "Na nota Autorizada, clique em Cancelar.",
        "Escreva a Justificativa (mínimo 15 letras, ex.: “Venda cancelada a pedido da cliente”) e clique em Enviar solicitação.",
        "A situação muda para Cancelada.",
      ], dicas: ["Cancele o quanto antes: a NF-e pode ser cancelada em até 24 horas e a NFC-e tem prazo ainda menor. Passou do prazo, fale com a contadora (pode ser preciso nota de devolução)."] },
      { titulo: "Carta de correção (só NF-e)", passos: [
        "Na NF-e autorizada, clique em Carta de correção.",
        "Escreva o Texto da correção (mínimo 15 letras) e clique em Enviar solicitação.",
      ], dicas: ["A carta corrige dados como endereço ou descrição. Não corrige valor, quantidade, preço, CPF/CNPJ nem data: nesses casos cancele e emita outra."] },
    ],
  },
  {
    id: "notas-recebidas",
    titulo: "Fiscal: notas recebidas dos fornecedores",
    resumo: "As notas emitidas contra o CNPJ da loja chegam sozinhas da SEFAZ, de graça, pelo certificado digital.",
    blocos: [
      { titulo: "Como as notas chegam", passos: [
        "O sistema pergunta à SEFAZ a cada 2 horas se há notas novas contra o CNPJ da loja.",
        "Para buscar na hora, vá em Fiscal → Notas recebidas → Buscar notas recebidas. O quadro no alto da tela mostra o que está acontecendo: Buscando notas na SEFAZ, quantas notas novas vieram ou Nenhuma nota nova, sempre com a data e a hora da última busca.",
        "A SEFAZ exige 1 hora entre uma busca e outra quando não há nota nova: nesse intervalo o botão fica desligado e o quadro mostra a hora em que ele volta. O sistema também busca sozinho a cada 2 horas.",
        "A SEFAZ guarda as notas por cerca de 90 dias; notas mais antigas só pelo XML do fornecedor (veja Importar XML).",
      ] },
      { titulo: "Manifestar ciência e dar entrada", passos: [
        "Nota com resumo apenas (situação Nova): clique em Manifestar ciência. É o aviso à SEFAZ de que a loja conhece a nota, e libera o XML completo. A situação muda para Ciência registrada.",
        "Depois de alguns minutos o XML completo chega. Abra a nota e clique em Conferir produtos e dar entrada (veja Compras).",
        "Com a entrada feita, a nota fica Entrada registrada e o botão Ver entrada (ou Ver compra registrada) abre a compra.",
      ] },
      { titulo: "Importar XML recebido por e-mail", passos: [
        "Fiscal → Notas recebidas → Importar XML de NF-e recebida.",
        "Em Arquivo XML completo, escolha o arquivo .xml que o fornecedor mandou (até 1,9 MB) e clique em Importar XML.",
        "Confira os itens e dê entrada normalmente.",
      ] },
    ],
  },
  {
    id: "contadora-fila",
    titulo: "Fiscal: XMLs para a contadora e fila de integrações",
    resumo: "Fechamento do mês e acompanhamento do que o sistema enviou para a SEFAZ.",
    blocos: [
      { titulo: "Mandar os XMLs do mês para a contadora", passos: [
        "Fiscal → Exportar XMLs para a contadora.",
        "Escolha o Mês de emissão e clique em Baixar XMLs do mês. Sai um arquivo .zip com o XML de todas as notas emitidas pela loja naquele mês. Avise à contadora quais foram canceladas (a lista está em Notas emitidas).",
        "Envie o .zip para a contadora. Se ela tiver usuário de perfil Contadora, ela mesma pode baixar.",
      ] },
      { titulo: "Fila de integrações", texto: "Mostra cada pedido que o sistema fez a SEFAZ e ao emissor de NFS-e, com Operação, Situação e Tentativas. Os nomes das operações:", tabela: { cabecalho: ["Operação", "O que é"], linhas: [
        ["Emitir nota", "Envio de uma NFC-e, NF-e ou NFS-e."],
        ["Consultar nota na SEFAZ", "Pergunta se a nota foi autorizada."],
        ["Cancelar nota", "Pedido de cancelamento."],
        ["Carta de correção", "Envio de carta de correção da NF-e."],
        ["Buscar notas recebidas", "Busca automática ou manual das notas dos fornecedores."],
        ["Manifestar nota recebida", "Ciência da nota de fornecedor."],
      ] }, dicas: [
        "Concluído: deu certo. Na fila / Em processamento: aguarde.",
        "Requer revisão: deu erro. Leia a mensagem; se foi queda de internet ou da SEFAZ, clique em Reenviar integração.",
        "O sistema tenta de novo sozinho algumas vezes antes de mostrar erro.",
      ] },
    ],
  },
  {
    id: "relatorios",
    titulo: "Início e relatórios",
    resumo: "Os números do negócio.",
    blocos: [
      { titulo: "Tela Início", texto: "Mostra o resumo do catálogo, atalhos (cadastrar produto, nova venda, alertas de estoque, categorias) e os indicadores do dia: Vendas de hoje, A receber hoje, A pagar hoje, Pedidos a enviar e Notas aguardando entrada." },
      { titulo: "Relatórios por período", passos: [
        "Menu Relatórios. Escolha Data inicial e Data final e clique em Consultar período.",
        "Veja Vendas confirmadas, Ticket médio, Entradas, Saídas, Resultado de caixa, A pagar e A receber, Custo dos produtos vendidos e Valor atual do estoque avaliado.",
        "Tabelas Vendas por dia e Caixa realizado por dia.",
        "Exportar fluxo em CSV: baixa o caixa do período para abrir no Excel ou mandar à contadora.",
      ], dicas: ["“Custo pendente” aparece quando há entradas de estoque sem custo: corrija a entrada para o lucro ficar certo."] },
    ],
  },
  {
    id: "loja-online",
    titulo: "Loja online (julianasouzaoficial.com.br)",
    resumo: "Como o que você cadastra no painel aparece no site.",
    blocos: [
      { titulo: "O que vem do painel", tabela: { cabecalho: ["No site", "Onde se cadastra no painel"], linhas: [
        ["Produtos, preços e descrições", "Produtos (com Publicar produto na loja marcado)."],
        ["Fotos dos produtos", "Produtos → Editar → aba Fotos."],
        ["Filtro por linha/categoria", "Categorias (a categoria precisa estar ativa)."],
        ["Serviços", "Serviços (com Publicar serviço na loja marcado)."],
        ["Disponibilidade para compra", "Saldo do Estoque."],
        ["Frete e frete grátis", "Configurações → aba Pagamentos e entrega."],
        ["Pagamento online ou combinado", "Configurações → aba Pagamentos e entrega."],
        ["Retirar na loja / Entrega a combinar", "Configurações → aba Pagamentos e entrega."],
        ["Topo, Nossas linhas, faixas, Presentes especiais, vídeos e rodapé", "Conteúdo do site."],
      ] } },
      { titulo: "Conferir as mudanças", passos: [
        "Depois de salvar no painel, abra o site e atualize a página (no celular, puxe a tela para baixo).",
        "Se a mudança não aparecer, aguarde um minuto e atualize de novo.",
      ] },
    ],
  },
  {
    id: "problemas",
    titulo: "Problemas comuns",
    resumo: "O que fazer quando algo não sai como esperado.",
    blocos: [
      { titulo: "Perguntas rápidas", tabela: { cabecalho: ["Problema", "Solução"], linhas: [
        ["Não consigo entrar", "Confira o e-mail e use Esqueci minha senha. Se o usuário foi desativado, peça ao administrador."],
        ["Uma área do menu não aparece", "Seu perfil não tem acesso a ela. Peça ao administrador para mudar o perfil."],
        ["Produto não aparece no site", "Confira: Produto ativo, tipo Revenda, Publicar produto na loja marcado e categoria ativa."],
        ["Foto ficou com faixas brancas", "A foto não era quadrada. Recorte em quadrado (1:1) antes de enviar."],
        ["Foto com erro no envio", "Confira formato (JPG, PNG, WebP, HEIC) e tamanho (até 15 MB) e envie de novo."],
        ["Venda não aparece para emitir nota", "Só aparecem vendas confirmadas. Confirme a venda primeiro."],
        ["Nota em Requer revisão", "Leia o Retorno, corrija o cadastro (NCM, CFOP, CPF, endereço) e emita de novo."],
        ["NF-e recusada com “Emissor não habilitado”", "O CNPJ ainda não está credenciado para NF-e na SEFAZ-MT. A contadora faz o credenciamento."],
        ["Nota de fornecedor não chegou", "Aguarde a busca automática (a cada 2 horas) ou peça o XML ao fornecedor e use Importar XML."],
        ["Apareceu botão Reenviar", "A internet caiu no meio da operação. Clique em Reenviar: nada é duplicado."],
        ["Saldo de estoque errado", "Faça a contagem e registre um Ajuste em Estoque, com o motivo."],
      ] } },
      { titulo: "Ainda com dúvida?", texto: "Anote a tela, o que foi feito e a mensagem que apareceu (um print ajuda) e envie ao suporte técnico." },
    ],
  },
];

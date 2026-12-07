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
        "Operação: abre Vendas, Pedidos da loja, Compras, Serviços, Vouchers, Clientes, Fornecedores e Estoque.",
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
        ["Operador", "Catálogo, estoque, vendas, pedidos, compras, serviços, vouchers, clientes e fornecedores. Não vê Financeiro, Fiscal, Relatórios nem Configurações."],
        ["Contadora", "Financeiro, Fiscal (inclusive exportar XMLs) e Relatórios. Não mexe no catálogo nem na operação."],
      ] } },
      { titulo: "Cadastrar um usuário", passos: [
        "Menu Configurações → role até Usuários e permissões.",
        "Preencha Nome do usuário, E-mail do usuário e Senha inicial (mínimo de 12 caracteres).",
        "Escolha o Perfil do usuário e deixe marcado Usuário ativo.",
        "Clique em Salvar usuário e passe o e-mail e a senha inicial para a pessoa. Ela pode trocar a senha pelo Esqueci minha senha, na tela de entrada.",
      ] },
      { titulo: "Editar ou bloquear", passos: [
        "Na tabela de usuários, clique em Editar usuário.",
        "Para bloquear o acesso de quem saiu da loja, desmarque Usuário ativo e salve. O histórico do que a pessoa fez continua guardado.",
      ] },
    ],
  },
  {
    id: "configuracoes",
    titulo: "Configurações da empresa",
    resumo: "Dados da loja, notas fiscais, pagamentos online e entrega. Só o administrador acessa.",
    blocos: [
      { titulo: "Dados da empresa e endereço", passos: [
        "Menu Configurações.",
        "Confira Nome da loja, Razão social, CNPJ sem pontuação, Inscrição estadual, E-mail e Telefone.",
        "No endereço, preencha CEP de origem (sem pontuação), Logradouro, Número, Bairro, Cidade e o Código IBGE do município (Vera/MT = 5108501).",
        "Clique em Salvar configurações.",
      ], dicas: ["Esses dados saem impressos nas notas fiscais e no cálculo do frete. Só altere se a empresa mudar de fato (ex.: mudança de endereço registrada na Junta e na SEFAZ)."] },
      { titulo: "Parte Fiscal", passos: [
        "Regime tributário: Simples Nacional.",
        "Ambiente fiscal: Produção (notas com valor real). Homologação é só para testes e não vale como nota.",
        "Série NF-e e Série NFC-e: normalmente 1.",
        "Próximo número da NF-e / NFC-e / DPS (NFS-e): o número que a próxima nota vai usar. O sistema avança sozinho a cada nota e não deixa voltar para trás.",
        "SEFAZ direta: notas recebidas deve ficar ligado: é o que busca, de graça, as notas emitidas contra o CNPJ da loja.",
      ], dicas: ["Só mexa na numeração se a contadora pedir (ex.: notas emitidas antes em outro sistema). Pular números sem necessidade obriga a inutilizar a faixa na SEFAZ."] },
      { titulo: "Pagamentos e integrações", passos: [
        "Escolha a Conta financeira dos recebimentos online: é onde caem os pagamentos feitos no site.",
        "Mercado Pago e Pagar.me mostram Credenciais configuradas ou Credenciais pendentes. As chaves são instaladas pelo suporte técnico, nunca digitadas aqui.",
      ] },
      { titulo: "Entrega", passos: [
        "Oferecer Correios: liga o cálculo de frete dos Correios no site (precisa das credenciais dos Correios configuradas pelo suporte).",
        "Oferecer frete grátis e Valor mínimo para frete grátis (R$): acima desse valor de compra o frete sai de graça.",
        "Clique em Salvar configurações.",
      ] },
    ],
  },
  {
    id: "categorias",
    titulo: "Categorias",
    resumo: "Grupos que organizam os produtos no painel e na loja online.",
    blocos: [
      { titulo: "Criar uma categoria", passos: [
        "Menu Categorias → Nova categoria.",
        "Digite o nome (ex.: Capilares, Skincare, Kits) e, se quiser, uma descrição.",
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
      { titulo: "Depois de salvar", texto: "Abra o produto de novo (Produtos → Editar). Aparecem três partes extras: Fotos do produto, Dados fiscais e loja online, e o botão Gerenciar estoque. Veja as seções seguintes deste manual." },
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
        "Salve o produto primeiro. Depois abra Produtos → Editar no produto.",
        "Na parte GALERIA / Fotos do produto, escreva a Descrição das novas fotos (ex.: “Frasco do Sérum Lumine 30 ml, frente”). Ela é lida por quem usa leitor de tela e ajuda o Google.",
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
      { titulo: "Imagens fixas do site", texto: "O logo, a imagem de abertura (topo da página inicial), as faixas das linhas (Sakura Essencial Care, Ritual dos Cachos etc.) e os ícones fazem parte do visual do site e não são trocados pelo painel. Para mudar alguma delas, envie a nova imagem ao suporte técnico.", dicas: [
        "Logo: arquivo horizontal com fundo transparente (PNG ou SVG), por volta de 1100 × 260 px.",
        "Imagem de abertura: pelo menos 1100 × 1030 px, assunto centralizado.",
        "Ícone da aba do navegador (favicon): quadrado, 512 × 512 px.",
      ] },
    ],
  },
];

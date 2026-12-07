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
];

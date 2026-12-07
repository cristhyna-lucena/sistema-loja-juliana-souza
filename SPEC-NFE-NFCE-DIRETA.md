# NF-e e NFC-e direto na SEFAZ (sem Focus)

Pedido do dono em 07/12/2026: a loja não usa mais a Focus. NF-e (modelo 55) e NFC-e (modelo 65) passam a ser
emitidas direto nos serviços da SEFAZ do estado da empresa, com o certificado A1 dela, como já acontece com a
NFS-e (Emissor Nacional) e com as notas recebidas (Distribuição DF-e).

## Escopo

- Emissão síncrona (`indSinc=1`) da NF-e 4.00 e da NFC-e 4.00, layout com IBS/CBS opcional (já presente nos itens).
- Numeração própria por modelo, reservada de forma atômica na configuração (`proximoNumeroNfe`, `proximoNumeroNfce`),
  como a DPS. Série vem de `serieNfe`/`serieNfce`. Migração aditiva.
- NFC-e: `infNFeSupl` com QR Code versão 2 (online) usando o CSC. O CSC e o seu identificador ficam só no
  servidor (`NFCE_CSC_ID`, `NFCE_CSC_ARQUIVO`), nunca no banco, no repositório ou no chat.
- Cancelamento (evento 110111) para os dois modelos; carta de correção (110110) só para NF-e.
- DANFE (A4, NF-e) e DANFE NFC-e (bobina 80 mm) gerados pelo sistema a partir do XML autorizado.
- Conexão TLS validando o servidor pela raiz ICP-Brasil (v5 e v10, conferidas com o ITI em 07/12/2026),
  sem desligar a verificação.
- Quando a integração `focus` está desligada, NF-e e NFC-e vão para a SEFAZ direta. Se estiver ligada, o
  caminho antigo continua (compatibilidade).

## Endereços (UF MT, conferidos com status 107 em 07/12/2026)

| Serviço | Produção | Homologação |
| --- | --- | --- |
| NF-e | `https://nfe.sefaz.mt.gov.br/nfews/v2/services/<Serviço>4` | `https://homologacao.sefaz.mt.gov.br/nfews/v2/services/<Serviço>4` |
| NFC-e | `https://nfce.sefaz.mt.gov.br/nfcews/services/<Serviço>4` | `https://homologacao.sefaz.mt.gov.br/nfcews/services/<Serviço>4` |

Outras UFs entram numa tabela; UF sem endereço cadastrado recusa a emissão com mensagem clara.

## Regras

- Rejeição da SEFAZ: nota fica `ERRO` com `cStat` e motivo; o número reservado é perdido (lacuna permitida;
  inutilização fica para depois).
- Duplicidade (204/539) na repetição da rotina: consulta pela chave e grava a autorização existente.
- Em homologação, o primeiro item sai com a descrição exigida pela SEFAZ
  ("NOTA FISCAL EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL") e o destinatário idem.
- Testes reais em produção só com o "confirmo" do dono, e nota de teste cancelada em seguida.

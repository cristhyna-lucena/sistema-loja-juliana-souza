import { requestJson, secret } from "./http";
import type { Frete } from "./correios";

// Item enviado à Frenet: medidas em cm, peso em kg (como a API pede).
export type ItemFrenet = {
  sku: string;
  quantidade: number;
  pesoGramas: number;
  alturaCm: number;
  larguraCm: number;
  comprimentoCm: number;
};
type ServicoFrenet = {
  ServiceCode?: string;
  ServiceDescription?: string;
  Carrier?: string;
  ShippingPrice?: string | number;
  DeliveryTime?: string | number;
  Error?: boolean;
};
// Código guardado no pedido: "FRENET:" + código do serviço (só letras, números, ponto, traço e sublinhado).
export const PREFIXO_FRENET = "FRENET:";
export function codigoFrenet(servico: string) {
  return PREFIXO_FRENET + servico.replace(/[^A-Za-z0-9._-]/g, "").slice(0, 40);
}

// Frenet: cotação em várias transportadoras (Correios, Jadlog, Loggi...) com uma conta só.
export class FrenetClient {
  async cotar(
    origem: string,
    destino: string,
    valorMercadoria: string,
    itens: ItemFrenet[],
  ): Promise<Frete[]> {
    const result = await requestJson<{
      ShippingSevicesArray?: ServicoFrenet[];
      ShippingServicesArray?: ServicoFrenet[];
    }>("Frenet", "https://api.frenet.com.br/shipping/quote", {
      method: "POST",
      headers: { token: secret("FRENET_TOKEN") },
      body: JSON.stringify({
        SellerCEP: origem,
        RecipientCEP: destino,
        ShipmentInvoiceValue: Number(valorMercadoria),
        RecipientCountry: "BR",
        ShippingItemArray: itens.map((item) => ({
          SKU: item.sku,
          Quantity: item.quantidade,
          Weight: item.pesoGramas / 1000,
          Height: item.alturaCm,
          Width: item.larguraCm,
          Length: item.comprimentoCm,
        })),
      }),
    });
    const servicos =
      result.ShippingSevicesArray ?? result.ShippingServicesArray ?? [];
    return servicos
      .filter(
        (servico) =>
          !servico.Error &&
          servico.ServiceCode &&
          Number.isFinite(Number(servico.ShippingPrice)),
      )
      .map((servico) => {
        const prazo = Number(servico.DeliveryTime);
        const nome = [servico.Carrier, servico.ServiceDescription]
          .filter(Boolean)
          .join(" ")
          .slice(0, 80);
        return {
          codigo: codigoFrenet(servico.ServiceCode!),
          nome: nome || "Transportadora",
          valor: Number(servico.ShippingPrice).toFixed(2),
          prazoDias: Number.isInteger(prazo) && prazo >= 0 ? prazo : null,
        };
      })
      .sort((a, b) => Number(a.valor) - Number(b.valor))
      .slice(0, 8);
  }
}

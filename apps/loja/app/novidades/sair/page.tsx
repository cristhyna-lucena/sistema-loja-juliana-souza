import type { Metadata } from "next";
import { ShopNovidadesSair } from "../../../components/shop-novidades-sair";

export const metadata: Metadata = { title: "Cancelar novidades", robots: { index: false } };

export default function Page() {
  return <ShopNovidadesSair />;
}

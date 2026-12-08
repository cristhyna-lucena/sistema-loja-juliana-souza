import type { Metadata } from "next";
import { currentUser } from "../../../lib/auth";
import { CatalogDenied } from "../../../components/catalog-denied";
import { SiteContentPanel } from "../../../components/site-content-panel";

export const metadata: Metadata = { title: "Conteúdo do site" };

export default async function Page() {
  const user = await currentUser();
  if (user.perfil === "CONTADORA") return <CatalogDenied />;
  return <SiteContentPanel />;
}

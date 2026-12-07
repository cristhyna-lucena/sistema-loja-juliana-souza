import type { Metadata } from "next";
import { currentUser } from "../../../lib/auth";
import { CatalogDenied } from "../../../components/catalog-denied";
import { NovidadesPanel } from "../../../components/novidades-panel";

export const metadata: Metadata = { title: "Interessados em novidades" };

export default async function Page() {
  const user = await currentUser();
  if (user.perfil === "CONTADORA") return <CatalogDenied />;
  return <NovidadesPanel />;
}

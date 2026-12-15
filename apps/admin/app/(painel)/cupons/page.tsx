import { currentUser } from "../../../lib/auth";
import { CatalogDenied } from "../../../components/catalog-denied";
import { CuponsPanel } from "../../../components/cupons-panel";
export default async function Page() {
  const user = await currentUser();
  if (user.perfil !== "ADMIN") return <CatalogDenied />;
  return <CuponsPanel />;
}

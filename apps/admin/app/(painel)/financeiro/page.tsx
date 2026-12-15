import { currentUser } from "../../../lib/auth";
import { CatalogDenied } from "../../../components/catalog-denied";
import { FinancePanel } from "../../../components/finance-panel";
export default async function Page(){const user=await currentUser();if(user.perfil==="OPERADOR")return <CatalogDenied/>;return <><FinancePanel admin={user.perfil==="ADMIN"}/></>;}
import Link from "next/link";
import { ProductTabs } from "../../../../components/product-tabs";
import { ProductComplement } from "../../../../components/product-complement";
import { ProductPhotos } from "../../../../components/product-photos";
import { currentUser } from "../../../../lib/auth";
import { catalogData } from "../../../../lib/catalogo-server";
import { CatalogForm } from "../../../../components/catalog-form";
import { CatalogDenied } from "../../../../components/catalog-denied";
import type { CategoriaDTO, ProdutoDTO } from "@sistema/shared";
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const user = await currentUser(); if (user.perfil === "CONTADORA") return <CatalogDenied />; const { id } = await params; const initial = await catalogData<ProdutoDTO>("/produtos/" + encodeURIComponent(id)); const categorias = await catalogData<CategoriaDTO[]>("/categorias/opcoes"); return <><Link className="back-link" href="/produtos">← Voltar para produtos</Link><div className="page-heading produto-cabecalho"><div><p className="eyebrow">CATÁLOGO · EDITAR PRODUTO</p><h1>{initial.nome}</h1><p className="muted">SKU {initial.sku}{initial.categoria ? " · " + initial.categoria.nome : ""}{initial.ativo ? "" : " · Inativo"}</p></div><Link className="button-link secondary" href={"/estoque/" + initial.id}>Gerenciar estoque</Link></div><ProductTabs informacoes={<CatalogForm kind="produtos" initial={initial} categorias={categorias} soFormulario />} fotos={<ProductPhotos produtoId={id} nomeProduto={initial.nome} />} fiscal={<ProductComplement produtoId={id}/>} /></>; }

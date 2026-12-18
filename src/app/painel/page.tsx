import Link from "next/link";
import { redirect } from "next/navigation";
import {
  createCategoryAction,
  createProductAction,
  deleteCategoryAction,
  deleteProductAction,
  logoutAction,
  toggleProductAction,
  updateCategoryAction,
  updateEstablishmentAction,
  updateProductAction,
} from "@/app/actions";
import { getSession } from "@/lib/auth";
import { centsToInput, formatBRL } from "@/lib/format";
import { getAdminData } from "@/lib/store";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ salvo?: string; demo?: string }>;
}

const inputClass =
  "w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500";
const labelClass = "block text-xs font-semibold uppercase tracking-wide text-neutral-400";

export default async function PainelPage({ searchParams }: Props) {
  const session = await getSession();
  if (!session) redirect("/login");
  const isDemo = session.role === "demo";
  const data = await getAdminData(session.establishmentId);
  if (!data) redirect("/login");
  const { establishment, categories, products } = data;
  const { salvo, demo } = await searchParams;

  return (
    <main className="min-h-screen bg-neutral-950">
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold tracking-widest text-emerald-400">PAINEL DO DONO</p>
            <h1 className="mt-1 text-3xl font-black text-white">{establishment.name}</h1>
            <p className="mt-1 text-sm text-neutral-400">
              Cardápio público:{" "}
              <Link href={`/${establishment.slug}`} className="font-semibold text-emerald-400 hover:underline">
                /{establishment.slug}
              </Link>{" "}
              · {products.length} produtos · {categories.length} categorias
            </p>
          </div>
          <form action={logoutAction}>
            <button className="rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-neutral-200 hover:bg-neutral-800">
              Sair
            </button>
          </form>
        </header>

        {salvo && !isDemo && (
          <p className="mt-5 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300">
            Alterações salvas.
          </p>
        )}

        {isDemo && (
          <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            <p className="font-bold">Modo demonstração — somente leitura</p>
            <p className="mt-1">
              {demo === "leitura"
                ? "Essa alteração foi bloqueada: na demonstração nada é salvo. "
                : ""}
              Você está vendo o painel da loja de demonstração exatamente como o dono vê, mas os
              campos estão desabilitados e nenhuma alteração é gravada. A sessão dura 2 horas.
            </p>
          </div>
        )}

        <fieldset disabled={isDemo} className="m-0 min-w-0 border-0 p-0">

        <section className="mt-8 rounded-3xl border border-neutral-800 bg-neutral-900 p-5">
          <h2 className="text-lg font-bold text-white">Dados do estabelecimento</h2>
          <form action={updateEstablishmentAction} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Nome</label>
              <input name="name" defaultValue={establishment.name} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Link (slug)</label>
              <input name="slug" defaultValue={establishment.slug} className={inputClass} required />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Descrição</label>
              <textarea name="description" defaultValue={establishment.description} rows={2} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>WhatsApp (com DDI e DDD)</label>
              <input name="whatsapp" defaultValue={establishment.whatsapp} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Horários</label>
              <input name="hours" defaultValue={establishment.hours} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Endereço</label>
              <input name="address" defaultValue={establishment.address} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Foto de capa (URL)</label>
              <input name="coverUrl" defaultValue={establishment.coverUrl} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Taxa de entrega (R$)</label>
              <input name="deliveryFee" defaultValue={centsToInput(establishment.deliveryFeeCents)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Pedido mínimo (R$)</label>
              <input name="minOrder" defaultValue={centsToInput(establishment.minOrderCents)} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <button className="rounded-xl bg-emerald-500 px-5 py-2.5 font-bold text-neutral-950 hover:bg-emerald-400">
                Salvar dados
              </button>
            </div>
          </form>
        </section>

        <section className="mt-8 rounded-3xl border border-neutral-800 bg-neutral-900 p-5">
          <h2 className="text-lg font-bold text-white">Categorias</h2>
          <div className="mt-4 space-y-3">
            {categories.map((category) => {
              const count = products.filter((p) => p.categoryId === category.id).length;
              return (
                <div key={category.id} className="flex flex-wrap items-center gap-2">
                  <form action={updateCategoryAction} className="flex flex-1 items-center gap-2">
                    <input type="hidden" name="id" value={category.id} />
                    <input name="name" defaultValue={category.name} className={inputClass} />
                    <span className="shrink-0 text-xs text-neutral-500">
                      {count} {count === 1 ? "produto" : "produtos"}
                    </span>
                    <button className="shrink-0 rounded-lg bg-neutral-800 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-700">
                      Renomear
                    </button>
                  </form>
                  <form action={deleteCategoryAction}>
                    <input type="hidden" name="id" value={category.id} />
                    <button
                      disabled={count > 0}
                      title={count > 0 ? "Mova ou exclua os produtos antes" : "Excluir categoria"}
                      className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-300 enabled:hover:bg-red-500/20 disabled:opacity-40"
                    >
                      Excluir
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
          <form action={createCategoryAction} className="mt-4 flex gap-2">
            <input name="name" placeholder="Nova categoria (ex.: Combos)" className={inputClass} required />
            <button className="shrink-0 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-neutral-950 hover:bg-emerald-400">
              Adicionar
            </button>
          </form>
        </section>

        <section className="mt-8 rounded-3xl border border-neutral-800 bg-neutral-900 p-5">
          <h2 className="text-lg font-bold text-white">Novo produto</h2>
          <form action={createProductAction} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Nome</label>
              <input name="name" className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Categoria</label>
              <select name="categoryId" className={inputClass} required>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Descrição</label>
              <textarea name="description" rows={2} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Preço (R$)</label>
              <input name="price" placeholder="29,90" className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Foto (URL)</label>
              <input name="imageUrl" placeholder="https://..." className={inputClass} />
            </div>
            <label className="flex items-center gap-2 text-sm text-neutral-300">
              <input type="checkbox" name="available" defaultChecked className="h-4 w-4 accent-emerald-500" />
              Disponível
            </label>
            <label className="flex items-center gap-2 text-sm text-neutral-300">
              <input type="checkbox" name="featured" className="h-4 w-4 accent-emerald-500" />
              Destaque
            </label>
            <div className="sm:col-span-2">
              <button className="rounded-xl bg-emerald-500 px-5 py-2.5 font-bold text-neutral-950 hover:bg-emerald-400">
                Adicionar produto
              </button>
            </div>
          </form>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-bold text-white">Produtos</h2>
          <div className="mt-4 space-y-4">
            {categories.map((category) => {
              const items = products.filter((p) => p.categoryId === category.id);
              if (items.length === 0) return null;
              return (
                <div key={category.id}>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-neutral-400">{category.name}</h3>
                  <div className="mt-3 space-y-3">
                    {items.map((product) => (
                      <article key={product.id} className="rounded-3xl border border-neutral-800 bg-neutral-900 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {product.imageUrl && (
                              <img src={product.imageUrl} alt={product.name} className="h-14 w-14 rounded-xl object-cover" />
                            )}
                            <div>
                              <p className="font-bold text-white">{product.name}</p>
                              <p className="text-sm text-emerald-400">{formatBRL(product.priceCents)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${product.available ? "bg-emerald-500/15 text-emerald-300" : "bg-neutral-800 text-neutral-400"}`}
                            >
                              {product.available ? "Disponível" : "Indisponível"}
                            </span>
                            <form action={toggleProductAction}>
                              <input type="hidden" name="id" value={product.id} />
                              <button className="rounded-lg bg-neutral-800 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-700">
                                {product.available ? "Pausar" : "Ativar"}
                              </button>
                            </form>
                            <form action={deleteProductAction}>
                              <input type="hidden" name="id" value={product.id} />
                              <button className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/20">
                                Excluir
                              </button>
                            </form>
                          </div>
                        </div>
                        <details className="mt-3">
                          <summary className="cursor-pointer text-sm font-semibold text-neutral-300">Editar produto</summary>
                          <form action={updateProductAction} className="mt-3 grid gap-4 sm:grid-cols-2">
                            <input type="hidden" name="id" value={product.id} />
                            <div>
                              <label className={labelClass}>Nome</label>
                              <input name="name" defaultValue={product.name} className={inputClass} required />
                            </div>
                            <div>
                              <label className={labelClass}>Categoria</label>
                              <select name="categoryId" defaultValue={product.categoryId} className={inputClass}>
                                {categories.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelClass}>Descrição</label>
                              <textarea name="description" defaultValue={product.description} rows={2} className={inputClass} />
                            </div>
                            <div>
                              <label className={labelClass}>Preço (R$)</label>
                              <input name="price" defaultValue={centsToInput(product.priceCents)} className={inputClass} required />
                            </div>
                            <div>
                              <label className={labelClass}>Foto (URL)</label>
                              <input name="imageUrl" defaultValue={product.imageUrl} className={inputClass} />
                            </div>
                            <label className="flex items-center gap-2 text-sm text-neutral-300">
                              <input type="checkbox" name="available" defaultChecked={product.available} className="h-4 w-4 accent-emerald-500" />
                              Disponível
                            </label>
                            <label className="flex items-center gap-2 text-sm text-neutral-300">
                              <input type="checkbox" name="featured" defaultChecked={product.featured} className="h-4 w-4 accent-emerald-500" />
                              Destaque
                            </label>
                            <div className="sm:col-span-2">
                              <button className="rounded-xl bg-emerald-500 px-5 py-2.5 font-bold text-neutral-950 hover:bg-emerald-400">
                                Salvar produto
                              </button>
                            </div>
                          </form>
                        </details>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        </fieldset>
      </div>
    </main>
  );
}

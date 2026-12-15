"use client";

import { useEffect, useMemo, useState } from "react";
import { formatBRL, onlyDigits } from "@/lib/format";
import type { Category, Establishment, Product } from "@/lib/types";

interface CartItem {
  productId: string;
  quantity: number;
  note: string;
}

interface Props {
  establishment: Omit<Establishment, "ownerEmail" | "ownerPasswordHash">;
  categories: Category[];
  products: Product[];
}

export default function MenuClient({ establishment, categories, products }: Props) {
  const storageKey = `cardapio-cart-${establishment.slug}`;
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [fulfillment, setFulfillment] = useState<"entrega" | "retirada">("entrega");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("Pix");
  const [orderNote, setOrderNote] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setCart(JSON.parse(raw) as CartItem[]);
    } catch {
      setCart([]);
    }
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  }, [cart, storageKey]);

  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const cartLines = cart
    .map((item) => ({ item, product: productById.get(item.productId) }))
    .filter((line): line is { item: CartItem; product: Product } => Boolean(line.product));

  const subtotal = cartLines.reduce(
    (sum, line) => sum + line.product.priceCents * line.item.quantity,
    0,
  );
  const deliveryFee = fulfillment === "entrega" ? establishment.deliveryFeeCents : 0;
  const total = subtotal + deliveryFee;
  const itemCount = cartLines.reduce((sum, line) => sum + line.item.quantity, 0);
  const belowMinimum = subtotal > 0 && subtotal < establishment.minOrderCents;

  function addToCart(productId: string) {
    setCart((current) => {
      const existing = current.find((i) => i.productId === productId);
      if (existing) {
        return current.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...current, { productId, quantity: 1, note: "" }];
    });
  }

  function changeQuantity(productId: string, delta: number) {
    setCart((current) =>
      current
        .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    );
  }

  function changeNote(productId: string, note: string) {
    setCart((current) => current.map((i) => (i.productId === productId ? { ...i, note } : i)));
  }

  function quantityOf(productId: string): number {
    return cart.find((i) => i.productId === productId)?.quantity ?? 0;
  }

  function checkoutUrl(): string {
    const lines: string[] = [];
    lines.push(`Olá, ${establishment.name}! Quero fazer um pedido pelo cardápio digital:`);
    lines.push("");
    for (const { item, product } of cartLines) {
      lines.push(
        `${item.quantity}x ${product.name} - ${formatBRL(product.priceCents * item.quantity)}`,
      );
      if (item.note.trim()) lines.push(`   Obs: ${item.note.trim()}`);
    }
    lines.push("");
    lines.push(`Subtotal: ${formatBRL(subtotal)}`);
    if (fulfillment === "entrega") lines.push(`Taxa de entrega: ${formatBRL(deliveryFee)}`);
    lines.push(`Total: ${formatBRL(total)}`);
    lines.push("");
    if (customerName.trim()) lines.push(`Nome: ${customerName.trim()}`);
    lines.push(fulfillment === "entrega" ? "Entrega" : "Retirada no local");
    if (fulfillment === "entrega" && address.trim()) lines.push(`Endereço: ${address.trim()}`);
    lines.push(`Pagamento: ${payment}`);
    if (orderNote.trim()) lines.push(`Observação: ${orderNote.trim()}`);
    const phone = onlyDigits(establishment.whatsapp);
    return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  const visibleCategories = categories
    .map((category) => ({
      category,
      items: products.filter(
        (p) =>
          p.categoryId === category.id &&
          (p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase())),
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32">
      <div className="sticky top-0 z-20 -mx-4 bg-neutral-950/90 px-4 py-3 backdrop-blur">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar no cardápio..."
          className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
        />
        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <a
              key={category.id}
              href={`#cat-${category.id}`}
              className="shrink-0 rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-neutral-800"
            >
              {category.name}
            </a>
          ))}
        </nav>
      </div>

      {visibleCategories.length === 0 && (
        <p className="py-16 text-center text-neutral-400">Nenhum item encontrado.</p>
      )}

      {visibleCategories.map(({ category, items }) => (
        <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-36 pt-8">
          <h2 className="text-xl font-bold text-white">{category.name}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {items.map((product) => {
              const quantity = quantityOf(product.id);
              return (
                <article
                  key={product.id}
                  className="flex gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-3"
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-24 w-24 shrink-0 rounded-xl object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-neutral-800 text-2xl">
                      🍽️
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-white">{product.name}</h3>
                      {product.featured && (
                        <span className="shrink-0 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-neutral-950">
                          Destaque
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-neutral-400">{product.description}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="font-bold text-emerald-400">{formatBRL(product.priceCents)}</span>
                      {!product.available ? (
                        <span className="rounded-full bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-400">
                          Indisponível
                        </span>
                      ) : quantity === 0 ? (
                        <button
                          onClick={() => addToCart(product.id)}
                          className="rounded-full bg-emerald-500 px-4 py-1.5 text-sm font-bold text-neutral-950 hover:bg-emerald-400"
                        >
                          Adicionar
                        </button>
                      ) : (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => changeQuantity(product.id, -1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-800 text-lg text-white"
                            aria-label={`Diminuir ${product.name}`}
                          >
                            −
                          </button>
                          <span className="min-w-4 text-center font-bold text-white">{quantity}</span>
                          <button
                            onClick={() => changeQuantity(product.id, 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-lg font-bold text-neutral-950"
                            aria-label={`Aumentar ${product.name}`}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      {itemCount > 0 && !cartOpen && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-3xl items-center justify-between rounded-2xl bg-emerald-500 px-5 py-4 font-bold text-neutral-950 shadow-2xl hover:bg-emerald-400"
        >
          <span>
            Ver carrinho ({itemCount} {itemCount === 1 ? "item" : "itens"})
          </span>
          <span>{formatBRL(subtotal)}</span>
        </button>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/70 sm:items-center sm:justify-center">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-neutral-950 p-5 sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Seu pedido</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-neutral-900 px-3 py-1.5 text-sm text-neutral-300"
              >
                Fechar
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {cartLines.map(({ item, product }) => (
                <div key={product.id} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{product.name}</p>
                      <p className="text-sm text-emerald-400">
                        {formatBRL(product.priceCents * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => changeQuantity(product.id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-800 text-lg text-white"
                      >
                        −
                      </button>
                      <span className="min-w-4 text-center font-bold text-white">{item.quantity}</span>
                      <button
                        onClick={() => changeQuantity(product.id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-lg font-bold text-neutral-950"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    value={item.note}
                    onChange={(event) => changeNote(product.id, event.target.value)}
                    placeholder="Observação (ex.: sem cebola)"
                    className="mt-3 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
                  />
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3">
              <input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Seu nome"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setFulfillment("entrega")}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold ${fulfillment === "entrega" ? "bg-emerald-500 text-neutral-950" : "bg-neutral-900 text-neutral-300"}`}
                >
                  Entrega
                </button>
                <button
                  onClick={() => setFulfillment("retirada")}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold ${fulfillment === "retirada" ? "bg-emerald-500 text-neutral-950" : "bg-neutral-900 text-neutral-300"}`}
                >
                  Retirada
                </button>
              </div>
              {fulfillment === "entrega" && (
                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Endereço de entrega (rua, número, bairro)"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
                />
              )}
              <select
                value={payment}
                onChange={(event) => setPayment(event.target.value)}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
              >
                <option>Pix</option>
                <option>Cartão na entrega</option>
                <option>Dinheiro</option>
              </select>
              <textarea
                value={orderNote}
                onChange={(event) => setOrderNote(event.target.value)}
                placeholder="Observação do pedido (opcional)"
                rows={2}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
              />
            </div>

            <dl className="mt-5 space-y-1 text-sm">
              <div className="flex justify-between text-neutral-300">
                <dt>Subtotal</dt>
                <dd>{formatBRL(subtotal)}</dd>
              </div>
              {fulfillment === "entrega" && (
                <div className="flex justify-between text-neutral-300">
                  <dt>Taxa de entrega</dt>
                  <dd>{formatBRL(deliveryFee)}</dd>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base font-bold text-white">
                <dt>Total</dt>
                <dd>{formatBRL(total)}</dd>
              </div>
            </dl>

            {belowMinimum && (
              <p className="mt-3 rounded-xl bg-amber-400/10 px-4 py-3 text-sm text-amber-300">
                Pedido mínimo de {formatBRL(establishment.minOrderCents)}. Faltam{" "}
                {formatBRL(establishment.minOrderCents - subtotal)}.
              </p>
            )}

            <a
              href={belowMinimum || cartLines.length === 0 ? undefined : checkoutUrl()}
              target="_blank"
              rel="noreferrer"
              aria-disabled={belowMinimum || cartLines.length === 0}
              className={`mt-5 block rounded-2xl px-5 py-4 text-center font-bold ${belowMinimum || cartLines.length === 0 ? "pointer-events-none bg-neutral-800 text-neutral-500" : "bg-emerald-500 text-neutral-950 hover:bg-emerald-400"}`}
            >
              Finalizar pedido no WhatsApp
            </a>
            <p className="mt-3 text-center text-xs text-neutral-500">
              Você será redirecionado ao WhatsApp do estabelecimento com o pedido já formatado.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

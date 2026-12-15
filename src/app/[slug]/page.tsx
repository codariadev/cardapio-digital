import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MenuClient from "@/components/MenuClient";
import { formatBRL } from "@/lib/format";
import { getMenuBySlug } from "@/lib/store";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const menu = await getMenuBySlug(slug);
  if (!menu) return { title: "Cardápio não encontrado" };
  return {
    title: `${menu.establishment.name} | Cardápio Digital`,
    description: menu.establishment.description,
  };
}

export default async function MenuPage({ params }: Props) {
  const { slug } = await params;
  const menu = await getMenuBySlug(slug);
  if (!menu) notFound();
  const { establishment, categories, products } = menu;
  const { ownerEmail: _ownerEmail, ownerPasswordHash: _ownerPasswordHash, ...publicEstablishment } =
    establishment;
  void _ownerEmail;
  void _ownerPasswordHash;

  return (
    <main className="min-h-screen bg-neutral-950">
      <header className="relative">
        {establishment.coverUrl && (
          <img
            src={establishment.coverUrl}
            alt={establishment.name}
            className="h-52 w-full object-cover sm:h-64"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-3xl px-4 pb-5">
          <h1 className="text-3xl font-black text-white sm:text-4xl">{establishment.name}</h1>
          <p className="mt-1 max-w-xl text-sm text-neutral-300">{establishment.description}</p>
        </div>
      </header>
      <div className="mx-auto w-full max-w-3xl px-4 pt-4">
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-400">
          {establishment.hours && <span>🕐 {establishment.hours}</span>}
          {establishment.address && <span>📍 {establishment.address}</span>}
          <span>🛵 Entrega {formatBRL(establishment.deliveryFeeCents)}</span>
          {establishment.minOrderCents > 0 && (
            <span>Pedido mínimo {formatBRL(establishment.minOrderCents)}</span>
          )}
        </div>
      </div>
      <MenuClient establishment={publicEstablishment} categories={categories} products={products} />
      <footer className="mx-auto w-full max-w-3xl px-4 pb-10 text-center text-xs text-neutral-600">
        Cardápio digital de {establishment.name} · Pedidos pelo WhatsApp
      </footer>
    </main>
  );
}

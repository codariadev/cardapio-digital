import Link from "next/link";
import { demoLoginAction } from "@/app/actions";
import { isDemoLoginEnabled } from "@/lib/auth";
import { listEstablishments } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const establishments = await listEstablishments();
  const demoEnabled = isDemoLoginEnabled();
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16">
      <p className="text-sm font-bold tracking-widest text-emerald-400">CARDÁPIO DIGITAL</p>
      <h1 className="mt-2 text-4xl font-black text-white">Peça pelo cardápio, finalize no WhatsApp</h1>
      <p className="mt-4 max-w-xl text-neutral-400">
        Cada estabelecimento tem seu link próprio, pronto para virar QR code na mesa, no balcão ou
        no Instagram. Escolha um cardápio para ver a demonstração.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {establishments.map((establishment) => (
          <Link
            key={establishment.id}
            href={`/${establishment.slug}`}
            className="overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 transition hover:border-emerald-500"
          >
            {establishment.coverUrl && (
              <img
                src={establishment.coverUrl}
                alt={establishment.name}
                className="h-40 w-full object-cover"
              />
            )}
            <div className="p-5">
              <h2 className="text-xl font-bold text-white">{establishment.name}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-neutral-400">{establishment.description}</p>
              <p className="mt-3 text-sm font-semibold text-emerald-400">Ver cardápio →</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-4">
        <p className="text-sm text-neutral-500">
          É dono de um estabelecimento?{" "}
          <Link href="/login" className="font-semibold text-emerald-400 hover:underline">
            Acesse o painel
          </Link>
        </p>
        {demoEnabled && (
          <form action={demoLoginAction}>
            <button className="rounded-xl border border-emerald-500/60 px-4 py-2.5 text-sm font-bold text-emerald-300 hover:bg-emerald-500/10">
              Entrar como demonstração
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

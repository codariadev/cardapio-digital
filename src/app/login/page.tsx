import Link from "next/link";
import { loginAction } from "@/app/actions";

interface Props {
  searchParams: Promise<{ erro?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const { erro } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-sm rounded-3xl border border-neutral-800 bg-neutral-900 p-6">
        <p className="text-sm font-bold tracking-widest text-emerald-400">CARDÁPIO DIGITAL</p>
        <h1 className="mt-2 text-2xl font-black text-white">Painel do dono</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Entre para editar produtos, preços e dados do estabelecimento.
        </p>
        {erro && (
          <p className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">
            E-mail ou senha incorretos.
          </p>
        )}
        <form action={loginAction} className="mt-5 space-y-3">
          <input
            name="email"
            type="email"
            required
            placeholder="E-mail"
            className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
          />
          <input
            name="password"
            type="password"
            required
            placeholder="Senha"
            className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
          />
          <button className="w-full rounded-xl bg-emerald-500 px-4 py-3 font-bold text-neutral-950 hover:bg-emerald-400">
            Entrar
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-neutral-500">
          <Link href="/" className="hover:text-emerald-400">
            ← Voltar aos cardápios
          </Link>
        </p>
      </div>
    </main>
  );
}

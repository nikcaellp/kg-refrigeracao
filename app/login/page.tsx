import { entrar } from "./actions";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export const instant = false;
type Props = {
  searchParams: Promise<{ erro?: string }>;
};

export default async function Login({ searchParams }: Props) {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();

  if (data?.claims) {
    redirect("/");
  }

  const params = await searchParams;

  let mensagem = "";

  if (params.erro === "credenciais") {
    mensagem = "E-mail ou senha incorretos.";
  } else if (params.erro === "preencha") {
    mensagem = "Preencha o e-mail e a senha.";
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            KG Refrigeração
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Acesse o sistema de gerenciamento
          </p>
        </div>

        <form action={entrar} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              E-mail
            </label>

            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <label
              htmlFor="senha"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Senha
            </label>

            <input
              id="senha"
              name="senha"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              placeholder="Digite sua senha"
            />
          </div>

          {mensagem && (
            <p className="text-sm text-red-600" role="alert">
              {mensagem}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-700 px-4 py-3 font-medium text-white transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Entrar
          </button>
        </form>
      </section>
    </main>
  );
}

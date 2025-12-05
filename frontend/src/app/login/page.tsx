"use client";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors([]);
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(6),
    });
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((issue) => issue.message));
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Credenciais inválidas");
      const me = await fetch(`${API_URL}/auth/me`, { credentials: "include" });
      const info = await me.json();
      const role = info?.user?.role;
      if (role === "ADMIN") router.push("/admin");
      else if (role === "PROFESSOR") router.push("/professor");
      else router.push("/aluno");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro inesperado";
      alert(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-zinc-100 dark:from-black dark:to-zinc-900">
      <header className="sticky top-0 z-10 backdrop-blur border-b border-zinc-200/60 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold tracking-tight">
            EducaX
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-md px-6 py-14">
        <h1 className="text-2xl font-semibold">Entrar</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Acesse sua conta para gerenciar cursos e certificados.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label className="text-sm">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-zinc-900"
              placeholder="seu@email.com"
            />
          </div>
          <div>
            <label className="text-sm">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-zinc-900"
              placeholder="••••••••"
            />
          </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-black text-white px-6 py-3 text-sm hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-200 dark:text-black dark:hover:bg-white"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
        </form>

        {errors.length > 0 && (
          <ul className="mt-4 text-sm text-red-600">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        )}

        <p className="mt-6 text-xs text-zinc-600 dark:text-zinc-400">
          Ainda não tem conta? <Link href="/register" className="underline">Criar conta</Link>
        </p>
      </main>
  </div>
  );
}

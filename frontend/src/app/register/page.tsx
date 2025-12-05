"use client";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setErrors([]);
    const schema = z.object({
      name: z.string().min(2, "Nome muito curto"),
      email: z.string().email("Email inválido"),
      password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
    });
    const parsed = schema.safeParse({ name, email, password });
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((issue) => issue.message));
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Erro ao registrar");
      setMessage("Cadastro realizado! Você já pode entrar.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro inesperado";
      setMessage(msg);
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
        <h1 className="text-2xl font-semibold">Criar conta</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          O cadastro cria um perfil de aluno. Professores e admins são criados pelo Admin.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label className="text-sm">Nome</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-zinc-900"
              placeholder="Seu nome"
            />
          </div>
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
            {loading ? "Registrando..." : "Criar conta"}
          </button>
        </form>

        {errors.length > 0 && (
          <ul className="mt-4 text-sm text-red-600">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        )}

        {message && (
          <p className="mt-4 text-sm text-zinc-700 dark:text-zinc-300">{message}</p>
        )}

        <p className="mt-6 text-xs text-zinc-600 dark:text-zinc-400">
          Já tem conta? <Link href="/login" className="underline">Entrar</Link>
        </p>
      </main>
    </div>
  );
}

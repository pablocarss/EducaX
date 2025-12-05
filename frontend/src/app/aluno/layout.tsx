"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function AlunoLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [name, setName] = useState<string>("");
  useEffect(() => {
    fetch(`${API_URL}/auth/me`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setName(d?.user?.name || ""))
      .catch(() => setName(""));
  }, []);
  async function onLogout() {
    await fetch(`${API_URL}/auth/logout`, { method: "POST", credentials: "include" });
    router.push("/");
  }
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center gap-6">
          <Link href="/aluno" className="font-semibold">Aluno</Link>
          <Link href="/aluno/profile">Meu Perfil</Link>
          <Link href="/aluno/courses">Meus Cursos</Link>
          <Link href="/aluno/certificates">Meus Certificados</Link>
          <div className="ml-auto flex items-center gap-3">
            <Avatar>
              <AvatarImage src="/educax-logo.svg" alt="avatar" />
              <AvatarFallback>{name ? name[0] : "U"}</AvatarFallback>
            </Avatar>
            {name && <span>Olá, {name}!</span>}
            <Button variant="outline" onClick={onLogout}>Sair</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ProfessorPortal() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    fetch(`${API_URL}/portal/professor`, { credentials: "include" })
      .then((r) => setAuthorized(r.ok))
      .catch(() => setAuthorized(false));
    fetch(`${API_URL}/auth/me`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setName(d?.user?.name || ""))
      .catch(() => setName(""));
  }, []);

  if (authorized === null) return <p className="p-6">Verificando acesso...</p>;
  if (!authorized) return <p className="p-6">Sem permissão (requer PROFESSOR).</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Portal Professor</h1>
      {name && <p className="mt-1">Olá, {name}!</p>}
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Criação e gestão de cursos, módulos e aulas.</p>
    </div>
  );
}

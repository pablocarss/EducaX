"use client";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function AlunoPortal() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/portal/aluno`, { credentials: "include" })
      .then((r) => setAuthorized(r.ok))
      .catch(() => setAuthorized(false));
  }, []);

  if (authorized === null) return <p className="p-6">Verificando acesso...</p>;
  if (!authorized) return <p className="p-6">Sem permissão (requer ALUNO).</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Portal Aluno</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Meus cursos, aulas e certificados.</p>
    </div>
  );
}


"use client";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function CertificateValidator() {
  const [hash, setHash] = useState("");
  const [result, setResult] = useState<null | { valid: boolean; id?: string }>(null);
  const [loading, setLoading] = useState(false);

  async function onValidate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/certificates/validate/${encodeURIComponent(hash)}`);
      const data = await res.json();
      setResult({ valid: !!data.valid, id: data.certificateId });
    } catch {
      setResult({ valid: false });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border p-6 bg-white dark:bg-zinc-900">
      <h3 className="text-lg font-semibold">Valide seu Certificado</h3>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
        Informe o hash único do certificado para validar a autenticidade.
      </p>
      <form onSubmit={onValidate} className="mt-4 flex gap-2">
        <input
          value={hash}
          onChange={(e) => setHash(e.target.value)}
          placeholder="Ex.: a1b2c3d4..."
          className="flex-1 rounded-lg border px-3 py-2 bg-white dark:bg-zinc-900"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-black text-white px-4 py-2 text-sm hover:bg-zinc-800 dark:bg-zinc-200 dark:text-black dark:hover:bg-white"
        >
          {loading ? "Validando..." : "Validar"}
        </button>
      </form>
      {result !== null && (
        <p className={`mt-3 text-sm ${result.valid ? "text-green-600" : "text-red-600"}`}>
          {result.valid ? "Certificado válido" : "Hash não encontrado"}
        </p>
      )}
    </div>
  );
}


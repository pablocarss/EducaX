"use client";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type CertificateItem = { id: string; hash: string; enrollment: { course: { title: string } } };
export default function CertificatesPage() {
  const [items, setItems] = useState<CertificateItem[]>([]);
  useEffect(() => {
    fetch(`${API_URL}/student/certificates`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setItems(d?.certificates || []));
  }, []);
  return (
    <div>
      <h2 className="text-xl font-semibold">Meus Certificados</h2>
      <div className="mt-4 grid md:grid-cols-2 gap-4">
        {items.map((c: CertificateItem) => (
          <div key={c.id} className="rounded-2xl border p-4">
            <div className="font-medium">{c.enrollment.course.title}</div>
            <div className="text-sm text-zinc-600">Hash: {c.hash}</div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm">Nenhum certificado emitido.</p>}
      </div>
    </div>
  );
}

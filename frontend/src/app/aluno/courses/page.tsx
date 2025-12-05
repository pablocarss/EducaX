"use client";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type EnrollmentItem = { id: string; course: { title: string; description: string } };
export default function CoursesPage() {
  const [items, setItems] = useState<EnrollmentItem[]>([]);
  useEffect(() => {
    fetch(`${API_URL}/student/courses`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setItems(d?.enrollments || []));
  }, []);
  return (
    <div>
      <h2 className="text-xl font-semibold">Meus Cursos</h2>
      <div className="mt-4 grid md:grid-cols-2 gap-4">
        {items.map((en: EnrollmentItem) => (
          <div key={en.id} className="rounded-2xl border p-4">
            <div className="font-medium">{en.course.title}</div>
            <div className="text-sm text-zinc-600">{en.course.description}</div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm">Nenhum curso inscrito.</p>}
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", avatarBase64: "", cpf: "", address: "" });

  useEffect(() => {
    fetch(`${API_URL}/student/profile`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        const u = d?.user || {};
        setForm({ name: u.name || "", avatarBase64: u.avatarBytes || "", cpf: u.cpf || "", address: u.address || "" });
      })
      .finally(() => setLoading(false));
  }, []);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch(`${API_URL}/student/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
      credentials: "include",
    });
    if (res.ok) setMsg("Perfil atualizado"); else setMsg("Falha ao atualizar");
  }

  async function onChangePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const currentPassword = String(fd.get("currentPassword") || "");
    const newPassword = String(fd.get("newPassword") || "");
    const res = await fetch(`${API_URL}/student/password`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
      credentials: "include",
    });
    setMsg(res.ok ? "Senha alterada" : "Falha ao alterar senha");
    e.currentTarget.reset();
  }

  if (loading) return <p>Carregando...</p>;

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <form onSubmit={onSave} className="space-y-4">
        <h2 className="text-xl font-semibold">Meu Perfil</h2>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={form.avatarBase64?`data:image/*;base64,${form.avatarBase64}`:undefined} alt="avatar" />
            <AvatarFallback>{form.name ? form.name[0] : "U"}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Label>Foto</Label>
            <Input type="file" accept="image/*" onChange={(e)=>{const f=e.target.files?.[0]; if(!f) return; const reader=new FileReader(); reader.onload=()=>{const res=String(reader.result||""); const base64=res.includes(",")?res.split(",")[1]:res; setForm({...form, avatarBase64: base64});}; reader.readAsDataURL(f);}} />
          </div>
        </div>
        <div>
          <Label>Nome completo</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <Label>CPF</Label>
          <Input value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} placeholder="000.000.000-00" />
        </div>
        <div>
          <Label>Endereço</Label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <Button type="submit">Salvar</Button>
      </form>

      <form onSubmit={onChangePassword} className="space-y-4">
        <h2 className="text-xl font-semibold">Trocar senha</h2>
        <div>
          <Label>Senha atual</Label>
          <Input type="password" name="currentPassword" />
        </div>
        <div>
          <Label>Nova senha</Label>
          <Input type="password" name="newPassword" />
        </div>
        <Button type="submit">Alterar</Button>
      </form>

      {msg && <p className="md:col-span-2 text-sm text-zinc-700">{msg}</p>}
    </div>
  );
}

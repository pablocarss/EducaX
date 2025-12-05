"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
type Role = "ALUNO" | "PROFESSOR" | "ADMIN";
type Course = { id: string; title: string; description: string; modules?: { id: string; title: string; order: number; lessons?: { id: string; title?: string; videoProvider: Provider; videoId: string; durationSeconds: number; supportMaterialUrl?: string | null }[] }[] };
type ModuleItem = { id: string; title: string; order: number };
type LessonItem = { id: string; title: string; videoProvider: Provider; videoId: string; supportMaterialUrl?: string | null; durationSeconds: number };
type UserItem = { id: string; name: string; email: string; role: Role };
type Provider = "YOUTUBE" | "VIMEO";

export default function AdminPortal() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [name, setName] = useState<string>("");
  const [view, setView] = useState<"overview" | "courses" | "users" | "settings">("overview");

  useEffect(() => {
    fetch(`${API_URL}/portal/admin`, { credentials: "include" })
      .then((r) => setAuthorized(r.ok))
      .catch(() => setAuthorized(false));
    fetch(`${API_URL}/auth/me`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setName(d?.user?.name || ""))
      .catch(() => setName(""));
  }, []);

  if (authorized === null) return <p className="p-6">Verificando acesso...</p>;
  if (!authorized) return <p className="p-6">Sem permissão (requer ADMIN).</p>;

  return (
    <div className="mx-auto max-w-6xl px-6 py-6">
      <h1 className="text-2xl font-semibold">Portal Admin</h1>
      {name && <p className="mt-1 text-zinc-700 dark:text-zinc-300">Olá, {name}!</p>}
      <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">Gestão de usuários, templates e cursos.</p>

      <div className="mt-6 flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-2 py-1">
        <Button variant={view==='overview'?undefined:'outline'} onClick={()=>setView('overview')}>Visão Geral</Button>
        <Button variant={view==='courses'?undefined:'outline'} onClick={()=>setView('courses')}>Cursos</Button>
        <Button variant={view==='users'?undefined:'outline'} onClick={()=>setView('users')}>Usuários</Button>
        <Button variant={view==='settings'?undefined:'outline'} onClick={()=>setView('settings')}>Configurações</Button>
        <Button className="ml-auto" onClick={()=>setView('courses')}>+ Criar Curso</Button>
      </div>

      {view === 'overview' && <OverviewAdmin onCreateCourse={()=>setView('courses')} />}
      {view === 'courses' && <CoursesAdmin onFinish={()=>setView('courses')} />}
      {view === 'users' && <UsersAdmin />}
      {view === 'settings' && <SettingsAdmin />}
    </div>
  );
}

function OverviewAdmin({onCreateCourse}:{onCreateCourse:()=>void}){
  const [counts,setCounts]=useState({alunos:0,professores:0,cursos:0});
  useEffect(()=>{const id=setTimeout(()=>{(async()=>{const u=await fetch(`${API_URL}/admin/users`,{credentials:'include'}).then(r=>r.json()); const c=await fetch(`${API_URL}/admin/courses`,{credentials:'include'}).then(r=>r.json()); const users:(UserItem[])=(u.users||[]); const cursos:(Course[])=(c.courses||[]); setCounts({alunos:users.filter(x=>x.role==='ALUNO').length,professores:users.filter(x=>x.role==='PROFESSOR').length,cursos:cursos.length});})();},0);return ()=>clearTimeout(id);},[]);
  return (
    <div className="mt-6 space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <div className="p-4">
            <div className="text-sm text-zinc-600">Alunos</div>
            <div className="mt-1 text-2xl font-semibold">{counts.alunos}</div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <div className="text-sm text-zinc-600">Professores</div>
            <div className="mt-1 text-2xl font-semibold">{counts.professores}</div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <div className="text-sm text-zinc-600">Cursos</div>
            <div className="mt-1 text-2xl font-semibold">{counts.cursos}</div>
          </div>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gerenciar Cursos</CardTitle>
        </CardHeader>
        <div className="p-12 flex flex-col items-center justify-center text-center">
          <div className="text-sm text-zinc-600">Visualize e edite seus cursos</div>
          <div className="mt-8 text-zinc-500">Crie seu primeiro curso para começar</div>
          <Button className="mt-4" onClick={onCreateCourse}>+ Criar Curso</Button>
        </div>
      </Card>
    </div>
  );
}

function CoursesAdmin({onFinish}:{onFinish:()=>void}){
  const [list,setList]=useState<Course[]>([]);
  const [wizardOpen,setWizardOpen]=useState(false);
  const [step,setStep]=useState<1|2>(1);
  const [createdCourseId,setCreatedCourseId]=useState<string>("");
  const [form,setForm]=useState({title:"",description:"",targetAudience:"",price:0,workloadHours:0,imageBase64:"",certificateTemplateBase64:""});
  const [moduleForm,setModuleForm]=useState({title:"",order:0});
  const [modules,setModules]=useState<ModuleItem[]>([]);
  const [selectedModuleId,setSelectedModuleId]=useState<string>("");
  const [lessonForm,setLessonForm]=useState({title:"",videoUrl:"",videoProvider:"YOUTUBE",videoId:"",durationSeconds:0,supportMaterialUrl:""});
  const [lessonsByModule,setLessonsByModule]=useState<Record<string,LessonItem[]>>({});
  const [quizLessonId,setQuizLessonId]=useState<string>("");
  const [quiz,setQuiz]=useState({question:"",optionA:"",optionB:"",optionC:"",optionD:"",answerIndex:0,passScore:70});
  const [priceInput,setPriceInput]=useState("");
  const [workloadInput,setWorkloadInput]=useState("");
  const [creating,setCreating]=useState(false);
  const [error,setError]=useState("");
  const [contentTab,setContentTab]=useState<"modules"|"lessons"|"quizzes">("modules");
  const [detectingDuration,setDetectingDuration]=useState(false);
  useEffect(()=>{if(!selectedModuleId && modules.length>0){setSelectedModuleId(modules[0].id);}},[modules,selectedModuleId]);
  useEffect(()=>{
    const v=lessonForm.videoUrl;
    const p=parseVideoUrl(v);
    if(p.provider && p.id){
      setLessonForm(prev=>({...prev,videoProvider:p.provider!,videoId:p.id!}));
      setDetectingDuration(true);
      void detectVideoDuration(v,p.provider!).then((sec)=>{
        if(typeof sec==='number' && sec>0){
          setLessonForm(prev=>({...prev,durationSeconds:sec}));
        }
      }).finally(()=>setDetectingDuration(false));
    }
  },[lessonForm.videoUrl]);

  async function load(){
    const r=await fetch(`${API_URL}/admin/courses`,{credentials:'include'});
    const d=await r.json();setList(d.courses||[]);
  }
  useEffect(()=>{const id=setTimeout(()=>{void load();},0);return ()=>clearTimeout(id);},[]);

  async function startCourse(e:React.FormEvent){
    e.preventDefault();
    setError("");
    if (form.title.trim().length < 2 || form.description.trim().length < 2 || form.targetAudience.trim().length < 2) {
      setError("Preencha todos os campos obrigatórios");
      return;
    }
    setCreating(true);
    try{
      const payload={
        title: form.title,
        description: form.description,
        targetAudience: form.targetAudience,
        price: form.price,
        workloadHours: form.workloadHours,
        imageBase64: form.imageBase64 || undefined,
      };
      const r=await fetch(`${API_URL}/admin/courses`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(payload)});
      if(!r.ok){
        const d=await r.json().catch(()=>({error:"Erro ao criar curso"}));
        setError(d?.error || "Erro ao criar curso");
        return;
      }
      const d=await r.json();
      setCreatedCourseId(d.course.id);
      setStep(2);
    } catch {
      setError("Falha de rede ao criar curso");
    } finally {
      setCreating(false);
    }
  }

  async function addModule(e:React.FormEvent){
    e.preventDefault();
    if(!createdCourseId) return;
    const r=await fetch(`${API_URL}/admin/courses/${createdCourseId}/modules`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(moduleForm)});
    if(r.ok){
      const d=await r.json();
      setModules([...modules,d.module]);
      setModuleForm({title:"",order:moduleForm.order+1});
    }
  }

  async function addLesson(e:React.FormEvent){
    e.preventDefault();
    if(!selectedModuleId) return;
    const p=parseVideoUrl(lessonForm.videoUrl);
    if(!p.provider || !p.id){
      setError("URL de vídeo inválida (YouTube ou Vimeo)");
      return;
    }
    const payload={
      title:lessonForm.title,
      videoProvider:p.provider,
      videoId:p.id,
      durationSeconds:lessonForm.durationSeconds,
      supportMaterialUrl:lessonForm.supportMaterialUrl||undefined,
    };
    const r=await fetch(`${API_URL}/admin/modules/${selectedModuleId}/lessons`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(payload)});
    if(r.ok){
      const d=await r.json();
      const map={...lessonsByModule};
      map[selectedModuleId]=[...(map[selectedModuleId]||[]),d.lesson];
      setLessonsByModule(map);
      setLessonForm({title:"",videoUrl:"",videoProvider:"YOUTUBE",videoId:"",durationSeconds:0,supportMaterialUrl:""});
    }
  }

  function onWorkloadChange(v:string){
    const d=v.replace(/\D/g,"");
    setWorkloadInput(d);
    setForm({...form,workloadHours:Number(d||"0")});
  }

  function onPriceChange(v:string){
    const d=v.replace(/\D/g,"");
    const cents=Number(d||"0");
    const br=cents/100;
    setPriceInput(new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(br));
    setForm({...form,price:br});
  }

  async function addQuiz(e:React.FormEvent){
    e.preventDefault();
    if(!quizLessonId) return;
    const dataJson=JSON.stringify({questions:[{text:quiz.question,options:[quiz.optionA,quiz.optionB,quiz.optionC,quiz.optionD],answerIndex:quiz.answerIndex}]});
    const r=await fetch(`${API_URL}/admin/lessons/${quizLessonId}/quiz`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({dataJson,passScore:quiz.passScore})});
    if(r.ok){
      setQuizLessonId("");
      setQuiz({question:"",optionA:"",optionB:"",optionC:"",optionD:"",answerIndex:0,passScore:70});
    }
  }

  function parseVideoUrl(url:string):{provider:Provider|null,id:string|null}{
    try{
      const u=new URL(url);
      if(/(youtube\.com|youtu\.be)/.test(u.hostname)){
        if(u.hostname.includes('youtu.be')){
          return {provider:'YOUTUBE',id:u.pathname.replace('/','')||null};
        }
        const vid=u.searchParams.get('v');
        return {provider:'YOUTUBE',id:vid||null};
      }
      if(/vimeo\.com/.test(u.hostname)){
        const parts=u.pathname.split('/').filter(Boolean);
        const id=parts[0]||null;
        return {provider:'VIMEO',id};
      }
      return {provider:null,id:null};
    }catch{
      return {provider:null,id:null};
    }
  }

  function formatDuration(sec:number){
    if(!sec || sec<=0) return "";
    const h=Math.floor(sec/3600);
    const m=Math.floor((sec%3600)/60);
    const s=sec%60;
    const mm=String(m).padStart(2,'0');
    const ss=String(s).padStart(2,'0');
    if(h>0){
      const hh=String(h).padStart(2,'0');
      return `${hh}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
  }

  async function detectVideoDuration(url:string, provider:Provider):Promise<number|null>{
    try{
      if(provider==='VIMEO'){
        const r=await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`);
        if(r.ok){
          const d=await r.json() as { duration?: number };
          if(typeof d.duration==='number') return d.duration;
        }
      }
      if(provider==='YOUTUBE'){
        const r=await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`);
        if(r.ok){
          const d=await r.json() as { duration?: number };
          if(typeof d.duration==='number') return d.duration;
        }
      }
      return null;
    }catch{
      return null;
    }
  }

  function resetWizard(){
    setWizardOpen(false);
    setStep(1);
    setCreatedCourseId("");
    setForm({title:"",description:"",targetAudience:"",price:0,workloadHours:0,imageBase64:"",certificateTemplateBase64:""});
    setModuleForm({title:"",order:0});
    setModules([]);
    setSelectedModuleId("");
    setLessonForm({title:"",videoUrl:"",videoProvider:"YOUTUBE",videoId:"",durationSeconds:0,supportMaterialUrl:""});
    setLessonsByModule({});
    setQuizLessonId("");
    setQuiz({question:"",optionA:"",optionB:"",optionC:"",optionD:"",answerIndex:0,passScore:70});
    load();
  }

  async function onDelete(id:string){await fetch(`${API_URL}/admin/courses/${id}`,{method:'DELETE',credentials:'include'});load();}

  return (
    <div className="mt-6 space-y-6">
      {wizardOpen ? (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Criar Novo Curso</h3>
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full ${step===1?"bg-blue-600 text-white":"bg-zinc-200"}`}>1</div>
                <div className="text-sm text-zinc-800 dark:text-zinc-200">Informações Básicas</div>
              </div>
              <div className="flex-1 h-px bg-zinc-200"></div>
              <div className="flex items-center gap-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full ${step===2?"bg-blue-600 text-white":"bg-zinc-200"}`}>2</div>
                <div className="text-sm text-zinc-800 dark:text-zinc-200">Conteúdo do Curso</div>
              </div>
            </div>

            {step===1 && (
              <form onSubmit={startCourse} className="space-y-3">
                <Input placeholder="Título" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
                <Textarea placeholder="Descrição" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
                <Input placeholder="Público-alvo" value={form.targetAudience} onChange={e=>setForm({...form,targetAudience:e.target.value})}/>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Ex: 40 horas" type="text" inputMode="numeric" pattern="[0-9]*" className="appearance-none" value={workloadInput} onChange={e=>onWorkloadChange(e.target.value)} />
                  <Input placeholder="Ex: R$ 299,90" type="text" inputMode="numeric" className="appearance-none" value={priceInput} onChange={e=>onPriceChange(e.target.value)} />
                </div>
                <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900">
                  <div className="mb-2">Foto do Curso *</div>
                  <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e)=>{const f=e.target.files?.[0]; if(!f) return; const reader=new FileReader(); reader.onload=()=>{const res=String(reader.result||""); const base64=res.includes(",")?res.split(",")[1]:res; setForm({...form,imageBase64:base64});}; reader.readAsDataURL(f);}}/>
                  <div className="mt-1 text-xs">PNG, JPG ou WEBP</div>
                  {form.imageBase64 && (<img src={`data:image/*;base64,${form.imageBase64}`} alt="Foto do Curso" className="mt-3 h-40 w-full object-cover rounded-xl border" />)}
                </div>
                <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900">
                  <div className="mb-2">Template do Certificado *</div>
                  <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e)=>{const f=e.target.files?.[0]; if(!f) return; const reader=new FileReader(); reader.onload=()=>{const res=String(reader.result||""); const base64=res.includes(",")?res.split(",")[1]:res; setForm({...form,certificateTemplateBase64:base64});}; reader.readAsDataURL(f);}}/>
                  <div className="mt-1 text-xs">PNG, JPG ou WEBP</div>
                  {form.certificateTemplateBase64 && (<img src={`data:image/*;base64,${form.certificateTemplateBase64}`} alt="Template do Certificado" className="mt-3 h-40 w-full object-cover rounded-xl border" />)}
                </div>
                {error && (<div className="text-sm text-red-600">{error}</div>)}
                <Button type="submit" disabled={creating}>Próximo</Button>
              </form>
            )}

            {step===2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-2 py-1">
                  <Button variant={contentTab==='modules'?undefined:'outline'} onClick={()=>setContentTab('modules')}>Módulos</Button>
                  <Button variant={contentTab==='lessons'?undefined:'outline'} onClick={()=>setContentTab('lessons')}>Aulas e Materiais</Button>
                  <Button variant={contentTab==='quizzes'?undefined:'outline'} onClick={()=>setContentTab('quizzes')}>Quizzes</Button>
                </div>

                {contentTab==='modules' && (
                  <Card className="bg-white dark:bg-zinc-900">
                    <div className="p-4 space-y-3">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">Módulos</div>
                      <form onSubmit={addModule} className="space-y-3">
                        <Input placeholder="Título do módulo" value={moduleForm.title} onChange={e=>setModuleForm({...moduleForm,title:e.target.value})}/>
                        <Input placeholder="Ordem" type="number" value={moduleForm.order} onChange={e=>setModuleForm({...moduleForm,order:Number(e.target.value)})}/>
                        <Button type="submit">Adicionar módulo</Button>
                      </form>
                      <div className="space-y-2">
                        {modules.map((m)=> (
                          <div key={m.id} className="rounded-xl border p-3 flex items-center justify-between">
                            <div className="font-medium text-zinc-800 dark:text-zinc-200">{m.title}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}

                {contentTab==='lessons' && (
                  <Card className="bg-white dark:bg-zinc-900">
                    <div className="p-4 space-y-3">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">Aulas e Materiais</div>
                      <select className="rounded-lg border px-3 py-2 bg-white dark:bg-zinc-900" value={selectedModuleId} onChange={e=>setSelectedModuleId(e.target.value)}>
                        <option value="">Selecione o módulo</option>
                        {modules.map((m)=>(<option key={m.id} value={m.id}>{m.title}</option>))}
                      </select>
                      {selectedModuleId && (
                        <form onSubmit={addLesson} className="space-y-3">
                          <Input placeholder="Ex: Aula 1 - Apresentação" value={lessonForm.title} onChange={e=>setLessonForm({...lessonForm,title:e.target.value})}/>
                          <Input placeholder="Ex: https://www.youtube.com/watch?v=abc123 ou https://vimeo.com/123456" value={lessonForm.videoUrl} onChange={e=>{const v=e.target.value; const p=parseVideoUrl(v); setLessonForm({...lessonForm,videoUrl:v,videoProvider:p.provider||"YOUTUBE",videoId:p.id||""});}}/>
                          {lessonForm.videoId && (
                            <div className="rounded-xl border p-2">
                              <iframe
                                className="w-full aspect-video"
                                src={lessonForm.videoProvider==='YOUTUBE'?`https://www.youtube.com/embed/${lessonForm.videoId}`:`https://player.vimeo.com/video/${lessonForm.videoId}`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                              />
                            </div>
                          )}
                          <div className="grid grid-cols-2 gap-3 items-end">
                            <div>
                              <label className="text-xs text-zinc-600 dark:text-zinc-400">Tempo do vídeo (auto)</label>
                              <Input readOnly placeholder="Ex: 12:34 ou 01:02:03" value={formatDuration(lessonForm.durationSeconds)} />
                              {detectingDuration && (<div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Detectando...</div>)}
                            </div>
                            <div>
                              <label className="text-xs text-zinc-600 dark:text-zinc-400">Material de apoio</label>
                              <Input placeholder="Ex: https://meu-cdn.com/material.pdf" value={lessonForm.supportMaterialUrl} onChange={e=>setLessonForm({...lessonForm,supportMaterialUrl:e.target.value})}/>
                            </div>
                          </div>
                          <Button type="submit">Adicionar vídeo</Button>
                        </form>
                      )}
                      <div className="relative pl-6">
                        <div className="absolute left-2 top-0 bottom-0 border-l"></div>
                        {(lessonsByModule[selectedModuleId]||[]).map((l)=> (
                          <div key={l.id} className="relative pl-4 py-3">
                            <div className="absolute -left-1 top-4 h-2 w-2 rounded-full bg-blue-600"></div>
                            <div className="font-medium text-zinc-800 dark:text-zinc-200">{l.title}</div>
                            <div className="text-xs text-zinc-600 dark:text-zinc-400">{l.videoProvider} • Duração: {l.durationSeconds || 0}s</div>
                            {l.supportMaterialUrl && (
                              <a href={l.supportMaterialUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline text-blue-700 dark:text-blue-400">Material de apoio</a>
                            )}
                            <div className="mt-2 rounded-xl border p-2">
                              <iframe
                                className="w-full aspect-video"
                                src={l.videoProvider==='YOUTUBE'?`https://www.youtube.com/embed/${l.videoId}`:`https://player.vimeo.com/video/${l.videoId}`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}

                {contentTab==='quizzes' && (
                  <Card className="bg-white dark:bg-zinc-900">
                    <div className="p-4 space-y-3">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">Quizzes</div>
                      <select className="rounded-lg border px-3 py-2 bg-white dark:bg-zinc-900" value={selectedModuleId} onChange={e=>{setSelectedModuleId(e.target.value); setQuizLessonId("");}}>
                        <option value="">Selecione o módulo</option>
                        {modules.map((m)=>(<option key={m.id} value={m.id}>{m.title}</option>))}
                      </select>
                      {selectedModuleId && (
                        <select className="rounded-lg border px-3 py-2 bg-white dark:bg-zinc-900" value={quizLessonId} onChange={e=>setQuizLessonId(e.target.value)}>
                          <option value="">Selecione a aula</option>
                          {(lessonsByModule[selectedModuleId]||[]).map((l)=>(<option key={l.id} value={l.id}>{l.title}</option>))}
                        </select>
                      )}
                      {quizLessonId && (
                        <form onSubmit={addQuiz} className="mt-3 space-y-2">
                          <Input placeholder="Ex: Qual é a definição de X?" value={quiz.question} onChange={e=>setQuiz({...quiz,question:e.target.value})}/>
                          <div className="grid grid-cols-2 gap-2">
                            <Input placeholder="Ex: Resposta A" value={quiz.optionA} onChange={e=>setQuiz({...quiz,optionA:e.target.value})}/>
                            <Input placeholder="Ex: Resposta B" value={quiz.optionB} onChange={e=>setQuiz({...quiz,optionB:e.target.value})}/>
                            <Input placeholder="Ex: Resposta C" value={quiz.optionC} onChange={e=>setQuiz({...quiz,optionC:e.target.value})}/>
                            <Input placeholder="Ex: Resposta D" value={quiz.optionD} onChange={e=>setQuiz({...quiz,optionD:e.target.value})}/>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <Select value={String(quiz.answerIndex)} onValueChange={(v)=>setQuiz({...quiz,answerIndex:Number(v)})}>
                              <SelectTrigger className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"><SelectValue placeholder="Selecione a resposta correta" /></SelectTrigger>
                              <SelectContent className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
                                <SelectItem value="0" className="text-zinc-900 dark:text-zinc-100">Correta: A</SelectItem>
                                <SelectItem value="1" className="text-zinc-900 dark:text-zinc-100">Correta: B</SelectItem>
                                <SelectItem value="2" className="text-zinc-900 dark:text-zinc-100">Correta: C</SelectItem>
                                <SelectItem value="3" className="text-zinc-900 dark:text-zinc-100">Correta: D</SelectItem>
                              </SelectContent>
                            </Select>
                            <Input placeholder="Ex: 70" type="number" value={quiz.passScore} onChange={e=>setQuiz({...quiz,passScore:Number(e.target.value)})}/>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" type="button" onClick={()=>setQuizLessonId("")}>Cancelar</Button>
                            <Button type="submit">Salvar</Button>
                          </div>
                        </form>
                      )}
                    </div>
                  </Card>
                )}

                <div className="flex gap-2">
                  <Button variant="outline" onClick={()=>setStep(1)}>Voltar</Button>
                  <Button onClick={()=>{resetWizard(); onFinish();}} disabled={!createdCourseId}>Criar Curso</Button>
                </div>
              </div>
            )}
            
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="bg-white dark:bg-zinc-900">
            <CardHeader>
              <CardTitle className="text-zinc-900 dark:text-zinc-100">Gerenciar Cursos</CardTitle>
            </CardHeader>
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <div className="text-sm text-zinc-700 dark:text-zinc-300">Crie seu primeiro curso para começar</div>
              <Button className="mt-4" onClick={()=>setWizardOpen(true)}>+ Criar Curso</Button>
            </div>
          </Card>
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Seus Cursos</h3>
            <div className="mt-3 space-y-3">
              {list.length===0 && (
                <div className="text-sm text-zinc-600 dark:text-zinc-400">Nenhum curso cadastrado ainda.</div>
              )}
              {list.map((c)=>{
                const mods=c.modules||[];
                const lessonsCount=mods.reduce((acc,m)=>acc+((m.lessons||[]).length),0);
                return (
                  <Card key={c.id} className="bg-white dark:bg-zinc-900">
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-zinc-900 dark:text-zinc-100">{c.title}</div>
                        <div className="text-sm text-zinc-600 dark:text-zinc-400">{c.description}</div>
                        <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{mods.length} módulos • {lessonsCount} aulas</div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={()=>onDelete(c.id)}>Excluir</Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsAdmin(){
  const [form,setForm]=useState({name:"",email:""});
  useEffect(()=>{const id=setTimeout(()=>{(async()=>{const r=await fetch(`${API_URL}/auth/me`,{credentials:'include'}); const d=await r.json(); setForm({name:d?.user?.name||"",email:d?.user?.email||""});})();},0);return ()=>clearTimeout(id);},[]);
  async function onSave(e:React.FormEvent){e.preventDefault(); await fetch(`${API_URL}/admin/profile`,{method:'PUT',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(form)});}
  return (<div className="mt-6 grid md:grid-cols-2 gap-6">
    <form onSubmit={onSave} className="space-y-3">
      <h3 className="font-semibold">Perfil do Admin</h3>
      <Input placeholder="Nome" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <Input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <Button type="submit">Salvar</Button>
    </form>
  </div>);
}

function UsersAdmin(){
  const [list,setList]=useState<UserItem[]>([]);
  const [form,setForm]=useState({name:"",email:"",role:"ALUNO" as Role,password:"123456"});
  const [editing,setEditing]=useState<{id:string;name:string;email:string;role:Role}|null>(null);
  async function load(){const r=await fetch(`${API_URL}/admin/users`,{credentials:'include'});const d=await r.json();setList(d.users||[]);} 
  useEffect(()=>{const id=setTimeout(()=>{void load();},0);return ()=>clearTimeout(id);},[]);
  async function onCreate(e:React.FormEvent){e.preventDefault();const r=await fetch(`${API_URL}/admin/users`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(form)}); if(r.ok){setForm({name:"",email:"",role:"ALUNO",password:"123456"});load();}}
  async function onDelete(id:string){await fetch(`${API_URL}/admin/users/${id}`,{method:'DELETE',credentials:'include'});load();}
  async function onUpdate(e:React.FormEvent){e.preventDefault(); if(!editing) return; const r=await fetch(`${API_URL}/admin/users/${editing.id}`,{method:'PUT',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({name:editing.name,email:editing.email,role:editing.role})}); if(r.ok){setEditing(null);load();}}
  return (<div className="mt-6 grid md:grid-cols-2 gap-6">
    <form onSubmit={onCreate} className="space-y-3">
      <h3 className="font-semibold">Criar Usuário</h3>
      <Input placeholder="Nome" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <Input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <Select value={form.role} onValueChange={(v)=>setForm({...form,role:v as Role})}>
        <SelectTrigger><SelectValue placeholder="Papel" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="ALUNO">Aluno</SelectItem>
          <SelectItem value="PROFESSOR">Professor</SelectItem>
        </SelectContent>
      </Select>
      <Input placeholder="Senha" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <Button type="submit">Criar</Button>
    </form>
    <div>
      <h3 className="font-semibold">Usuários</h3>
      <div className="mt-3 space-y-3">
        {list.map((u)=>(
          <Card key={u.id} className="space-y-2">
            {!editing || editing.id!==u.id ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{u.name} ({u.role})</div>
                  <div className="text-sm text-zinc-600">{u.email}</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={()=>setEditing({id:u.id,name:u.name,email:u.email,role:u.role})}>Editar</Button>
                  <Button variant="outline" onClick={()=>onDelete(u.id)}>Excluir</Button>
                </div>
              </div>
            ) : (
              <form onSubmit={onUpdate} className="grid md:grid-cols-4 gap-2 items-center">
                <Input value={editing.name} onChange={e=>setEditing({...editing!,name:e.target.value})}/>
                <Input value={editing.email} onChange={e=>setEditing({...editing!,email:e.target.value})}/>
                <Select value={editing.role} onValueChange={(v)=>setEditing({...editing!,role:v as Role})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALUNO">Aluno</SelectItem>
                    <SelectItem value="PROFESSOR">Professor</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Button type="submit">Salvar</Button>
                  <Button variant="outline" type="button" onClick={()=>setEditing(null)}>Cancelar</Button>
                </div>
              </form>
            )}
          </Card>
        ))}
      </div>
    </div>
  </div>);
}

// removido seção de matrículas conforme simplificação do painel

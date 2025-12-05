import Link from "next/link";
import AnimatedCard from "@/components/AnimatedCard";
import Image from "next/image";
import CertificateValidator from "@/components/CertificateValidator";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-zinc-100 dark:from-black dark:to-zinc-900">
      <header className="sticky top-0 z-10 backdrop-blur border-b border-zinc-200/60 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <span className="text-xl font-semibold tracking-tight">EducaX</span>
          <nav className="flex items-center gap-4">
            <Link
              href="/login"
              className="rounded-full border px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Entrar
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="flex flex-col items-center text-center py-20 sm:py-28">
          <Image src="/educax-logo.svg" alt="EducaX" width={128} height={64} className="mb-6" />
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-black to-zinc-400">
            Aprenda e Ensine sem Fronteiras
          </h1>
          <p className="mt-6 max-w-2xl text-zinc-700 dark:text-zinc-300">
            Construa cursos envolventes, organize conteúdo em módulos e aulas, emita
            certificados com verificação por hash e ofereça uma experiência premium de
            aprendizagem. Comece hoje e publique seu primeiro curso em minutos.
          </p>
          <div className="mt-8 flex gap-4">
            <Link
              href="/login"
              className="rounded-full bg-black text-white px-6 py-3 text-sm hover:bg-zinc-800 dark:bg-zinc-200 dark:text-black dark:hover:bg-white"
            >
              Começar agora
            </Link>
            <a
              href="https://github.com/pablocarss/EducaX"
              target="_blank"
              className="rounded-full border px-6 py-3 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Repositório
            </a>
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-6 py-8">
          {[
            {
              title: "Criação de Cursos",
              desc: "CRUD completo de cursos com módulos e aulas.",
            },
            {
              title: "Vídeo Embutido",
              desc: "YouTube/Vimeo com controle de tempo por aula.",
            },
            {
              title: "Certificados",
              desc: "Emissão com hash único e validador público.",
            },
          ].map((f, i) => (
            <AnimatedCard key={i} title={f.title} desc={f.desc} index={i} />
          ))}
        </section>

        <section className="py-10">
          <CertificateValidator />
        </section>

        <section className="py-16 text-center">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Feito com Next.js, Tailwind e Prisma. Em breve: portais Admin, Professor e
            Aluno.
          </p>
        </section>
      </main>

      <footer className="border-t border-zinc-200/60 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-zinc-600 dark:text-zinc-400">
          © {new Date().getFullYear()} EducaX. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}

# EducaX

Plataforma EAD com portais Admin, Professor e Aluno, criação de cursos com módulos/aulas, vídeo embutido (YouTube/Vimeo), material de apoio e emissão/validação de certificados via hash único.

## Stack

- Frontend: Next.js 16, React 19, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- ORM: Prisma 7
- Banco de dados: PostgreSQL 16
- CI: GitHub Actions

## Estrutura

```
EducaX/
├─ frontend/        # Next.js + Tailwind
├─ backend/         # Express + TS + Prisma
│  ├─ src/
│  │  ├─ index.ts   # servidor HTTP e rota /health
│  │  └─ infra/
│  │     └─ prisma.ts
│  ├─ prisma/
│  │  └─ schema.prisma
│  └─ prisma.config.ts
└─ .github/workflows/ci.yml
```

## Banco de dados (Prisma)

Modelos principais em `backend/prisma/schema.prisma`:

- `User` com papéis `ADMIN | PROFESSOR | ALUNO`
- `Course` com relacionamento para `User` (ownerId = professor)
- `Module` e `Lesson` (aulas com `videoProvider`, `videoId`, `durationSeconds`, `supportMaterialUrl`)
- `Enrollment` (aluno x curso, única por par)
- `CertificateTemplate` (layout JSON)
- `Certificate` com `hash` único e associação à `Enrollment` e `Template`

Regras:
- Exclusão em cascata de `Module` e `Lesson` quando um `Course` é removido.
- `Certificate.hash` único, `User.email` único, `Enrollment` única por `(studentId, courseId)`.

## Configuração

1. Node.js 18+ e PostgreSQL 16 instalados.
2. Banco `EducaX` já criado no PostgreSQL.
3. Ajustar credenciais no arquivo `backend/.env`:

```
DATABASE_URL="postgresql://<USUARIO>:<SENHA>@localhost:5432/EducaX?schema=public"
```

4. Gerar client Prisma:

```
cd backend
npm run prisma:generate
```

5. Aplicar migrações (após credenciais corretas):

```
npm run prisma:migrate -- --name init
```

## Desenvolvimento

Frontend:

```
cd frontend
npm run dev
# http://localhost:3000
```

Backend:

```
cd backend
npm run dev
# http://localhost:4000/health
```

## Scripts úteis

- `frontend`: `dev`, `build`, `start`, `lint`, `typecheck`
- `backend`: `dev`, `build`, `typecheck`, `prisma:generate`, `prisma:migrate`, `prisma:studio`

## CI (GitHub Actions)

Workflow em `.github/workflows/ci.yml`:
- Executa em `push` e `pull_request`.
- Jobs separados para `frontend` e `backend`:
  - Instala dependências (`npm ci`).
  - `lint` (frontend), `typecheck` (ambos).
  - `build` (ambos).

## Roadmap de funcionalidades

- Portal Admin: CRUD de Alunos, Professores, Cursos, Modelos de Certificados
- Portal Professor: CRUD de Cursos, Módulos e Aulas (somente seus cursos)
- Portal Aluno: Meus Cursos, Meus Certificados
- Certificados: emissão ao concluir matrícula, validador público por `hash`

## Segurança

- Senhas com `bcrypt`, autenticação JWT (a implementar nas próximas etapas)
- Validação de entrada com `zod`
- Variáveis de ambiente fora do versionamento (`.env`, `.env.local`)

## Licença

Consulte `LICENSE`.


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

## Features (implementadas)

- Portal Admin com navegação por abas: `Visão Geral`, `Cursos`, `Usuários`, `Configurações`.
- Wizard de criação de curso em 2 etapas:
  - Etapa 1 – Informações Básicas: título, descrição, público-alvo, carga horária (numérica), valor (BRL formatado), upload com pré-visualização de `PNG/JPG/WEBP` para foto e template de certificado.
  - Etapa 2 – Conteúdo do Curso: criação de módulos, aulas (YouTube/Vimeo), material de apoio por aula e quizzes.
- Aulas com URL embutida (YouTube/Vimeo), detecção automática do provedor e do tempo, exibição em linha do tempo com player embutido.
- Quizzes com pergunta, opções A–D e seleção de resposta correta, nota de corte configurável.
- Tema escuro com contraste ajustado (textos legíveis em cards, selects, entradas).
- Listagem de cursos com contagem de módulos e aulas.
- Usuários: criar, editar e excluir (Admin).

## Configuração do Frontend

Defina a URL da API no ambiente do frontend:

```
cd frontend
setx NEXT_PUBLIC_API_URL http://localhost:4000
```

Ou use `.env.local` do Next.js:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Fluxo de Criação de Curso (Admin)

1. Acesse o Portal Admin e clique em `+ Criar Curso`.
2. Etapa 1: preencha informações básicas e faça upload da imagem do curso e do template.
3. Etapa 2: 
   - Crie módulos (título e ordem).
   - Selecione um módulo e adicione aulas via URL (YouTube/Vimeo). O tempo é detectado automaticamente; o player é exibido com material de apoio.
   - Selecione aula para criar quiz (pergunta, opções, resposta correta, nota de corte).
4. Clique em `Criar Curso` para finalizar e retornar à aba `Cursos`, onde o curso é listado.

## Endpoints Principais

- `POST /admin/courses` – cria curso (campos: `title`, `description`, `targetAudience`, `price`, `workloadHours`, `imageBase64`).
- `GET /admin/courses` – lista cursos (inclui módulos, aulas e quiz).
- `POST /admin/courses/:courseId/modules` – cria módulo.
- `POST /admin/modules/:moduleId/lessons` – cria aula (campos: `title`, `videoProvider`, `videoId`, `durationSeconds`, `supportMaterialUrl`).
- `POST /admin/lessons/:lessonId/quiz` – cria/atualiza quiz da aula.

## Observações

- Uploads em base64 possuem limite de `10mb` na API.
- Formatações de valor usam `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` no frontend.

## Segurança

- Senhas com `bcrypt`, autenticação JWT (a implementar nas próximas etapas)
- Validação de entrada com `zod`
- Variáveis de ambiente fora do versionamento (`.env`, `.env.local`)

## Licença

Consulte `LICENSE`.

# Regras de Negócio – EducaX

- Registro via site cria usuário com papel `ALUNO`.
- Apenas `ADMIN` pode criar `PROFESSOR` e novos `ALUNO`.
- `PROFESSOR` só gerencia cursos que possui (ownerId).
- `Course` possui `Module` e `Lesson`; exclusão de `Course` remove módulos/aulas.
- `Enrollment` é única por `(studentId, courseId)`.
- Certificados são emitidos após conclusão e possuem `hash` único.
- Validação pública de certificado por `hash`.
- Senhas armazenadas com `bcrypt` (hash), nunca em texto puro.
- Autenticação via JWT; expiração curta e verificação em rotas protegidas.
- Variáveis sensíveis via `.env`.

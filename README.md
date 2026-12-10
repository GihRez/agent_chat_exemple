# Studio Movimento — agente de IA para agendamento de aulas de dança

Projeto da disciplina de Cloud e Inteligência Artificial (Uniube), adaptado do exemplo de agendamento de consultas médicas do professor.

**O que mudou em relação ao original:**

- **Finalidade:** o agente deixou de agendar consultas médicas e passou a agendar aulas experimentais em uma escola de dança fictícia, o Studio Movimento.
- **Comportamento:** a assistente agora se chama Lia. Ela apresenta as modalidades (Dança do Ventre, Jazz, Ballet e Dança de Salão) e mostra os horários com vaga. Também ajuda quem não sabe qual modalidade escolher e agenda ou cancela aulas com confirmação explícita.
- **Banco de dados (Supabase):** os dados de exemplo agora são modalidades de dança, professores e horários de aula de 1 hora (manhã e noite, de segunda a sábado). A estrutura das tabelas e as funções transacionais foram reaproveitadas.
- **Interface:** textos, nome, atalhos e mensagens adaptados para a escola de dança.
- **Correção de bug:** o servidor recusava a primeira mensagem do chat ("Mensagem inválida"), porque o site envia `sessionId: null` quando ainda não existe conversa. Em `backend/src/server.js`, a validação foi trocada de `z.uuid().optional()` para `z.uuid().nullish()`.

Tecnologias: Node.js + Express, OpenRouter (modelo de IA com *tool calling*), Supabase (PostgreSQL) e GitHub Codespaces.

---

## Documentação do projeto original

### Clínica Aurora — agente de agendamento

Aplicação didática com frontend HTML/CSS/JavaScript, API Express, OpenRouter com tool calling e Supabase PostgreSQL. Usa apenas dados fictícios. A chave de serviço do Supabase e a chave do OpenRouter ficam no backend.

## Pré-requisitos

- Node.js 22 ou superior
- Conta no [OpenRouter](https://openrouter.ai/) e chave criada em **Keys**
- Projeto no [Supabase](https://supabase.com/) com acesso ao **SQL Editor** e às chaves em **Project Settings → API**

## Configuração

1. No Supabase, execute [database/schema.sql](database/schema.sql) no SQL Editor. O script cria tabelas, funções transacionais, índices e dados fictícios para os próximos 21 dias úteis.
2. Copie `.env.example` para `.env` e preencha `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`. `SUPABASE_ANON_KEY` é documentada para referência, mas não é usada pelo backend.
3. Escolha em `OPENROUTER_MODEL` um modelo da sua conta que aceite **tool calling**. Disponibilidade e preço de modelos podem mudar.
4. Instale e inicie:

```powershell
npm.cmd install
npm.cmd run dev
```

Abra `http://localhost:3000`. Em sistemas sem bloqueio do `npm.ps1`, use `npm` normalmente. Para produção, use `npm run start`, configure HTTPS, `APP_ORIGIN` e variáveis de ambiente no provedor. O servidor serve o frontend e a API na mesma origem.

## Como testar

1. Pergunte pelas especialidades e escolha uma delas.
2. Peça horários da próxima semana. A resposta deve vir da view `available_slots` do Supabase.
3. Forneça **dados fictícios** de nome, e-mail e telefone.
4. Escolha um horário e confirme com “sim” após o resumo apresentado pelo servidor. A confirmação só aparece após `book_appointment` retornar sucesso.
5. Peça seus agendamentos na mesma aba/sessão e cancele um deles, também confirmando com “sim”. O registro é mantido com status `cancelled`.
6. Tente reservar o mesmo horário em outra aba. O índice parcial único e a função transacional devem impedir a duplicação.

O identificador da conversa fica em `sessionStorage`, então os agendamentos só são listados e cancelados dentro da mesma sessão. **Esta é uma demonstração sem autenticação de pacientes**: não use dados reais nem publique como serviço clínico antes de adicionar autenticação, verificação de identidade, controles de privacidade e políticas de retenção. O histórico de conversa fica no Supabase.

## Estrutura

- `backend/src/agents`: prompt, ciclo de ferramentas e chamada ao OpenRouter
- `backend/src/tools`: definições das ferramentas expostas ao modelo
- `backend/src/services`: validação e operações de negócio
- `backend/src/database`: cliente Supabase restrito ao backend
- `database/schema.sql`: esquema, funções e dados de demonstração
- `frontend/public`: interface responsiva

O backend valida os parâmetros e executa todas as operações; o modelo nunca recebe acesso direto a SQL. O endpoint `/api/chat` tem limite de requisições, tamanho máximo de mensagem e tratamento de falhas externas.

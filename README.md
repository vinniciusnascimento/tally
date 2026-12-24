# Tally

Aplicativo de finanças pessoais. Busca o extrato do banco pela Pluggy, grava no MySQL e mostra saldos, transações e assinaturas. A IA (Groq) sugere categorias e responde perguntas sobre os gastos.

- `backend`: API em Express, na porta 3000
- `frontend`: interface em React e Vite

## O que é preciso

- Node.js 22 ou mais novo
- MySQL 8.0.19 ou mais novo
- Credenciais da [Pluggy](https://pluggy.ai) e uma conexão (item) com o banco
- Chave de API do [Groq](https://console.groq.com)

## 1. Banco de dados

No MySQL Workbench, crie o banco e selecione-o:

```sql
CREATE DATABASE tally;
USE tally;
```

Depois, abra `backend/banco.sql` e execute. Ele cria as tabelas e as contas iniciais, com saldo zero.

A conta de id 1, "Sem dono", é obrigatória: recebe as transações novas e o que sobra do saldo do banco. Os nomes das outras contas também aparecem em `frontend/src/data/dados.ts` (filtros) e `frontend/src/data/catalogo.ts` (cores).

## 2. Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Preencha o `.env`:

| Variável | O que é |
| --- | --- |
| `PLUGGY_CLIENT_ID`, `PLUGGY_CLIENT_SECRET` | credenciais da aplicação na Pluggy |
| `PLUGGY_ITEM_ID` | id da conexão com o banco |
| `PLUGGY_ACCOUNT_ID` | id da conta bancária dentro da conexão |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | acesso ao MySQL |
| `GROQ_API_KEY` | chave do Groq |
| `CONTEXTO_DAS_CONTAS` | opcional: explica à IA de quem é cada conta, em uma linha entre aspas simples |

Para descobrir o `PLUGGY_ACCOUNT_ID`, preencha as outras variáveis da Pluggy e rode, na pasta `backend`:

```powershell
node listar-contas.js
```

O extrato é buscado a partir da data fixa em `atualizar`, no arquivo `backend/script.js`. Mude-a para a data em que você quer começar.

## 3. Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run build
```

`VITE_NOME_USUARIO` é o nome usado na saudação. Ele entra no site na compilação, então rode `npm run build` de novo depois de mudar.

## 4. Rodar

```powershell
cd backend
node iniciar.js
```

Abra <http://localhost:3000>. O extrato é atualizado ao iniciar e a cada 15 minutos.

O site não tem login e só aceita conexões do próprio computador. Não o exponha na internet.

Para mexer na interface com atualização automática, deixe o backend rodando e use `npm run dev` na pasta `frontend`.

<p align="center">
  <img src="docs/logo.svg" alt="Logo do Tally" width="120">
</p>

<h1 align="center">Tally</h1>

Aplicativo de finanças pessoais que roda no seu computador. Busca o extrato do banco pela Pluggy, grava no MySQL e mostra saldos, transações e assinaturas. A IA (Groq) sugere categorias e responde perguntas sobre os gastos.

## O que ele faz

- **Visão Geral:** saldo total, últimas transações, evolução de 3, 6 ou 12 meses, gastos por categoria e aviso de gasto fora do comum.
- **Transações:** busca e filtros por tipo, conta e categoria. Você define a categoria e a conta de cada transação e pode aceitar a sugestão da IA com um clique.
- **Assinaturas:** cadastro de cobranças mensais e anuais. O Tally procura cada uma no extrato, pelo texto e pelo valor exato, e mostra o que falta pagar no mês. Também dá para marcar o mês à mão.
- **IA:** conversa sobre os seus dados. Ela só lê, não altera nada. As conversas somem ao recarregar a página.
- **Contas separadas:** o saldo de uma única conta bancária pode ser dividido entre várias contas do Tally (por exemplo, Pessoal e Empresa).

## Telas

As capturas usam dados fictícios, com os valores ocultos pelo botão do olho.

**Visão Geral**

![Visão Geral, com saldo, últimas transações, gráficos e gastos por categoria](docs/capturas/visao-geral.png)

**Transações**

![Transações, com busca, filtros e sugestões de categoria da IA](docs/capturas/transacoes.png)

**Assinaturas**

![Assinaturas, com a próxima cobrança e a situação de cada uma no mês](docs/capturas/assinaturas.png)

**IA**

![Tela inicial da conversa com a IA](docs/capturas/ia.png)

## Como funciona

```mermaid
flowchart LR
    Banco --> Pluggy
    Pluggy --> Backend["Backend (Express)"]
    Backend <--> MySQL
    Backend <--> Groq["Groq (IA)"]
    Backend <--> Interface["Interface (React)"]
```

1. Ao iniciar e a cada 15 minutos, o backend lê na Pluggy o saldo e as transações e grava tudo no MySQL.
2. As transações novas entram na conta "Sem dono", e a IA sugere uma categoria para cada uma.
3. Quando você muda a conta de uma transação, o valor dela passa de uma conta para a outra. "Sem dono" fica sempre com o que sobra do saldo do banco.

O Tally lê o que a Pluggy já tem, sem pedir que ela consulte o banco. O horário mostrado na tela é o da última atualização na Pluggy. O backend verifica esse horário a cada 30 segundos e, quando ele muda, reinicia e busca os dados novos.

## Tecnologias

- **Backend:** Node.js, Express 5, MySQL (`mysql2`), `pluggy-sdk` e `groq-sdk`
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4 e shadcn/ui

## Instalação

### O que é preciso

- Node.js 22.23.4 ou mais novo na linha 22, ou 24.22.1 em diante (exigência do `pluggy-sdk`)
- MySQL 8.0.19 ou mais novo
- Credenciais da [Pluggy](https://pluggy.ai) e uma conexão (item) com o banco
- Chave de API do [Groq](https://console.groq.com)

Os comandos abaixo são para o PowerShell e partem da pasta raiz do projeto.

### 1. Banco de dados

No MySQL Workbench, crie o banco e selecione-o:

```sql
CREATE DATABASE tally;
USE tally;
```

Depois, abra `backend/banco.sql` e execute. Ele cria as tabelas e as contas iniciais, com saldo zero.

A conta de id 1, "Sem dono", é obrigatória. As outras podem ter o nome que você quiser: veja [Personalizar](#personalizar).

### 2. Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Preencha o `backend/.env`:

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

O extrato é buscado a partir de uma data fixa, na função `atualizar` de `backend/script.js`. Troque-a pela data em que você quer começar.

### 3. Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

No `frontend/.env`, `VITE_NOME_USUARIO` é o nome usado na saudação. Depois de preencher, compile:

```powershell
npm run build
```

O nome entra no site na compilação, então rode esse comando de novo sempre que mudar.

## Rodar

```powershell
cd backend
node iniciar.js
```

Abra <http://localhost:3000>. Use sempre o `iniciar.js`: é ele que religa o servidor nos reinícios. Com `node server.js`, o servidor apenas fecha.

## Privacidade e segurança

- O site não tem login e só aceita conexões do próprio computador. Não o exponha na internet.
- As credenciais ficam nos arquivos `.env`, que não vão para o Git.
- A IA roda no Groq, fora do seu computador. Para sugerir categorias, o Tally envia a descrição e o tipo da transação. No chat, envia a conversa, os saldos, os totais dos últimos 6 meses, as assinaturas e até 80 transações. Números longos, como os de documentos, são retirados das descrições antes do envio, mas nomes de pessoas podem ir junto.

## Personalizar

- **Contas:** mude os nomes na tabela `accounts` e repita-os em `frontend/src/data/dados.ts` (filtros) e `frontend/src/data/catalogo.ts` (cores). Mantenha "Sem dono" com o id 1 e esse nome.
- **Categorias:** a lista se repete em `backend/banco.sql`, `backend/ia.js` (no prompt e em `CATEGORIAS`), `frontend/src/data/tipos.ts` e `frontend/src/data/catalogo.ts`. Mude em todos. Se o banco já existir, altere também a coluna `category` da tabela `transactions`.
- **Modelos da IA:** ficam em `backend/ia.js`, um para as categorias e outro para o chat.

Depois de mudar o frontend, rode `npm run build`. Depois de mudar o backend, reinicie o servidor.

## Desenvolvimento

Para mexer na interface com atualização automática, deixe o backend rodando e, em outro terminal:

```powershell
cd frontend
npm run dev
```

Abra <http://localhost:5173>. A API só libera esse endereço, então a porta precisa ser essa. Para verificar o código, use `npm run lint`.

```text
backend/
  iniciar.js         liga o servidor e o religa nos reinícios
  server.js          API, site compilado e atualização a cada 15 minutos
  script.js          grava saldo e transações e pede as sugestões da IA
  mypluggy.js        leitura dos dados na Pluggy
  vigia.js           percebe quando a Pluggy tem dados novos
  saldos.js          divisão do saldo entre as contas
  assinaturas.js     situação das assinaturas, usada pelo chat
  ia.js              prompts e chamadas ao Groq
  contexto.js        dados enviados à IA no chat
  banco.sql          tabelas e contas iniciais
  routes/            rotas da API
frontend/src/
  pages/             telas
  components/        componentes de cada tela
  services/          chamadas à API
  data/              tipos, cálculos, categorias e contas
```

### API

Todas as rotas começam com `/api/v1`.

| Método | Rota | O que faz |
| --- | --- | --- |
| `GET` | `/accounts` | lista as contas e os saldos |
| `PATCH` | `/accounts/:idPerde/:idGanha` | move um `valor` de uma conta para outra |
| `GET` | `/transactions?mes=AAAA-MM` | lista as transações do mês |
| `PATCH` | `/transactions/:id` | muda conta, nome, categoria ou apelido |
| `GET`, `POST` | `/subscriptions` | lista ou cria assinaturas |
| `PATCH`, `DELETE` | `/subscriptions/:id` | altera ou exclui uma assinatura |
| `GET`, `POST` | `/subscriptions/markeds` | lista os meses marcados ou marca um mês como pago ou não |
| `DELETE` | `/subscriptions/markeds/:subscriptionId/:mes` | remove a marca de um mês |
| `POST` | `/chat` | envia a conversa e recebe a resposta da IA aos poucos |
| `GET` | `/sincronizacao` | horário da última atualização na Pluggy |
| `POST` | `/reiniciar` | reinicia o servidor |

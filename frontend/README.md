# Tally – interface

React, Vite, Tailwind CSS e shadcn/ui. Consome a API do `backend` em `http://localhost:3000`, que precisa estar rodando. O chat da IA usa o Groq, pelo backend. A instalação completa está no [README da raiz](../README.md).

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Em `VITE_NOME_USUARIO`, no `.env`, coloque o nome usado na saudação. Ele entra no site na compilação, então rode `npm run build` depois de mudar.

- `src/pages`: Visão Geral (`/`), Transações (`/transacoes`), Assinaturas (`/assinaturas`) e IA (`/ia`)
- `src/services/financas.ts`: chamadas à API e conversão para os tipos da interface
- `src/components/layout/financas-provider.tsx`: dados filtrados pelo perfil e mês escolhidos
- `src/data/dados.ts`: o que a API ainda não fornece
- `src/data/tipos.ts`: formato dos dados na interface
- `src/index.css`: cores e sombras do design

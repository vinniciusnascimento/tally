import type { Conversa, Notificacao } from './tipos';

export const usuario = { nome: import.meta.env.VITE_NOME_USUARIO ?? '' };

export const TODOS = 'Todos';

export const SEM_DONO = 'Sem dono';

export const perfis = [TODOS, 'Pessoal', 'Pai', 'Empresa', SEM_DONO];

export const MESES_NO_SELETOR = 6;

export const notificacoes: Notificacao[] = [];

export const conversas: Conversa[] = [];

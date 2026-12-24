import { categorias } from '@/data/catalogo';
import type { CategoriaId, Conta, Transacao } from '@/data/tipos';
import { chaveDoDia } from '@/lib/formato';

import { api } from './api';

interface ContaApi {
    id: number;
    nome: string;
    saldo: string | number;
}

interface TransacaoApi {
    id: number;
    account_id: number;
    type: 'entrada' | 'saida';
    amount: string | number;
    date: string;
    name: string;
    nickname: string | null;
    category: string | null;
    category_suggestion: string | null;
}

export interface MudancaTransacao {
    contaId?: number;
    categoria?: CategoriaId;
}

const ehCategoria = (id: string | null): id is CategoriaId => id !== null && id in categorias;

const limparNome = (nome: string) => nome.replace(/\s+/g, ' ').trim();

function converterTransacao(t: TransacaoApi): Transacao {
    const valor = Number(t.amount);
    const sugestao = t.category_suggestion;
    return {
        id: String(t.id),
        data: chaveDoDia(new Date(t.date)),
        descricao: limparNome(t.nickname || t.name),
        nomeNoExtrato: limparNome(t.name),
        categoria: ehCategoria(t.category) ? t.category : 'nao_classificado',
        sugestao: ehCategoria(sugestao) && sugestao !== 'nao_classificado' ? sugestao : null,
        contaId: t.account_id,
        valor: t.type === 'saida' ? -valor : valor,
    };
}

export async function buscarContas(): Promise<Conta[]> {
    const { data } = await api.get<ContaApi[]>('/api/v1/accounts');
    return data.map(conta => ({ ...conta, saldo: Number(conta.saldo) }));
}

export async function buscarTransacoes(mes: string): Promise<Transacao[]> {
    const { data } = await api.get<TransacaoApi[]>('/api/v1/transactions', { params: { mes } });
    return data.map(converterTransacao);
}

export async function buscarSincronizacao(): Promise<string | null> {
    try {
        const { data } = await api.get<{ atualizadoEm: string | null }>('/api/v1/sincronizacao');
        return data.atualizadoEm;
    } catch (erro) {
        console.error('Erro ao buscar a última sincronização:', erro);
        return null;
    }
}

export async function salvarTransacao(id: string, { contaId, categoria }: MudancaTransacao) {
    await api.patch(`/api/v1/transactions/${id}`, { accountId: contaId, category: categoria });
}

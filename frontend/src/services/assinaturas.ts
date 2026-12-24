import type { Assinatura } from '@/data/tipos';

import { api } from './api';

const ROTA = '/api/v1/subscriptions';
const ROTA_MARCAS = `${ROTA}/markeds`;

interface AssinaturaApi {
    id: number;
    account_id: number;
    name: string;
    amount: string | number;
    name_extrato: string;
    tipo: 'mensal' | 'anual';
    dia_pagamento: number;
    mes_pagamento: number | null;
    pausada: number;
}

interface MarcaApi {
    subscription_id: number;
    mes: string;
    paga: number;
}

export async function buscarAssinaturas(): Promise<Assinatura[]> {
    const [{ data: assinaturas }, { data: marcas }] = await Promise.all([
        api.get<AssinaturaApi[]>(ROTA),
        api.get<MarcaApi[]>(ROTA_MARCAS),
    ]);
    return assinaturas.map(a => ({
        id: String(a.id),
        nome: a.name,
        valor: Number(a.amount),
        textoExtrato: a.name_extrato,
        periodo: a.tipo,
        dia: a.dia_pagamento,
        mes: a.mes_pagamento,
        contaId: a.account_id,
        pausada: Boolean(a.pausada),
        marcadas: Object.fromEntries(
            marcas.filter(m => m.subscription_id === a.id).map(m => [m.mes, Boolean(m.paga)])
        ),
    }));
}

export async function salvarAssinatura({ id, ...assinatura }: DadosAssinatura) {
    const corpo = {
        accountId: assinatura.contaId,
        name: assinatura.nome,
        amount: assinatura.valor,
        nameExtrato: assinatura.textoExtrato,
        tipo: assinatura.periodo,
        diaPagamento: assinatura.dia,
        mesPagamento: assinatura.mes,
        pausada: assinatura.pausada,
    };
    if (id) await api.patch(`${ROTA}/${id}`, corpo);
    else await api.post(ROTA, corpo);
}

export type DadosAssinatura = Omit<Assinatura, 'id' | 'marcadas'> & { id?: string };

export async function excluirAssinatura(id: string) {
    await api.delete(`${ROTA}/${id}`);
}

export async function marcarMes(id: string, mes: string, paga: boolean | null) {
    if (paga === null) await api.delete(`${ROTA_MARCAS}/${id}/${mes}`);
    else await api.post(ROTA_MARCAS, { subscriptionId: Number(id), mes, paga });
}

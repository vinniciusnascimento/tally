import { chaveDoDia, chaveDoMes, normalizar } from '@/lib/formato';

import type { Assinatura, Transacao } from './tipos';

export interface SituacaoAssinatura {
    assinatura: Assinatura;
    vencimento: string | null;
    paga: boolean;
    cobranca: Transacao | null;
    data: string;
}

const centavos = (valor: number) => Math.round(valor * 100);

export const foraDoExtrato = ({ textoExtrato }: Pick<Assinatura, 'textoExtrato'>) =>
    textoExtrato.trim() === '';

export function ehCobranca(
    { nomeNoExtrato, descricao, valor }: Transacao,
    { textoExtrato, valor: esperado }: Pick<Assinatura, 'textoExtrato' | 'valor'>
) {
    const texto = normalizar(textoExtrato);
    return (
        texto !== '' &&
        centavos(valor) === -centavos(esperado) &&
        [nomeNoExtrato, descricao].some(nome => normalizar(nome).includes(texto))
    );
}

function vencimentoNoMes({ periodo, dia, mes }: Assinatura, inicioDoMes: Date) {
    const ano = inicioDoMes.getFullYear();
    const indice = inicioDoMes.getMonth();
    if (periodo === 'anual' && indice + 1 !== mes) return null;
    const ultimoDia = new Date(ano, indice + 1, 0).getDate();
    return chaveDoDia(new Date(ano, indice, Math.min(dia, ultimoDia)));
}

function vencimentoDepoisDoMes(assinatura: Assinatura, inicioDoMes: Date) {
    const seguinte = (meses: number) =>
        new Date(inicioDoMes.getFullYear(), inicioDoMes.getMonth() + meses, 1);
    const meses =
        assinatura.periodo === 'mensal'
            ? 1
            : ((assinatura.mes! - inicioDoMes.getMonth() + 10) % 12) + 1;
    return vencimentoNoMes(assinatura, seguinte(meses))!;
}

export function conferirAssinaturas(
    assinaturas: Assinatura[],
    transacoesDoMes: Transacao[],
    inicioDoMes: Date
): SituacaoAssinatura[] {
    const mes = chaveDoMes(inicioDoMes);
    const usadas = new Set<string>();

    return assinaturas
        .map(assinatura => {
            const vencimento = vencimentoNoMes(assinatura, inicioDoMes);
            const marcada = assinatura.marcadas[mes];
            const cobranca =
                (vencimento &&
                    !assinatura.pausada &&
                    marcada !== false &&
                    transacoesDoMes.find(t => !usadas.has(t.id) && ehCobranca(t, assinatura))) ||
                null;
            if (cobranca) usadas.add(cobranca.id);
            const paga = vencimento !== null && (marcada ?? cobranca !== null);
            return {
                assinatura,
                vencimento,
                paga,
                cobranca,
                data:
                    vencimento && !paga
                        ? vencimento
                        : vencimentoDepoisDoMes(assinatura, inicioDoMes),
            };
        })
        .sort(
            (a, b) =>
                Number(a.assinatura.pausada) - Number(b.assinatura.pausada) ||
                a.data.localeCompare(b.data)
        );
}

export function totalizar(situacoes: SituacaoAssinatura[]) {
    let porAno = 0;
    let aPagar = 0;
    for (const { assinatura, vencimento, paga } of situacoes) {
        if (assinatura.pausada) continue;
        porAno += assinatura.valor * (assinatura.periodo === 'mensal' ? 12 : 1);
        if (vencimento && !paga) aPagar += assinatura.valor;
    }
    return { porAno, porMes: porAno / 12, aPagar };
}

import type { CategoriaId, Conta, GastoCategoria, Resumo, Transacao } from './tipos';

const CATEGORIAS_PADRAO: CategoriaId[] = ['alimentacao', 'transporte', 'moradia', 'lazer'];

export const somarSaldos = (contas: Conta[]) =>
    contas.reduce((soma, conta) => soma + Math.round(conta.saldo * 100), 0) / 100;

export function somar(transacoes: Transacao[]) {
    let receitas = 0;
    let despesas = 0;
    for (const { valor } of transacoes) {
        if (valor > 0) receitas += valor;
        else despesas -= valor;
    }
    return { receitas, despesas };
}

export function resumir(doMes: Transacao[], doMesAnterior: Transacao[]): Resumo {
    const { receitas, despesas } = somar(doMes);
    const anterior = somar(doMesAnterior);
    const economia = receitas - despesas;
    const economiaAnterior = anterior.receitas - anterior.despesas;
    return {
        receitas,
        despesas,
        economia,
        variacaoEconomia: economiaAnterior
            ? ((economia - economiaAnterior) / Math.abs(economiaAnterior)) * 100
            : null,
    };
}

const MINIMO_PARA_COMPARAR = 10;

export function acharGastoInesperado(recentes: Transacao[], anteriores: Transacao[]) {
    const gastos = anteriores.filter(t => t.valor < 0);
    if (gastos.length < MINIMO_PARA_COMPARAR) return null;
    const recorde = Math.min(...gastos.map(t => t.valor));
    const [maior] = recentes.filter(t => t.valor < recorde).sort((a, b) => a.valor - b.valor);
    return maior ?? null;
}

export function maisUsadas(transacoes: Transacao[], quantas = 3): CategoriaId[] {
    const vezes = new Map<CategoriaId, number>();
    for (const { categoria } of transacoes) {
        if (categoria !== 'nao_classificado') vezes.set(categoria, (vezes.get(categoria) ?? 0) + 1);
    }
    return [...vezes]
        .sort(([, a], [, b]) => b - a)
        .slice(0, quantas)
        .map(([categoria]) => categoria);
}

export function agruparGastos(transacoes: Transacao[]): GastoCategoria[] {
    const totais = new Map<CategoriaId, number>();
    for (const { categoria, valor } of transacoes) {
        if (valor < 0) totais.set(categoria, (totais.get(categoria) ?? 0) - valor);
    }

    const maiores = [...totais]
        .filter(([categoria]) => categoria !== 'outros')
        .sort(([, a], [, b]) => b - a)
        .slice(0, CATEGORIAS_PADRAO.length)
        .map(([categoria, valor]) => ({ categoria, valor }));
    const vazias = CATEGORIAS_PADRAO.filter(categoria => !totais.has(categoria))
        .slice(0, CATEGORIAS_PADRAO.length - maiores.length)
        .map(categoria => ({ categoria, valor: 0 }));

    const listadas = new Set(maiores.map(g => g.categoria));
    const outros = [...totais]
        .filter(([categoria]) => !listadas.has(categoria))
        .reduce((soma, [, valor]) => soma + valor, 0);

    return [...maiores, ...vazias, { categoria: 'outros', valor: outros }];
}

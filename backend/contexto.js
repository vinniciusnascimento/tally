import { conferirAssinaturas, totalizar } from './assinaturas.js';
import pool from './db.js';
import { limparDescricao } from './ia.js';
import { somarSaldos } from './saldos.js';

const MESES = 6;
const MAXIMO_DE_TRANSACOES = 80;

export async function buscarDados() {
    const [contas] = await pool.execute('SELECT id, nome, saldo FROM accounts');
    const [transacoes] = await pool.execute(
        `SELECT account_id, type, amount, category, name,
                COALESCE(NULLIF(nickname, ''), name) AS nome,
                DATE_FORMAT(date, '%Y-%m-%d') AS dia
         FROM transactions
         WHERE date >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL ${MESES - 1} MONTH)
         ORDER BY date DESC, id DESC`
    );
    const [assinaturas] = await pool.execute('SELECT * FROM subscriptions ORDER BY id');
    const [marcas] = await pool.execute('SELECT subscription_id, mes, paga FROM subscription_marks');
    return { contas, transacoes, assinaturas, marcas };
}

const centavos = valor => Math.round(Number(valor) * 100);
const emReais = valor =>
    valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const reais = valor => emReais(valor / 100);

function totais(transacoes) {
    let entradas = 0;
    let saidas = 0;
    const gastos = new Map();
    for (const { type, amount, category } of transacoes) {
        const valor = centavos(amount);
        if (type === 'entrada') {
            entradas += valor;
            continue;
        }
        saidas += valor;
        gastos.set(category, (gastos.get(category) ?? 0) + valor);
    }

    const porCategoria = [...gastos]
        .sort(([, a], [, b]) => b - a)
        .map(([categoria, valor]) => `${categoria} ${reais(valor)}`)
        .join(', ');
    return (
        `entradas ${reais(entradas)}; saídas ${reais(saidas)}; resultado ${reais(entradas - saidas)}` +
        (porCategoria && `; saídas por categoria: ${porCategoria}`)
    );
}

function situacaoNoMes({ pausada, vencimento, paga }, dia) {
    if (pausada) return 'pausada';
    if (!vencimento) return 'não vence neste mês';
    if (paga) return 'paga neste mês';
    return vencimento < dia ? 'não paga, já passou do vencimento' : 'a pagar neste mês';
}

function linhasDasAssinaturas(dados, nomes, hoje) {
    const situacoes = conferirAssinaturas(dados, hoje);
    if (situacoes.length === 0) return ['Assinaturas cadastradas: nenhuma.'];

    const dia = hoje.toLocaleDateString('sv-SE');
    const resumo = lista => {
        const { porMes, porAno, aPagar } = totalizar(lista);
        return `por mês ${emReais(porMes)}; por ano ${emReais(porAno)}; falta pagar neste mês ${emReais(aPagar)}`;
    };
    const linhas = [
        'Totais das assinaturas ativas (a anual entra no valor por mês dividida por 12):',
        `Todas as contas: ${resumo(situacoes)}`,
    ];
    for (const [id, nome] of nomes) {
        const daConta = situacoes.filter(s => s.contaId === id);
        if (daConta.length > 0) linhas.push(`- ${nome}: ${resumo(daConta)}`);
    }
    linhas.push(
        '',
        `Assinaturas cadastradas (${situacoes.length}):`,
        'nome | valor | período | conta | situação | próxima cobrança',
        ...situacoes.map(s =>
            [
                limparDescricao(s.nome),
                emReais(s.valor),
                s.tipo,
                nomes.get(s.contaId),
                situacaoNoMes(s, dia),
                s.pausada ? '-' : s.data,
            ].join(' | ')
        )
    );
    return linhas;
}

export function montarContexto(dados, hoje = new Date()) {
    const { contas, transacoes } = dados;
    const nomes = new Map(contas.map(c => [c.id, c.nome]));
    const saldoTotal = centavos(somarSaldos(contas));
    const linhas = [
        `Hoje: ${hoje.toLocaleDateString('pt-BR', { dateStyle: 'full' })}`,
        '',
        `Saldo total no banco (é a soma das contas abaixo; conta negativa diminui o total): ${reais(saldoTotal)}`,
        ...contas.map(c => `- ${c.nome}: ${reais(centavos(c.saldo))}`),
        '',
        'Totais por mês:',
    ];

    const meses = [...new Set(transacoes.map(t => t.dia.slice(0, 7)))];
    if (meses.length === 0) linhas.push('Nenhuma transação registrada.');
    for (const mes of meses) {
        const doMes = transacoes.filter(t => t.dia.startsWith(mes));
        linhas.push(`${mes}, todas as contas: ${totais(doMes)}`);
        for (const conta of contas) {
            const daConta = doMes.filter(t => t.account_id === conta.id);
            if (daConta.length > 0) linhas.push(`- ${mes}, ${conta.nome}: ${totais(daConta)}`);
        }
    }

    linhas.push('', ...linhasDasAssinaturas(dados, nomes, hoje));

    const listadas = transacoes.slice(0, MAXIMO_DE_TRANSACOES);
    linhas.push(
        '',
        `Transações, da mais nova para a mais antiga (${listadas.length} de ${transacoes.length}):`,
        'data | tipo | valor | categoria | conta | descrição',
        ...listadas.map(t =>
            [
                t.dia,
                t.type,
                reais(centavos(t.amount)),
                t.category,
                nomes.get(t.account_id),
                limparDescricao(t.nome),
            ].join(' | ')
        )
    );
    return linhas.join('\n');
}

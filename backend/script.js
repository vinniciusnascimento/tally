import { buscarContas, buscarTransacoes, buscarUltimaAtualizacao } from './mypluggy.js';
import pool from '../backend/db.js';
import { registrarSincronizacao } from './sincronizacao.js';
import { classificar } from './ia.js';
import { ajustarSemDono } from './saldos.js';

export async function sugerirCategorias() {
    try {
        const [pendentes] = await pool.execute(
            `SELECT pluggy_id, name, type FROM transactions
             WHERE category = 'nao_classificado' AND category_suggestion IS NULL
             ORDER BY date DESC`
        );

        for (const t of pendentes) {
            await classificar(t.pluggy_id, t.name, t.type);
        }

        console.log('Sugestões da IA: ' + pendentes.length);
    } catch (erro) {
        console.error('Erro ao sugerir categorias:', erro.message);
    }
}

export async function atualizar() {
    const ultimaAtualizacao = await buscarUltimaAtualizacao();
    let contas = await buscarContas();
    let transactions = await buscarTransacoes(contas[0].pluggyId, '2026-12-22');

    const resultadoContas = await ajustarSemDono(pool, contas[0].saldo);

    for (const t of transactions) {
        await pool.execute(
            `INSERT INTO transactions (pluggy_id, account_id, type, amount, date, name)
         VALUES (?, 1, ?, ?, ?, ?) AS nova
         ON DUPLICATE KEY UPDATE
             type = nova.type,
             amount = nova.amount,
             date = nova.date,
             name = nova.name`,
            [t.pluggyId, t.type, t.amount, t.date, t.name]
        );
    }

    await sugerirCategorias();

    await registrarSincronizacao(ultimaAtualizacao);

    console.log('Contas: ' + resultadoContas.affectedRows, 'linha(s) encontrada(s)');
    console.log('Transações: ' + transactions.length, 'linha(s) gravada(s)');
}

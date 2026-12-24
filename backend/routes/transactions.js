import { Router } from 'express';
import pool from '../db.js';
import { ajustarSemDono, buscarTotalDoBanco } from '../saldos.js';

const router = Router();

router.get('/transactions', async (req, res) => {
    const { mes } = req.query;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
        return res.status(400).json({ message: 'Use o formato AAAA-MM, ex: 2026-12' });
    }

    const inicio = `${mes}-01`;

    try {
        const [rows] = await pool.execute(
            `SELECT * FROM transactions
             WHERE date >= ? AND date < DATE_ADD(?, INTERVAL 1 MONTH)
             ORDER BY date DESC`,
            [inicio, inicio]
        );

        return res.status(200).json(rows);
    } catch (error) {
        console.error('Erro ao buscar transações:', error);
        return res.status(500).json({ message: 'Erro ao buscar transações.' });
    }
});

router.patch('/transactions/:id', async (req, res) => {
    const { id } = req.params;
    const { accountId, name, category, nickname } = req.body;

    if (accountId === undefined && name === undefined && category === undefined && nickname === undefined) {
        return res.status(400).json({ erro: 'Envie ao menos um campo' });
    }

    let conexao;

    try {
        conexao = await pool.getConnection();
        await conexao.beginTransaction();

        const [[transacao]] = await conexao.execute(
            'SELECT account_id, type, amount FROM transactions WHERE id = ? FOR UPDATE',
            [id]
        );

        if (!transacao) {
            await conexao.rollback();
            return res.status(404).json({ error: 'Transação não encontrada' });
        }

        const contaAntiga = transacao.account_id;
        const contaNova = Number(accountId ?? contaAntiga);

        if (contaNova !== contaAntiga) {
            const totalDoBanco = await buscarTotalDoBanco(conexao);
            const [resultContas] = await conexao.execute(
                `UPDATE accounts
                 SET saldo = saldo + IF(id = ?, 1, -1) * IF(? = 'saida', -1, 1) * ?
                 WHERE id IN (?, ?)`,
                [contaNova, transacao.type, transacao.amount, contaNova, contaAntiga]
            );

            if (resultContas.affectedRows !== 2) {
                await conexao.rollback();
                return res.status(404).json({ error: 'Conta não encontrada' });
            }

            await ajustarSemDono(conexao, totalDoBanco);
        }

        await conexao.execute(
            `UPDATE transactions
            SET account_id = ?,
            name = COALESCE(?, name),
            category = COALESCE(?, category),
            nickname = COALESCE(?, nickname)
            WHERE id = ?`,
            [contaNova, name ?? null, category ?? null, nickname ?? null, id]
        );

        await conexao.commit();
        return res.json({ message: 'Atualizado' });
    } catch (error) {
        console.error('Erro ao atualizar transação:', error);
        await conexao?.rollback().catch(() => {});
        return res.status(500).json({ error: 'Erro ao atualizar transação' });
    } finally {
        conexao?.release();
    }
});

export default router;

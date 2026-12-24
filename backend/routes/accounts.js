import { Router } from 'express';
import pool from '../db.js';
import { ajustarSemDono, buscarTotalDoBanco } from '../saldos.js';

const router = Router();

router.get('/accounts', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM accounts');

        return res.status(200).json(rows);
    } catch (error) {
        console.error('Erro ao buscar contas:', error);

        return res.status(500).json({
            message: 'Erro ao buscar contas.',
        });
    }
});

router.patch('/accounts/:idPerde/:idGanha', async (req, res) => {
    const { valor } = req.body;
    const { idPerde, idGanha } = req.params;

    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0) {
        return res.status(400).json({ error: 'Valor inválido' });
    }

    if (idPerde === idGanha) {
        return res.status(400).json({ error: 'As contas precisam ser diferentes' });
    }

    let conexao;

    try {
        conexao = await pool.getConnection();
        await conexao.beginTransaction();
        const totalDoBanco = await buscarTotalDoBanco(conexao);

        const [resultPerde] = await conexao.execute(
            `UPDATE accounts SET saldo = saldo - ? WHERE id = ?`,
            [valor, idPerde]
        );
        const [resultGanha] = await conexao.execute(
            `UPDATE accounts SET saldo = saldo + ? WHERE id = ?`,
            [valor, idGanha]
        );

        if (resultPerde.affectedRows === 0 || resultGanha.affectedRows === 0) {
            await conexao.rollback();
            return res.status(404).json({ error: 'Alguma conta não foi encontrada' });
        }

        await ajustarSemDono(conexao, totalDoBanco);
        await conexao.commit();
        return res.status(200).json({ message: 'Valor atualizado com sucesso' });
    } catch (error) {
        console.error(error);
        await conexao?.rollback().catch(() => {});
        return res.status(500).json({ error: 'Erro ao atualizar valor' });
    } finally {
        conexao?.release();
    }
});

export default router;

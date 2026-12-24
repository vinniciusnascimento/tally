import { Router } from 'express';
import pool from '../db.js';

const router = Router();

router.get('/subscriptions', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM subscriptions ORDER BY id');

        return res.status(200).json(rows);
    } catch (error) {
        console.error('Erro ao buscar assinaturas:', error);
        return res.status(500).json({ message: 'Erro ao buscar assinaturas.' });
    }
});

router.post('/subscriptions', async (req, res) => {
    const { accountId, name, amount, nameExtrato, tipo, diaPagamento, mesPagamento, pausada } =
        req.body;

    if (!accountId || !name || !amount || !tipo || !diaPagamento) {
        return res.status(400).json({ message: 'Preencha todos os campos obrigatórios.' });
    }

    if (tipo === 'anual' && !mesPagamento) {
        return res.status(400).json({ message: 'A assinatura anual precisa do mês de pagamento.' });
    }

    try {
        const [result] = await pool.execute(
            `INSERT INTO subscriptions
                (account_id, name, amount, name_extrato, tipo, dia_pagamento, mes_pagamento, pausada)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                accountId,
                name,
                amount,
                nameExtrato ?? '',
                tipo,
                diaPagamento,
                tipo === 'anual' ? mesPagamento : null,
                pausada ?? false,
            ]
        );

        return res.status(201).json({
            id: result.insertId,
            message: 'Assinatura criada com sucesso!',
        });
    } catch (error) {
        console.error('Erro ao criar assinatura:', error);
        return res.status(500).json({ message: 'Erro ao criar assinatura.' });
    }
});

router.patch('/subscriptions/:id', async (req, res) => {
    const { accountId, name, amount, nameExtrato, tipo, diaPagamento, mesPagamento, pausada } =
        req.body ?? {};
    const campos = [accountId, name, amount, nameExtrato, tipo, diaPagamento, mesPagamento, pausada];

    if (campos.every(campo => campo === undefined)) {
        return res.status(400).json({ message: 'Envie ao menos um campo.' });
    }

    try {
        const [result] = await pool.execute(
            `UPDATE subscriptions
             SET account_id = COALESCE(?, account_id),
                 name = COALESCE(?, name),
                 amount = COALESCE(?, amount),
                 name_extrato = COALESCE(?, name_extrato),
                 tipo = COALESCE(?, tipo),
                 dia_pagamento = COALESCE(?, dia_pagamento),
                 mes_pagamento = IF(tipo = 'mensal', NULL, COALESCE(?, mes_pagamento)),
                 pausada = COALESCE(?, pausada)
             WHERE id = ?`,
            [...campos.map(campo => campo ?? null), req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Assinatura não encontrada.' });
        }

        return res.status(200).json({ message: 'Assinatura atualizada com sucesso!' });
    } catch (error) {
        if (error.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
            return res.status(400).json({ message: 'Confira o valor, o dia e o mês de pagamento.' });
        }

        console.error('Erro ao atualizar assinatura:', error);
        return res.status(500).json({ message: 'Erro ao atualizar assinatura.' });
    }
});

router.delete('/subscriptions/:id', async (req, res) => {
    try {
        const [result] = await pool.execute('DELETE FROM subscriptions WHERE id = ?', [
            req.params.id,
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Assinatura não encontrada.' });
        }

        return res.status(200).json({ message: 'Assinatura excluída com sucesso!' });
    } catch (error) {
        console.error('Erro ao excluir assinatura:', error);
        return res.status(500).json({ message: 'Erro ao excluir assinatura.' });
    }
});

const MES_VALIDO = /^\d{4}-(0[1-9]|1[0-2])$/;

router.get('/subscriptions/markeds', async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM subscription_marks ORDER BY subscription_id, mes'
        );

        return res.status(200).json(rows);
    } catch (error) {
        console.error('Erro ao buscar meses marcados:', error);
        return res.status(500).json({ message: 'Erro ao buscar meses marcados.' });
    }
});

router.post('/subscriptions/markeds', async (req, res) => {
    const { subscriptionId, mes, paga } = req.body ?? {};

    if (!subscriptionId || typeof paga !== 'boolean') {
        return res.status(400).json({ message: 'Envie subscriptionId, mes e paga (true ou false).' });
    }

    if (!MES_VALIDO.test(mes)) {
        return res.status(400).json({ message: 'Use o formato AAAA-MM, ex: 2026-12' });
    }

    try {
        await pool.execute(
            `INSERT INTO subscription_marks (subscription_id, mes, paga)
             VALUES (?, ?, ?) AS nova
             ON DUPLICATE KEY UPDATE paga = nova.paga`,
            [subscriptionId, mes, paga]
        );

        return res.status(200).json({ message: 'Mês marcado com sucesso!' });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(404).json({ message: 'Assinatura não encontrada.' });
        }

        console.error('Erro ao marcar mês:', error);
        return res.status(500).json({ message: 'Erro ao marcar mês.' });
    }
});

router.delete('/subscriptions/markeds/:subscriptionId/:mes', async (req, res) => {
    const { subscriptionId, mes } = req.params;

    try {
        const [result] = await pool.execute(
            'DELETE FROM subscription_marks WHERE subscription_id = ? AND mes = ?',
            [subscriptionId, mes]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Este mês não está marcado.' });
        }

        return res.status(200).json({ message: 'Marca removida com sucesso!' });
    } catch (error) {
        console.error('Erro ao remover marca:', error);
        return res.status(500).json({ message: 'Erro ao remover marca.' });
    }
});

export default router;

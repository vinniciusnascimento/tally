import { Router } from 'express';
import { lerSincronizacao } from '../sincronizacao.js';

const router = Router();

router.get('/sincronizacao', async (req, res) => {
    try {
        return res.status(200).json({ atualizadoEm: await lerSincronizacao() });
    } catch (error) {
        console.error('Erro ao ler a última sincronização:', error);
        return res.status(500).json({ message: 'Erro ao ler a última sincronização.' });
    }
});

export default router;

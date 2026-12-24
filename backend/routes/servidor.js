import { Router } from 'express';

const router = Router();

router.post('/reiniciar', (req, res) => {
    res.on('finish', () => process.exit(75));
    res.sendStatus(202);
});

export default router;

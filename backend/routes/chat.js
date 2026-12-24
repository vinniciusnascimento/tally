import { Router } from 'express';
import { buscarDados, montarContexto } from '../contexto.js';
import { conversar } from '../ia.js';

const MAXIMO_DE_CARACTERES = 2000;

const router = Router();

const ehMensagem = m =>
    (m?.autor === 'usuario' || m?.autor === 'assistente') &&
    typeof m.texto === 'string' &&
    m.texto.trim() !== '';

router.post('/chat', async (req, res) => {
    const mensagens = req.body?.mensagens;

    if (
        !Array.isArray(mensagens) ||
        !mensagens.every(ehMensagem) ||
        mensagens.at(-1)?.autor !== 'usuario'
    ) {
        return res.status(400).json({ message: 'Envie a conversa, terminando na sua mensagem.' });
    }
    if (mensagens.at(-1).texto.length > MAXIMO_DE_CARACTERES) {
        return res
            .status(400)
            .json({ message: `Escreva até ${MAXIMO_DE_CARACTERES} caracteres por mensagem.` });
    }

    const cancelar = new AbortController();
    res.on('close', () => cancelar.abort());

    try {
        const contexto = montarContexto(await buscarDados());
        for await (const pedaco of conversar(mensagens, contexto, cancelar.signal)) {
            if (!res.headersSent) res.type('text/plain');
            res.write(pedaco);
        }
        if (res.destroyed) return;
        if (!res.headersSent) throw new Error('O Groq devolveu uma resposta vazia');
        return res.end();
    } catch (error) {
        if (cancelar.signal.aborted) return;
        console.error('Erro no chat:', error.message);
        if (res.headersSent) return res.destroy();
        if (error.status === 429) {
            return res
                .status(429)
                .json({ message: 'O limite de uso da IA foi atingido. Tente de novo em instantes.' });
        }
        return res.status(502).json({ message: 'Não consegui responder agora. Tente de novo.' });
    }
});

export default router;

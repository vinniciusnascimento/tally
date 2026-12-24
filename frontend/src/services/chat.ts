import type { Mensagem } from '@/data/tipos';

import { api } from './api';

class ErroDoChat extends Error {}

export async function pedirResposta(mensagens: Mensagem[], aoReceber: (texto: string) => void) {
    const resposta = await fetch(`${api.defaults.baseURL}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            mensagens: mensagens.map(({ autor, texto }) => ({ autor, texto })),
        }),
    });
    if (!resposta.ok || !resposta.body) {
        const corpo: { message?: string } | null = await resposta.json().catch(() => null);
        throw new ErroDoChat(corpo?.message ?? 'Não consegui responder agora. Tente de novo.');
    }

    const leitor = resposta.body.getReader();
    const decodificador = new TextDecoder();
    let texto = '';
    try {
        for (;;) {
            const { done, value } = await leitor.read();
            if (done) break;
            texto += decodificador.decode(value, { stream: true });
            aoReceber(texto);
        }
    } catch {
        throw new ErroDoChat('A resposta foi interrompida. Tente de novo.');
    }
}

export const motivoDoErro = (erro: unknown) =>
    erro instanceof ErroDoChat
        ? erro.message
        : 'Não consegui falar com o servidor. Tente de novo.';

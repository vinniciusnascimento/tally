import { useState, type ReactNode } from 'react';

import { conversas as conversasIniciais, notificacoes as iniciais, perfis } from '@/data/dados';
import type { Conversa, Mensagem } from '@/data/tipos';
import { criarDigitacao } from '@/lib/digitacao';
import { motivoDoErro, pedirResposta } from '@/services/chat';

import { AppContext } from './app-context';

export function AppProvider({ children }: { children: ReactNode }) {
    const [perfil, setPerfil] = useState(perfis[0]);
    const [mes, setMes] = useState(0);
    const [valoresOcultos, setValoresOcultos] = useState(true);
    const [notificacoes, setNotificacoes] = useState(iniciais);
    const [conversas, setConversas] = useState(conversasIniciais);

    const mudarConversa = (id: string, mudanca: Partial<Conversa>) =>
        setConversas(atuais => atuais.map(c => (c.id === id ? { ...c, ...mudanca } : c)));

    async function responder(id: string, mensagens: Mensagem[]) {
        mudarConversa(id, { mensagens, respondendo: true, erro: null });
        try {
            const resposta: Mensagem = { id: crypto.randomUUID(), autor: 'assistente', texto: '' };
            const digitacao = criarDigitacao(texto =>
                mudarConversa(id, { mensagens: [...mensagens, { ...resposta, texto }] })
            );
            await pedirResposta(mensagens, digitacao.receber).finally(digitacao.terminar);
            mudarConversa(id, { respondendo: false });
        } catch (erro) {
            console.error('Erro ao conversar com a IA:', erro);
            mudarConversa(id, { respondendo: false, erro: motivoDoErro(erro) });
        }
    }

    function enviarMensagem(texto: string, conversaId?: string) {
        const nova: Mensagem = { id: crypto.randomUUID(), autor: 'usuario', texto };
        const conversa = conversas.find(c => c.id === conversaId);
        if (conversa) {
            if (!conversa.respondendo) void responder(conversa.id, [...conversa.mensagens, nova]);
            return conversa.id;
        }
        const id = crypto.randomUUID();
        setConversas(atuais => [
            { id, titulo: texto, grupo: 'Hoje', mensagens: [nova], respondendo: true, erro: null },
            ...atuais,
        ]);
        void responder(id, [nova]);
        return id;
    }

    function responderDeNovo(conversaId: string) {
        const conversa = conversas.find(c => c.id === conversaId);
        if (!conversa || conversa.respondendo) return;
        const ultima = conversa.mensagens.findLastIndex(m => m.autor === 'usuario');
        void responder(conversaId, conversa.mensagens.slice(0, ultima + 1));
    }

    return (
        <AppContext
            value={{
                perfil,
                setPerfil,
                mes,
                setMes,
                valoresOcultos,
                alternarValores: () => setValoresOcultos(v => !v),
                notificacoes,
                marcarTodasComoLidas: () =>
                    setNotificacoes(atuais => atuais.map(n => ({ ...n, lida: true }))),
                conversas,
                enviarMensagem,
                responderDeNovo,
            }}
        >
            {children}
        </AppContext>
    );
}

import { createContext, useContext } from 'react';

import type { Conversa, Notificacao } from '@/data/tipos';

interface AppContextValue {
    perfil: string;
    setPerfil: (perfil: string) => void;
    mes: number;
    setMes: (mes: number) => void;
    valoresOcultos: boolean;
    alternarValores: () => void;
    notificacoes: Notificacao[];
    marcarTodasComoLidas: () => void;
    conversas: Conversa[];
    enviarMensagem: (texto: string, conversaId?: string) => string;
    responderDeNovo: (conversaId: string) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
    const contexto = useContext(AppContext);
    if (!contexto) throw new Error('useApp precisa estar dentro de AppProvider');
    return contexto;
}

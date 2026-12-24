import { createContext, useContext } from 'react';

import type { CategoriaId, Conta, GastoCategoria, MesHistorico, Resumo, Transacao } from '@/data/tipos';
import type { MudancaTransacao } from '@/services/financas';

interface FinancasContextValue {
    carregando: boolean;
    temDados: boolean;
    erroAoCarregar: boolean;
    recarregar: () => void;
    atualizadoEm: string | null;
    erroAoSalvar: boolean;
    fecharErroAoSalvar: () => void;
    contas: Conta[];
    contasDoPerfil: Conta[];
    transacoes: Transacao[];
    transacoesDeTodos: Transacao[];
    resumo: Resumo;
    gastosPorCategoria: GastoCategoria[];
    gastoInesperado: Transacao | null;
    historico: MesHistorico[];
    categoriasMaisUsadas: CategoriaId[];
    mudarTransacao: (id: string, mudanca: MudancaTransacao) => Promise<void>;
}

export const FinancasContext = createContext<FinancasContextValue | null>(null);

export function useFinancas() {
    const contexto = useContext(FinancasContext);
    if (!contexto) throw new Error('useFinancas precisa estar dentro de FinancasProvider');
    return contexto;
}

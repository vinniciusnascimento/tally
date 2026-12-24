import { Button } from '@/components/ui/button';

import { useFinancas } from './financas-context';

function Aviso({ texto, acao, aoClicar }: { texto: string; acao: string; aoClicar: () => void }) {
    return (
        <div
            role="alert"
            className="anim-entrar mb-4 flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl bg-destructive/15 px-5 py-2.5 text-sm"
        >
            {texto}
            <Button variant="secondary" className="h-8 rounded-full px-3.5" onClick={aoClicar}>
                {acao}
            </Button>
        </div>
    );
}

export function Avisos() {
    const { erroAoCarregar, recarregar, erroAoSalvar, fecharErroAoSalvar } = useFinancas();
    return (
        <>
            {erroAoCarregar && (
                <Aviso
                    texto="Não foi possível carregar seus dados. Confira se o backend está rodando."
                    acao="Tentar de novo"
                    aoClicar={recarregar}
                />
            )}
            {erroAoSalvar && (
                <Aviso
                    texto="Não foi possível salvar a alteração. A transação continua como estava."
                    acao="Fechar"
                    aoClicar={fecharErroAoSalvar}
                />
            )}
        </>
    );
}

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Cartao } from '@/components/cartao';
import type { Expressao } from '@/components/ia/expressao';
import { Mascote } from '@/components/ia/mascote';
import { useFinancas } from '@/components/layout/financas-context';
import { buttonVariants } from '@/components/ui/button';
import { Valor } from '@/components/valor';
import { useInativo } from '@/hooks/use-inativo';
import { cn } from '@/lib/utils';

function useAnalise(): { expressao: Expressao | null; texto: ReactNode } {
    const { carregando, erroAoCarregar, transacoes, resumo, gastoInesperado } = useFinancas();

    if (carregando) return { expressao: 'pensando', texto: 'Analisando suas movimentações…' };
    if (erroAoCarregar) {
        return { expressao: null, texto: 'Sem os seus dados, não consigo fazer a análise.' };
    }
    if (gastoInesperado) {
        return {
            expressao: 'surpreso',
            texto: (
                <>
                    Gasto fora do comum: <Valor>{-gastoInesperado.valor}</Valor> em{' '}
                    {gastoInesperado.descricao}. É maior que qualquer outro dos três meses
                    anteriores.
                </>
            ),
        };
    }
    if (resumo.economia < 0) {
        return {
            expressao: 'preocupado',
            texto: (
                <>
                    Atenção: neste mês saiu <Valor>{-resumo.economia}</Valor> a mais do que entrou.
                </>
            ),
        };
    }
    if (transacoes.length === 0) {
        return {
            expressao: null,
            texto: 'Ainda não há movimentações suficientes para gerar uma análise.',
        };
    }
    return { expressao: null, texto: 'Nenhum alerta neste mês.' };
}

export function AnaliseTally() {
    const { expressao, texto } = useAnalise();
    const inativo = useInativo();
    return (
        <Cartao className="[--atraso:260ms] flex min-h-24 flex-wrap items-center gap-x-5 gap-y-4 bg-[linear-gradient(90deg,var(--ia-suave)_0%,var(--card)_65%)] py-5 md:pr-6 lg:col-span-2 lg:min-h-(--altura-analise) lg:py-0 lg:pr-6">
            <Mascote
                animado
                expressao={expressao ?? (inativo ? 'descansando' : null)}
                className="size-10"
            />
            <div className="min-w-0 flex-1">
                <h2 className="text-lg leading-[1.6875rem] font-medium">Análise do Tally</h2>
                <p className="mt-0.5 text-sm leading-6 text-muted-foreground">{texto}</p>
            </div>
            <Link
                to="/ia"
                className={cn(
                    buttonVariants(),
                    'h-12 w-full rounded-full bg-ia px-6 text-ia-foreground shadow-ia hover:bg-ia/85 md:w-auto'
                )}
            >
                Conversar com a IA
            </Link>
        </Cartao>
    );
}

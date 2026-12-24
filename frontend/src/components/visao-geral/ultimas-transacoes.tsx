import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';

import { Mascara } from '@/components/efeitos/mascara';
import { useApp } from '@/components/layout/app-context';
import { useFinancas } from '@/components/layout/financas-context';
import { buttonVariants } from '@/components/ui/button';
import { categorias } from '@/data/catalogo';
import { dataCurta, moedaComSinal } from '@/lib/formato';
import { cn } from '@/lib/utils';

export function UltimasTransacoes() {
    const { valoresOcultos } = useApp();
    const { carregando, transacoes } = useFinancas();
    const recentes = transacoes.slice(0, 5);

    return (
        <div className="flex min-w-0 flex-col">
            <div className="flex h-8 items-center justify-between">
                <h2 className="text-lg font-medium whitespace-nowrap max-[359px]:text-[0.9375rem] sm:text-[1.375rem]">
                    Últimas transações
                </h2>
                <Link
                    to="/transacoes"
                    className={cn(
                        buttonVariants({ variant: 'secondary' }),
                        'alvo relative h-8 rounded-full px-3.5 text-[0.8125rem] font-normal'
                    )}
                >
                    Ver todas
                </Link>
            </div>

            {recentes.length === 0 ? (
                <p className="flex min-h-40 flex-1 items-center justify-center text-sm text-muted-foreground">
                    {carregando ? 'Carregando transações…' : 'Nenhuma transação neste mês.'}
                </p>
            ) : (
                <ul className="mt-3.5 flex flex-1 flex-col gap-3 lg:justify-evenly lg:gap-0">
                    {recentes.map((transacao, i) => {
                        const { nome, icone: Icone } = categorias[transacao.categoria];
                        const { relativo, diaMes } = dataCurta(transacao.data);
                        return (
                            <li
                                key={transacao.id}
                                style={{ '--atraso': `${100 + i * 50}ms` } as CSSProperties}
                                className="anim-mola flex h-10 items-center gap-3.5"
                            >
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
                                    <Icone className="size-[1.125rem]" strokeWidth={1.75} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm leading-5">
                                        {transacao.descricao}
                                    </p>
                                    <p className="text-[0.8125rem] leading-5 text-muted-foreground">
                                        {nome}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p
                                        className={cn(
                                            'text-sm leading-5',
                                            transacao.valor > 0 && 'text-positivo',
                                            transacao.valor < 0 && 'text-destructive'
                                        )}
                                    >
                                        <Mascara troca={valoresOcultos}>
                                            {valoresOcultos
                                                ? 'R$ ••••'
                                                : moedaComSinal(transacao.valor)}
                                        </Mascara>
                                    </p>
                                    <p className="text-[0.8125rem] leading-5 text-muted-foreground">
                                        {relativo ?? diaMes}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

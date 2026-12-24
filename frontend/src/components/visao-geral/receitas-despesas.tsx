import type { CSSProperties } from 'react';

import { CartaoExpansivel } from '@/components/efeitos/cartao-expansivel';
import { useFinancas } from '@/components/layout/financas-context';
import { Valor } from '@/components/valor';
import { cn } from '@/lib/utils';

const ALTURA_MINIMA = '0.25rem';

function Legenda({ nome, valor, cor }: { nome: string; valor: number; cor: string }) {
    const { temDados } = useFinancas();
    return (
        <span className="flex items-center gap-2">
            <span className={cn('size-2 rounded-full', cor)} />
            <span className="text-muted-foreground">{nome}</span>
            <Valor casas={0} girar pronto={temDados}>
                {valor}
            </Valor>
        </span>
    );
}

export function ReceitasDespesas() {
    const { temDados, historico, resumo } = useFinancas();
    const meses = historico.slice(-6);
    const maximo = Math.max(...meses.flatMap(m => [m.receitas, m.despesas]));
    const altura = (valor: number) => ({
        height: `${maximo ? (valor / maximo) * 100 : 0}%`,
        minHeight: ALTURA_MINIMA,
    });

    return (
        <CartaoExpansivel
            titulo="Receitas e despesas"
            className="[--atraso:140ms] flex h-[21.75rem] flex-col lg:h-auto"
        >
            <h2 className="h-8 text-lg leading-8 font-medium sm:text-[1.375rem]">
                Receitas e despesas
            </h2>
            <div className="mt-2 flex min-h-[1.375rem] flex-wrap items-center gap-x-4 text-xs whitespace-nowrap sm:gap-x-5 sm:text-sm">
                <Legenda nome="Receitas" valor={resumo.receitas} cor="bg-[#059669]" />
                <Legenda nome="Despesas" valor={resumo.despesas} cor="bg-[#E11D48]" />
            </div>

            <div className="mt-auto flex h-[11.8125rem] min-h-0 in-data-expandido:mt-8 in-data-expandido:h-auto in-data-expandido:flex-1">
                {meses.map(({ mes, receitas, despesas }, i) => {
                    const atual = i === meses.length - 1;
                    return (
                        <div
                            key={i}
                            className="flex flex-1 flex-col items-center"
                            style={{ '--atraso': `${200 + i * 60}ms` } as CSSProperties}
                        >
                            <div className="flex min-h-0 flex-1 items-end gap-1">
                                <div
                                    className={cn(
                                        'anim-crescer-y w-4 rounded-md sm:w-5 sm:in-data-expandido:w-9 bg-[#059669]',
                                        !atual && 'opacity-30'
                                    )}
                                    style={altura(receitas)}
                                />
                                <div
                                    className={cn(
                                        'anim-crescer-y w-4 rounded-md sm:w-5 sm:in-data-expandido:w-9 bg-[#E11D48]',
                                        !atual && 'opacity-30'
                                    )}
                                    style={altura(despesas)}
                                />
                            </div>
                            <span
                                className={cn(
                                    'mt-2.5 text-[0.8125rem] leading-5',
                                    !atual && 'text-muted-foreground'
                                )}
                            >
                                {mes}
                            </span>
                            <span className="hidden text-xs leading-5 whitespace-nowrap text-positivo sm:in-data-expandido:block">
                                <Valor casas={0} pronto={temDados}>
                                    {receitas}
                                </Valor>
                            </span>
                            <span className="hidden text-xs leading-5 whitespace-nowrap text-destructive sm:in-data-expandido:block">
                                <Valor casas={0} pronto={temDados}>
                                    {despesas}
                                </Valor>
                            </span>
                        </div>
                    );
                })}
            </div>
        </CartaoExpansivel>
    );
}

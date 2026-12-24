import type { CSSProperties } from 'react';

import { Mascara } from '@/components/efeitos/mascara';
import { useApp } from '@/components/layout/app-context';
import { categorias } from '@/data/catalogo';
import type { Transacao } from '@/data/tipos';
import { dataCurta, moedaComSinal } from '@/lib/formato';
import { cn } from '@/lib/utils';

import { SeletorCategoria, SeletorConta } from './seletores-transacao';

export function ListaTransacoes({ transacoes }: { transacoes: Transacao[] }) {
    const { valoresOcultos } = useApp();
    const dias = [...new Set(transacoes.map(t => t.data))];

    return (
        <div className="mt-4 flex flex-col gap-4">
            {dias.map(dia => {
                const { relativo, diaMes } = dataCurta(dia);
                return (
                    <section key={dia} className="border-t pt-3">
                        <h3 className="text-[0.8125rem] leading-5 text-muted-foreground">
                            {relativo ? `${relativo}, ${diaMes}` : diaMes}
                        </h3>
                        <ul>
                            {transacoes
                                .filter(t => t.data === dia)
                                .map(transacao => {
                                    const ordem = transacoes.indexOf(transacao);
                                    const { id, descricao, valor } = transacao;
                                    const { icone: Icone, cor } = categorias[transacao.categoria];
                                    return (
                                        <li
                                            key={id}
                                            style={{ '--atraso': `${ordem * 25}ms` } as CSSProperties}
                                            className="anim-mola flex h-[4.5rem] items-center gap-3"
                                        >
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
                                                <Icone
                                                    className="size-[1.125rem]"
                                                    strokeWidth={1.75}
                                                    style={{ color: cor }}
                                                />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-3">
                                                    <p className="min-w-0 flex-1 truncate text-sm leading-5 font-medium">
                                                        {descricao}
                                                    </p>
                                                    <span
                                                        className={cn(
                                                            'text-sm font-medium whitespace-nowrap',
                                                            valor > 0 && 'text-positivo',
                                                            valor < 0 && 'text-destructive'
                                                        )}
                                                    >
                                                        <Mascara troca={valoresOcultos}>
                                                            {valoresOcultos
                                                                ? 'R$ ••••'
                                                                : moedaComSinal(valor)}
                                                        </Mascara>
                                                    </span>
                                                </div>
                                                <div className="-ml-2 flex">
                                                    <SeletorCategoria
                                                        transacao={transacao}
                                                        semMarca
                                                        className="ml-0 gap-1 px-2 text-[0.8125rem] text-muted-foreground"
                                                    />
                                                    <SeletorConta
                                                        transacao={transacao}
                                                        semMarca
                                                        className="ml-0 gap-1 px-2 text-[0.8125rem]"
                                                    />
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
}

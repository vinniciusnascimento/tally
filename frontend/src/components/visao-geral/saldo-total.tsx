import type { CSSProperties } from 'react';

import { useApp } from '@/components/layout/app-context';
import { useFinancas } from '@/components/layout/financas-context';
import { Valor } from '@/components/valor';
import { somarSaldos } from '@/data/calculos';
import { estiloDaConta } from '@/data/catalogo';
import { SEM_DONO } from '@/data/dados';

const ALTURA_CARTAO = 108;
const DESLOCAMENTO = 34;

export function SaldoTotal() {
    const { perfil, setPerfil } = useApp();
    const { temDados, contas, contasDoPerfil } = useFinancas();
    const saldo = somarSaldos(contasDoPerfil);
    const total = contas.length;
    const alturaPilha = ALTURA_CARTAO + DESLOCAMENTO * Math.max(total - 1, 0);

    const pilha = [
        ...contas.filter(c => c.nome === perfil),
        ...contas.filter(c => c.nome !== perfil),
    ];

    return (
        <div className="flex min-w-0 flex-col">
            <h2 className="text-sm leading-[1.3125rem] text-muted-foreground">Saldo total</h2>
            <p className="mb-6 text-4xl leading-[3.375rem] sm:text-[2.625rem] font-medium tracking-[-0.01em] whitespace-nowrap">
                <Valor girar pronto={temDados}>
                    {saldo}
                </Valor>
            </p>

            <div
                className="relative isolate min-h-0 lg:mt-auto"
                style={{ height: `${alturaPilha / 16}rem` }}
            >
                {contas.map((conta, i) => {
                    const { degrade, corTexto } = estiloDaConta(conta.nome);
                    const posicao = pilha.indexOf(conta);
                    return (
                        <button
                            key={conta.id}
                            type="button"
                            aria-pressed={conta.nome === perfil}
                            onClick={() => setPerfil(conta.nome)}
                            className="anim-entrar absolute flex flex-col overflow-hidden rounded-[1.25rem] px-5 pt-[0.5625rem] text-left shadow-[0_0.625rem_1.25rem_rgb(0_0_0/calc(var(--sombra)_+_0.05))] transition-[translate,left,right,bottom] duration-400 ease-(--curva) outline-none hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset"
                            style={
                                {
                                    background: degrade,
                                    color: corTexto,
                                    height: `${(ALTURA_CARTAO / alturaPilha) * 100}%`,
                                    left: `${posicao * 0.625}rem`,
                                    right: `${posicao * 0.625}rem`,
                                    bottom: `${((posicao * DESLOCAMENTO) / alturaPilha) * 100}%`,
                                    zIndex: total - posicao,
                                    '--atraso': `${100 + (total - 1 - i) * 80}ms`,
                                } as CSSProperties
                            }
                        >
                            <span className="absolute -top-[4.25rem] -right-[3.75rem] size-[11.25rem] rounded-full bg-white/10" />
                            <span className="absolute top-[1.125rem] -right-[6.875rem] size-[11.375rem] rounded-full bg-white/8" />
                            <span className="relative flex justify-between gap-3 text-sm leading-[1.3125rem] font-medium">
                                {conta.nome}
                                <Valor girar>{conta.saldo}</Valor>
                            </span>
                            {posicao === 0 && (
                                <span className="absolute bottom-[0.8125rem] left-5 text-[0.8125rem] leading-5">
                                    {conta.nome === SEM_DONO
                                        ? 'Sem contar as outras contas'
                                        : `${total} ${total === 1 ? 'conta' : 'contas'}`}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

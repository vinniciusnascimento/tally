import type { CSSProperties, ReactNode } from 'react';

import { Cartao } from '@/components/cartao';
import { useApp } from '@/components/layout/app-context';
import { useFinancas } from '@/components/layout/financas-context';
import { Valor } from '@/components/valor';
import { totalizar, type SituacaoAssinatura } from '@/data/assinaturas';
import { somarSaldos } from '@/data/calculos';
import { diaAtras, diaMesAno, prazoCurto } from '@/lib/formato';
import { cn } from '@/lib/utils';

interface ItemProps {
    rotulo: string;
    detalhe: ReactNode;
    ordem: number;
    className?: string;
    children: ReactNode;
}

function Item({ rotulo, detalhe, ordem, className, children }: ItemProps) {
    return (
        <Cartao
            style={{ '--atraso': `${ordem * 60}ms` } as CSSProperties}
            className={cn('min-w-0 p-5 sm:p-6 lg:p-6', className)}
        >
            <h2 className="text-sm leading-[1.3125rem] text-muted-foreground">{rotulo}</h2>
            <p className="mt-1 truncate text-xl leading-9 font-medium sm:text-2xl">{children}</p>
            <p className="mt-1 truncate text-[0.8125rem] leading-5 text-muted-foreground">
                {detalhe}
            </p>
        </Cartao>
    );
}

interface ResumoProps {
    situacoes: SituacaoAssinatura[];
    pronto: boolean;
}

export function ResumoAssinaturas({ situacoes, pronto }: ResumoProps) {
    const { mes } = useApp();
    const { contas, contasDoPerfil } = useFinancas();
    const { porMes, porAno, aPagar } = totalizar(situacoes);
    const ativas = situacoes.filter(s => !s.assinatura.pausada);
    const mesAtual = mes === 0;
    const temSaldo = pronto && mesAtual && contas.length > 0;
    const saldo = somarSaldos(contasDoPerfil);
    const saldoFinal = Math.round((saldo - aPagar) * 100) / 100;
    const proxima = mesAtual ? ativas.find(s => s.data >= diaAtras(0)) : null;

    return (
        <div className="mt-6 grid grid-cols-2 gap-4 md:mt-8 lg:mt-(--folga) lg:shrink-0 lg:grid-cols-[1fr_1fr_1fr_1.35fr]">
            <Item
                ordem={0}
                rotulo="Por mês"
                detalhe={`${ativas.length} ${ativas.length === 1 ? 'ativa' : 'ativas'}`}
            >
                {pronto ? <Valor girar>{porMes}</Valor> : '—'}
            </Item>
            <Item ordem={1} rotulo="Por ano" detalhe="Mensais e anuais">
                {pronto ? <Valor girar>{porAno}</Valor> : '—'}
            </Item>
            <Item
                ordem={2}
                rotulo="Próxima cobrança"
                className="max-lg:col-span-2"
                detalhe={
                    proxima ? (
                        <>
                            {[prazoCurto(proxima.data), diaMesAno(proxima.data)]
                                .filter(Boolean)
                                .join(', ')}
                            {' · '}
                            <Valor>{proxima.assinatura.valor}</Valor>
                        </>
                    ) : mesAtual ? (
                        'Nenhuma cobrança à vista'
                    ) : (
                        'Só no mês atual'
                    )
                }
            >
                {proxima?.assinatura.nome ?? '—'}
            </Item>
            <Item
                ordem={3}
                rotulo="Saldo depois de pagar todas"
                className="max-lg:col-span-2"
                detalhe={
                    temSaldo ? (
                        <>
                            <Valor>{saldo}</Valor> hoje, <Valor>{aPagar}</Valor> a pagar neste mês
                        </>
                    ) : mesAtual ? (
                        'Saldo indisponível'
                    ) : (
                        'Só no mês atual'
                    )
                }
            >
                {temSaldo ? (
                    <span className={saldoFinal < 0 ? 'text-destructive' : 'text-positivo'}>
                        <Valor girar>{saldoFinal}</Valor>
                    </span>
                ) : (
                    '—'
                )}
            </Item>
        </div>
    );
}

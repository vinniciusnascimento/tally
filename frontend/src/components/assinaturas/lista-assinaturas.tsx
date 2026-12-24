import { Check, Circle, CircleDashed, Pause } from 'lucide-react';
import { useLayoutEffect, useRef, type CSSProperties } from 'react';

import { IconeTroca } from '@/components/efeitos/icone-troca';
import { useApp } from '@/components/layout/app-context';
import { useFinancas } from '@/components/layout/financas-context';
import { MarcaConta } from '@/components/transacoes/seletores-transacao';
import { Button } from '@/components/ui/button';
import { Valor } from '@/components/valor';
import { foraDoExtrato, type SituacaoAssinatura } from '@/data/assinaturas';
import type { Assinatura } from '@/data/tipos';
import { usePulso } from '@/hooks/use-pulso';
import { elastico } from '@/lib/elastico';
import { diaAtras, diaMesAno, prazoCurto } from '@/lib/formato';
import { cn } from '@/lib/utils';

import { LogoAssinatura } from './logo-assinatura';

const colunas = 'lg:grid lg:grid-cols-[minmax(0,1fr)_12.5rem_12rem_10rem_9rem] lg:items-center';

interface SituacaoProps {
    situacao: SituacaoAssinatura;
    aoMarcar: (paga: boolean) => void;
}

function Situacao({ situacao, aoMarcar }: SituacaoProps) {
    const { mes } = useApp();
    const { contas } = useFinancas();
    const [pulsando, pulsar] = usePulso();
    const { assinatura, vencimento, paga, cobranca } = situacao;

    if (assinatura.pausada || !vencimento) {
        return (
            <span className="flex h-9 items-center gap-2 text-sm text-muted-foreground">
                {assinatura.pausada ? (
                    <>
                        <Pause className="size-4" /> Pausada
                    </>
                ) : (
                    'Não vence neste mês'
                )}
            </span>
        );
    }

    const passou = mes < 0 || vencimento < diaAtras(0);
    const naoEncontrada =
        !paga && passou && contas.length > 0 && !foraDoExtrato(assinatura);
    const texto = paga ? 'Paga' : naoEncontrada ? 'Não encontrada' : 'A pagar';
    const Icone = paga ? Check : naoEncontrada ? CircleDashed : Circle;

    return (
        <Button
            variant="ghost"
            aria-pressed={paga}
            aria-label={`${assinatura.nome}: ${texto}. Marcar como ${paga ? 'não paga' : 'paga'}`}
            title={
                cobranca
                    ? `No extrato em ${diaMesAno(cobranca.data)}. Clique para desmarcar`
                    : `Marcar como ${paga ? 'não paga' : 'paga'}`
            }
            onClick={() => {
                if (!paga) pulsar();
                aoMarcar(!paga);
            }}
            className={cn(
                'alvo relative -ml-2.5 h-9 gap-2 rounded-full px-2.5 font-normal',
                paga ? 'text-positivo hover:text-positivo' : 'text-muted-foreground',
                naoEncontrada && 'text-primary hover:text-primary',
                pulsando && 'anim-pulso'
            )}
        >
            <IconeTroca icones={[Check, CircleDashed, Circle]} ativo={Icone} className="size-4" />
            {texto}
        </Button>
    );
}

interface ListaProps {
    situacoes: SituacaoAssinatura[];
    saindo: string | null;
    aoSair: (id: string) => void;
    aoEditar: (assinatura: Assinatura) => void;
    aoMarcar: (situacao: SituacaoAssinatura, paga: boolean) => void;
}

export function ListaAssinaturas({ situacoes, saindo, aoSair, aoEditar, aoMarcar }: ListaProps) {
    const { contas } = useFinancas();
    const linhaSaindo = useRef<HTMLLIElement>(null);

    useLayoutEffect(() => {
        const linha = linhaSaindo.current;
        linha?.style.setProperty('--altura', `${linha.offsetHeight}px`);
    }, [saindo]);

    return (
        <>
            <div
                aria-hidden
                className={cn(
                    colunas,
                    'mt-3 hidden h-9 shrink-0 border-b text-[0.8125rem] text-muted-foreground'
                )}
            >
                <span>Nome</span>
                <span>Próxima cobrança</span>
                <span>Neste mês</span>
                <span>Conta</span>
                <span className="text-right">Valor</span>
            </div>
            <ul ref={elastico} className="[--alvo:min(44px,3rem)] max-lg:mt-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                {situacoes.map((situacao, i) => {
                    const { assinatura, data } = situacao;
                    const { id, nome, valor, periodo, pausada, contaId } = assinatura;
                    const conta = contas.find(c => c.id === contaId)?.nome ?? 'Sem conta';
                    const prazo = prazoCurto(data);
                    return (
                        <li
                            key={id}
                            ref={id === saindo ? linhaSaindo : undefined}
                            inert={id === saindo}
                            onAnimationEnd={e => e.animationName === 'sair' && aoSair(id)}
                            style={{ '--atraso': `${i * 25}ms` } as CSSProperties}
                            className={cn(
                                colunas,
                                'flex flex-wrap items-center gap-x-3 border-b py-3 last:border-b-0 max-lg:first:border-t lg:gap-x-0 lg:py-1.5',
                                id === saindo ? 'anim-sair' : 'anim-mola',
                                pausada && '[&>*]:opacity-50'
                            )}
                        >
                            <button
                                type="button"
                                aria-label={`Editar ${nome}`}
                                title="Editar"
                                onClick={() => aoEditar(assinatura)}
                                className="alvo relative flex min-w-0 items-center gap-3 rounded-lg py-1 text-left text-sm font-medium outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring max-lg:flex-1 lg:mr-4"
                            >
                                <LogoAssinatura nome={nome} />
                                <span className="truncate">{nome}</span>
                            </button>
                            <span className="text-sm max-lg:order-3 max-lg:basis-full max-lg:text-[0.8125rem] max-lg:text-muted-foreground">
                                {pausada ? (
                                    '—'
                                ) : (
                                    <>
                                        {diaMesAno(data)}
                                        {prazo && (
                                            <span className="ml-2 text-[0.8125rem] text-muted-foreground">
                                                {prazo}
                                            </span>
                                        )}
                                    </>
                                )}
                            </span>
                            <div className="max-lg:order-4 max-lg:flex-1">
                                <Situacao
                                    situacao={situacao}
                                    aoMarcar={paga => aoMarcar(situacao, paga)}
                                />
                            </div>
                            <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground max-lg:order-5">
                                <MarcaConta nome={conta} />
                                <span className="truncate">{conta}</span>
                            </span>
                            <span className="text-right text-sm font-medium whitespace-nowrap max-lg:order-2">
                                <Valor>{valor}</Valor>
                                <span className="ml-1 text-[0.8125rem] font-normal text-muted-foreground">
                                    {periodo === 'mensal' ? '/mês' : '/ano'}
                                </span>
                            </span>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

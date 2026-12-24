import { Check, Copy, RefreshCw, ThumbsUp } from 'lucide-react';
import { useEffect, useState } from 'react';

import { IconeTroca } from '@/components/efeitos/icone-troca';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { LimiteGasto, Mensagem } from '@/data/tipos';
import { moeda } from '@/lib/formato';
import { textoParaCopiar } from '@/lib/texto-ia';

import { TextoIa } from './texto-ia';

function CartaoLimite({ nome, gasto, limite }: LimiteGasto) {
    const usado = limite ? Math.round((gasto / limite) * 100) : 0;
    return (
        <div className="rounded-3xl bg-card p-5 sm:h-[8.8125rem] sm:p-6">
            <div className="flex justify-between text-sm leading-[1.375rem]">
                <span className="font-medium">{nome}</span>
                <span className="text-muted-foreground">{usado}% do limite</span>
            </div>
            <Progress
                value={Math.min(usado, 100)}
                aria-label={`Limite de ${nome}`}
                className="mt-4 [&_[data-slot=progress-indicator]]:anim-crescer-x [&>[data-slot=progress-track]]:h-2 [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-indicator]]:bg-ia"
            />
            <div className="mt-3.5 flex flex-wrap items-center justify-between">
                <span className="text-2xl leading-9 font-semibold">{moeda(gasto)}</span>
                <span className="text-sm text-muted-foreground">de {moeda(limite)}</span>
            </div>
        </div>
    );
}


interface MensagemChatProps {
    mensagem: Mensagem;
    comAcoes: boolean;
    escrevendo: boolean;
    aoGerarDeNovo: () => void;
}

export function MensagemChat({ mensagem, comAcoes, escrevendo, aoGerarDeNovo }: MensagemChatProps) {
    const { autor, texto, limite, itens } = mensagem;
    const [copiado, setCopiado] = useState(false);

    useEffect(() => {
        if (!copiado) return;
        const fim = setTimeout(() => setCopiado(false), 1500);
        return () => clearTimeout(fim);
    }, [copiado]);

    async function copiar() {
        try {
            await navigator.clipboard.writeText(textoParaCopiar(texto));
            setCopiado(true);
        } catch (erro) {
            console.error('Erro ao copiar:', erro);
        }
    }

    if (autor === 'usuario') {
        return (
            <p className="anim-entrar max-w-[85%] self-end sm:max-w-[80%] rounded-[1.25rem] rounded-br-[0.25rem] bg-primary px-5 py-3 text-base leading-[1.625rem] font-medium break-words whitespace-pre-wrap text-primary-foreground">
                {texto}
            </p>
        );
    }

    const acoes = [
        {
            rotulo: 'Copiar',
            icones: [Copy, Check],
            icone: copiado ? Check : Copy,
            acao: () => void copiar(),
        },
        { rotulo: 'Gostei', icones: [ThumbsUp], icone: ThumbsUp },
        {
            rotulo: 'Gerar de novo',
            icones: [RefreshCw],
            icone: RefreshCw,
            acao: aoGerarDeNovo,
        },
    ];

    return (
        <div className="anim-entrar [--atraso:150ms] flex flex-col gap-4 text-[0.9375rem] leading-6 sm:text-base sm:leading-[1.625rem]">
            <TextoIa texto={texto} escrevendo={escrevendo} />
            {limite && <CartaoLimite {...limite} />}
            {itens && (
                <ul className="list-disc pl-6">
                    {itens.map(item => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            )}
            {comAcoes && (
                <div className="flex">
                    {acoes.map(({ rotulo, icones, icone, acao }) => (
                        <Button
                            key={rotulo}
                            variant="ghost"
                            className="size-11 rounded-xl text-muted-foreground"
                            aria-label={rotulo}
                            title={rotulo}
                            onClick={acao}
                        >
                            <IconeTroca
                                icones={icones}
                                ativo={icone}
                                className="size-[1.375rem]"
                                strokeWidth={1.75}
                            />
                        </Button>
                    ))}
                </div>
            )}
        </div>
    );
}

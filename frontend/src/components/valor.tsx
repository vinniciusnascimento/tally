import { TrendingDown, TrendingUp } from 'lucide-react';
import type { CSSProperties } from 'react';

import { Mascara } from '@/components/efeitos/mascara';
import { useApp } from '@/components/layout/app-context';
import { mesRelativo, moeda, nomeDoMes, percentual } from '@/lib/formato';
import { cn } from '@/lib/utils';

const FITA = ['\u00a0', ...Array.from({ length: 20 }, (_, i) => i % 10)];

function DigitosGirando({ texto }: { texto: string }) {
    const caracteres = [...texto];
    return (
        <span className="relative whitespace-nowrap">
            <span className="sr-only">{texto}</span>
            <span aria-hidden className="anim-focar inline-block whitespace-pre select-none">
                {caracteres.map((c, i) => {
                    const posicao = caracteres.length - i;
                    if (!/\d/.test(c)) return <span key={'s' + posicao}>{c}</span>;
                    return (
                        <span
                            key={'d' + posicao}
                            className="relative inline-block overflow-y-clip [clip-path:inset(0_-0.1em)]"
                        >
                            <span className="invisible">{c}</span>
                            <span
                                className="anim-rolar absolute inset-x-0 flex flex-col items-center"
                                style={{ '--digito': c, '--ordem': i } as CSSProperties}
                            >
                                {FITA.map((n, j) => (
                                    <span key={j}>{n}</span>
                                ))}
                            </span>
                        </span>
                    );
                })}
            </span>
        </span>
    );
}

export function Valor({
    children,
    casas = 2,
    girar = false,
    pronto = true,
}: {
    children: number;
    casas?: number;
    girar?: boolean;
    pronto?: boolean;
}) {
    const { valoresOcultos } = useApp();
    if (!pronto) return <span className="text-muted-foreground">—</span>;
    const texto = valoresOcultos ? 'R$ ••••' : moeda(children, casas);
    return (
        <span className="anim-surgir">
            <Mascara troca={valoresOcultos}>
                {girar && !valoresOcultos ? <DigitosGirando texto={texto} /> : texto}
            </Mascara>
        </span>
    );
}

export function Variacao({ valor, className }: { valor: number | null; className?: string }) {
    const { mes } = useApp();
    const mesAnterior = nomeDoMes(mesRelativo(mes - 1));
    const Icone = valor !== null && valor < 0 ? TrendingDown : TrendingUp;
    return (
        <p className={cn('flex items-center gap-1.5 text-[0.8125rem] leading-5', className)}>
            {valor === null ? (
                <span className="text-muted-foreground">Sem dados de {mesAnterior}</span>
            ) : (
                <>
                    <span
                        className={cn(
                            'flex items-center gap-1.5',
                            valor < 0 ? 'text-destructive' : 'text-positivo'
                        )}
                    >
                        <Icone className="size-4" />
                        {percentual(valor)}
                    </span>
                    <span className="text-muted-foreground">vs. {mesAnterior}</span>
                </>
            )}
        </p>
    );
}

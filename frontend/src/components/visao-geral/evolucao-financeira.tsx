import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { CartaoExpansivel } from '@/components/efeitos/cartao-expansivel';
import { useFinancas } from '@/components/layout/financas-context';
import { Valor } from '@/components/valor';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { MesHistorico } from '@/data/tipos';
import { cn } from '@/lib/utils';

const series: Record<string, (mes: MesHistorico) => number> = {
    'Saldo do mês': mes => mes.receitas - mes.despesas,
    Receitas: mes => mes.receitas,
    Despesas: mes => mes.despesas,
};

const ALTURA = 155;
const BASE = 41;
const porcento = (y: number) => `${(y / (ALTURA + BASE)) * 100}%`;

export function EvolucaoFinanceira() {
    const { temDados, historico } = useFinancas();
    const [serie, setSerie] = useState('Saldo do mês');
    const [periodo, setPeriodo] = useState(6);
    const [ativo, setAtivo] = useState(3);

    const meses = historico.slice(-periodo);
    const valores = meses.map(series[serie]);
    const maximo = Math.max(...valores, 0);
    const minimo = Math.min(...valores, 0);
    const amplitude = maximo - minimo;
    const pontos = valores.map((valor, i) => ({
        x: ((i + 0.5) / valores.length) * 100,
        y: amplitude ? ((valor - minimo) / amplitude) * ALTURA : 0,
    }));
    const selecionado = pontos[ativo];

    const yLinha = (y: number) => ALTURA - y;
    const linha = pontos.reduce(
        (caminho, { x, y }, i) => {
            if (i === 0) return `${caminho} L ${x} ${yLinha(y)}`;
            const anterior = pontos[i - 1];
            const meio = (anterior.x + x) / 2;
            return `${caminho} C ${meio} ${yLinha(anterior.y)} ${meio} ${yLinha(y)} ${x} ${yLinha(y)}`;
        },
        `M 0 ${yLinha(pontos[0].y)}`
    );
    const linhaCompleta = `${linha} L 100 ${yLinha(pontos[pontos.length - 1].y)}`;

    return (
        <CartaoExpansivel
            titulo="Evolução financeira"
            className="[--atraso:80ms] h-[21.75rem] overflow-hidden lg:h-auto"
        >
            <div className="flex h-8 items-center justify-between pr-10">
                <h2 className="text-lg font-medium whitespace-nowrap max-[359px]:text-[0.9375rem] sm:text-[1.375rem]">
                    Evolução financeira
                </h2>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                variant="secondary"
                                className="alvo relative h-8 gap-1.5 rounded-full pr-[0.5625rem] pl-[0.6875rem] text-[0.8125rem] font-normal"
                            />
                        }
                    >
                        {periodo} meses
                        <ChevronDown className="size-3.5 text-muted-foreground" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-32 rounded-2xl p-2">
                        <DropdownMenuRadioGroup
                            value={periodo}
                            onValueChange={(novo: number) => {
                                setPeriodo(novo);
                                setAtivo(Math.floor(novo / 2));
                            }}
                        >
                            {[3, 6, 12].map(opcao => (
                                <DropdownMenuRadioItem
                                    key={opcao}
                                    value={opcao}
                                    className="rounded-lg py-2 pl-2.5"
                                >
                                    {opcao} meses
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <ToggleGroup
                aria-label="Série do gráfico"
                value={[serie]}
                onValueChange={([nova]) => nova && setSerie(nova)}
                className="mt-2 gap-4 max-[359px]:gap-2.5 sm:gap-5"
            >
                {Object.keys(series).map(nome => (
                    <ToggleGroupItem
                        key={nome}
                        value={nome}
                        className="alvo relative h-[1.375rem] min-w-0 rounded-sm px-0 font-normal text-muted-foreground hover:bg-transparent aria-pressed:bg-transparent aria-pressed:text-foreground"
                    >
                        {nome}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>

            <div className="absolute inset-x-0 bottom-0 h-[min(12.25rem,100%-8.875rem)] in-data-expandido:h-[calc(100%-8.875rem)]">
                <svg
                    key={`${serie}-${periodo}`}
                    aria-hidden
                    className="anim-revelar absolute inset-0 size-full overflow-visible"
                    viewBox={`0 0 100 ${ALTURA + BASE}`}
                    preserveAspectRatio="none"
                >
                    <defs>
                        <linearGradient id="preenchimento-evolucao" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="var(--ia)" stopOpacity="0.5" />
                            <stop offset="100%" stopColor="var(--ia)" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    <path
                        d={`${linhaCompleta} V ${ALTURA + BASE} H 0 Z`}
                        fill="url(#preenchimento-evolucao)"
                    />
                    <path
                        d={linhaCompleta}
                        fill="none"
                        stroke="var(--ia)"
                        strokeWidth="3"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>

                <div
                    className="anim-surgir absolute w-px transition-[left,height] duration-300 ease-out -translate-x-1/2 bg-foreground/60"
                    style={{
                        left: `${selecionado.x}%`,
                        bottom: porcento(BASE),
                        height: porcento(selecionado.y),
                    }}
                />
                <div
                    className="anim-surgir absolute size-2.5 transition-[left,bottom] duration-300 ease-out -translate-x-1/2 translate-y-1/2 rounded-full bg-foreground"
                    style={{ left: `${selecionado.x}%`, bottom: porcento(BASE + selecionado.y) }}
                />
                <div
                    className="anim-surgir absolute flex h-8 min-w-20 transition-[left,bottom] duration-300 ease-out -translate-x-1/2 items-center justify-center rounded-[0.625rem] bg-foreground px-3 text-[0.8125rem] font-medium whitespace-nowrap text-background shadow-pill"
                    style={{
                        left: `clamp(3.25rem, ${selecionado.x}%, 100% - 3.25rem)`,
                        bottom: `calc(${porcento(BASE + selecionado.y)} + 0.75rem)`,
                    }}
                >
                    <Valor casas={0} pronto={temDados}>
                        {valores[ativo]}
                    </Valor>
                </div>

                <div className="absolute inset-0 flex">
                    {meses.map(({ mes }, i) => (
                        <button
                            key={i}
                            type="button"
                            aria-pressed={i === ativo}
                            onMouseEnter={() => setAtivo(i)}
                            onFocus={() => setAtivo(i)}
                            onClick={() => setAtivo(i)}
                            className={cn(
                                'flex min-w-0 flex-1 items-end justify-center transition-colors pb-3.5 text-[0.8125rem] leading-5 outline-none',
                                periodo === 12 && 'max-sm:text-[0.6875rem]',
                                i === ativo ? 'text-foreground' : 'text-muted-foreground'
                            )}
                        >
                            {mes}
                        </button>
                    ))}
                </div>
            </div>
        </CartaoExpansivel>
    );
}

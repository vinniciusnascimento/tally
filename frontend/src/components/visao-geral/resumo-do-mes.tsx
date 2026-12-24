import { CartaoExpansivel } from '@/components/efeitos/cartao-expansivel';
import { useFinancas } from '@/components/layout/financas-context';
import { Valor, Variacao } from '@/components/valor';
import { categorias } from '@/data/catalogo';
import type { GastoCategoria } from '@/data/tipos';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';

const TAMANHO = 242;
const ESPESSURA = 14;
const RAIO = (TAMANHO - ESPESSURA) / 2;
const VAO = 0.006;

function Anel({ gastos, total }: { gastos: GastoCategoria[]; total: number }) {
    const comGasto = gastos.filter(g => g.valor > 0);
    const vao = comGasto.length > 1 ? VAO : -VAO;
    const fatias = comGasto.map(({ categoria, valor }, i) => ({
        categoria,
        inicio: comGasto.slice(0, i).reduce((soma, g) => soma + g.valor, 0) / total,
        tamanho: Math.max(valor / total - vao, 0.001),
    }));
    const circulo = {
        cx: TAMANHO / 2,
        cy: TAMANHO / 2,
        r: RAIO,
        fill: 'none',
        strokeWidth: ESPESSURA,
    };
    return (
        <svg
            aria-hidden
            viewBox={`0 0 ${TAMANHO} ${TAMANHO}`}
            className="size-[15.125rem] -rotate-90 lg:in-data-expandido:size-[20rem]"
        >
            <circle {...circulo} className="stroke-secondary" />
            {fatias.map(({ categoria, inicio, tamanho }) => (
                <circle
                    key={categoria}
                    {...circulo}
                    className="anim-anel"
                    stroke={categorias[categoria].cor}
                    pathLength={1}
                    strokeDasharray={`${tamanho} 1`}
                    strokeDashoffset={-inicio}
                />
            ))}
        </svg>
    );
}

export function ResumoDoMes() {
    const { carregando, temDados, gastosPorCategoria, resumo } = useFinancas();
    const { economia, variacaoEconomia } = resumo;
    const telaLarga = useMediaQuery('(min-width: 1024px)');
    const totalGasto = gastosPorCategoria.reduce((soma, g) => soma + g.valor, 0);
    const maior = gastosPorCategoria.find(g => g.valor > 0);

    return (
        <CartaoExpansivel
            titulo="Resumo do mês"
            largura={telaLarga ? '32rem' : '64rem'}
            altura="51rem"
            className="[--atraso:200ms] flex flex-col items-center justify-between gap-8 md:max-lg:grid md:max-lg:grid-cols-[15.125rem_1fr] md:max-lg:gap-x-12 lg:gap-0"
        >
            <div className="relative">
                <Anel gastos={gastosPorCategoria} total={totalGasto} />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-[0.8125rem] text-muted-foreground">
                    <p className="text-[2.5rem] leading-[3.25rem] font-medium text-foreground">
                        {maior
                            ? `${Math.round((maior.valor / totalGasto) * 100)}%`
                            : temDados
                              ? '0%'
                              : '—'}
                    </p>
                    <p className="leading-[1.375rem]">
                        {maior
                            ? `em ${categorias[maior.categoria].nome}`
                            : temDados
                              ? 'Sem gastos no mês'
                              : carregando
                                ? 'Carregando gastos…'
                                : 'Gastos indisponíveis'}
                    </p>
                    {maior && (
                        <p className="leading-[1.375rem]">
                            <Valor casas={0}>{maior.valor}</Valor> de{' '}
                            <Valor casas={0}>{totalGasto}</Valor>
                        </p>
                    )}
                </div>
            </div>

            <div className="flex flex-col items-center">
                <p className="text-[1.75rem] leading-[2.625rem] font-medium">
                    <Valor girar pronto={temDados}>
                        {economia}
                    </Valor>
                </p>
                <h2 className="text-sm leading-[1.3125rem] text-muted-foreground">
                    Economia do mês
                </h2>
                <Variacao
                    valor={variacaoEconomia}
                    className={cn('mt-0.5', !temDados && 'invisible')}
                />
            </div>

            <div className="w-full md:max-lg:col-start-2 md:max-lg:row-span-2 md:max-lg:row-start-1">
                <div className="anim-crescer-x flex h-2 gap-0.5 overflow-hidden rounded-full">
                    {totalGasto ? (
                        gastosPorCategoria.map(({ categoria, valor }) => (
                            <span
                                key={categoria}
                                className="basis-0 rounded-[0.125rem]"
                                style={{ flexGrow: valor, background: categorias[categoria].cor }}
                            />
                        ))
                    ) : (
                        <span className="flex-1 bg-secondary" />
                    )}
                </div>
                <ul className="mt-5 flex flex-col gap-6">
                    {gastosPorCategoria.map(({ categoria, valor }) => {
                        const { nome, cor, icone: Icone } = categorias[categoria];
                        return (
                            <li
                                key={categoria}
                                className="flex h-6 items-center gap-3 text-[0.9375rem] leading-6"
                            >
                                <Icone
                                    className="size-6"
                                    strokeWidth={1.5}
                                    style={{ color: cor }}
                                />
                                <span className="flex-1">{nome}</span>
                                {totalGasto > 0 && (
                                    <span className="hidden text-[0.8125rem] text-muted-foreground in-data-expandido:inline">
                                        {Math.round((valor / totalGasto) * 100)}%
                                    </span>
                                )}
                                <span>
                                    <Valor girar pronto={temDados}>
                                        {valor}
                                    </Valor>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </CartaoExpansivel>
    );
}

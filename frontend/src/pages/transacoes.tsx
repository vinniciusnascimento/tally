import { ChevronLeft, ChevronRight, ListFilter, Search } from 'lucide-react';
import { useState, type CSSProperties } from 'react';

import { Cartao } from '@/components/cartao';
import { Mascara } from '@/components/efeitos/mascara';
import { useApp } from '@/components/layout/app-context';
import { Cabecalho } from '@/components/layout/cabecalho';
import { useFinancas } from '@/components/layout/financas-context';
import { ListaTransacoes } from '@/components/transacoes/lista-transacoes';
import { SeletorCategoria, SeletorConta } from '@/components/transacoes/seletores-transacao';
import { Valor } from '@/components/valor';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { categoriaIds, categorias } from '@/data/catalogo';
import { useMediaQuery } from '@/hooks/use-media-query';
import { dataCurta, moedaComSinal } from '@/lib/formato';
import { cn } from '@/lib/utils';

const POR_PAGINA = 11;
const PAGINAS_VISIVEIS = 3;
const tipos = ['Todas', 'Receitas', 'Despesas'];

interface GrupoFiltroProps<T extends string> {
    rotulo: string;
    opcoes: { id: T; nome: string }[];
    selecionados: T[];
    aoMudar: (selecionados: T[]) => void;
}

function GrupoFiltro<T extends string>({
    rotulo,
    opcoes,
    selecionados,
    aoMudar,
}: GrupoFiltroProps<T>) {
    return (
        <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2.5 py-1.5">{rotulo}</DropdownMenuLabel>
            {opcoes.map(({ id, nome }) => (
                <DropdownMenuCheckboxItem
                    key={id}
                    className="rounded-lg py-2 pl-2.5"
                    checked={selecionados.includes(id)}
                    onCheckedChange={marcado =>
                        aoMudar(
                            marcado
                                ? [...selecionados, id]
                                : selecionados.filter(outro => outro !== id)
                        )
                    }
                >
                    {nome}
                </DropdownMenuCheckboxItem>
            ))}
        </DropdownMenuGroup>
    );
}

export function Transacoes() {
    const { valoresOcultos } = useApp();
    const { carregando, temDados, contas, transacoes, resumo } = useFinancas();
    const telaLarga = useMediaQuery('(min-width: 1024px)');
    const [busca, setBusca] = useState('');
    const [tipo, setTipo] = useState('Todas');
    const [categoriasAtivas, setCategoriasAtivas] = useState<typeof categoriaIds>([]);
    const [contasAtivas, setContasAtivas] = useState<string[]>([]);
    const [paginaEscolhida, setPagina] = useState(1);

    const filtradas = transacoes.filter(
        t =>
            t.descricao.toLowerCase().includes(busca.trim().toLowerCase()) &&
            (tipo === 'Todas' || (tipo === 'Receitas' ? t.valor > 0 : t.valor < 0)) &&
            (!categoriasAtivas.length || categoriasAtivas.includes(t.categoria)) &&
            (!contasAtivas.length || contasAtivas.includes(String(t.contaId)))
    );
    const categoriasDoMes = categoriaIds.filter(
        id => categoriasAtivas.includes(id) || transacoes.some(t => t.categoria === id)
    );
    const totalFiltros = categoriasAtivas.length + contasAtivas.length;
    const paginas = Math.max(Math.ceil(filtradas.length / POR_PAGINA), 1);
    const pagina = Math.min(paginaEscolhida, paginas);
    const inicio = (pagina - 1) * POR_PAGINA;
    const primeiroNumero = Math.max(1, Math.min(pagina - 1, paginas - PAGINAS_VISIVEIS + 1));
    const numeros = Array.from(
        { length: Math.min(PAGINAS_VISIVEIS, paginas) },
        (_, i) => primeiroNumero + i
    );
    const visiveis = filtradas.slice(inicio, inicio + POR_PAGINA);

    return (
        <>
            <Cabecalho titulo="Transações" />

            <div className="anim-entrar mt-6 flex flex-wrap items-center gap-3 md:mt-8 lg:mt-(--folga) lg:shrink-0">
                <div className="relative min-w-60 flex-1 max-lg:basis-full">
                    <Search className="pointer-events-none absolute top-1/2 left-[1.125rem] size-[1.125rem] -translate-y-1/2 text-muted-foreground" />
                    <Input
                        aria-label="Buscar transação"
                        placeholder="Buscar transação"
                        value={busca}
                        onChange={e => setBusca(e.target.value)}
                        className="h-11 rounded-full border-transparent bg-card pl-[2.8125rem] dark:bg-card"
                    />
                </div>

                <ToggleGroup
                    aria-label="Tipo"
                    value={[tipo]}
                    onValueChange={([novo]) => novo && setTipo(novo)}
                    className="h-11 gap-0 rounded-full bg-card p-1 max-md:w-full"
                >
                    {tipos.map(nome => (
                        <ToggleGroupItem
                            key={nome}
                            value={nome}
                            className="h-9 rounded-full px-3.5 max-md:flex-1 font-normal text-muted-foreground hover:bg-transparent aria-pressed:bg-secondary aria-pressed:font-medium aria-pressed:text-foreground"
                        >
                            {nome}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                variant="secondary"
                                className="h-11 gap-2.5 rounded-full bg-card px-[1.0625rem] font-normal max-md:w-full aria-expanded:bg-card"
                            />
                        }
                    >
                        <ListFilter className="size-4 text-muted-foreground" />
                        Filtros
                        {totalFiltros > 0 && <span className="text-primary">{totalFiltros}</span>}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="w-56 rounded-2xl p-2"
                    >
                        <GrupoFiltro
                            rotulo="Contas"
                            opcoes={contas.map(({ id, nome }) => ({ id: String(id), nome }))}
                            selecionados={contasAtivas}
                            aoMudar={setContasAtivas}
                        />
                        {categoriasDoMes.length > 0 && (
                            <>
                                <DropdownMenuSeparator />
                                <GrupoFiltro
                                    rotulo="Categorias deste mês"
                                    opcoes={categoriasDoMes.map(id => ({
                                        id,
                                        nome: categorias[id].nome,
                                    }))}
                                    selecionados={categoriasAtivas}
                                    aoMudar={setCategoriasAtivas}
                                />
                            </>
                        )}
                        {totalFiltros > 0 && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="rounded-lg py-2 pl-2.5"
                                    onClick={() => {
                                        setCategoriasAtivas([]);
                                        setContasAtivas([]);
                                    }}
                                >
                                    Limpar filtros
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <Cartao className="[--atraso:80ms] mt-4 flex min-h-[26.25rem] flex-1 flex-col pt-5 pb-3 sm:pt-6 sm:pb-[1.0625rem] lg:min-h-0 lg:pt-6 lg:pb-[1.0625rem]">
                <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-8 gap-y-2">
                    <h2 className="text-lg font-medium">
                        {temDados ? filtradas.length : '—'}{' '}
                        {filtradas.length === 1 ? 'transação' : 'transações'}
                    </h2>
                    <div className="flex flex-wrap gap-x-8 text-sm text-muted-foreground max-sm:w-full max-sm:justify-between">
                        <span className="flex items-center gap-2">
                            Receitas
                            <span className="text-base font-medium text-foreground">
                                <Valor girar pronto={temDados}>
                                    {resumo.receitas}
                                </Valor>
                            </span>
                        </span>
                        <span className="flex items-center gap-2">
                            Despesas
                            <span className="text-base font-medium text-foreground">
                                <Valor girar pronto={temDados}>
                                    {resumo.despesas}
                                </Valor>
                            </span>
                        </span>
                    </div>
                </div>

                {telaLarga ? (
                    <Table className="mt-3 table-fixed">
                        <colgroup>
                            <col className="w-[9.375rem]" />
                            <col />
                            <col className="w-[12.5rem]" />
                            <col className="w-40" />
                            <col className="w-40" />
                        </colgroup>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent [&>th]:h-9 [&>th]:p-0 [&>th]:text-[0.8125rem] [&>th]:font-normal [&>th]:text-muted-foreground">
                                <TableHead>Data</TableHead>
                                <TableHead>Descrição</TableHead>
                                <TableHead>Categoria</TableHead>
                                <TableHead>Conta</TableHead>
                                <TableHead className="text-right">Valor</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {visiveis.map((transacao, i) => {
                                const { data, descricao, valor } = transacao;
                                const { relativo, diaMes } = dataCurta(data);
                                const primeiraDoDia = visiveis[i - 1]?.data !== data;
                                const ultimaDoDia = visiveis[i + 1]?.data !== data;
                                return (
                                    <TableRow
                                        key={transacao.id}
                                        style={{ '--atraso': `${i * 25}ms` } as CSSProperties}
                                        className={cn(
                                            'anim-mola h-(--altura-linha) [--alvo:min(44px,var(--altura-linha))] hover:bg-transparent [&>td]:p-0',
                                            ultimaDoDia
                                                ? 'h-[calc(var(--altura-linha)+1px)] border-b!'
                                                : 'border-b-0'
                                        )}
                                    >
                                        <TableCell>
                                            {primeiraDoDia && (
                                                <>
                                                    {relativo ?? diaMes}
                                                    {relativo && (
                                                        <span className="ml-2 text-[0.8125rem] text-muted-foreground">
                                                            {diaMes}
                                                        </span>
                                                    )}
                                                </>
                                            )}
                                        </TableCell>
                                        <TableCell className="truncate pr-4! font-medium">
                                            {descricao}
                                        </TableCell>
                                        <TableCell>
                                            <SeletorCategoria transacao={transacao} />
                                        </TableCell>
                                        <TableCell>
                                            <SeletorConta transacao={transacao} />
                                        </TableCell>
                                        <TableCell
                                            className={cn(
                                                'text-right font-medium',
                                                valor > 0 && 'text-positivo',
                                                valor < 0 && 'text-destructive'
                                            )}
                                        >
                                            <Mascara troca={valoresOcultos}>
                                                {valoresOcultos ? 'R$ ••••' : moedaComSinal(valor)}
                                            </Mascara>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                ) : (
                    <ListaTransacoes transacoes={visiveis} />
                )}

                {visiveis.length === 0 && (
                    <p className="anim-surgir flex flex-1 items-center justify-center text-sm text-muted-foreground">
                        {carregando
                            ? 'Carregando transações…'
                            : transacoes.length === 0
                              ? 'Nenhuma transação neste mês.'
                              : 'Nenhuma transação com esses filtros.'}
                    </p>
                )}

                <div className="mt-auto flex min-h-11 flex-wrap items-center justify-between gap-x-4 pt-2 text-[0.8125rem] max-sm:justify-center lg:pt-0 text-muted-foreground">
                    <span>
                        Mostrando {visiveis.length ? inicio + 1 : 0} a {inicio + visiveis.length} de{' '}
                        {filtradas.length}
                    </span>
                    <nav aria-label="Paginação" className="flex gap-1">
                        <Button
                            variant="ghost"
                            className="size-11 rounded-full"
                            aria-label="Página anterior"
                            disabled={pagina === 1}
                            onClick={() => setPagina(pagina - 1)}
                        >
                            <ChevronLeft className="size-[1.125rem]" />
                        </Button>
                        {numeros.map(numero => (
                            <Button
                                key={numero}
                                variant="ghost"
                                aria-current={numero === pagina ? 'page' : undefined}
                                className="size-11 rounded-full aria-[current=page]:bg-secondary aria-[current=page]:text-foreground"
                                onClick={() => setPagina(numero)}
                            >
                                {numero}
                            </Button>
                        ))}
                        <Button
                            variant="ghost"
                            className="size-11 rounded-full text-foreground"
                            aria-label="Próxima página"
                            disabled={pagina === paginas}
                            onClick={() => setPagina(pagina + 1)}
                        >
                            <ChevronRight className="size-[1.125rem]" />
                        </Button>
                    </nav>
                </div>
            </Cartao>
        </>
    );
}

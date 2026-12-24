import { Check, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

import { Mascote } from '@/components/ia/mascote';
import { useFinancas } from '@/components/layout/financas-context';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { categoriaIds, categorias, estiloDaConta } from '@/data/catalogo';
import type { CategoriaId, Transacao } from '@/data/tipos';
import { usePulso } from '@/hooks/use-pulso';
import { cn } from '@/lib/utils';

interface OpcaoSeletor<T> {
    id: T;
    nome: string;
    marca: ReactNode;
}

interface SeletorProps<T extends string | number> {
    rotulo: string;
    valor: T;
    opcoes: OpcaoSeletor<T>[];
    destaques?: OpcaoSeletor<T>[];
    aoMudar: (valor: T) => void;
    className?: string;
    children: ReactNode;
}

export function Seletor<T extends string | number>({
    rotulo,
    valor,
    opcoes,
    destaques = [],
    aoMudar,
    className,
    children,
}: SeletorProps<T>) {
    const item = ({ id, nome, marca }: OpcaoSeletor<T>) => (
        <DropdownMenuRadioItem
            key={id}
            value={id}
            closeOnClick
            className="gap-2.5 rounded-lg py-2 pl-2.5"
        >
            {marca}
            {nome}
        </DropdownMenuRadioItem>
    );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        aria-label={rotulo}
                        className={cn(
                            'alvo relative -ml-2.5 h-9 max-w-full min-w-0 gap-2 rounded-full px-2.5 font-normal',
                            className
                        )}
                    />
                }
            >
                {children}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-h-[min(20rem,var(--available-height))] w-52 rounded-2xl p-2">
                <DropdownMenuRadioGroup
                    value={valor}
                    onValueChange={(novo: T) => novo !== valor && aoMudar(novo)}
                >
                    {destaques.map(item)}
                    {destaques.length > 0 && <DropdownMenuSeparator />}
                    {opcoes.filter(o => !destaques.some(d => d.id === o.id)).map(item)}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function MarcaCategoria({ id }: { id: CategoriaId }) {
    return (
        <span
            className="size-2 shrink-0 rounded-full"
            style={{ background: categorias[id].cor }}
        />
    );
}

export function MarcaConta({ nome }: { nome: string }) {
    const { cor, corTexto } = estiloDaConta(nome);
    return (
        <span
            aria-hidden
            className="flex size-6 shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-semibold"
            style={{ background: cor, color: corTexto }}
        >
            {nome.slice(0, 2)}
        </span>
    );
}

interface SeletorTransacaoProps {
    transacao: Transacao;
    className?: string;
    semMarca?: boolean;
}

export function SeletorCategoria({ transacao, className, semMarca }: SeletorTransacaoProps) {
    const { mudarTransacao, categoriasMaisUsadas } = useFinancas();
    const [pulsando, pulsar] = usePulso();
    const { id, descricao, categoria } = transacao;
    const sugestao = categoria === 'nao_classificado' ? transacao.sugestao : null;
    const { nome } = categorias[sugestao ?? categoria];
    const opcao = (opcaoId: CategoriaId) => ({
        id: opcaoId,
        nome: categorias[opcaoId].nome,
        marca:
            opcaoId === sugestao ? (
                <Mascote className="-mx-1 size-4" />
            ) : (
                <MarcaCategoria id={opcaoId} />
            ),
    });
    const destaques = categoriasMaisUsadas.filter(c => c !== sugestao);
    if (sugestao) destaques.unshift(sugestao);

    const seletor = (
        <Seletor
            rotulo={`Categoria de ${descricao}: ${nome}${sugestao ? ' (sugestão da IA)' : ''}`}
            valor={categoria}
            opcoes={categoriaIds.map(opcao)}
            destaques={destaques.map(opcao)}
            aoMudar={nova => mudarTransacao(id, { categoria: nova })}
            className={cn(className, pulsando && 'anim-pulso')}
        >
            {sugestao ? (
                <Mascote animado className="size-4" />
            ) : (
                !semMarca && <MarcaCategoria id={categoria} />
            )}
            <span className={cn('truncate', sugestao && 'text-muted-foreground')}>{nome}</span>
        </Seletor>
    );

    if (!sugestao) return seletor;

    return (
        <div className="flex min-w-0 items-center">
            {seletor}
            <Button
                variant="ghost"
                aria-label={`Aceitar ${nome} para ${descricao}`}
                title="Aceitar sugestão da IA"
                className="alvo relative size-9 shrink-0 rounded-full text-ia"
                onClick={() => {
                    pulsar();
                    void mudarTransacao(id, { categoria: sugestao });
                }}
            >
                <Check className="size-4" />
            </Button>
        </div>
    );
}

export function SeletorConta({ transacao, className, semMarca }: SeletorTransacaoProps) {
    const { contas, mudarTransacao } = useFinancas();
    const { id, descricao, contaId } = transacao;
    const nome = contas.find(c => c.id === contaId)?.nome ?? 'Sem conta';

    return (
        <Seletor
            rotulo={`Conta de ${descricao}: ${nome}`}
            valor={contaId}
            opcoes={contas.map(conta => ({
                id: conta.id,
                nome: conta.nome,
                marca: <MarcaConta nome={conta.nome} />,
            }))}
            aoMudar={nova => mudarTransacao(id, { contaId: nova })}
            className={cn('text-muted-foreground', className)}
        >
            {!semMarca && <MarcaConta nome={nome} />}
            <span className="truncate">{nome}</span>
        </Seletor>
    );
}

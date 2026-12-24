import { categorias } from '@/data/catalogo';
import { lerBlocos, type ItemComValor } from '@/lib/texto-ia';
import { cn } from '@/lib/utils';

const categoriaPorNome = new Map(
    Object.values(categorias).map(categoria => [categoria.nome.toLowerCase(), categoria])
);

function Trechos({ children }: { children: string }) {
    return children.split('**').map((trecho, i) =>
        i % 2 === 1 ? (
            <strong key={i} className="font-semibold">
                {trecho}
            </strong>
        ) : (
            trecho
        )
    );
}

function LinhaValor({ nome, valor, detalhe }: ItemComValor) {
    const categoria = categoriaPorNome.get(nome.toLowerCase());
    const Icone = categoria?.icone;
    return (
        <li className="anim-surgir flex min-h-12 items-center gap-3 py-2.5">
            {Icone && (
                <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg"
                    style={{
                        color: `color-mix(in oklab, ${categoria.cor}, var(--foreground) var(--ajuste-cor))`,
                        background: `${categoria.cor}26`,
                    }}
                >
                    <Icone className="size-4" />
                </span>
            )}
            <span className="min-w-0 flex-1 break-words">
                {nome}
                {detalhe && (
                    <span className="block text-xs leading-4 text-muted-foreground">{detalhe}</span>
                )}
            </span>
            <span
                className={cn(
                    'font-semibold whitespace-nowrap tabular-nums',
                    valor.startsWith('+') && 'text-positivo'
                )}
            >
                {valor}
            </span>
        </li>
    );
}

export function TextoIa({ texto, escrevendo }: { texto: string; escrevendo: boolean }) {
    return lerBlocos(texto, escrevendo).map((bloco, i) => {
        switch (bloco.tipo) {
            case 'titulo':
                return (
                    <h2 key={i} className="mt-1 text-base font-semibold break-words sm:text-lg">
                        {bloco.texto}
                    </h2>
                );
            case 'paragrafo':
                return (
                    <p key={i} className="break-words whitespace-pre-wrap">
                        <Trechos>{bloco.texto}</Trechos>
                    </p>
                );
            case 'valores':
                return (
                    <ul key={i} className="divide-y rounded-3xl bg-card px-5 py-2 sm:px-6">
                        {bloco.itens.map((item, j) => (
                            <LinhaValor key={j} {...item} />
                        ))}
                    </ul>
                );
            case 'lista': {
                const Lista = bloco.numerada ? 'ol' : 'ul';
                return (
                    <Lista
                        key={i}
                        className={cn(
                            'flex flex-col gap-2 pl-6 marker:font-medium marker:text-ia',
                            bloco.numerada ? 'list-decimal' : 'list-disc'
                        )}
                    >
                        {bloco.itens.map((item, j) => (
                            <li key={j} className="anim-surgir pl-1 break-words">
                                <Trechos>{item}</Trechos>
                            </li>
                        ))}
                    </Lista>
                );
            }
        }
    });
}

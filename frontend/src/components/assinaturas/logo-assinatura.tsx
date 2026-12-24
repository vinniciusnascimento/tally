import { acharMarca } from '@/data/marcas';

export function LogoAssinatura({ nome }: { nome: string }) {
    const marca = acharMarca(nome);
    return (
        <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-semibold text-secondary-foreground"
        >
            {marca ? (
                <svg
                    viewBox="0 0 24 24"
                    className="size-[1.125rem]"
                    fill={marca.cor ?? 'currentColor'}
                >
                    <path d={marca.desenho} />
                </svg>
            ) : (
                nome.slice(0, 1).toUpperCase()
            )}
        </span>
    );
}

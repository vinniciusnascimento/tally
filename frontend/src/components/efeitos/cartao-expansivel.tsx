import { Dialog } from '@base-ui/react/dialog';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

import { Cartao } from '@/components/cartao';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const botao =
    'alvo absolute top-5 right-5 z-10 size-8 rounded-full text-muted-foreground sm:top-8 sm:right-8 lg:top-(--margem-cartao) lg:right-(--margem-cartao)';

interface CartaoExpansivelProps {
    titulo: string;
    className?: string;
    largura?: string;
    altura?: string;
    children: ReactNode;
}

export function CartaoExpansivel({
    titulo,
    className,
    largura = '64rem',
    altura = '40rem',
    children,
}: CartaoExpansivelProps) {
    const cartao = useRef<HTMLElement>(null);
    const abrirRef = useRef<HTMLButtonElement>(null);
    const [aberto, setAberto] = useState(false);
    const [ampliado, setAmpliado] = useState(false);
    const [origem, setOrigem] = useState<CSSProperties>({});

    function mudar(abrir: boolean) {
        const { left, top, width, height } = cartao.current!.getBoundingClientRect();
        setOrigem({
            '--de-x': `${left}px`,
            '--de-y': `${top}px`,
            '--de-l': `${width}px`,
            '--de-a': `${height}px`,
        } as CSSProperties);
        if (abrir) setAmpliado(true);
        setAberto(abrir);
    }

    function aoClicar(evento: MouseEvent<HTMLElement>) {
        const alvo = evento.target as Element;
        if (!evento.currentTarget.contains(alvo) || alvo.closest('button, a')) return;
        mudar(true);
    }

    return (
        <>
            <Cartao
                ref={cartao}
                onClick={aoClicar}
                className={cn('relative cursor-zoom-in', className, ampliado && 'opacity-0')}
            >
                {children}
                <Button
                    ref={abrirRef}
                    variant="ghost"
                    aria-label={`Ampliar ${titulo}`}
                    title="Ampliar"
                    className={botao}
                    onClick={() => mudar(true)}
                >
                    <Maximize2 className="size-4" strokeWidth={1.75} />
                </Button>
            </Cartao>

            <Dialog.Root
                open={aberto}
                onOpenChange={mudar}
                onOpenChangeComplete={abriu => !abriu && setAmpliado(false)}
            >
                <Dialog.Portal>
                    <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
                    <Dialog.Popup
                        render={<Cartao />}
                        aria-label={titulo}
                        finalFocus={abrirRef}
                        data-expandido=""
                        style={
                            {
                                ...origem,
                                '--largura': largura,
                                '--altura-ampliada': altura,
                            } as CSSProperties
                        }
                        className={cn(className, 'cartao-expandido overflow-x-hidden overflow-y-auto')}
                    >
                        {children}
                        <Dialog.Close
                            render={<Button variant="ghost" />}
                            aria-label="Reduzir"
                            title="Reduzir"
                            className={botao}
                        >
                            <Minimize2 className="size-4" strokeWidth={1.75} />
                        </Dialog.Close>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    );
}

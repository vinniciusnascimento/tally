import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

const TEMPO = 1000;

interface BotaoSegurarProps {
    rotulo: string;
    pergunta: string;
    aoConfirmar: () => void;
    disabled?: boolean;
    className?: string;
    children: ReactNode;
}

export function BotaoSegurar({
    rotulo,
    pergunta,
    aoConfirmar,
    disabled,
    className,
    children,
}: BotaoSegurarProps) {
    const [segurando, setSegurando] = useState(false);
    const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(espera.current), []);

    function comecar() {
        clearTimeout(espera.current);
        setSegurando(true);
        espera.current = setTimeout(() => {
            setSegurando(false);
            aoConfirmar();
        }, TEMPO);
    }
    function cancelar() {
        clearTimeout(espera.current);
        setSegurando(false);
    }

    return (
        <button
            type="button"
            aria-label={rotulo}
            title={rotulo}
            disabled={disabled}
            style={{ '--segurar': `${TEMPO}ms` } as CSSProperties}
            className={cn('relative touch-none overflow-hidden select-none', className)}
            onPointerDown={e => e.button === 0 && comecar()}
            onPointerUp={cancelar}
            onPointerLeave={cancelar}
            onPointerCancel={cancelar}
            onBlur={cancelar}
            onContextMenu={e => e.preventDefault()}
            onKeyDown={e => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                if (!e.repeat) comecar();
            }}
            onKeyUp={e => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                cancelar();
            }}
            onClick={e => {
                if (e.detail === 0 && window.confirm(pergunta)) aoConfirmar();
            }}
        >
            <span aria-hidden data-segurando={segurando || undefined} className="segurar-barra" />
            {children}
        </button>
    );
}

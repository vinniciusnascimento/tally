import descansando from '@/assets/mascote/descansando.svg';
import feliz from '@/assets/mascote/feliz.svg';
import pensando from '@/assets/mascote/pensando.svg';
import preocupado from '@/assets/mascote/preocupado.svg';
import respondendo from '@/assets/mascote/respondendo.svg';
import surpreso from '@/assets/mascote/surpreso.svg';
import { cn } from '@/lib/utils';

import type { Expressao } from './expressao';

const arquivos: Record<Expressao, string> = {
    pensando,
    respondendo,
    feliz,
    surpreso,
    preocupado,
    descansando,
};

for (const arquivo of Object.values(arquivos)) new Image().src = arquivo;

interface MascoteProps {
    className?: string;
    animado?: boolean;
    expressao?: Expressao | null;
}

export function Mascote({ className, animado, expressao }: MascoteProps) {
    return (
        <svg
            aria-hidden
            viewBox="0 0 150 150"
            data-expressao={expressao ?? 'neutro'}
            className={cn('shrink-0 overflow-visible', animado && 'mascote-animado', className)}
        >
            {expressao ? (
                <image href={arquivos[expressao]} x="-15" y="-15" width="180" height="180" />
            ) : (
                <g className="mascote-corpo">
                    <rect width="150" height="150" rx="43" fill="#9747DC" />
                    <g className="mascote-olhar">
                        <g
                            className="mascote-olhos"
                            stroke="#fff"
                            strokeWidth="8"
                            strokeLinecap="round"
                            fill="none"
                        >
                            <path d="M59 60V89" />
                            <path d="M91 60V90" />
                        </g>
                    </g>
                </g>
            )}
        </svg>
    );
}

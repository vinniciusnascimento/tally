import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

interface IconeTrocaProps {
    icones: LucideIcon[];
    ativo: LucideIcon;
    className?: string;
    strokeWidth?: number;
}

export function IconeTroca({ icones, ativo, className, strokeWidth }: IconeTrocaProps) {
    return (
        <span aria-hidden className={cn('icone-troca', className)}>
            {icones.map((Icone, i) => (
                <Icone
                    key={i}
                    data-ativo={Icone === ativo || undefined}
                    className="size-full"
                    strokeWidth={strokeWidth}
                />
            ))}
        </span>
    );
}

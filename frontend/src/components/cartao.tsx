import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Cartao({ className, ...props }: ComponentProps<'section'>) {
    return (
        <section
            className={cn(
                'anim-entrar rounded-3xl bg-card p-5 text-card-foreground shadow-card sm:rounded-[2rem] sm:p-8 lg:min-h-0 lg:p-(--margem-cartao)',
                className
            )}
            {...props}
        />
    );
}

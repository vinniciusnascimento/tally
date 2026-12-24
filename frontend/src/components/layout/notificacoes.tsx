import { Bell } from 'lucide-react';
import type { CSSProperties } from 'react';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { dataCurta } from '@/lib/formato';
import { cn } from '@/lib/utils';

import { useApp } from './app-context';

export function Notificacoes() {
    const { notificacoes, marcarTodasComoLidas } = useApp();
    const temNaoLidas = notificacoes.some(n => !n.lida);

    return (
        <Popover>
            <PopoverTrigger
                render={
                    <Button
                        variant="ghost"
                        className="relative order-3 size-12 rounded-full max-md:-mr-3 lg:order-none"
                        aria-label={temNaoLidas ? 'Notificações não lidas' : 'Notificações'}
                    />
                }
            >
                <Bell className="size-[1.375rem]" strokeWidth={1.75} />
                {temNaoLidas && (
                    <span className="absolute top-3 right-3 size-[0.5625rem] rounded-full bg-primary" />
                )}
            </PopoverTrigger>
            <PopoverContent
                align="end"
                sideOffset={8}
                className="w-[22.5rem] max-w-[calc(100vw-2rem)] gap-0 rounded-3xl p-5 sm:p-6 shadow-[0_0.75rem_2rem_rgb(0_0_0/var(--sombra))] ring-0"
            >
                <div className="flex h-6 items-center justify-between">
                    <PopoverTitle className="text-base">Notificações</PopoverTitle>
                    {temNaoLidas && (
                        <button
                            type="button"
                            onClick={marcarTodasComoLidas}
                            className="alvo relative text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
                        >
                            Marcar todas como lidas
                        </button>
                    )}
                </div>

                {notificacoes.length === 0 ? (
                    <p className="mt-[1.375rem] text-[0.8125rem] text-muted-foreground">
                        Nenhuma notificação por enquanto.
                    </p>
                ) : (
                    <ul className="mt-[1.375rem] flex flex-col gap-5">
                        {notificacoes.map(({ id, titulo, descricao, data, lida }, i) => {
                            const { relativo, diaMes } = dataCurta(data);
                            return (
                                <li
                                    key={id}
                                    style={{ '--atraso': `${i * 50}ms` } as CSSProperties}
                                    className="anim-mola relative pl-5"
                                >
                                    {!lida && (
                                        <span className="absolute top-[0.4375rem] left-0 size-2 rounded-full bg-primary" />
                                    )}
                                    <div className="flex justify-between gap-3 text-sm leading-[1.4375rem]">
                                        <span
                                            className={cn(
                                                lida ? 'text-muted-foreground' : 'font-medium'
                                            )}
                                        >
                                            {titulo}
                                        </span>
                                        <span className="text-[0.8125rem] text-muted-foreground">
                                            {relativo ?? diaMes}
                                        </span>
                                    </div>
                                    <p className="max-w-[14.5rem] text-[0.8125rem] leading-5 text-muted-foreground">
                                        {descricao}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </PopoverContent>
        </Popover>
    );
}

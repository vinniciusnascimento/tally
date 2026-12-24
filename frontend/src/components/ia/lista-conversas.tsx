import { Plus } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

import { useApp } from '@/components/layout/app-context';
import { buttonVariants } from '@/components/ui/button';
import type { Conversa } from '@/data/tipos';
import { elastico } from '@/lib/elastico';
import { cn } from '@/lib/utils';

const grupos: Conversa['grupo'][] = ['Hoje', 'Últimos 7 dias'];

export function ListaConversas() {
    return (
        <aside
            ref={elastico}
            className="flex w-70 shrink-0 flex-col overflow-y-auto border-r px-6 pt-[calc(var(--margem-tela)+0.75rem)] pb-6 max-lg:hidden"
        >
            <PainelConversas />
        </aside>
    );
}

export function PainelConversas({ aoNavegar }: { aoNavegar?: () => void }) {
    const { conversas } = useApp();

    return (
        <>
            <h2 className="text-xl leading-[1.875rem] font-semibold">Conversas</h2>
            <Link
                to="/ia"
                onClick={aoNavegar}
                className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'mt-[1.9375rem] h-11 shrink-0 gap-2.5 rounded-xl dark:border-border dark:bg-card dark:hover:bg-secondary'
                )}
            >
                <Plus className="size-[1.125rem]" />
                Nova conversa
            </Link>

            {conversas.length === 0 && (
                <p className="mt-[1.4375rem] px-3 text-[0.8125rem] leading-5 text-muted-foreground">
                    Nenhuma conversa ainda.
                </p>
            )}
            {grupos.map(grupo => {
                const doGrupo = conversas.filter(c => c.grupo === grupo);
                if (doGrupo.length === 0) return null;
                return (
                    <section key={grupo} className="mt-[1.4375rem]">
                        <h3 className="px-3 text-xs leading-5 font-medium text-muted-foreground">
                            {grupo}
                        </h3>
                        <ul className="mt-[0.4375rem] flex flex-col gap-1">
                            {doGrupo.map(({ id, titulo }) => (
                                <li key={id}>
                                    <NavLink
                                        to={`/ia/${id}`}
                                        onClick={aoNavegar}
                                        className={({ isActive }) =>
                                            cn(
                                                'block h-11 truncate transition-colors rounded-xl px-3 text-sm leading-11 outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                                isActive
                                                    ? 'bg-secondary text-foreground'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            )
                                        }
                                    >
                                        {titulo}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}
        </>
    );
}

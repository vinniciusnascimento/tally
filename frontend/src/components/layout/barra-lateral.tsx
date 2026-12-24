import { ArrowLeftRight, CalendarSync, Landmark, LayoutDashboard } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { expressaoDaConversa } from '@/components/ia/expressao';
import { Mascote } from '@/components/ia/mascote';
import { useInativo } from '@/hooks/use-inativo';
import { cn } from '@/lib/utils';

import { useApp } from './app-context';
import { BotaoReiniciar } from './botao-reiniciar';
import { BotaoTema } from './botao-tema';
import { RelogioAtualizacao } from './relogio-atualizacao';

function MascoteMenu({ className }: { className?: string }) {
    const { conversas } = useApp();
    const inativo = useInativo();
    const expressao = expressaoDaConversa(conversas.find(c => c.respondendo));
    return (
        <Mascote
            animado
            expressao={expressao ?? (inativo ? 'descansando' : null)}
            className={className}
        />
    );
}

const links = [
    { para: '/ia', rotulo: 'IA', icone: MascoteMenu },
    { para: '/', rotulo: 'Visão geral', icone: LayoutDashboard },
    { para: '/transacoes', rotulo: 'Transações', icone: ArrowLeftRight },
    { para: '/assinaturas', rotulo: 'Assinaturas', icone: CalendarSync },
];

const item =
    'flex size-12 items-center justify-center rounded-xl text-apagado outline-none transition-colors hover:text-foreground [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:scale-110 active:[&_svg]:scale-90 focus-visible:ring-2 focus-visible:ring-ring';

export function BarraLateral() {
    return (
        <aside
            className={cn(
                'flex shrink-0 items-center bg-card',
                'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:px-2 max-md:pb-[env(safe-area-inset-bottom)]',
                'md:sticky md:top-0 md:h-svh md:w-22 md:flex-col md:justify-between md:py-9 lg:py-(--margem-tela)'
            )}
        >
            <nav
                aria-label="Principal"
                className="flex h-16 min-w-0 flex-4 items-center justify-around md:h-auto md:flex-none md:flex-col md:gap-6"
            >
                {links.map(({ para, rotulo, icone: Icone }) => (
                    <NavLink
                        key={para}
                        to={para}
                        end={para === '/'}
                        aria-label={rotulo}
                        title={rotulo}
                        className={({ isActive }) =>
                            cn(
                                item,
                                isActive && 'text-foreground',
                                Icone === MascoteMenu && !isActive && 'opacity-60 hover:opacity-100'
                            )
                        }
                    >
                        <Icone className="size-6 stroke-[1.75]" />
                    </NavLink>
                ))}
            </nav>
            <div className="flex min-w-0 flex-4 items-center justify-around md:flex-none md:flex-col md:gap-4">
                <a
                    href="https://passport.pluggy.ai/connections"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Abrir conexões da Pluggy"
                    title="Abrir conexões da Pluggy"
                    className={item}
                >
                    <Landmark className="size-6" strokeWidth={1.5} />
                </a>
                <RelogioAtualizacao />
                <BotaoReiniciar className={item} />
                <BotaoTema className={item} />
            </div>
        </aside>
    );
}

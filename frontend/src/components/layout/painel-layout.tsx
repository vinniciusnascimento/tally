import { Outlet, useLocation } from 'react-router-dom';

import { useEntrada } from '@/hooks/use-entrada';

import { Avisos } from './avisos';
import { BarraLateral } from './barra-lateral';
import { useFinancas } from './financas-context';

export function PainelLayout() {
    const { pathname } = useLocation();
    const { carregando } = useFinancas();
    const entrada = useEntrada(pathname, !carregando);

    return (
        <div className="flex min-h-svh">
            <BarraLateral />
            <main
                style={entrada}
                className="flex min-w-0 flex-1 flex-col px-4 pt-5 pb-barra-6 md:px-6 md:pt-[2.1875rem] md:pb-[2.125rem] lg:h-[max(100svh,53.75rem)] lg:max-h-[1025px] lg:px-14 lg:py-(--margem-tela)"
            >
                <Avisos />
                <Outlet />
            </main>
        </div>
    );
}

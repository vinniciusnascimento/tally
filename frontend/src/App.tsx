import { Navigate, Route, Routes } from 'react-router-dom';

import { AppProvider } from '@/components/layout/app-provider';
import { FinancasProvider } from '@/components/layout/financas-provider';
import { PainelLayout } from '@/components/layout/painel-layout';
import { Assinaturas } from '@/pages/assinaturas';
import { Ia } from '@/pages/ia';
import { Transacoes } from '@/pages/transacoes';
import { VisaoGeral } from '@/pages/visao-geral';

export default function App() {
    return (
        <AppProvider>
            <FinancasProvider>
                <Routes>
                    <Route element={<PainelLayout />}>
                        <Route index element={<VisaoGeral />} />
                        <Route path="transacoes" element={<Transacoes />} />
                        <Route path="assinaturas" element={<Assinaturas />} />
                    </Route>
                    <Route path="ia" element={<Ia />} />
                    <Route path="ia/:conversaId" element={<Ia />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </FinancasProvider>
        </AppProvider>
    );
}

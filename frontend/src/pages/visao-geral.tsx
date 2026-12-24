import { Cabecalho } from '@/components/layout/cabecalho';
import { AnaliseTally } from '@/components/visao-geral/analise-tally';
import { EvolucaoFinanceira } from '@/components/visao-geral/evolucao-financeira';
import { ReceitasDespesas } from '@/components/visao-geral/receitas-despesas';
import { ResumoDoMes } from '@/components/visao-geral/resumo-do-mes';
import { SaldoTotal } from '@/components/visao-geral/saldo-total';
import { UltimasTransacoes } from '@/components/visao-geral/ultimas-transacoes';
import { Cartao } from '@/components/cartao';
import { usuario } from '@/data/dados';
import { saudacao } from '@/lib/formato';

export function VisaoGeral() {
    return (
        <>
            <Cabecalho titulo={usuario.nome ? `${saudacao()}, ${usuario.nome}!` : `${saudacao()}!`} />
            <div className="mt-6 grid gap-4 md:mt-8 md:gap-8 lg:mt-(--folga) lg:min-h-0 lg:flex-1 lg:grid-cols-[870fr_338fr] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-(--folga)">
                <div className="grid min-w-0 gap-4 md:gap-8 lg:min-h-0 lg:grid-cols-2 lg:grid-rows-[minmax(0,368fr)_minmax(0,348fr)] lg:gap-(--folga)">
                    <Cartao className="grid gap-8 lg:col-span-2 lg:grid-cols-[349fr_409fr] lg:grid-rows-[minmax(0,1fr)] lg:gap-12">
                        <SaldoTotal />
                        <UltimasTransacoes />
                    </Cartao>
                    <EvolucaoFinanceira />
                    <ReceitasDespesas />
                </div>
                <ResumoDoMes />
                <AnaliseTally />
            </div>
        </>
    );
}

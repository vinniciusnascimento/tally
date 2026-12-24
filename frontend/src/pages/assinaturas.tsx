import { Plus } from 'lucide-react';
import { useState } from 'react';

import { ListaAssinaturas } from '@/components/assinaturas/lista-assinaturas';
import { PainelAssinatura } from '@/components/assinaturas/painel-assinatura';
import { ResumoAssinaturas } from '@/components/assinaturas/resumo-assinaturas';
import { Cartao } from '@/components/cartao';
import { useApp } from '@/components/layout/app-context';
import { Cabecalho } from '@/components/layout/cabecalho';
import { useFinancas } from '@/components/layout/financas-context';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { conferirAssinaturas, type SituacaoAssinatura } from '@/data/assinaturas';
import { TODOS } from '@/data/dados';
import type { Assinatura } from '@/data/tipos';
import { useAssinaturas } from '@/hooks/use-assinaturas';
import { chaveDoMes, mesRelativo } from '@/lib/formato';

export function Assinaturas() {
    const { perfil, mes } = useApp();
    const { carregando, contas, contasDoPerfil, transacoesDeTodos } = useFinancas();
    const {
        assinaturas,
        saindo,
        retirar,
        estado,
        recarregar,
        salvando,
        erroAoSalvar,
        limparErroAoSalvar,
        salvar,
        excluir,
        marcar,
    } = useAssinaturas();
    const [aberto, setAberto] = useState(false);
    const [emEdicao, setEmEdicao] = useState<Assinatura | null>(null);
    const [abertura, setAbertura] = useState(0);

    const inicioDoMes = mesRelativo(mes);
    const situacoes = conferirAssinaturas(assinaturas, transacoesDeTodos, inicioDoMes).filter(
        ({ assinatura }) =>
            perfil === TODOS || contasDoPerfil.some(c => c.id === assinatura.contaId)
    );

    function abrir(assinatura: Assinatura | null) {
        limparErroAoSalvar();
        setEmEdicao(assinatura);
        setAbertura(n => n + 1);
        setAberto(true);
    }

    const fecharSeDeuCerto = async (acao: Promise<boolean>) => {
        if (await acao) setAberto(false);
    };

    async function marcarNoMes({ assinatura, cobranca }: SituacaoAssinatura, paga: boolean) {
        const marca = paga || cobranca ? paga : null;
        await marcar(assinatura.id, chaveDoMes(inicioDoMes), marca);
    }

    return (
        <>
            <Cabecalho titulo="Assinaturas" />
            <ResumoAssinaturas situacoes={situacoes} pronto={estado === 'pronto'} />

            <Cartao className="[--atraso:240ms] mt-4 flex min-h-[26.25rem] flex-1 flex-col pt-5 pb-3 sm:pt-6 sm:pb-4 lg:min-h-0 lg:pt-6 lg:pb-4">
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-medium">
                        {situacoes.length} {situacoes.length === 1 ? 'assinatura' : 'assinaturas'}
                    </h2>
                    <Button
                        disabled={contas.length === 0}
                        onClick={() => abrir(null)}
                        className="h-11 gap-2.5 rounded-full px-5 shadow-primary hover:bg-primary/85"
                    >
                        <Plus className="size-[1.125rem]" />
                        Nova assinatura
                    </Button>
                </div>

                {erroAoSalvar && !aberto && (
                    <p role="alert" className="mt-3 text-sm text-destructive">
                        Não foi possível salvar a alteração. Tente de novo.
                    </p>
                )}

                {estado === 'erro' ? (
                    <div
                        role="alert"
                        className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground"
                    >
                        Não foi possível carregar suas assinaturas.
                        <Button
                            variant="secondary"
                            className="h-9 rounded-full px-4"
                            onClick={recarregar}
                        >
                            Tentar de novo
                        </Button>
                    </div>
                ) : carregando || estado === 'carregando' || situacoes.length === 0 ? (
                    <p className="anim-surgir flex flex-1 items-center justify-center text-center text-sm text-muted-foreground">
                        {carregando || estado === 'carregando'
                            ? 'Carregando assinaturas…'
                            : assinaturas.length === 0
                              ? 'Cadastre a primeira para ver quanto sobra depois de pagar todas.'
                              : `Nenhuma assinatura em ${perfil}.`}
                    </p>
                ) : (
                    <ListaAssinaturas
                        situacoes={situacoes}
                        saindo={saindo}
                        aoSair={retirar}
                        aoEditar={abrir}
                        aoMarcar={marcarNoMes}
                    />
                )}
            </Cartao>

            <Sheet open={aberto} onOpenChange={setAberto}>
                <SheetContent className="overflow-y-auto bg-background p-6 max-sm:data-[side=right]:w-full">
                    <PainelAssinatura
                        key={abertura}
                        assinatura={emEdicao}
                        contaInicial={(perfil === TODOS ? contas : contasDoPerfil)[0]?.id ?? 1}
                        salvando={salvando}
                        erroAoSalvar={erroAoSalvar}
                        aoSalvar={dados => fecharSeDeuCerto(salvar(dados))}
                        aoExcluir={id => fecharSeDeuCerto(excluir(id))}
                    />
                </SheetContent>
            </Sheet>
        </>
    );
}

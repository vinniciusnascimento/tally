import { useEffect, useRef } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import { AvatarIa } from '@/components/ia/avatar-ia';
import { CampoMensagem } from '@/components/ia/campo-mensagem';
import { expressaoDaConversa } from '@/components/ia/expressao';
import { GavetaConversas } from '@/components/ia/gaveta-conversas';
import { ListaConversas } from '@/components/ia/lista-conversas';
import { MensagemChat } from '@/components/ia/mensagem-chat';
import { Sugestoes } from '@/components/ia/sugestoes';
import { useApp } from '@/components/layout/app-context';
import { BarraLateral } from '@/components/layout/barra-lateral';
import { Button } from '@/components/ui/button';
import { useEntrada } from '@/hooks/use-entrada';

export function Ia() {
    const { conversaId } = useParams();
    const { conversas, enviarMensagem, responderDeNovo } = useApp();
    const navigate = useNavigate();
    const entrada = useEntrada('/ia');
    const fim = useRef<HTMLDivElement>(null);
    const conversa = conversas.find(c => c.id === conversaId);
    const rolagem = useRef<HTMLDivElement>(null);
    const totalMensagens = conversa?.mensagens.length;
    const ultima = conversa?.mensagens.at(-1);
    const expressao = expressaoDaConversa(conversa);

    useEffect(() => {
        fim.current?.scrollIntoView({ block: 'end' });
    }, [conversaId, totalMensagens, conversa?.erro]);

    useEffect(() => {
        const area = rolagem.current;
        if (area && area.scrollHeight - area.scrollTop - area.clientHeight < 120) {
            fim.current?.scrollIntoView({ block: 'end' });
        }
    }, [ultima?.texto, conversa?.respondendo]);

    if (conversaId && !conversa) return <Navigate to="/ia" replace />;

    const enviar = (texto: string) => navigate(`/ia/${enviarMensagem(texto, conversaId)}`);

    return (
        <div className="flex h-dvh md:min-h-[40rem]">
            <BarraLateral />
            <ListaConversas />
            <main className="flex min-w-0 flex-1 flex-col items-center pb-barra-2 md:pb-4">
                {conversa ? (
                    <>
                        <header className="flex w-full shrink-0 items-center gap-3 px-4 pt-4 md:px-6 lg:px-10 lg:pt-[calc(var(--margem-tela)+0.3125rem)]">
                            <GavetaConversas />
                            <AvatarIa expressao={expressao} />
                            <h1 className="text-base font-semibold">Assistente</h1>
                        </header>
                        <div
                            ref={rolagem}
                            className="mt-4 w-full flex-1 overflow-y-auto px-4 md:mt-6 md:px-6"
                        >
                            <div
                                key={conversa.id}
                                className="mx-auto flex max-w-[47.5rem] flex-col gap-8 pb-6"
                            >
                                {conversa.mensagens.map((mensagem, i) => (
                                    <MensagemChat
                                        key={mensagem.id}
                                        mensagem={mensagem}
                                        comAcoes={
                                            !conversa.respondendo &&
                                            i === conversa.mensagens.length - 1
                                        }
                                        escrevendo={
                                            conversa.respondendo &&
                                            i === conversa.mensagens.length - 1
                                        }
                                        aoGerarDeNovo={() => responderDeNovo(conversa.id)}
                                    />
                                ))}
                                {expressao === 'pensando' && (
                                    <p
                                        role="status"
                                        className="animate-pulse text-sm text-muted-foreground"
                                    >
                                        Pensando…
                                    </p>
                                )}
                                {conversa.erro && (
                                    <div role="alert" className="flex flex-wrap items-center gap-3">
                                        <p className="text-sm text-muted-foreground">
                                            {conversa.erro}
                                        </p>
                                        <Button
                                            variant="outline"
                                            className="h-11 rounded-xl px-3.5"
                                            onClick={() => responderDeNovo(conversa.id)}
                                        >
                                            Tentar de novo
                                        </Button>
                                    </div>
                                )}
                                <div ref={fim} />
                            </div>
                        </div>
                        <div className="flex w-full max-w-[50.5rem] shrink-0 flex-col items-center gap-3 px-4 md:px-6">
                            <Sugestoes aoEscolher={enviar} desativadas={conversa.respondendo} />
                            <CampoMensagem
                                key={conversa.id}
                                aoEnviar={enviar}
                                ocupado={conversa.respondendo}
                            />
                        </div>
                    </>
                ) : (
                    <>
                        <div className="w-full px-4 pt-4 md:px-6 lg:hidden">
                            <GavetaConversas />
                        </div>
                        <div
                            style={entrada}
                            className="flex w-full max-w-[50.5rem] flex-1 flex-col items-center justify-center px-4 *:anim-entrar md:px-6 lg:pt-[1.8125rem]"
                        >
                            <AvatarIa />
                            <h1 className="mt-5 [--atraso:60ms] text-center text-2xl leading-9 md:text-[2rem] md:leading-[3rem] font-semibold">
                                Como posso ajudar hoje?
                            </h1>
                            <p className="mt-2 [--atraso:120ms] text-center text-sm text-muted-foreground md:text-base">
                                Pergunte sobre gastos, metas ou qualquer transação.
                            </p>
                            <div className="mt-8 [--atraso:180ms] flex w-full md:mt-10 flex-col items-center gap-[1.0625rem]">
                                <CampoMensagem aoEnviar={enviar} />
                                <Sugestoes aoEscolher={enviar} />
                            </div>
                        </div>
                    </>
                )}
                <p className="mt-2 shrink-0 text-center text-[0.6875rem] md:mt-3 md:text-xs leading-[1.125rem] text-muted-foreground">
                    A IA pode cometer erros. Confira valores importantes.
                </p>
            </main>
        </div>
    );
}

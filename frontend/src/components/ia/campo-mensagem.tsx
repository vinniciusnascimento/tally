import { ArrowUp } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface CampoMensagemProps {
    aoEnviar: (texto: string) => void;
    ocupado?: boolean;
}

export function CampoMensagem({ aoEnviar, ocupado = false }: CampoMensagemProps) {
    const [texto, setTexto] = useState('');
    const pronto = !ocupado && texto.trim().length > 0;

    function enviar() {
        if (!pronto) return;
        aoEnviar(texto.trim());
        setTexto('');
    }

    return (
        <form
            className="w-full rounded-3xl border bg-card px-[0.6875rem] pt-[0.9375rem] pb-[0.6875rem] focus-within:border-ring/60"
            onSubmit={e => {
                e.preventDefault();
                enviar();
            }}
        >
            <Textarea
                aria-label="Mensagem"
                placeholder="Pergunte sobre suas finanças…"
                rows={1}
                maxLength={2000}
                value={texto}
                onChange={e => setTexto(e.target.value)}
                onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        enviar();
                    }
                }}
                className="max-h-40 min-h-0 resize-none rounded-none border-0 px-[0.5625rem] py-0 leading-7 focus-visible:ring-0 md:text-base dark:bg-transparent"
            />
            <div className="mt-[0.4375rem] flex items-center">
                <Button
                    type="submit"
                    className="ml-auto size-11 rounded-xl disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100"
                    aria-label="Enviar"
                    disabled={!pronto}
                >
                    <ArrowUp className="size-[1.375rem]" strokeWidth={2} />
                </Button>
            </div>
        </form>
    );
}

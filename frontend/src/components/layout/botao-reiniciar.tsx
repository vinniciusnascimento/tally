import { RotateCw } from 'lucide-react';
import { useState } from 'react';

import { BotaoSegurar } from '@/components/efeitos/botao-segurar';
import { cn } from '@/lib/utils';
import { reiniciarServidor } from '@/services/servidor';

import { useFinancas } from './financas-context';

export function BotaoReiniciar({ className }: { className?: string }) {
    const { recarregar } = useFinancas();
    const [reiniciando, setReiniciando] = useState(false);

    async function reiniciar() {
        setReiniciando(true);
        try {
            await reiniciarServidor();
            recarregar();
        } catch (erro) {
            console.error('Erro ao reiniciar:', erro);
            window.alert('Não foi possível reiniciar o servidor.');
        } finally {
            setReiniciando(false);
        }
    }

    return (
        <BotaoSegurar
            rotulo={reiniciando ? 'Reiniciando…' : 'Segure para reiniciar o servidor'}
            pergunta="Reiniciar o servidor?"
            disabled={reiniciando}
            aoConfirmar={reiniciar}
            className={className}
        >
            <RotateCw className={cn('size-6', reiniciando && 'animate-spin')} strokeWidth={1.5} />
        </BotaoSegurar>
    );
}

import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

import { tempoDecorrido } from '@/lib/formato';

import { useFinancas } from './financas-context';

export function RelogioAtualizacao() {
    const { atualizadoEm } = useFinancas();
    const [, redesenhar] = useState(0);

    useEffect(() => {
        const intervalo = setInterval(() => redesenhar(n => n + 1), 15_000);
        return () => clearInterval(intervalo);
    }, []);

    const data = atualizadoEm ? new Date(atualizadoEm) : null;
    const tempo = data ? tempoDecorrido(data) : '--';
    const descricao = data
        ? `Dados atualizados ${tempo === 'agora' ? tempo : `há ${tempo}`} (${data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })})`
        : 'Horário da última atualização indisponível';

    return (
        <div
            role="img"
            aria-label={descricao}
            title={descricao}
            className="flex size-12 flex-col items-center justify-center gap-1 text-apagado"
        >
            <Clock className="size-6" strokeWidth={1.5} />
            <span className="text-[0.6875rem] leading-none whitespace-nowrap">{tempo}</span>
        </div>
    );
}

import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';

import { IconeTroca } from '@/components/efeitos/icone-troca';
import { temaAtual, trocarTema } from '@/lib/tema';

export function BotaoTema({ className }: { className?: string }) {
    const [tema, setTema] = useState(temaAtual);
    const proximo = tema === 'escuro' ? 'claro' : 'escuro';
    const rotulo = `Usar tema ${proximo}`;

    return (
        <button
            type="button"
            aria-label={rotulo}
            title={rotulo}
            onClick={e => trocarTema(e.currentTarget, setTema)}
            className={className}
        >
            <IconeTroca
                icones={[Sun, Moon]}
                ativo={proximo === 'claro' ? Sun : Moon}
                className="size-6"
                strokeWidth={1.5}
            />
        </button>
    );
}

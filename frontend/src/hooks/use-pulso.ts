import { useEffect, useState } from 'react';

const DURACAO = 400;

export function usePulso() {
    const [pulsando, setPulsando] = useState(false);

    useEffect(() => {
        if (!pulsando) return;
        const fim = setTimeout(() => setPulsando(false), DURACAO);
        return () => clearTimeout(fim);
    }, [pulsando]);

    return [pulsando, () => setPulsando(true)] as const;
}

import { useEffect, useState, type CSSProperties } from 'react';

const DURACAO = 1500;

const vistas = new Set<string>();

export function useEntrada(pagina: string, pronta = true): CSSProperties {
    const [, setVista] = useState('');

    useEffect(() => {
        if (!pronta || vistas.has(pagina)) return;
        const espera = setTimeout(() => {
            vistas.add(pagina);
            setVista(pagina);
        }, DURACAO);
        return () => clearTimeout(espera);
    }, [pagina, pronta]);

    return { '--entrada': vistas.has(pagina) ? 0 : 1 } as CSSProperties;
}

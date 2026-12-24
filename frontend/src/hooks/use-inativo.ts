import { useEffect, useState } from 'react';

const TEMPO_ATE_DESCANSAR = 60_000;
const SINAIS_DE_USO = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'];

export function useInativo() {
    const [inativo, setInativo] = useState(false);

    useEffect(() => {
        let espera: ReturnType<typeof setTimeout>;
        const recomecar = () => {
            setInativo(false);
            clearTimeout(espera);
            espera = setTimeout(() => setInativo(true), TEMPO_ATE_DESCANSAR);
        };
        recomecar();
        for (const sinal of SINAIS_DE_USO) {
            window.addEventListener(sinal, recomecar, { passive: true });
        }
        return () => {
            clearTimeout(espera);
            for (const sinal of SINAIS_DE_USO) window.removeEventListener(sinal, recomecar);
        };
    }, []);

    return inativo;
}

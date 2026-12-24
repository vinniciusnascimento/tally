import { useSyncExternalStore } from 'react';

export function useMediaQuery(consulta: string) {
    return useSyncExternalStore(
        avisar => {
            const midia = window.matchMedia(consulta);
            midia.addEventListener('change', avisar);
            return () => midia.removeEventListener('change', avisar);
        },
        () => window.matchMedia(consulta).matches
    );
}

import { useState, type ReactNode } from 'react';

export function Mascara({ troca, children }: { troca: boolean; children: ReactNode }) {
    const [anterior, setAnterior] = useState(troca);
    const [trocou, setTrocou] = useState(false);
    if (anterior !== troca) {
        setAnterior(troca);
        setTrocou(true);
    }
    return (
        <span key={String(troca)} className={trocou ? 'anim-mascara' : undefined}>
            {children}
        </span>
    );
}

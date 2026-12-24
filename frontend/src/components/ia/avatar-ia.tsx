import { useInativo } from '@/hooks/use-inativo';

import type { Expressao } from './expressao';
import { Mascote } from './mascote';

export function AvatarIa({ expressao }: { expressao?: Expressao | null }) {
    const inativo = useInativo();
    return (
        <span className="flex shrink-0">
            <Mascote
                animado
                expressao={expressao ?? (inativo ? 'descansando' : null)}
                className="size-11"
            />
        </span>
    );
}

import type { Conversa } from '@/data/tipos';

export type Expressao =
    | 'pensando'
    | 'respondendo'
    | 'feliz'
    | 'surpreso'
    | 'preocupado'
    | 'descansando';

export function expressaoDaConversa(conversa: Conversa | undefined): Expressao | null {
    if (!conversa?.respondendo) return null;
    return conversa.mensagens.at(-1)?.autor === 'usuario' ? 'pensando' : 'respondendo';
}

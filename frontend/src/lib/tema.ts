import { flushSync } from 'react-dom';

const CHAVE = 'tally-tema';

export type Tema = 'claro' | 'escuro';

export function temaAtual(): Tema {
    return document.documentElement.classList.contains('dark') ? 'escuro' : 'claro';
}

let pedido: Tema | undefined;
let ultimaTroca: ViewTransition | undefined;

export function trocarTema(origem: Element, atualizarTela: (tema: Tema) => void) {
    const tema: Tema = (pedido ?? temaAtual()) === 'escuro' ? 'claro' : 'escuro';
    pedido = tema;

    const raiz = document.documentElement;
    const aplicar = () => {
        raiz.classList.toggle('dark', tema === 'escuro');
        flushSync(() => atualizarTela(tema));
    };

    try {
        localStorage.setItem(CHAVE, tema);
    } catch {}

    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (semMovimento || !document.startViewTransition) {
        aplicar();
        return;
    }

    const { left, top, width, height } = origem.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    raiz.style.setProperty('--tema-x', `${x}px`);
    raiz.style.setProperty('--tema-y', `${y}px`);
    raiz.style.setProperty('--tema-raio', `${raio}px`);
    raiz.classList.add('trocando-tema');

    const troca = document.startViewTransition(aplicar);
    ultimaTroca = troca;
    troca.ready.catch(() => {});
    void troca.finished.finally(() => {
        if (ultimaTroca === troca) raiz.classList.remove('trocando-tema');
    });
}

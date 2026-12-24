const MAXIMO = 14;
const PAUSA_DA_RODA = 90;

export function elastico(area: HTMLElement | null) {
    if (!area) return;

    let puxada = 0;
    let toqueY: number | null = null;
    let espera: ReturnType<typeof setTimeout> | undefined;

    function soltar() {
        if (!area || puxada === 0) return;
        puxada = 0;
        area.style.transition = 'scale 350ms var(--mola)';
        area.style.scale = '';
    }

    function puxar(distancia: number) {
        if (!area) return;
        const sobra = area.scrollHeight - area.clientHeight;
        const noComeco = area.scrollTop <= 0;
        const noFim = area.scrollTop >= sobra - 1;
        if (sobra <= 1 || (distancia < 0 ? !noComeco : !noFim)) {
            soltar();
            return;
        }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        puxada += Math.abs(distancia);
        const esticado = MAXIMO * (1 - Math.exp(-puxada / 180));
        area.style.transition = 'scale 80ms ease-out';
        area.style.transformOrigin = distancia < 0 ? 'top' : 'bottom';
        area.style.scale = `1 ${1 + esticado / area.clientHeight}`;
    }

    function aoRolar(evento: WheelEvent) {
        if (evento.ctrlKey || evento.deltaY === 0) return;
        puxar(evento.deltaY);
        clearTimeout(espera);
        espera = setTimeout(soltar, PAUSA_DA_RODA);
    }
    function aoTocar(evento: TouchEvent) {
        toqueY = evento.touches[0].clientY;
    }
    function aoArrastar(evento: TouchEvent) {
        const y = evento.touches[0].clientY;
        if (toqueY !== null && y !== toqueY) puxar(toqueY - y);
        toqueY = y;
    }

    const ouvintes = new AbortController();
    const opcoes = { passive: true, signal: ouvintes.signal };
    area.addEventListener('wheel', aoRolar, opcoes);
    area.addEventListener('touchstart', aoTocar, opcoes);
    area.addEventListener('touchmove', aoArrastar, opcoes);
    area.addEventListener('touchend', soltar, opcoes);
    area.addEventListener('touchcancel', soltar, opcoes);

    return () => {
        clearTimeout(espera);
        ouvintes.abort();
    };
}

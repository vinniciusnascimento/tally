const LETRAS_POR_SEGUNDO = 100;
const DURACAO_MAXIMA = 12;
const INTERVALO = 30;

export function criarDigitacao(aoMostrar: (texto: string) => void) {
    const semAnimacao = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let texto = '';
    let mostradas = 0;
    let anterior = 0;
    let intervalo: ReturnType<typeof setInterval> | undefined;
    let aoTerminar: (() => void) | undefined;

    function avancar() {
        const agora = performance.now();
        const velocidade = Math.max(LETRAS_POR_SEGUNDO, texto.length / DURACAO_MAXIMA);
        mostradas = semAnimacao
            ? texto.length
            : Math.min(texto.length, mostradas + ((agora - anterior) / 1000) * velocidade);
        anterior = agora;

        let fim = Math.floor(mostradas);
        if (/[\ud800-\udbff]/.test(texto.charAt(fim - 1))) fim++;
        if (fim > 0) aoMostrar(texto.slice(0, fim));

        if (mostradas < texto.length) return;
        clearInterval(intervalo);
        intervalo = undefined;
        aoTerminar?.();
    }

    return {
        receber(novo: string) {
            texto = novo;
            if (intervalo !== undefined) return;
            anterior = performance.now();
            intervalo = setInterval(avancar, INTERVALO);
        },
        terminar: () =>
            new Promise<void>(resolve => {
                if (intervalo === undefined) resolve();
                else aoTerminar = resolve;
            }),
    };
}

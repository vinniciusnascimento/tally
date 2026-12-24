export interface ItemComValor {
    nome: string;
    valor: string;
    detalhe?: string;
}

export type Bloco =
    | { tipo: 'titulo' | 'paragrafo'; texto: string }
    | { tipo: 'lista'; numerada: boolean; itens: string[] }
    | { tipo: 'valores'; itens: ItemComValor[] };

const TITULO = /^(?:#{1,6}\s+(.+)|\*\*([^*]+)\*\*:?|\s*[-*•]\s+([^:]+):(?:\*\*)?)$/;
const ITEM = /^\s*(?:[-*•]|(\d+)[.)])\s+(.+)$/;
const LINHA_ESPECIAL = /^\s*(?:#|[-*•](?:\s|$)|\d+(?:[.)]|$))/;
const COM_VALOR =
    /^(.+?)(?::\s*|\s+[-–—]\s+)([+\-−]?\s?R\$\s?-?\d[\d.]*(?:,\d{1,2})?)(?:\s*([(–—-].{1,60}))?[.;]?$/;
const MILHAR_COM_ESPACO = /(R\$\s?\d{1,3}) (?=\d{3}(?!\d))/g;

export const semNegrito = (texto: string) => texto.replaceAll('**', '');

export const textoParaCopiar = (texto: string) => semNegrito(texto).replace(/^#{1,6}\s+/gm, '');

function lerValor(item: string): ItemComValor | null {
    const partes = COM_VALOR.exec(semNegrito(item).trim());
    if (!partes) return null;
    const detalhe = partes[3]
        ?.replace(/[()]/g, '')
        .split(/(?:^|\s+)[-–—]\s+/)
        .filter(Boolean)
        .join(' · ');
    return { nome: partes[1], valor: partes[2], detalhe };
}

export function lerBlocos(texto: string, escrevendo: boolean): Bloco[] {
    const linhas = (escrevendo ? texto.replace(/(?<!\*)\*$/, '') : texto)
        .replace(MILHAR_COM_ESPACO, '$1.')
        .split('\n');
    if (escrevendo && LINHA_ESPECIAL.test(linhas[linhas.length - 1])) linhas.pop();

    const blocos: Bloco[] = [];
    let depoisDeVazia = true;
    for (const completa of linhas) {
        const linha = completa.trimEnd();
        if (linha.trim() === '') {
            depoisDeVazia = true;
            continue;
        }
        const ultimo = blocos.at(-1);
        const titulo = TITULO.exec(linha);
        const item = ITEM.exec(linha);
        if (titulo) {
            blocos.push({ tipo: 'titulo', texto: semNegrito(titulo[1] ?? titulo[2] ?? titulo[3]) });
        } else if (item) {
            const numerada = item[1] !== undefined;
            if (ultimo?.tipo === 'lista' && ultimo.numerada === numerada) ultimo.itens.push(item[2]);
            else blocos.push({ tipo: 'lista', numerada, itens: [item[2]] });
        } else if (ultimo?.tipo === 'paragrafo' && !depoisDeVazia) {
            ultimo.texto += `\n${linha}`;
        } else {
            blocos.push({ tipo: 'paragrafo', texto: linha });
        }
        depoisDeVazia = false;
    }

    return blocos.map(bloco => {
        if (bloco.tipo !== 'lista') return bloco;
        const itens = bloco.itens.map(lerValor).filter(item => item !== null);
        return itens.length === bloco.itens.length ? { tipo: 'valores', itens } : bloco;
    });
}

import { buscarUltimaAtualizacao } from './mypluggy.js';

const TRINTA_SEGUNDOS = 30 * 1000;

export async function vigiarConexao(aoAtualizar, buscar = buscarUltimaAtualizacao) {
    let inicial;

    async function verificar() {
        try {
            const atual = (await buscar())?.getTime() ?? null;
            if (inicial === undefined) inicial = atual;
            if (atual !== inicial) return aoAtualizar();
        } catch (erro) {
            console.error('Erro ao verificar a conexão na Pluggy:', erro?.message ?? erro);
        }
        setTimeout(verificar, TRINTA_SEGUNDOS);
    }

    await verificar();
}

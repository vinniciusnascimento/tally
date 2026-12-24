import { readFile, writeFile } from 'node:fs/promises';

const arquivo = new URL('./ultima-sincronizacao.json', import.meta.url);

export async function registrarSincronizacao(atualizadoEm) {
    await writeFile(arquivo, JSON.stringify({ atualizadoEm }));
}

export async function lerSincronizacao() {
    try {
        return JSON.parse(await readFile(arquivo, 'utf8')).atualizadoEm;
    } catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
    }
}

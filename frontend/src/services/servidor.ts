import { api } from './api';

const esperar = (ms: number) => new Promise(ok => setTimeout(ok, ms));

export async function reiniciarServidor() {
    await api.post('/api/v1/reiniciar');
    for (let i = 0; i < 20; i++) {
        await esperar(1000);
        try {
            await api.get('/api/v1/sincronizacao', { timeout: 2000 });
            return;
        } catch {}
    }
    throw new Error('O servidor não voltou.');
}

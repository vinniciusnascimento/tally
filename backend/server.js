import path from 'node:path';
import express from 'express';

import accountsRoutes from './routes/accounts.js';
import transactionsRoutes from './routes/transactions.js';
import sincronizacaoRoutes from './routes/sincronizacao.js';
import chatRoutes from './routes/chat.js';
import servidorRoutes from './routes/servidor.js';
import assinaturaRoutes from './routes/subscriptions.js'

import { atualizar } from './script.js';
import { vigiarConexao } from './vigia.js';

import cors from 'cors';

const QUINZE_MINUTOS = 15 * 60 * 1000;

const app = express();

const sincronizar = () =>
    atualizar().catch(erro => console.error('Erro ao atualizar:', erro));

setInterval(sincronizar, QUINZE_MINUTOS);

app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' }));
app.use('/api/v1', accountsRoutes);
app.use('/api/v1', transactionsRoutes);
app.use('/api/v1', sincronizacaoRoutes);
app.use('/api/v1', chatRoutes);
app.use('/api/v1', servidorRoutes);
app.use('/api/v1', assinaturaRoutes);

const site = path.resolve(import.meta.dirname, '../frontend/dist');

app.use(express.static(site));
app.use((req, res) => res.sendFile(path.join(site, 'index.html')));

const servidor = app.listen(3000, 'localhost', () => console.log('Rodando na porta 3000'));

function reiniciar() {
    console.log('Conexão atualizada na Pluggy: reiniciando o servidor.');
    servidor.close(() => process.exit(75));
    setInterval(() => servidor.closeIdleConnections(), 500);
    setTimeout(() => process.exit(75), 30 * 1000);
}

await vigiarConexao(reiniciar);
sincronizar();

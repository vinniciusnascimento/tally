import 'dotenv/config';
import { PluggyClient } from 'pluggy-sdk';

const { PLUGGY_CLIENT_ID, PLUGGY_CLIENT_SECRET, PLUGGY_ITEM_ID, PLUGGY_ACCOUNT_ID } = process.env;

if (!PLUGGY_CLIENT_ID || !PLUGGY_CLIENT_SECRET || !PLUGGY_ITEM_ID || !PLUGGY_ACCOUNT_ID) {
    throw new Error('Preencha as variáveis PLUGGY_* no .env');
}

const client = new PluggyClient({
    clientId: PLUGGY_CLIENT_ID,
    clientSecret: PLUGGY_CLIENT_SECRET,
});

export async function buscarUltimaAtualizacao() {
    const { lastUpdatedAt } = await client.fetchItem(PLUGGY_ITEM_ID);
    return lastUpdatedAt;
}

export async function buscarContas() {
    const { results } = await client.fetchAccounts(PLUGGY_ITEM_ID);
    const filtros = results.map(conta => ({
        pluggyId: conta.id,
        nome: conta.name,
        saldo: conta.balance,
    }));
    return filtros.filter(conta => conta.pluggyId === PLUGGY_ACCOUNT_ID);
}

export async function buscarTransacoes(accountId, dateFrom) {
    const results = await client.fetchAllTransactions(accountId, { dateFrom });
    return results.map(transacao => ({
        pluggyId: transacao.id,
        type: transacao.type === 'CREDIT' ? 'entrada' : 'saida',
        amount: Math.abs(transacao.amount),
        date: transacao.date,
        name: transacao.description.slice(0, 150),
    }));
}

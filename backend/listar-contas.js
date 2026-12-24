import 'dotenv/config';
import { PluggyClient } from 'pluggy-sdk';

const client = new PluggyClient({
    clientId: process.env.PLUGGY_CLIENT_ID,
    clientSecret: process.env.PLUGGY_CLIENT_SECRET,
});

const { results } = await client.fetchAccounts(process.env.PLUGGY_ITEM_ID);
console.table(results.map(({ id, name, type, subtype }) => ({ id, name, type, subtype })));

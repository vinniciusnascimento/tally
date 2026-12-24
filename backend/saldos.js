const SEM_DONO = 1;

export async function buscarTotalDoBanco(conexao) {
    const [contas] = await conexao.execute('SELECT id, saldo FROM accounts FOR UPDATE');
    return somarSaldos(contas);
}

export function somarSaldos(contas) {
    const centavos = contas.reduce((soma, { saldo }) => soma + Math.round(Number(saldo) * 100), 0);
    return centavos / 100;
}

export async function ajustarSemDono(conexao, totalDoBanco) {
    const [resultado] = await conexao.execute(
        `UPDATE accounts
         SET saldo = ? - (
             SELECT total FROM (
                 SELECT COALESCE(SUM(saldo), 0) AS total FROM accounts WHERE id <> ?
             ) AS outras
         )
         WHERE id = ?`,
        [totalDoBanco, SEM_DONO, SEM_DONO]
    );
    return resultado;
}

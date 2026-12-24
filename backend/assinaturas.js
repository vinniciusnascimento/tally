const centavos = valor => Math.round(Number(valor) * 100);
const doisDigitos = n => String(n).padStart(2, '0');
const chaveDoMes = data => `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}`;

const normalizar = texto =>
    texto.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();

function ehCobranca({ type, amount, name, nome }, assinatura) {
    const texto = normalizar(assinatura.name_extrato);
    return (
        texto !== '' &&
        type === 'saida' &&
        centavos(amount) === centavos(assinatura.amount) &&
        [name, nome].some(n => normalizar(n).includes(texto))
    );
}

function vencimentoNoMes({ tipo, dia_pagamento, mes_pagamento }, inicioDoMes) {
    const ano = inicioDoMes.getFullYear();
    const indice = inicioDoMes.getMonth();
    if (tipo === 'anual' && indice + 1 !== mes_pagamento) return null;
    const ultimoDia = new Date(ano, indice + 1, 0).getDate();
    return `${chaveDoMes(inicioDoMes)}-${doisDigitos(Math.min(dia_pagamento, ultimoDia))}`;
}

function vencimentoDepoisDoMes(assinatura, inicioDoMes) {
    const meses =
        assinatura.tipo === 'mensal'
            ? 1
            : ((assinatura.mes_pagamento - inicioDoMes.getMonth() + 10) % 12) + 1;
    return vencimentoNoMes(
        assinatura,
        new Date(inicioDoMes.getFullYear(), inicioDoMes.getMonth() + meses, 1)
    );
}

export function conferirAssinaturas({ assinaturas, marcas, transacoes }, hoje = new Date()) {
    const inicioDoMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const mes = chaveDoMes(inicioDoMes);
    const doMes = transacoes.filter(t => t.dia.startsWith(mes));
    const usadas = new Set();

    return assinaturas
        .map(assinatura => {
            const vencimento = vencimentoNoMes(assinatura, inicioDoMes);
            const marca = marcas.find(m => m.subscription_id === assinatura.id && m.mes === mes);
            const marcada = marca && Boolean(marca.paga);
            const pausada = Boolean(assinatura.pausada);
            const cobranca =
                vencimento && !pausada && marcada !== false
                    ? doMes.find(t => !usadas.has(t) && ehCobranca(t, assinatura))
                    : undefined;
            if (cobranca) usadas.add(cobranca);
            const paga = vencimento !== null && (marcada ?? cobranca !== undefined);
            return {
                nome: assinatura.name,
                contaId: assinatura.account_id,
                tipo: assinatura.tipo,
                valor: Number(assinatura.amount),
                pausada,
                vencimento,
                paga,
                data:
                    vencimento && !paga
                        ? vencimento
                        : vencimentoDepoisDoMes(assinatura, inicioDoMes),
            };
        })
        .sort((a, b) => a.pausada - b.pausada || a.data.localeCompare(b.data));
}

export function totalizar(situacoes) {
    let porAno = 0;
    let aPagar = 0;
    for (const { pausada, tipo, valor, vencimento, paga } of situacoes) {
        if (pausada) continue;
        porAno += valor * (tipo === 'mensal' ? 12 : 1);
        if (vencimento && !paga) aPagar += valor;
    }
    return { porAno, porMes: porAno / 12, aPagar };
}

export type CategoriaId =
    | 'alimentacao'
    | 'transporte'
    | 'moradia'
    | 'saude'
    | 'educacao'
    | 'lazer'
    | 'compras'
    | 'assinaturas'
    | 'vestuario'
    | 'tecnologia'
    | 'servicos'
    | 'impostos'
    | 'seguros'
    | 'viagens'
    | 'presentes'
    | 'doacoes'
    | 'salario'
    | 'freelance'
    | 'vendas'
    | 'investimentos'
    | 'rendimentos'
    | 'materia_prima'
    | 'equipamentos'
    | 'manutencao'
    | 'marketing'
    | 'logistica'
    | 'transferencias'
    | 'reembolsos'
    | 'outros'
    | 'nao_classificado';

export interface Conta {
    id: number;
    nome: string;
    saldo: number;
}

export interface Transacao {
    id: string;
    data: string;
    descricao: string;
    nomeNoExtrato: string;
    categoria: CategoriaId;
    sugestao: CategoriaId | null;
    contaId: number;
    valor: number;
}

export interface Assinatura {
    id: string;
    nome: string;
    valor: number;
    textoExtrato: string;
    periodo: 'mensal' | 'anual';
    dia: number;
    mes: number | null;
    contaId: number;
    pausada: boolean;
    marcadas: Record<string, boolean>;
}

export interface Resumo {
    receitas: number;
    despesas: number;
    economia: number;
    variacaoEconomia: number | null;
}

export interface GastoCategoria {
    categoria: CategoriaId;
    valor: number;
}

export interface MesHistorico {
    mes: string;
    receitas: number;
    despesas: number;
}

export interface Notificacao {
    id: string;
    titulo: string;
    descricao: string;
    data: string;
    lida: boolean;
}

export interface LimiteGasto {
    nome: string;
    gasto: number;
    limite: number;
}

export interface Mensagem {
    id: string;
    autor: 'usuario' | 'assistente';
    texto: string;
    limite?: LimiteGasto;
    itens?: string[];
}

export interface Conversa {
    id: string;
    titulo: string;
    grupo: 'Hoje' | 'Últimos 7 dias';
    mensagens: Mensagem[];
    respondendo: boolean;
    erro: string | null;
}

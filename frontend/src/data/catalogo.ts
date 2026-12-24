import {
    ArrowLeftRight,
    Banknote,
    Briefcase,
    Car,
    ChartLine,
    CircleDashed,
    Cog,
    Ellipsis,
    Gift,
    GraduationCap,
    Hammer,
    HandHeart,
    HeartPulse,
    House,
    Landmark,
    Laptop,
    Megaphone,
    Package,
    PiggyBank,
    Plane,
    Shield,
    Shirt,
    ShoppingCart,
    Store,
    Ticket,
    Truck,
    Tv,
    Undo2,
    Utensils,
    Wrench,
    type LucideIcon,
} from 'lucide-react';

import type { CategoriaId } from './tipos';

export const categorias: Record<CategoriaId, { nome: string; cor: string; icone: LucideIcon }> = {
    alimentacao: { nome: 'Alimentação', cor: '#ff6a1f', icone: Utensils },
    transporte: { nome: 'Transporte', cor: '#9a35f5', icone: Car },
    moradia: { nome: 'Moradia', cor: '#f2b830', icone: House },
    saude: { nome: 'Saúde', cor: '#f0527a', icone: HeartPulse },
    educacao: { nome: 'Educação', cor: '#5b7cfa', icone: GraduationCap },
    lazer: { nome: 'Lazer', cor: '#4395f7', icone: Ticket },
    compras: { nome: 'Compras', cor: '#e85fd0', icone: ShoppingCart },
    assinaturas: { nome: 'Assinaturas', cor: '#b98cff', icone: Tv },
    vestuario: { nome: 'Vestuário', cor: '#f58fb0', icone: Shirt },
    tecnologia: { nome: 'Tecnologia', cor: '#35c4e8', icone: Laptop },
    servicos: { nome: 'Serviços', cor: '#7fa3b8', icone: Wrench },
    impostos: { nome: 'Impostos', cor: '#d9534f', icone: Landmark },
    seguros: { nome: 'Seguros', cor: '#4fb3a5', icone: Shield },
    viagens: { nome: 'Viagens', cor: '#2bb5c9', icone: Plane },
    presentes: { nome: 'Presentes', cor: '#ff8a73', icone: Gift },
    doacoes: { nome: 'Doações', cor: '#e57fa5', icone: HandHeart },
    salario: { nome: 'Salário', cor: '#2fd05a', icone: Banknote },
    freelance: { nome: 'Freelance', cor: '#7bd88f', icone: Briefcase },
    vendas: { nome: 'Vendas', cor: '#a5d63f', icone: Store },
    investimentos: { nome: 'Investimentos', cor: '#23a26d', icone: ChartLine },
    rendimentos: { nome: 'Rendimentos', cor: '#5fd0b0', icone: PiggyBank },
    materia_prima: { nome: 'Matéria-prima', cor: '#c08a5a', icone: Package },
    equipamentos: { nome: 'Equipamentos', cor: '#a39b8b', icone: Hammer },
    manutencao: { nome: 'Manutenção', cor: '#d6a14d', icone: Cog },
    marketing: { nome: 'Marketing', cor: '#ff9f43', icone: Megaphone },
    logistica: { nome: 'Logística', cor: '#8c9eff', icone: Truck },
    transferencias: { nome: 'Transferências', cor: '#9fb4c7', icone: ArrowLeftRight },
    reembolsos: { nome: 'Reembolsos', cor: '#66c2a5', icone: Undo2 },
    outros: { nome: 'Outros', cor: '#8b8b8b', icone: Ellipsis },
    nao_classificado: { nome: 'Não classificado', cor: '#c4c4c4', icone: CircleDashed },
};

export const categoriaIds = Object.keys(categorias) as CategoriaId[];

interface EstiloConta {
    cor: string;
    corTexto: string;
    degrade: string;
}

const estiloPadrao: EstiloConta = {
    cor: '#5a5a5a',
    corTexto: '#ffffff',
    degrade: 'linear-gradient(160deg, #5c5c5c 0%, #353535 100%)',
};

const estilos: Record<string, EstiloConta> = {
    Pessoal: {
        cor: '#820ad1',
        corTexto: '#ffffff',
        degrade: 'linear-gradient(160deg, #b44dff 0%, #6a14b0 100%)',
    },
    Pai: {
        cor: '#ec7000',
        corTexto: '#151515',
        degrade: 'linear-gradient(160deg, #ff8333 0%, #ee5510 100%)',
    },
    Empresa: {
        cor: '#cc092f',
        corTexto: '#ffffff',
        degrade: 'linear-gradient(160deg, #9c1235 0%, #5e0c20 100%)',
    },
};

export const estiloDaConta = (nome: string) => estilos[nome] ?? estiloPadrao;

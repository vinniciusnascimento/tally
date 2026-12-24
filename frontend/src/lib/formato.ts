const MESES = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
];

const capitalizar = (texto: string) => texto[0].toUpperCase() + texto.slice(1);

const numero = (valor: number, casas: number) =>
    Math.abs(valor).toLocaleString('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
    });

export const moeda = (valor: number, casas = 2) =>
    `${valor < 0 ? '- ' : ''}R$ ${numero(valor, casas)}`;

export const moedaComSinal = (valor: number) =>
    `${valor < 0 ? '- ' : valor > 0 ? '+ ' : ''}R$ ${numero(valor, 2)}`;

export const percentual = (valor: number) => `${valor < 0 ? '-' : '+'}${numero(valor, 1)}%`;

export function mesRelativo(deslocamento: number) {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth() + deslocamento, 1);
}

export const mesPorExtenso = (data: Date) =>
    `${capitalizar(MESES[data.getMonth()])} de ${data.getFullYear()}`;

export const nomeDoMes = (data: Date) => MESES[data.getMonth()];

export const mesAbreviado = (data: Date) => capitalizar(nomeDoMes(data).slice(0, 3));

const doisDigitos = (n: number) => String(n).padStart(2, '0');

export const chaveDoMes = (data: Date) =>
    `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}`;

export const chaveDoDia = (data: Date) => `${chaveDoMes(data)}-${doisDigitos(data.getDate())}`;

export function diaAtras(dias: number) {
    const hoje = new Date();
    return chaveDoDia(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - dias));
}

export function dataCurta(iso: string) {
    const [ano, mes, dia] = iso.split('-').map(Number);
    const hoje = new Date();
    const inicioDeHoje = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const dias = Math.round((inicioDeHoje - Date.UTC(ano, mes - 1, dia)) / 86_400_000);
    const relativo = dias === 0 ? 'Hoje' : dias === 1 ? 'Ontem' : null;
    return {
        relativo,
        diaMes: `${doisDigitos(dia)}/${doisDigitos(mes)}`,
    };
}

export function prazoCurto(iso: string) {
    const [ano, mes, dia] = iso.split('-').map(Number);
    const hoje = new Date();
    const inicioDeHoje = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const dias = Math.round((Date.UTC(ano, mes - 1, dia) - inicioDeHoje) / 86_400_000);
    if (dias < 0 || dias > 30) return null;
    return dias === 0 ? 'Hoje' : dias === 1 ? 'Amanhã' : `Em ${dias} dias`;
}

export function diaMesAno(iso: string) {
    const [ano, mes, dia] = iso.split('-');
    return Number(ano) === new Date().getFullYear() ? `${dia}/${mes}` : `${dia}/${mes}/${ano}`;
}

export const normalizar = (texto: string) =>
    texto.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();

export function lerMoeda(texto: string) {
    const limpo = texto.replace(/[R$\s]/g, '');
    const comPonto = /^\d+\.\d{1,2}$/.test(limpo)
        ? limpo
        : /^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(limpo)
          ? limpo.replace(/\./g, '').replace(',', '.')
          : '';
    return Number(comPonto) > 0 ? Number(comPonto) : null;
}

export function tempoDecorrido(desde: Date, agora = new Date()) {
    const minutos = Math.floor((agora.getTime() - desde.getTime()) / 60_000);
    if (minutos < 1) return 'agora';
    if (minutos < 60) return `${minutos} min`;
    const horas = Math.floor(minutos / 60);
    return horas < 24 ? `${horas} h` : `${Math.floor(horas / 24)} d`;
}

export function saudacao() {
    const hora = new Date().getHours();
    if (hora >= 5 && hora < 12) return 'Bom dia';
    return hora >= 12 && hora < 18 ? 'Boa tarde' : 'Boa noite';
}

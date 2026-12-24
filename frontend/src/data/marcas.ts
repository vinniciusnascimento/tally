import {
    siAmazon,
    siApple,
    siApplemusic,
    siAppletv,
    siAudible,
    siCanva,
    siClaude,
    siCrunchyroll,
    siDiscord,
    siDropbox,
    siDuolingo,
    siFigma,
    siGithub,
    siGithubcopilot,
    siGoogle,
    siGoogledrive,
    siGooglegemini,
    siHbomax,
    siIcloud,
    siIfood,
    siMercadopago,
    siNetflix,
    siNordvpn,
    siNotion,
    siOpenai,
    siParamountplus,
    siPlaystation,
    siPrimevideo,
    siSpotify,
    siSteam,
    siStrava,
    siTelegram,
    siTidal,
    siTwitch,
    siUber,
    siVivo,
    siX,
    siYoutube,
    siYoutubemusic,
    type SimpleIcon,
} from 'simple-icons';

import { normalizar } from '@/lib/formato';

const marcas: [SimpleIcon, ...string[]][] = [
    [siNetflix, 'netflix'],
    [siSpotify, 'spotify'],
    [siOpenai, 'chatgpt', 'chat gpt', 'openai', 'gpt'],
    [siClaude, 'claude', 'anthropic'],
    [siGooglegemini, 'gemini'],
    [siYoutubemusic, 'youtube music', 'yt music'],
    [siYoutube, 'youtube', 'yt premium'],
    [siPrimevideo, 'prime video', 'primevideo', 'amazon prime', 'prime'],
    [siAudible, 'audible'],
    [siAmazon, 'amazon'],
    [siHbomax, 'hbo', 'hbomax', 'max'],
    [siParamountplus, 'paramount'],
    [siAppletv, 'apple tv'],
    [siApplemusic, 'apple music'],
    [siIcloud, 'icloud'],
    [siApple, 'apple'],
    [siCrunchyroll, 'crunchyroll'],
    [siTidal, 'tidal'],
    [siTwitch, 'twitch'],
    [siDiscord, 'discord'],
    [siPlaystation, 'playstation', 'ps plus', 'psn'],
    [siSteam, 'steam'],
    [siCanva, 'canva'],
    [siNotion, 'notion'],
    [siGithubcopilot, 'copilot github', 'github copilot'],
    [siGithub, 'github'],
    [siFigma, 'figma'],
    [siDropbox, 'dropbox'],
    [siGoogledrive, 'google drive'],
    [siGoogle, 'google'],
    [siDuolingo, 'duolingo'],
    [siTelegram, 'telegram'],
    [siX, 'x premium', 'twitter'],
    [siNordvpn, 'nordvpn', 'nord vpn'],
    [siMercadopago, 'mercado pago', 'mercadopago', 'meli'],
    [siIfood, 'ifood'],
    [siUber, 'uber'],
    [siVivo, 'vivo'],
    [siStrava, 'strava'],
];

function brilho(hex: string) {
    const [r, g, b] = [0, 2, 4].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const BRILHO_MINIMO = 0.12;

export interface Marca {
    desenho: string;
    cor: string | null;
}

export function acharMarca(nome: string): Marca | null {
    const palavras = ` ${normalizar(nome).replace(/[^a-z0-9]+/g, ' ')} `;
    const marca = marcas.find(([, ...termos]) => termos.some(t => palavras.includes(` ${t} `)));
    if (!marca) return null;
    const [{ path, hex }] = marca;
    return { desenho: path, cor: brilho(hex) < BRILHO_MINIMO ? null : `#${hex}` };
}

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { acharGastoInesperado, agruparGastos, maisUsadas, resumir, somar } from '@/data/calculos';
import { MESES_NO_SELETOR, TODOS } from '@/data/dados';
import type { Conta, Transacao } from '@/data/tipos';
import { chaveDoMes, diaAtras, mesAbreviado, mesRelativo } from '@/lib/formato';
import {
    buscarContas,
    buscarSincronizacao,
    buscarTransacoes,
    salvarTransacao,
    type MudancaTransacao,
} from '@/services/financas';

import { useApp } from './app-context';
import { FinancasContext } from './financas-context';

const MESES_NO_HISTORICO = 12;
const DIAS_DE_NOVIDADE = 7;

type PorMes = Record<string, Transacao[]>;

interface Pendente {
    id: string;
    mudanca: MudancaTransacao;
}

function aplicar(porMes: PorMes, mudancas: Pendente[]): PorMes {
    if (mudancas.length === 0) return porMes;
    const mudar = (t: Transacao) =>
        mudancas.reduce((atual, m) => (m.id === t.id ? { ...atual, ...m.mudanca } : atual), t);
    return Object.fromEntries(
        Object.entries(porMes).map(([mes, lista]) => [mes, lista.map(mudar)])
    );
}

async function buscarTudo() {
    const meses = Array.from({ length: MESES_NO_SELETOR + MESES_NO_HISTORICO - 1 }, (_, i) =>
        chaveDoMes(mesRelativo(-i))
    );
    const atualizadoEm = await buscarSincronizacao();
    const [contas, listas] = await Promise.all([
        buscarContas(),
        Promise.all(meses.map(buscarTransacoes)),
    ]);
    const porMes: PorMes = Object.fromEntries(meses.map((mes, i) => [mes, listas[i]]));
    return { contas, porMes, atualizadoEm };
}

export function FinancasProvider({ children }: { children: ReactNode }) {
    const { perfil, mes } = useApp();
    const [contas, setContas] = useState<Conta[]>([]);
    const [salvas, setSalvas] = useState<PorMes>({});
    const [pendentes, setPendentes] = useState<Pendente[]>([]);
    const fila = useRef<Promise<void>>(Promise.resolve());
    const [atualizadoEm, setAtualizadoEm] = useState<string | null>(null);
    const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando');
    const [tentativa, setTentativa] = useState(0);
    const [erroAoSalvar, setErroAoSalvar] = useState(false);

    useEffect(() => {
        let cancelado = false;
        buscarTudo()
            .then(dados => {
                if (cancelado) return;
                setContas(dados.contas);
                setSalvas(dados.porMes);
                setAtualizadoEm(dados.atualizadoEm);
                setEstado('pronto');
            })
            .catch(erro => {
                if (cancelado) return;
                console.error('Erro ao buscar os dados:', erro);
                setEstado('erro');
            });
        return () => {
            cancelado = true;
        };
    }, [tentativa]);

    useEffect(() => {
        const intervalo = setInterval(async () => {
            const ultima = await buscarSincronizacao();
            if (ultima && ultima !== atualizadoEm) setTentativa(t => t + 1);
        }, 60_000);
        return () => clearInterval(intervalo);
    }, [atualizadoEm]);

    async function mudarTransacao(id: string, mudanca: MudancaTransacao) {
        const pendente = { id, mudanca };
        setErroAoSalvar(false);
        setPendentes(atuais => [...atuais, pendente]);
        const envio = fila.current.then(() => salvarTransacao(id, mudanca));
        fila.current = envio.catch(() => {});
        try {
            await envio;
            setSalvas(atual => aplicar(atual, [pendente]));
        } catch (erro) {
            console.error('Erro ao salvar a transação:', erro);
            setErroAoSalvar(true);
            return;
        } finally {
            setPendentes(atuais => atuais.filter(p => p !== pendente));
        }

        if (mudanca.contaId === undefined) return;
        try {
            setContas(await buscarContas());
        } catch (erro) {
            console.error('Erro ao atualizar os saldos:', erro);
            setEstado('erro');
        }
    }

    const porMes = aplicar(salvas, pendentes);
    const contasDoPerfil = contas.filter(c => perfil === TODOS || c.nome === perfil);
    const idsDoPerfil = new Set(contasDoPerfil.map(c => c.id));
    const transacoesDeTodos = (deslocamento: number) =>
        porMes[chaveDoMes(mesRelativo(deslocamento))] ?? [];
    const transacoesDe = (deslocamento: number) =>
        transacoesDeTodos(deslocamento).filter(
            t => perfil === TODOS || idsDoPerfil.has(t.contaId)
        );

    const transacoes = transacoesDe(mes);
    const recentes = transacoes.filter(t => t.data >= diaAtras(DIAS_DE_NOVIDADE));
    const historico = Array.from({ length: MESES_NO_HISTORICO }, (_, i) => {
        const deslocamento = mes - MESES_NO_HISTORICO + 1 + i;
        return {
            mes: mesAbreviado(mesRelativo(deslocamento)),
            ...somar(transacoesDe(deslocamento)),
        };
    });

    return (
        <FinancasContext
            value={{
                carregando: estado === 'carregando',
                temDados: Object.keys(porMes).length > 0,
                erroAoCarregar: estado === 'erro',
                recarregar: () => {
                    setEstado('carregando');
                    setTentativa(t => t + 1);
                },
                atualizadoEm,
                erroAoSalvar,
                fecharErroAoSalvar: () => setErroAoSalvar(false),
                contas,
                contasDoPerfil,
                transacoes,
                transacoesDeTodos: transacoesDeTodos(mes),
                resumo: resumir(transacoes, transacoesDe(mes - 1)),
                gastosPorCategoria: agruparGastos(transacoes),
                gastoInesperado:
                    mes === 0
                        ? acharGastoInesperado(recentes, [-1, -2, -3].flatMap(transacoesDe))
                        : null,
                historico,
                categoriasMaisUsadas: maisUsadas(Object.values(porMes).flat()),
                mudarTransacao,
            }}
        >
            {children}
        </FinancasContext>
    );
}

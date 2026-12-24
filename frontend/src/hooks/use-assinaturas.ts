import { useEffect, useRef, useState } from 'react';

import type { Assinatura } from '@/data/tipos';
import {
    buscarAssinaturas,
    excluirAssinatura,
    marcarMes,
    salvarAssinatura,
    type DadosAssinatura,
} from '@/services/assinaturas';

const LIMITE_DE_SAIDA = 1500;

interface Marca {
    id: string;
    mes: string;
    paga: boolean | null;
}

function aplicar(assinaturas: Assinatura[], marcas: Marca[]) {
    if (marcas.length === 0) return assinaturas;
    return assinaturas.map(assinatura => {
        const marcadas = { ...assinatura.marcadas };
        for (const { id, mes, paga } of marcas) {
            if (id !== assinatura.id) continue;
            if (paga === null) delete marcadas[mes];
            else marcadas[mes] = paga;
        }
        return { ...assinatura, marcadas };
    });
}

export function useAssinaturas() {
    const [assinaturas, setAssinaturas] = useState<Assinatura[]>([]);
    const [pendentes, setPendentes] = useState<Marca[]>([]);
    const fila = useRef<Promise<unknown>>(Promise.resolve());
    const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando');
    const [salvando, setSalvando] = useState(false);
    const ocupado = useRef(false);
    const [saindo, setSaindo] = useState<string | null>(null);
    const [erroAoSalvar, setErroAoSalvar] = useState(false);

    const buscar = () =>
        buscarAssinaturas()
            .then(lista => {
                setAssinaturas(lista);
                setEstado('pronto');
            })
            .catch(motivo => {
                console.error('Erro ao buscar as assinaturas:', motivo);
                setEstado('erro');
            });

    useEffect(() => {
        void buscar();
    }, []);

    function enfileirar(acao: () => Promise<void>) {
        const envio = fila.current.then(acao);
        fila.current = envio.catch(() => {});
        return envio;
    }

    async function gravar(
        acao: () => Promise<void>,
        atualizarLista: () => void | Promise<void> = buscar
    ) {
        if (ocupado.current) return false;
        ocupado.current = true;
        setSalvando(true);
        setErroAoSalvar(false);
        try {
            await enfileirar(async () => {
                await acao();
                await atualizarLista();
            });
            return true;
        } catch (motivo) {
            console.error('Erro ao salvar a assinatura:', motivo);
            setErroAoSalvar(true);
            return false;
        } finally {
            ocupado.current = false;
            setSalvando(false);
        }
    }

    async function marcar(id: string, mes: string, paga: boolean | null) {
        const marca = { id, mes, paga };
        setErroAoSalvar(false);
        setPendentes(atuais => [...atuais, marca]);
        try {
            await enfileirar(async () => {
                await marcarMes(id, mes, paga);
                setAssinaturas(atuais => aplicar(atuais, [marca]));
            });
        } catch (motivo) {
            console.error('Erro ao marcar a assinatura:', motivo);
            setErroAoSalvar(true);
        } finally {
            setPendentes(atuais => atuais.filter(m => m !== marca));
        }
    }

    const retirar = (id: string) => setAssinaturas(lista => lista.filter(a => a.id !== id));

    function iniciarSaida(id: string) {
        setSaindo(id);
        setTimeout(() => retirar(id), LIMITE_DE_SAIDA);
    }

    return {
        assinaturas: aplicar(assinaturas, pendentes),
        saindo,
        retirar,
        estado,
        recarregar: () => {
            setEstado('carregando');
            void buscar();
        },
        salvando,
        erroAoSalvar,
        limparErroAoSalvar: () => setErroAoSalvar(false),
        salvar: (dados: DadosAssinatura) => gravar(() => salvarAssinatura(dados)),
        excluir: (id: string) => 
            gravar(
                () => excluirAssinatura(id),
                () => iniciarSaida(id)
            ),
        marcar,
    };
}

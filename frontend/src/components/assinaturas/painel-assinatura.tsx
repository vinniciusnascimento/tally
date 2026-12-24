import { useState, type FormEvent, type ReactNode } from 'react';

import { BotaoSegurar } from '@/components/efeitos/botao-segurar';
import { useFinancas } from '@/components/layout/financas-context';
import { MarcaConta, Seletor } from '@/components/transacoes/seletores-transacao';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ehCobranca, foraDoExtrato } from '@/data/assinaturas';
import type { Assinatura } from '@/data/tipos';
import { dataCurta, lerMoeda, mesPorExtenso } from '@/lib/formato';
import { cn } from '@/lib/utils';
import type { DadosAssinatura } from '@/services/assinaturas';

const campo = 'h-11 rounded-xl px-3.5 dark:bg-card';
const seletor = 'ml-0 h-11 w-full justify-between rounded-xl border-input bg-card px-3.5';

const meses = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    nome: mesPorExtenso(new Date(2000, i, 1)).split(' ')[0],
    marca: null,
}));

function Campo({
    rotulo,
    ajuda,
    children,
}: {
    rotulo: string;
    ajuda?: ReactNode;
    children: ReactNode;
}) {
    return (
        <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[0.8125rem] leading-5 text-muted-foreground">{rotulo}</span>
            {children}
            {ajuda && (
                <span className="text-[0.8125rem] leading-5 text-muted-foreground">{ajuda}</span>
            )}
        </label>
    );
}

interface PainelProps {
    assinatura: Assinatura | null;
    contaInicial: number;
    salvando: boolean;
    erroAoSalvar: boolean;
    aoSalvar: (dados: DadosAssinatura) => void;
    aoExcluir: (id: string) => void;
}

export function PainelAssinatura({
    assinatura,
    contaInicial,
    salvando,
    erroAoSalvar,
    aoSalvar,
    aoExcluir,
}: PainelProps) {
    const { contas, transacoesDeTodos } = useFinancas();
    const [nome, setNome] = useState(assinatura?.nome ?? '');
    const [valorDigitado, setValor] = useState(
        assinatura?.valor.toFixed(2).replace('.', ',') ?? ''
    );
    const [textoExtrato, setTextoExtrato] = useState(assinatura?.textoExtrato ?? '');
    const [periodo, setPeriodo] = useState(assinatura?.periodo ?? 'mensal');
    const [dia, setDia] = useState(() => String(assinatura?.dia ?? new Date().getDate()));
    const [mes, setMes] = useState(() => assinatura?.mes ?? new Date().getMonth() + 1);
    const [contaId, setContaId] = useState(assinatura?.contaId ?? contaInicial);
    const [valorInvalido, setValorInvalido] = useState(false);

    const valor = lerMoeda(valorDigitado);
    const conta = contas.find(c => c.id === contaId)?.nome ?? 'Sem conta';
    const encontradas =
        valor !== null && textoExtrato.trim()
            ? transacoesDeTodos.filter(t => ehCobranca(t, { textoExtrato, valor }))
            : null;

    function enviar(evento: FormEvent) {
        evento.preventDefault();
        if (valor === null) {
            setValorInvalido(true);
            return;
        }
        aoSalvar({
            id: assinatura?.id,
            nome: nome.trim(),
            valor,
            textoExtrato: textoExtrato.trim(),
            periodo,
            dia: Number(dia),
            mes: periodo === 'anual' ? mes : null,
            contaId,
            pausada: assinatura?.pausada ?? false,
        });
    }

    return (
        <form onSubmit={enviar} className="flex min-h-full flex-col gap-5">
            <div>
                <SheetTitle className="text-lg">
                    {assinatura ? 'Editar assinatura' : 'Nova assinatura'}
                </SheetTitle>
                <SheetDescription className="mt-1">
                    O texto e o valor servem para achar a cobrança no extrato.
                </SheetDescription>
            </div>

            <Campo rotulo="Nome">
                <Input
                    required
                    pattern=".*\S.*"
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    maxLength={100}
                    placeholder="Ex.: Netflix"
                    className={campo}
                />
            </Campo>
            <Campo
                rotulo="Valor (R$)"
                ajuda={
                    valorInvalido &&
                    valor === null && (
                        <span role="alert" className="text-destructive">
                            Digite um valor como 39,90.
                        </span>
                    )
                }
            >
                <Input
                    required
                    inputMode="decimal"
                    aria-invalid={valorInvalido && valor === null}
                    value={valorDigitado}
                    onChange={e => setValor(e.target.value)}
                    placeholder="39,90"
                    className={campo}
                />
            </Campo>
            <Campo
                rotulo="Como aparece no extrato (opcional)"
                ajuda={
                    foraDoExtrato({ textoExtrato })
                        ? 'Em branco: não aparece no extrato. Marcar como paga não muda o saldo.'
                        : encontradas === null
                          ? 'Basta um trecho do nome, como na página Transações.'
                          : encontradas.length > 0
                            ? `Encontrada no mês escolhido, em ${encontradas
                                  .map(t => dataCurta(t.data).diaMes)
                                  .join(', ')}.`
                            : 'Nenhuma saída do mês escolhido tem esse texto e esse valor.'
                }
            >
                <Input
                    value={textoExtrato}
                    onChange={e => setTextoExtrato(e.target.value)}
                    maxLength={150}
                    placeholder="Ex.: PIX Marketplace"
                    className={campo}
                />
            </Campo>

            <div className="flex flex-col gap-1.5">
                <span className="text-[0.8125rem] leading-5 text-muted-foreground">Cobrança</span>
                <ToggleGroup
                    aria-label="Cobrança"
                    value={[periodo]}
                    onValueChange={([novo]) => novo && setPeriodo(novo as Assinatura['periodo'])}
                    className="h-11 w-full gap-0 rounded-full bg-card p-1"
                >
                    {(['mensal', 'anual'] as const).map(opcao => (
                        <ToggleGroupItem
                            key={opcao}
                            value={opcao}
                            className="h-9 flex-1 rounded-full font-normal text-muted-foreground capitalize hover:bg-transparent aria-pressed:bg-secondary aria-pressed:font-medium aria-pressed:text-foreground"
                        >
                            {opcao}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>

            <div className="flex gap-3 [&>*]:flex-1">
                <Campo rotulo="Dia">
                    <Input
                        required
                        type="number"
                        min={1}
                        max={31}
                        value={dia}
                        onChange={e => setDia(e.target.value)}
                        className={campo}
                    />
                </Campo>
                {periodo === 'anual' && (
                    <div className="flex min-w-0 flex-col gap-1.5">
                        <span className="text-[0.8125rem] leading-5 text-muted-foreground">
                            Mês
                        </span>
                        <Seletor
                            rotulo={`Mês da cobrança: ${meses[mes - 1].nome}`}
                            valor={mes}
                            opcoes={meses}
                            aoMudar={setMes}
                            className={seletor}
                        >
                            {meses[mes - 1].nome}
                        </Seletor>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-[0.8125rem] leading-5 text-muted-foreground">Conta</span>
                <Seletor
                    rotulo={`Conta: ${conta}`}
                    valor={contaId}
                    opcoes={contas.map(c => ({
                        id: c.id,
                        nome: c.nome,
                        marca: <MarcaConta nome={c.nome} />,
                    }))}
                    aoMudar={setContaId}
                    className={seletor}
                >
                    <span className="flex items-center gap-2">
                        <MarcaConta nome={conta} />
                        {conta}
                    </span>
                </Seletor>
            </div>

            <div className="mt-auto flex flex-col gap-2 pt-2">
                {erroAoSalvar && (
                    <p role="alert" className="text-[0.8125rem] text-destructive">
                        Não foi possível salvar. Tente de novo.
                    </p>
                )}
                <Button
                    type="submit"
                    disabled={salvando}
                    className="h-11 rounded-full shadow-primary"
                >
                    {assinatura ? 'Salvar alterações' : 'Adicionar assinatura'}
                </Button>
                {assinatura && (
                    <div className="flex gap-2">
                        <Button
                            variant="secondary"
                            disabled={salvando}
                            className="h-11 flex-1 rounded-full bg-card"
                            onClick={() => aoSalvar({ ...assinatura, pausada: !assinatura.pausada })}
                        >
                            {assinatura.pausada ? 'Retomar' : 'Pausar'}
                        </Button>
                        <BotaoSegurar
                            rotulo="Segure para excluir"
                            pergunta={`Excluir ${assinatura.nome}? Não dá para desfazer.`}
                            disabled={salvando}
                            className={cn(
                                buttonVariants({ variant: 'destructive' }),
                                'h-11 flex-1 rounded-full'
                            )}
                            aoConfirmar={() => aoExcluir(assinatura.id)}
                        >
                            Segure para excluir
                        </BotaoSegurar>
                    </div>
                )}
            </div>
        </form>
    );
}

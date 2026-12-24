import { Button } from '@/components/ui/button';
import { mesRelativo, nomeDoMes } from '@/lib/formato';

interface SugestoesProps {
    aoEscolher: (texto: string) => void;
    desativadas?: boolean;
}

export function Sugestoes({ aoEscolher, desativadas = false }: SugestoesProps) {
    const sugestoes = [
        'Resumir meu mês',
        'Criar um orçamento',
        `Comparar com ${nomeDoMes(mesRelativo(-1))}`,
    ];
    return (
        <div className="-mx-4 flex gap-2 self-stretch overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
            {sugestoes.map(texto => (
                <Button
                    key={texto}
                    variant="outline"
                    disabled={desativadas}
                    className="h-11 rounded-xl px-3.5 text-[0.8125rem] dark:border-border dark:bg-transparent dark:hover:bg-card"
                    onClick={() => aoEscolher(texto)}
                >
                    {texto}
                </Button>
            ))}
        </div>
    );
}

import { Calendar, ChevronDown, Eye, EyeOff } from 'lucide-react';

import { IconeTroca } from '@/components/efeitos/icone-troca';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { MESES_NO_SELETOR, perfis } from '@/data/dados';
import { mesPorExtenso, mesRelativo } from '@/lib/formato';

import { useApp } from './app-context';
import { Notificacoes } from './notificacoes';

export function Cabecalho({ titulo }: { titulo: string }) {
    const { perfil, setPerfil, mes, setMes, valoresOcultos, alternarValores } = useApp();

    return (
        <header className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-4 lg:grid lg:shrink-0 lg:grid-cols-[1fr_auto_1fr] lg:gap-0">
            <h1
                key={titulo}
                className="anim-mascara-titulo min-w-0 flex-1 basis-[calc(100%-8rem)] truncate text-[clamp(1.0625rem,5.5vw,1.5rem)] leading-12 font-semibold md:text-[2.125rem]"
            >
                {titulo}
            </h1>

            <ToggleGroup
                aria-label="Perfil"
                value={[perfil]}
                onValueChange={([novo]) => novo && setPerfil(novo)}
                className="order-4 w-full gap-1.5 md:w-fit md:gap-3 lg:order-none lg:gap-1.5 xl:gap-2 lg:translate-x-[0.4375rem]"
            >
                {perfis.map(nome => (
                    <ToggleGroupItem
                        key={nome}
                        value={nome}
                        className="h-[2.625rem] flex-auto rounded-full px-1 md:px-2 md:w-[6.75rem] md:flex-none lg:w-auto lg:px-3 xl:w-[5.75rem] bg-card text-[0.8125rem] sm:text-[0.9375rem] lg:text-[0.8125rem] xl:text-[0.9375rem] shadow-pill aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:shadow-primary"
                    >
                        {nome}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>

            <div className="contents items-center justify-end gap-3 lg:flex">
                <Button
                    variant="ghost"
                    className="order-2 size-12 rounded-full text-muted-foreground max-md:-mr-2 lg:order-none"
                    aria-label={valoresOcultos ? 'Mostrar valores' : 'Ocultar valores'}
                    onClick={alternarValores}
                >
                    <IconeTroca
                        icones={[Eye, EyeOff]}
                        ativo={valoresOcultos ? EyeOff : Eye}
                        className="size-[1.375rem]"
                        strokeWidth={1.75}
                    />
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                variant="secondary"
                                className="order-5 h-12 w-full justify-start md:w-56 lg:order-none gap-2.5 rounded-full bg-card pr-[1.125rem] pl-[1.0625rem] font-normal aria-expanded:bg-card"
                            />
                        }
                    >
                        <Calendar className="size-[1.125rem] text-muted-foreground" />
                        {mesPorExtenso(mesRelativo(mes))}
                        <ChevronDown className="ml-auto size-4 text-muted-foreground" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="rounded-2xl p-2">
                        <DropdownMenuRadioGroup value={mes} onValueChange={setMes}>
                            {Array.from({ length: MESES_NO_SELETOR }, (_, i) => -i).map(opcao => (
                                <DropdownMenuRadioItem
                                    key={opcao}
                                    value={opcao}
                                    className="rounded-lg py-2 pl-2.5"
                                >
                                    {mesPorExtenso(mesRelativo(opcao))}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>

                <Notificacoes />
            </div>
        </header>
    );
}

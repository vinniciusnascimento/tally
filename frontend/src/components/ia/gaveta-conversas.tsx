import { PanelLeft } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { elastico } from '@/lib/elastico';

import { PainelConversas } from './lista-conversas';

export function GavetaConversas() {
    const [aberta, setAberta] = useState(false);

    return (
        <Sheet open={aberta} onOpenChange={setAberta}>
            <SheetTrigger
                render={
                    <Button
                        variant="ghost"
                        className="size-11 rounded-xl text-muted-foreground lg:hidden"
                        aria-label="Abrir conversas"
                    />
                }
            >
                <PanelLeft className="size-[1.375rem]" strokeWidth={1.75} />
            </SheetTrigger>
            <SheetContent
                ref={elastico}
                side="left"
                className="max-w-[85vw] data-[side=left]:w-70 gap-0 overflow-y-auto bg-background px-6 pt-5 pb-6"
            >
                <SheetTitle className="sr-only">Conversas</SheetTitle>
                <PainelConversas aoNavegar={() => setAberta(false)} />
            </SheetContent>
        </Sheet>
    );
}

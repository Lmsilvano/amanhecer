import { getOpenShift } from '@/modules/shift/services';
import { Badge } from '@/components/ui/badge';
import { UserCircle } from 'lucide-react';

export async function Header() {
    const openShift = await getOpenShift();

    return (
        <div className="border-b p-4 flex justify-between items-center bg-white dark:bg-slate-950">
            <div className="flex items-center gap-4">
                <h2 className="text-lg font-semibold">
                    {openShift ? (
                        <div className="flex items-center gap-2">
                            <span className="text-green-600">Plantão Aberto</span>
                            <Badge variant="outline">
                                {openShift.type === 'day' ? 'Diurno' : 'Noturno'}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                                Iniciado em {new Date(openShift.openedAt).toLocaleTimeString()}
                            </span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <span className="text-amber-600">Nenhum plantão aberto</span>
                        </div>
                    )}
                </h2>
            </div>
            <div className="flex items-center gap-2">
                <UserCircle className="h-6 w-6" />
                <span className="text-sm font-medium">Educador</span>
            </div>
        </div>
    );
}

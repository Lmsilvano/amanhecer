'use client';

import { useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, LogOut, FileText, Bell } from 'lucide-react';
import { closeShiftAction } from '@/modules/shift/actions';
import { EventDialog } from './actions/event-dialog';
import { ExitReturnDialog } from './actions/exit-return-dialog';
import Link from 'next/link';
import { EventList } from '@/modules/event/components/event-list';
import { useFeedback } from '@/context/feedback-context';

interface ActiveShiftProps {
    shift: any; // Type strictly later
    events: any[];
    residents?: any[]; // Pass residents list
}

export function ActiveShift({ shift, events, residents = [] }: ActiveShiftProps) {
    const { showInfo, requestConfirmation } = useFeedback();

    const [exitDialogOpen, setExitDialogOpen] = useState(false);
    const [selectedResidentForExit, setSelectedResidentForExit] = useState<string | undefined>(undefined);

    async function handleClose() {
        const confirmed = await requestConfirmation(
            'Encerrar Plantão',
            'Tem certeza que deseja encerrar o plantão atual? Esta ação não pode ser desfeita e irá gerar as estatísticas finais.',
            'warning',
            'Sim, encerrar',
            'Cancelar'
        );

        if (confirmed) {
            await closeShiftAction(shift._id);
        }
    }

    function handleOpenExitDialog(residentId?: string) {
        setSelectedResidentForExit(residentId);
        setExitDialogOpen(true);
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Painel de Controle</h2>
                    <p className="text-muted-foreground">Gerencie as ocorrências do plantão atual.</p>
                </div>
                <Button variant="destructive" onClick={handleClose}>
                    Encerrar Plantão
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <EventDialog shiftId={shift._id} />

                <Button className="h-24 text-lg flex flex-col gap-2" variant="outline" onClick={() => handleOpenExitDialog()}>
                    <LogOut className="w-8 h-8 text-orange-500" />
                    Saída / Retorno
                </Button>

                <ExitReturnDialog
                    shiftId={shift._id}
                    residents={residents}
                    open={exitDialogOpen}
                    onOpenChange={setExitDialogOpen}
                    preselectedResidentId={selectedResidentForExit}
                />

                <Button className="h-24 text-lg flex flex-col gap-2" variant="outline" onClick={() => showInfo('Funcionalidade de lembretes será implementada em breve!', 'Em Desenvolvimento')}>
                    <Bell className="w-8 h-8 text-yellow-500" />
                    Novo Lembrete
                </Button>
                <Link href="/residentes/novo">
                    <Button className="h-24 text-lg flex flex-col gap-2 w-full" variant="outline">
                        <Plus className="w-8 h-8 text-green-500" />
                        Adicionar Residente
                    </Button>
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Linha do Tempo</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <EventList events={events} residents={residents} />
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Residentes Presentes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {residents.filter(r => r.status === 'active').length === 0 ? (
                                <p className="text-muted-foreground text-center py-4">Nenhum residente presente no momento.</p>
                            ) : (
                                residents.filter(r => r.status === 'active').map(resident => (
                                    <div key={resident._id} className="flex items-center justify-between border-b pb-2 last:border-0 hover:bg-slate-50 p-2 rounded transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                            </div>
                                            <div>
                                                <p className="font-medium">{resident.name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {resident.bedroom ? `Quarto ${resident.bedroom}` : 'Alojamento'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-8 w-8 p-0 text-orange-500 hover:text-orange-600 hover:bg-orange-50"
                                                title="Registrar Saída"
                                                onClick={() => handleOpenExitDialog(resident._id)}
                                            >
                                                <LogOut className="w-4 h-4" />
                                            </Button>
                                            <Link href={`/residentes/${resident._id}`}>
                                                <Button size="sm" variant="ghost" className="h-8">Ver Perfil</Button>
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

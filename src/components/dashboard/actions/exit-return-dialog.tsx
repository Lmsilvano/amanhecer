'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { registerExitAction, registerReturnAction } from '@/modules/event/actions';
import { useFeedback } from '@/context/feedback-context';

interface ExitReturnDialogProps {
    shiftId: string;
    residents: any[]; // List of all residents to select from
    open: boolean;
    onOpenChange: (open: boolean) => void;
    preselectedResidentId?: string;
    initialTab?: 'exit' | 'return';
}

export function ExitReturnDialog({ shiftId, residents, open, onOpenChange, preselectedResidentId, initialTab = 'exit' }: ExitReturnDialogProps) {
    const { showError, showSuccess } = useFeedback();
    const [loading, setLoading] = useState(false);
    const [tab, setTab] = useState(initialTab);

    // Form states
    const [residentId, setResidentId] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        if (open) {
            setResidentId(preselectedResidentId || '');
            setReason('');
            setTab(initialTab);
        }
    }, [open, preselectedResidentId, initialTab]);

    // Filter residents based on status for each tab
    const activeResidents = residents.filter(r => r.status === 'active');
    const awayResidents = residents.filter(r => r.status === 'away');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!residentId) return showError('Selecione um residente', 'Validação');

        setLoading(true);
        try {
            let result;
            if (tab === 'exit') {
                result = await registerExitAction({
                    shiftId,
                    residentId,
                    author: 'Educador Atual', // Auth context needed
                    description: reason || 'Saída registrada',
                });
            } else {
                result = await registerReturnAction({
                    shiftId,
                    residentId,
                    author: 'Educador Atual',
                    description: reason || 'Retorno registrado',
                });
            }

            if (result.success) {
                onOpenChange(false);
                setResidentId('');
                setReason('');
                showSuccess(tab === 'exit' ? 'Saída registrada com sucesso' : 'Retorno registrado com sucesso');
            } else {
                showError('Erro: ' + JSON.stringify(result.error));
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Movimentação de Residente</DialogTitle>
                </DialogHeader>

                <Tabs value={tab} onValueChange={(v) => { setTab(v as 'exit' | 'return'); setResidentId(''); }} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="exit">Registrar Saída</TabsTrigger>
                        <TabsTrigger value="return">Registrar Retorno</TabsTrigger>
                    </TabsList>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label>Residente</Label>
                            <Select value={residentId} onValueChange={setResidentId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {(tab === 'exit' ? activeResidents : awayResidents).map((r) => (
                                        <SelectItem key={r._id} value={r._id}>{r.name}</SelectItem>
                                    ))}
                                    {(tab === 'exit' ? activeResidents : awayResidents).length === 0 && (
                                        <div className="p-2 text-sm text-muted-foreground">Nenhum residente disponível</div>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Motivo / Observação</Label>
                            <Input
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                                placeholder={tab === 'exit' ? "Ex: Consulta médica" : "Bem estar, trouxe pertences..."}
                            />
                        </div>

                        <DialogFooter>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Salvando...' : tab === 'exit' ? 'Confirmar Saída' : 'Confirmar Retorno'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useFeedback } from '@/context/feedback-context';
import { markResidentAwayAction } from '@/modules/resident/actions';
import { CalendarIcon, AlertTriangle } from 'lucide-react';

interface MarkAbsentDialogProps {
    residentId: string;
    residentName: string;
}

export function MarkAbsentDialog({ residentId, residentName }: MarkAbsentDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { showError, showSuccess } = useFeedback();

    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [notes, setNotes] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!date) return showError('Selecione a data da ausência');
        if (!notes) return showError('Informe o motivo ou observações');

        setLoading(true);
        try {
            const result = await markResidentAwayAction(residentId, new Date(date), notes);
            if (result.success) {
                showSuccess('Ausência registrada com sucesso');
                setOpen(false);
                setNotes('');
                setDate(new Date().toISOString().split('T')[0]);
            } else {
                showError(result.error as string);
            }
        } catch (error) {
            showError('Erro inesperado');
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="destructive" size="sm">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Marcar Ausência
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Marcar Ausência - {residentName}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-md text-sm text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-900">
                        Isso mudará o status do residente para <strong>Ausente</strong> e registrará uma ocorrência no sistema.
                    </div>

                    <div className="space-y-2">
                        <Label>Data do Ocorrido</Label>
                        <div className="relative">
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Motivo / Observações</Label>
                        <Textarea
                            placeholder="Descreva o motivo da ausência (ex: Saiu sem avisar, hospitalizado, etc...)"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={4}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="destructive" disabled={loading}>
                            {loading ? 'Registrando...' : 'Confirmar Ausência'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

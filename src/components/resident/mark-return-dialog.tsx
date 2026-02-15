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
import { markResidentReturnAction } from '@/modules/resident/actions';
import { LogIn } from 'lucide-react';

interface MarkReturnDialogProps {
    residentId: string;
    residentName: string;
}

export function MarkReturnDialog({ residentId, residentName }: MarkReturnDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { showError, showSuccess } = useFeedback();

    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [notes, setNotes] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!date) return showError('Selecione a data do retorno');

        setLoading(true);
        try {
            const result = await markResidentReturnAction(residentId, new Date(date), notes || 'Retorno após ausência');
            if (result.success) {
                showSuccess('Retorno registrado com sucesso');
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
                <Button variant="outline" size="sm" className="text-green-600 border-green-200 hover:bg-green-50 hover:text-green-700">
                    <LogIn className="w-4 h-4 mr-2" />
                    Registrar Retorno
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Registrar Retorno - {residentName}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-md text-sm text-green-800 dark:text-green-200 border border-green-200 dark:border-green-900">
                        Isso mudará o status do residente para <strong>Na Casa</strong>.
                    </div>

                    <div className="space-y-2">
                        <Label>Data do Retorno</Label>
                        <div className="relative">
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Observações (Opcional)</Label>
                        <Textarea
                            placeholder="Observações sobre o retorno..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={4}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Registrando...' : 'Confirmar Retorno'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useFeedback } from '@/context/feedback-context';
import { dischargeResidentAction } from '@/modules/resident/actions';
import { UserMinus, AlertCircle } from 'lucide-react';

interface DischargeResidentDialogProps {
    residentId: string;
    residentName: string;
}

export function DischargeResidentDialog({ residentId, residentName }: DischargeResidentDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { showError, showSuccess } = useFeedback();
    const [reason, setReason] = useState('');

    const handleDischarge = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await dischargeResidentAction(residentId, reason);
            if (result.success) {
                showSuccess('Residente desligado com sucesso');
                setOpen(false);
                setReason('');
            } else {
                showError(result.error as string);
            }
        } catch (error) {
            showError('Erro inesperado ao realizar desligamento');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
                    <UserMinus className="mr-2 h-4 w-4" /> Desligar
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Desligar Residente - {residentName}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleDischarge} className="space-y-4 py-4">
                    <div className="bg-destructive/10 p-3 rounded-md text-sm text-destructive border border-destructive/20 flex gap-2">
                        <AlertCircle className="h-5 w-5 shrink-0" />
                        <p>
                            Esta ação mudará o status do residente para <strong>Inativo</strong>.
                            Você poderá informar um motivo para o desligamento no campo abaixo.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reason">Motivo do Desligamento (Opcional)</Label>
                        <Textarea
                            id="reason"
                            placeholder="Ex: Conclusão do programa, transferência, desistência..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="destructive" disabled={loading}>
                            {loading ? 'Processando...' : 'Confirmar Desligamento'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

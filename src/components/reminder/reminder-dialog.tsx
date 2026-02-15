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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useFeedback } from '@/context/feedback-context';
import { createReminderAction, updateReminderAction } from '@/modules/reminder/actions';
import { Plus, Calendar, Clock } from 'lucide-react';
import { startTransition } from 'react';

interface ReminderDialogProps {
    reminderToEdit?: any;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: React.ReactNode;
}

export function ReminderDialog({ reminderToEdit, open: controlledOpen, onOpenChange: setControlledOpen, trigger }: ReminderDialogProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;
    const setOpen = (isControlled && setControlledOpen) ? setControlledOpen : setInternalOpen;

    const [loading, setLoading] = useState(false);
    const { showError, showSuccess } = useFeedback();

    // Form State
    const [title, setTitle] = useState(reminderToEdit?.title || '');
    const [description, setDescription] = useState(reminderToEdit?.description || '');
    const [type, setType] = useState<'once' | 'recurring'>(reminderToEdit?.type || 'once');
    const [date, setDate] = useState(reminderToEdit?.date ? new Date(reminderToEdit.date).toISOString().split('T')[0] : '');
    const [frequency, setFrequency] = useState<'daily' | 'weekly'>(reminderToEdit?.frequency || 'daily');
    const [daysOfWeek, setDaysOfWeek] = useState<number[]>(reminderToEdit?.daysOfWeek || []);
    const [shiftType, setShiftType] = useState<string>(reminderToEdit?.shiftType || 'both');

    const days = [
        { label: 'Dom', value: 0 },
        { label: 'Seg', value: 1 },
        { label: 'Ter', value: 2 },
        { label: 'Qua', value: 3 },
        { label: 'Qui', value: 4 },
        { label: 'Sex', value: 5 },
        { label: 'Sáb', value: 6 },
    ];

    const toggleDay = (day: number) => {
        setDaysOfWeek(prev =>
            prev.includes(day)
                ? prev.filter(d => d !== day)
                : [...prev, day].sort()
        );
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        const payload: any = {
            title,
            description,
            type,
            shiftType,
            active: true
        };

        if (type === 'once') {
            if (!date) {
                showError('Selecione uma data');
                setLoading(false);
                return;
            }
            payload.date = new Date(date);
        } else {
            payload.frequency = frequency;
            if (frequency === 'weekly') {
                if (daysOfWeek.length === 0) {
                    showError('Selecione Pelo menos um dia da semana');
                    setLoading(false);
                    return;
                }
                payload.daysOfWeek = daysOfWeek;
            }
        }

        try {
            const result = reminderToEdit
                ? await updateReminderAction(reminderToEdit._id, payload)
                : await createReminderAction(payload);

            if (result.success) {
                showSuccess(`Lembrete ${reminderToEdit ? 'atualizado' : 'criado'} com sucesso`);
                setOpen(false);
                if (!reminderToEdit) resetForm();
            } else {
                showError(result.error as string);
            }
        } catch (error) {
            showError('Erro inesperado');
        } finally {
            setLoading(false);
        }
    }

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setType('once');
        setDate('');
        setFrequency('daily');
        setDaysOfWeek([]);
        setShiftType('both');
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button>
                        <Plus className="w-4 h-4 mr-2" /> Novo Lembrete
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{reminderToEdit ? 'Editar Lembrete' : 'Novo Lembrete'}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-2">
                    <div className="space-y-2">
                        <Label>Título</Label>
                        <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex: Dar remédio X" required />
                    </div>

                    <div className="space-y-2">
                        <Label>Descrição (Opcional)</Label>
                        <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Detalhes adicionais..." />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Select value={type} onValueChange={(v: any) => setType(v)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="once">Data Única</SelectItem>
                                    <SelectItem value="recurring">Recorrente</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Turno</Label>
                            <Select value={shiftType} onValueChange={setShiftType}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="day">Diurno (06-18)</SelectItem>
                                    <SelectItem value="night">Noturno (18-06)</SelectItem>
                                    <SelectItem value="both">Ambos</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {type === 'once' ? (
                        <div className="space-y-2">
                            <Label>Data</Label>
                            <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
                        </div>
                    ) : (
                        <div className="space-y-4 border p-3 rounded-md bg-slate-50 dark:bg-slate-900/50">
                            <div className="space-y-2">
                                <Label>Frequência</Label>
                                <Select value={frequency} onValueChange={(v: any) => setFrequency(v)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="daily">Todo Dia</SelectItem>
                                        <SelectItem value="weekly">Semanal</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {frequency === 'weekly' && (
                                <div className="space-y-2">
                                    <Label>Dias da Semana</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {days.map(day => (
                                            <div
                                                key={day.value}
                                                onClick={() => toggleDay(day.value)}
                                                className={`
                                                    cursor-pointer px-2 py-1 rounded text-xs border transition-colors
                                                    ${daysOfWeek.includes(day.value)
                                                        ? 'bg-primary text-primary-foreground border-primary'
                                                        : 'bg-background hover:bg-accent hover:text-accent-foreground'
                                                    }
                                                `}
                                            >
                                                {day.label}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Salvando...' : 'Salvar'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

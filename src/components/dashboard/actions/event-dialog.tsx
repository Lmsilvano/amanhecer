'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { MentionTextarea } from '@/components/ui/mention-textarea';
import { createEventAction } from '@/modules/event/actions';
import { FileText } from 'lucide-react';
import { MentionResult } from '@/modules/search/actions/search-mentions';
import { useFeedback } from '@/context/feedback-context';

interface EventDialogProps {
    shiftId: string;
    eventToEdit?: {
        _id: string;
        description: string;
        relatedResidents?: { _id: string; name: string }[];
        relatedEducators?: { _id: string; name: string }[];
        type: string;
        residentId?: string | { _id: string; name: string };
    };
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function EventDialog({ shiftId, eventToEdit, open: controlledOpen, onOpenChange }: EventDialogProps) {
    const { showError, showSuccess } = useFeedback();
    const [uncontrolledOpen, setUncontrolledOpen] = useState(false);

    // Use controlled state if provided, otherwise local state
    const isControlled = typeof controlledOpen !== 'undefined';
    const open = isControlled ? controlledOpen : uncontrolledOpen;
    const setOpen = isControlled ? onOpenChange! : setUncontrolledOpen;

    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedMentions, setSelectedMentions] = useState<MentionResult[]>([]);

    // Initialize form when opening for edit
    useEffect(() => {
        if (open && eventToEdit) {
            setDescription(eventToEdit.description);

            const mentions: MentionResult[] = [];

            if (eventToEdit.relatedResidents) {
                eventToEdit.relatedResidents.forEach(r => mentions.push({ id: r._id, name: r.name, type: 'resident' }));
            }
            if (eventToEdit.relatedEducators) {
                eventToEdit.relatedEducators.forEach(e => mentions.push({ id: e._id, name: e.name, type: 'educator' }));
            }

            // Also add primary resident if it exists (for exit/return edits)
            if (eventToEdit.residentId) {
                const res = typeof eventToEdit.residentId === 'object' ? eventToEdit.residentId : null;
                if (res && !mentions.find(m => m.id === res._id)) {
                    mentions.push({ id: res._id, name: res.name, type: 'resident' });
                }
            }

            setSelectedMentions(mentions);
        } else if (open && !eventToEdit) {
            // Reset for create mode
            setDescription('');
            setSelectedMentions([]);
        }
    }, [open, eventToEdit]);

    const handleMentionSelect = (mention: MentionResult) => {
        setSelectedMentions((prev) => {
            if (prev.find((m) => m.id === mention.id)) return prev;
            return [...prev, mention];
        });
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        try {
            let result;

            if (eventToEdit) {
                const { updateEventAction } = await import('@/modules/event/actions');
                result = await updateEventAction(eventToEdit._id, {
                    description,
                    relatedResidents: selectedMentions.filter(m => m.type === 'resident').map(m => m.id),
                    relatedEducators: selectedMentions.filter(m => m.type === 'educator').map(m => m.id),
                });
            } else {
                result = await createEventAction({
                    type: 'log',
                    shiftId,
                    description,
                    author: 'Educador Atual',
                    relatedResidents: selectedMentions.filter(m => m.type === 'resident').map(m => m.id),
                    relatedEducators: selectedMentions.filter(m => m.type === 'educator').map(m => m.id),
                });
            }

            if (result.success) {
                setOpen(false);
                setDescription('');
                setSelectedMentions([]);
                showSuccess(eventToEdit ? 'Evento atualizado com sucesso' : 'Evento registrado com sucesso');
            } else {
                showError('Erro: ' + JSON.stringify(result.error));
            }
        } catch (e) {
            showError('Erro inesperado');
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {!isControlled && (
                <DialogTrigger asChild>
                    <Button className="h-24 text-lg flex flex-col gap-2" variant="outline">
                        <FileText className="w-8 h-8 text-blue-500" />
                        Registrar Evento
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{eventToEdit ? 'Editar Evento' : 'Registrar Evento'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="description">Descrição</Label>
                        <MentionTextarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            onMentionSelect={handleMentionSelect}
                            placeholder="Descreva o que aconteceu... Use @ para mencionar"
                            required
                        />
                        {selectedMentions.length > 0 && (
                            <div className="flex flex-wrap gap-2 text-xs">
                                <span className="text-muted-foreground">Mencionados:</span>
                                {selectedMentions.map((m) => (
                                    <span
                                        key={m.id}
                                        className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full dark:bg-blue-900 dark:text-blue-200"
                                    >
                                        {m.name}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Salvando...' : eventToEdit ? 'Atualizar' : 'Registrar'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

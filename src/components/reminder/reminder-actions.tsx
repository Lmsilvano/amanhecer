'use client';

import { Button } from '@/components/ui/button';
import { Edit2, Trash2, Power, PowerOff } from 'lucide-react';
import { ReminderDialog } from './reminder-dialog';
import { useState } from 'react';
import { deleteReminderAction, toggleReminderAction } from '@/modules/reminder/actions';
import { useFeedback } from '@/context/feedback-context';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export function ReminderActions({ reminder }: { reminder: any }) {
    const [editOpen, setEditOpen] = useState(false);
    const { showError, showSuccess } = useFeedback();

    async function handleDelete() {
        try {
            await deleteReminderAction(reminder._id);
            showSuccess('Lembrete excluído');
        } catch (e) {
            showError('Erro ao excluir');
        }
    }

    async function handleToggle() {
        try {
            await toggleReminderAction(reminder._id, !reminder.active);
            showSuccess(reminder.active ? 'Lembrete desativado' : 'Lembrete ativado');
        } catch (e) {
            showError('Erro ao alterar status');
        }
    }

    return (
        <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Edit2 className="w-4 h-4" />
            </Button>

            <Button
                variant="outline"
                size="sm"
                onClick={handleToggle}
                className={reminder.active ? 'text-green-600 hover:text-red-600' : 'text-slate-400'}
                title={reminder.active ? 'Desativar' : 'Ativar'}
            >
                {reminder.active ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
            </Button>

            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir Lembrete?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Isso removerá o lembrete permanentemente.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600">Excluir</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <ReminderDialog
                reminderToEdit={reminder}
                open={editOpen}
                onOpenChange={setEditOpen}
                trigger={<span />} // Hidden trigger
            />
        </div>
    );
}

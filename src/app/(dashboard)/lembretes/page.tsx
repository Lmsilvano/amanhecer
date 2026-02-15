
import { getReminders } from '@/modules/reminder/services';
import { ReminderDialog } from '@/components/reminder/reminder-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, Edit2, Calendar, Repeat } from 'lucide-react';
import { ReminderActions } from '@/components/reminder/reminder-actions'; // Client component for actions

export default async function RemindersPage() {
    const reminders = await getReminders();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Lembretes</h1>
                <ReminderDialog />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {reminders.map((reminder) => (
                    <Card key={reminder._id.toString()} className={!reminder.active ? 'opacity-60' : ''}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {reminder.title}
                            </CardTitle>
                            {reminder.type === 'once' ? (
                                <Badge variant="outline"><Calendar className="w-3 h-3 mr-1" /> Data Única</Badge>
                            ) : (
                                <Badge variant="secondary"><Repeat className="w-3 h-3 mr-1" /> Recorrente</Badge>
                            )}
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-sm text-muted-foreground mb-4">
                                {reminder.description || 'Sem descrição'}
                            </div>

                            <div className="text-xs space-y-1 mb-4">
                                {reminder.type === 'once' ? (
                                    <p>Data: {new Date(reminder.date!).toLocaleDateString()}</p>
                                ) : (
                                    <>
                                        <p>Frequência: {reminder.frequency === 'daily' ? 'Todo dia' : 'Semanal'}</p>
                                        {reminder.frequency === 'weekly' && (
                                            <p>Dias: {reminder.daysOfWeek?.map(d => ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d]).join(', ')}</p>
                                        )}
                                    </>
                                )}
                                <p>Turno: {reminder.shiftType === 'both' ? 'Ambos' : reminder.shiftType === 'day' ? 'Diurno' : 'Noturno'}</p>
                            </div>

                            <ReminderActions reminder={reminder} />
                        </CardContent>
                    </Card>
                ))}

                {reminders.length === 0 && (
                    <div className="col-span-full text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                        Nenhum lembrete cadastrado.
                    </div>
                )}
            </div>
        </div>
    );
}

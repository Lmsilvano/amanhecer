
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getActiveRemindersForShift } from '@/modules/reminder/services';
import { Bell } from 'lucide-react';
import { ShiftReminderItem } from './shift-reminder-item';

export async function ShiftReminders({ activeShift }: { activeShift: any }) {
    if (!activeShift) return null;

    // Determine shift type for reminders
    // If shift.type is 'day', we show 'day' and 'both'
    // If shift.type is 'night', we show 'night' and 'both'
    // The service handles this logic.

    // We filter by "Today" relative to the shift start.
    // For night shifts starting at 18h, "Today" is the start date.
    // Ideally we pass the shift date.
    const reminders = await getActiveRemindersForShift(activeShift.type, new Date());

    if (reminders.length === 0) return null;

    return (
        <Card className="border-l-4 border-l-amber-400">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="w-5 h-5 text-amber-500" />
                    Lembretes do Plantão
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {reminders.map(reminder => (
                        <ShiftReminderItem
                            key={reminder._id.toString()}
                            reminder={reminder}
                            shiftId={activeShift._id.toString()}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

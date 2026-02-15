
import dbConnect from '@/core/db';
import { Reminder, IReminder } from '../models/reminder.model';
import { ReminderInput } from '../models/reminder.schema';

export async function createReminder(data: ReminderInput): Promise<IReminder> {
    await dbConnect();
    const reminder = await Reminder.create(data);
    return JSON.parse(JSON.stringify(reminder));
}

export async function getReminders(filter: Partial<IReminder> = {}): Promise<IReminder[]> {
    await dbConnect();
    const reminders = await Reminder.find(filter as any).sort({ title: 1 }).lean<IReminder[]>();
    return JSON.parse(JSON.stringify(reminders));
}

export async function updateReminder(id: string, data: Partial<ReminderInput>): Promise<IReminder | null> {
    await dbConnect();
    const reminder = await Reminder.findByIdAndUpdate(id, data, { new: true }).lean<IReminder>();
    return reminder ? JSON.parse(JSON.stringify(reminder)) : null;
}

export async function deleteReminder(id: string): Promise<boolean> {
    await dbConnect();
    const result = await Reminder.findByIdAndDelete(id);
    return !!result;
}

export async function getActiveRemindersForShift(shiftType: 'day' | 'night', date: Date): Promise<IReminder[]> {
    await dbConnect();

    // 1. Get all active reminders that match shift type or 'both'
    const query = {
        active: true,
        $or: [{ shiftType }, { shiftType: 'both' }]
    };

    const allReminders = await Reminder.find(query).lean<IReminder[]>();

    // 2. Filter based on date/recurrence in memory because MongoDB doesn't have great date helpers for "every Monday"
    // Or we can try to query, but JS filtering is safer for now.

    return allReminders.filter(reminder => {
        if (reminder.type === 'once') {
            // Compare dates (ignoring time if we store full date)
            // But user said "Todo dia as 10h".
            // If type 'once', it has a specific date.
            if (!reminder.date) return false;
            const rDate = new Date(reminder.date);
            return rDate.toDateString() === date.toDateString();
        }

        if (reminder.type === 'recurring') {
            if (reminder.frequency === 'daily') return true;
            if (reminder.frequency === 'weekly') {
                const day = date.getDay(); // 0-6
                return reminder.daysOfWeek?.includes(day);
            }
        }

        return false;
    }).map(r => JSON.parse(JSON.stringify(r)));
}

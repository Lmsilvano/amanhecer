'use server';

import { revalidatePath } from 'next/cache';
import { ReminderSchema } from '../models/reminder.schema';
import * as reminderService from '../services';

export async function createReminderAction(data: any) {
    const parsed = ReminderSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: parsed.error.format() };

    try {
        await reminderService.createReminder(parsed.data);
        revalidatePath('/lembretes');
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to create reminder' };
    }
}

export async function updateReminderAction(id: string, data: any) {
    const parsed = ReminderSchema.partial().safeParse(data);
    if (!parsed.success) return { success: false, error: parsed.error.format() };

    try {
        await reminderService.updateReminder(id, parsed.data);
        revalidatePath('/lembretes');
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to update reminder' };
    }
}

export async function deleteReminderAction(id: string) {
    try {
        await reminderService.deleteReminder(id);
        revalidatePath('/lembretes');
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to delete reminder' };
    }
}

export async function toggleReminderAction(id: string, active: boolean) {
    try {
        await reminderService.updateReminder(id, { active });
        revalidatePath('/lembretes');
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to toggle reminder' };
    }
}

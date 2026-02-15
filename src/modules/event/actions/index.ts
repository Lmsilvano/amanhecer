'use server';

import { revalidatePath } from 'next/cache';
import { EventSchema, ExitEventSchema, ReturnEventSchema } from '../models/event.schema';
import * as eventService from '../services';

import { auth } from '@/auth';

export async function createEventAction(data: any) {
    const session = await auth();
    const author = session?.user?.name || 'Educador Desconhecido';

    const parsed = EventSchema.safeParse({ ...data, author });
    if (!parsed.success) return { success: false, error: parsed.error.format() };

    const { relatedResidents, relatedEducators, ...eventData } = data;

    try {
        const event = await eventService.createEvent({
            ...parsed.data,
            relatedResidents: relatedResidents || [],
            relatedEducators: relatedEducators || [],
        });
        revalidatePath(`/plantao`);
        return { success: true, data: event };
    } catch (error) {
        return { success: false, error: 'Failed to create event' };
    }
}

export async function registerExitAction(data: any) {
    const session = await auth();
    const author = session?.user?.name || 'Educador Desconhecido';

    const parsed = ExitEventSchema.safeParse({ ...data, author });
    if (!parsed.success) return { success: false, error: parsed.error.format() };

    try {
        const { shiftId, residentId, description, ...metadata } = parsed.data;
        const event = await eventService.registerExit(shiftId, residentId, author, description, metadata);
        revalidatePath(`/plantao`);
        revalidatePath(`/residentes`);
        return { success: true, data: event };
    } catch (error) {
        return { success: false, error: 'Failed to register exit' };
    }
}

export async function registerReturnAction(data: any) {
    const session = await auth();
    const author = session?.user?.name || 'Educador Desconhecido';

    const parsed = ReturnEventSchema.safeParse({ ...data, author });
    if (!parsed.success) return { success: false, error: parsed.error.format() };

    try {
        const { shiftId, residentId, description } = parsed.data;
        const event = await eventService.registerReturn(shiftId, residentId, author, description);
        revalidatePath(`/plantao`);
        revalidatePath(`/residentes`);
        return { success: true, data: event };
    } catch (error) {
        return { success: false, error: 'Failed to register return' };
    }
}

export async function updateEventAction(id: string, data: any) {
    try {
        await eventService.updateEvent(id, {
            description: data.description,
            relatedResidents: data.relatedResidents,
            relatedEducators: data.relatedEducators
        });
        revalidatePath(`/plantao`);
        revalidatePath(`/residentes`);
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to update event' };
    }
}

export async function deleteEventAction(id: string) {
    try {
        await eventService.deleteEvent(id);
        revalidatePath(`/plantao`);
        revalidatePath(`/residentes`);
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to delete event' };
    }
}

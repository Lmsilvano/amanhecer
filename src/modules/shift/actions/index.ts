'use server';

import { revalidatePath } from 'next/cache';
import { ShiftSchema, CloseShiftSchema } from '../models/shift.schema';
import * as shiftService from '../services';
import { auth } from '@/auth';

export async function openShiftAction(data: any) {
    const parsed = ShiftSchema.safeParse(data);

    if (!parsed.success) {
        return { success: false, error: parsed.error.format() };
    }

    try {
        const session = await auth();
        const author = session?.user?.name || 'Educador Desconhecido';

        const shift = await shiftService.openShift({ ...parsed.data, responsibleEducator: author });
        revalidatePath('/'); // Refresh dashboard
        return { success: true, data: shift };
    } catch (error: any) {
        return { success: false, error: error.message || 'Falha ao abrir plantão' };
    }
}

export async function closeShiftAction(id: string, notes?: string) {
    try {
        const shift = await shiftService.closeShift(id, notes);
        revalidatePath('/');
        return { success: true, data: shift };
    } catch (error: any) {
        return { success: false, error: error.message || 'Falha ao fechar plantão' };
    }
}

export async function reopenShiftAction(id: string) {
    try {
        const shift = await shiftService.reopenShift(id);
        revalidatePath('/');
        return { success: true, data: shift };
    } catch (error: any) {
        return { success: false, error: error.message || 'Falha ao reabrir plantão' };
    }
}

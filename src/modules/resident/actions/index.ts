'use server';

import { revalidatePath } from 'next/cache';
import { ResidentSchema } from '../models/resident.schema';
import * as residentService from '../services';
import { createEvent } from '@/modules/event/services';
import { getOpenShift, getRecentClosedShifts } from '@/modules/shift/services';
import { auth } from '@/auth';

export async function markResidentAwayAction(residentId: string, date: Date, notes: string) {
    try {
        const session = await auth();
        const author = session?.user?.name || 'Educador';

        // 1. Update Resident Status
        await residentService.updateResident(residentId, { status: 'away' });

        // 2. Find a shift to link (Open or Last Closed)
        let shift = await getOpenShift();
        if (!shift) {
            const recent = await getRecentClosedShifts(1);
            if (recent.length > 0) shift = recent[0];
        }

        if (shift) {
            await createEvent({
                type: 'occurrence',
                shiftId: shift._id.toString(), // Use string ID if needed, checking types
                residentId: residentId as any,
                author,
                description: `AUSÊNCIA REGISTRADA: ${notes} (Data: ${date.toLocaleDateString()})`,
            });
        }

        revalidatePath('/residentes');
        return { success: true };
    } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : 'Erro ao marcar ausência' };
    }
}

export async function markResidentReturnAction(residentId: string, date: Date, notes: string) {
    try {
        const session = await auth();
        const author = session?.user?.name || 'Educador';

        // 1. Update Resident Status
        await residentService.updateResident(residentId, { status: 'active' });

        // 2. Find a shift to link (Open or Last Closed)
        let shift = await getOpenShift();
        if (!shift) {
            const recent = await getRecentClosedShifts(1);
            if (recent.length > 0) shift = recent[0];
        }

        if (shift) {
            await createEvent({
                type: 'occurrence',
                shiftId: shift._id.toString(), // Use string ID
                residentId: residentId as any,
                author,
                description: `RETORNO DA AUSÊNCIA: ${notes} (Data do Retorno: ${date.toLocaleDateString()})`,
            });
        }

        revalidatePath('/residentes');
        revalidatePath(`/residentes/${residentId}`);
        return { success: true };
    } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : 'Erro ao marcar retorno' };
    }
}
// Improved Action Signature: accepting objects directly
export async function createResidentAction(data: any) {
    const parsed = ResidentSchema.safeParse(data);

    if (!parsed.success) {
        return { success: false, error: parsed.error.format() };
    }

    try {
        const resident = await residentService.createResident(parsed.data);
        revalidatePath('/residentes');
        return { success: true, data: resident };
    } catch (error) {
        return { success: false, error: 'Failed to create resident' };
    }
}

export async function updateResidentAction(id: string, data: any) {
    const parsed = ResidentSchema.partial().safeParse(data);

    if (!parsed.success) {
        return { success: false, error: parsed.error.format() };
    }

    try {
        const resident = await residentService.updateResident(id, parsed.data);
        revalidatePath('/residentes');
        revalidatePath(`/residentes/${id}`);
        return { success: true, data: resident };
    } catch (error) {
        return { success: false, error: 'Failed to update resident' };
    }
}

export async function deleteResident(id: string) {
    try {
        const success = await residentService.softDeleteResident(id);
        if (success) {
            revalidatePath('/residentes');
            return { success: true };
        }
        return { success: false, error: 'Resident not found' };
    } catch (error) {
        return { success: false, error: 'Failed to delete resident' };
    }
}

export async function dischargeResidentAction(residentId: string, reason?: string) {
    try {
        const session = await auth();
        const author = session?.user?.name || 'Educador';

        // 1. Update Resident Status
        await residentService.updateResident(residentId, {
            status: 'inactive',
            dischargedAt: new Date(),
            dischargeReason: reason || 'Sem motivo informado',
        });

        // 2. Find a shift to link
        let shift = await getOpenShift();
        if (!shift) {
            const recent = await getRecentClosedShifts(1);
            if (recent.length > 0) shift = recent[0];
        }

        if (shift) {
            await createEvent({
                type: 'occurrence',
                shiftId: shift._id.toString(),
                residentId: residentId as any,
                author,
                description: `DESLIGAMENTO: ${reason || 'Sem motivo informado'}`,
            });
        }

        revalidatePath('/residentes');
        revalidatePath(`/residentes/${residentId}`);
        return { success: true };
    } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : 'Erro ao realizar desligamento' };
    }
}

import dbConnect from '@/core/db';
import { Shift, IShift } from '../models/shift.model';
import { ShiftInput } from '../models/shift.schema';
import { Event } from '../../event/models/event.model'; // Need to import Event model to count stats

export async function getOpenShift(): Promise<IShift | null> {
    await dbConnect();
    const shift = await Shift.findOne({ status: 'open' }).lean<IShift>();
    if (!shift) return null;
    return JSON.parse(JSON.stringify(shift));
}

export async function openShift(data: ShiftInput): Promise<IShift> {
    await dbConnect();

    // 1. Validate no other shift is OPEN (Global check)

    const existingOpen = await Shift.findOne({ status: 'open' });
    if (existingOpen) {
        throw new Error('Já existe um plantão aberto.');
    }

    // 2. Validate time window
    const now = new Date();
    const currentHour = now.getHours();

    if (data.type === 'day') {
        if (currentHour < 6) {
            throw new Error('O plantão diurno só pode ser aberto após as 06:00.');
        }
    } else if (data.type === 'night') {
        // Allow opening night shift after 18:00 OR before 06:00 (late night case)
        if (currentHour < 18 && currentHour >= 6) {
            throw new Error('O plantão noturno só pode ser aberto após as 18:00.');
        }
    }

    // 2. Validate one shift PER TYPE per DAY
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const existingTypeToday = await Shift.findOne({
        type: data.type,
        createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    if (existingTypeToday) {
        throw new Error(`Já existe um plantão ${data.type === 'day' ? 'DIURNO' : 'NOTURNO'} registrado hoje.`);
    }

    const shift = await Shift.create({
        ...data,
        status: 'open',
        stats: { totalEvents: 0, totalExits: 0 },
    });

    return JSON.parse(JSON.stringify(shift));
}

export async function closeShift(id: string, notes?: string): Promise<IShift> {
    await dbConnect();

    const shift = await Shift.findById(id);
    if (!shift) throw new Error('Plantão não encontrado.');
    if (shift.status === 'closed') throw new Error('Plantão já está fechado.');

    // Calculate stats
    const totalEvents = await Event.countDocuments({ shiftId: shift._id });
    const totalExits = await Event.countDocuments({ shiftId: shift._id, type: 'exit' });

    shift.status = 'closed';
    shift.closedAt = new Date();
    shift.stats = { totalEvents, totalExits };
    if (notes) shift.notes = notes;

    await shift.save();
    return JSON.parse(JSON.stringify(shift));
}

export async function reopenShift(id: string): Promise<IShift> {
    await dbConnect();

    // Validate no other shift is open
    const existingOpen = await Shift.findOne({ status: 'open' });
    if (existingOpen) {
        throw new Error('Já existe um plantão aberto. Feche-o antes de reabrir este.');
    }

    const shift = await Shift.findById(id);
    if (!shift) throw new Error('Plantão não encontrado.');

    shift.status = 'open';
    shift.closedAt = undefined; // Clear closedAt
    await shift.save();

    return JSON.parse(JSON.stringify(shift));
}

export async function getRecentShifts(limit = 10): Promise<IShift[]> {
    await dbConnect();
    const shifts = await Shift.find().sort({ createdAt: -1 }).limit(limit).lean<IShift[]>();
    return JSON.parse(JSON.stringify(shifts));
}

export async function getRecentClosedShifts(limit = 5): Promise<IShift[]> {
    await dbConnect();
    const shifts = await Shift.find({ status: 'closed' }).sort({ createdAt: -1 }).limit(limit).lean<IShift[]>();
    return JSON.parse(JSON.stringify(shifts));
}

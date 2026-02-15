import dbConnect from '@/core/db';
import { Event, IEvent } from '../models/event.model';
import { EventInput } from '../models/event.schema';
import { updateResident } from '../../resident/services';
import { getOpenShift } from '../../shift/services';

export async function createEvent(data: EventInput): Promise<IEvent> {
    await dbConnect();
    const event = await Event.create(data);
    return event.toObject();
}

export async function getEventsByShift(shiftId: string): Promise<IEvent[]> {
    await dbConnect();
    const events = await Event.find({ shiftId })
        .populate('residentId', 'name')
        .populate('relatedResidents', 'name')
        .populate('relatedEducators', 'name')
        .sort({ timestamp: -1 })
        .lean<IEvent[]>();
    return JSON.parse(JSON.stringify(events));
}

export async function getEventsByResident(residentId: string, limit = 20): Promise<IEvent[]> {
    await dbConnect();
    const events = await Event.find({ residentId }).sort({ timestamp: -1 }).limit(limit).lean<IEvent[]>();
    return JSON.parse(JSON.stringify(events));
}

export async function registerExit(
    shiftId: string,
    residentId: string,
    author: string,
    description?: string,
    metadata?: any
): Promise<IEvent> {
    await dbConnect();

    // 1. Create Event
    const event = await Event.create({
        type: 'exit',
        shiftId,
        residentId,
        description: description || 'Saída de residente',
        author,
        metadata,
        timestamp: new Date(),
    });

    // 2. Update Resident Status
    await updateResident(residentId, { status: 'away' });

    return event.toObject();
}

export async function registerReturn(
    shiftId: string,
    residentId: string,
    author: string,
    description?: string
): Promise<IEvent> {
    await dbConnect();

    const event = await Event.create({
        type: 'return',
        shiftId,
        residentId,
        description: description || 'Retorno de residente',
        author,
        timestamp: new Date(),
    });

    await updateResident(residentId, { status: 'active' });

    return event.toObject();
}


export async function updateEvent(id: string, data: Partial<IEvent>): Promise<IEvent | null> {
    await dbConnect();
    const event = await Event.findByIdAndUpdate(id, data, { new: true }).lean<IEvent>();
    return event ? JSON.parse(JSON.stringify(event)) : null;
}

export async function deleteEvent(id: string): Promise<boolean> {
    await dbConnect();
    const result = await Event.findByIdAndDelete(id);
    return !!result;
}

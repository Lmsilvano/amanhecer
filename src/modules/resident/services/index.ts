import dbConnect from '@/core/db';
import { Resident, IResident } from '../models/resident.model';
import { ResidentInput } from '../models/resident.schema';
// import { FilterQuery } from 'mongoose'; // Removed to avoid error

export async function createResident(data: ResidentInput): Promise<IResident> {
    await dbConnect();
    const resident = await Resident.create(data);
    return resident.toObject();
}

export async function getResidents(filter: Partial<IResident> = {}): Promise<IResident[]> {
    await dbConnect();
    // Ensure we only get non-deleted residents by default
    const query: any = { deletedAt: null, ...filter };
    const residents = await Resident.find(query).sort({ name: 1 }).lean<IResident[]>();
    // serialized for serialization
    return JSON.parse(JSON.stringify(residents));
}

export async function getResidentById(id: string): Promise<IResident | null> {
    await dbConnect();
    const resident = await Resident.findOne({ _id: id, deletedAt: null }).lean<IResident>();
    if (!resident) return null;
    return JSON.parse(JSON.stringify(resident));
}

export async function updateResident(id: string, data: Partial<ResidentInput>): Promise<IResident | null> {
    await dbConnect();
    const resident = await Resident.findOneAndUpdate(
        { _id: id, deletedAt: null },
        { $set: data },
        { new: true }
    ).lean<IResident>();

    if (!resident) return null;
    return JSON.parse(JSON.stringify(resident));
}

export async function softDeleteResident(id: string): Promise<boolean> {
    await dbConnect();
    const result = await Resident.updateOne(
        { _id: id, deletedAt: null },
        { $set: { deletedAt: new Date() } }
    );
    return result.modifiedCount > 0;
}

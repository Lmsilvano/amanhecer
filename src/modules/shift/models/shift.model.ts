import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IShiftStats {
    totalEvents: number;
    totalExits: number;
    // Add more stats as needed
}

export interface IShift extends Document {
    type: 'day' | 'night';
    status: 'open' | 'closed';
    openedAt: Date;
    closedAt?: Date;
    educators: string[]; // Names or IDs of educators on duty
    responsibleEducator?: string;
    stats: IShiftStats;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const ShiftSchema: Schema = new Schema(
    {
        type: { type: String, enum: ['day', 'night'], required: true },
        status: { type: String, enum: ['open', 'closed'], default: 'open' },
        openedAt: { type: Date, default: Date.now },
        closedAt: { type: Date },
        educators: [{ type: String }], // Simple array of names for MVP, can be User refs later
        responsibleEducator: { type: String },
        stats: {
            totalEvents: { type: Number, default: 0 },
            totalExits: { type: Number, default: 0 },
        },
        notes: { type: String },
    },
    {
        timestamps: true,
    }
);

export const Shift: Model<IShift> =
    mongoose.models.Shift || mongoose.model<IShift>('Shift', ShiftSchema);

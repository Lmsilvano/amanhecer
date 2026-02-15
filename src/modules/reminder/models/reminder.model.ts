
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IReminder extends Document {
    title: string;
    description?: string;
    type: 'once' | 'recurring';
    date?: Date;
    frequency?: 'daily' | 'weekly';
    daysOfWeek?: number[]; // 0=Sunday, 6=Saturday
    shiftType?: 'day' | 'night' | 'both';
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ReminderSchema: Schema = new Schema(
    {
        title: { type: String, required: true },
        description: { type: String },
        type: { type: String, enum: ['once', 'recurring'], required: true },
        date: { type: Date },
        frequency: { type: String, enum: ['daily', 'weekly'] },
        daysOfWeek: [{ type: Number }],
        shiftType: { type: String, enum: ['day', 'night', 'both'], default: 'both' },
        active: { type: Boolean, default: true },
    },
    {
        timestamps: true,
    }
);

export const Reminder: Model<IReminder> =
    mongoose.models.Reminder || mongoose.model<IReminder>('Reminder', ReminderSchema);

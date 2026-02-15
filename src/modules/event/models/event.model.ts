import mongoose, { Schema, Document, Model } from 'mongoose';

export type EventType = 'log' | 'occurrence' | 'exit' | 'return' | 'reminder';

export interface IEvent extends Document {
    type: EventType;
    shiftId: mongoose.Types.ObjectId;
    residentId?: mongoose.Types.ObjectId;
    description: string;
    metadata?: Record<string, any>; // Flexible payload for specific event details
    author: string; // Name of educator who created it
    relatedResidents?: mongoose.Types.ObjectId[];
    relatedEducators?: mongoose.Types.ObjectId[];
    timestamp: Date;
    createdAt: Date;
    updatedAt: Date;
}

const EventSchema: Schema = new Schema(
    {
        type: {
            type: String,
            enum: ['log', 'occurrence', 'exit', 'return', 'reminder'],
            required: true,
        },
        shiftId: { type: Schema.Types.ObjectId, ref: 'Shift', required: true, index: true },
        residentId: { type: Schema.Types.ObjectId, ref: 'Resident', index: true },
        description: { type: String, required: true },
        metadata: { type: Schema.Types.Mixed }, // Store arbitrary data like "returnTime" for exits
        author: { type: String, required: true },
        relatedResidents: [{ type: Schema.Types.ObjectId, ref: 'Resident' }],
        relatedEducators: [{ type: Schema.Types.ObjectId, ref: 'User' }],
        timestamp: { type: Date, default: Date.now, index: true },
    },
    {
        timestamps: true,
    }
);

// Indexes for common queries
EventSchema.index({ shiftId: 1, timestamp: -1 }); // Get all events for a shift
EventSchema.index({ residentId: 1, timestamp: -1 }); // Get history for a resident

export const Event: Model<IEvent> =
    mongoose.models.Event || mongoose.model<IEvent>('Event', EventSchema);

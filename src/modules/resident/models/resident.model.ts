import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMedicalCondition {
    name: string;
    description?: string;
}

export interface IMedication {
    name: string;
    dosage: string;
    frequency: string;
}

export interface IContact {
    name: string;
    relation: string;
    phone: string;
}

export interface IResident extends Document {
    name: string;
    naturalness?: string; // Naturalidade
    photoUrl?: string; // Foto (URL/Path)
    height?: number; // Altura in cm
    weight?: number; // Peso in kg
    status: 'active' | 'inactive' | 'away';
    medicalConditions: IMedicalCondition[];
    medications: IMedication[];
    contacts: IContact[];
    dischargedAt?: Date | null;
    dischargeReason?: string;
    deletedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const MedicalConditionSchema = new Schema<IMedicalCondition>({
    name: { type: String, required: true },
    description: { type: String },
});

const MedicationSchema = new Schema<IMedication>({
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
});

const ContactSchema = new Schema<IContact>({
    name: { type: String, required: true },
    relation: { type: String, required: true },
    phone: { type: String, required: true },
});

const ResidentSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        naturalness: { type: String },
        photoUrl: { type: String },
        height: { type: Number },
        weight: { type: Number },
        status: {
            type: String,
            enum: ['active', 'inactive', 'away'],
            default: 'active',
        },
        medicalConditions: [MedicalConditionSchema],
        medications: [MedicationSchema],
        contacts: [ContactSchema],
        dischargedAt: { type: Date, default: null },
        dischargeReason: { type: String },
        deletedAt: { type: Date, default: null },
    },
    {
        timestamps: true,
    }
);

// Query middleware for soft delete can be added here if needed
// ResidentSchema.pre('find', function() { ... });

export const Resident: Model<IResident> =
    mongoose.models.Resident || mongoose.model<IResident>('Resident', ResidentSchema);

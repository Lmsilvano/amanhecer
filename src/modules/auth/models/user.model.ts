
import { Schema, models, model, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    cpf: string;
    password?: string;
    role: 'admin' | 'educator';
    createdAt: Date;
}

const UserSchema = new Schema<IUser>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    cpf: { type: String, required: true, unique: true },
    password: { type: String, select: false }, // Password not returned by default
    role: { type: String, enum: ['admin', 'educator'], default: 'educator' },
    createdAt: { type: Date, default: Date.now },
});

export const User = models.User || model<IUser>('User', UserSchema);

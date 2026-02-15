'use server';

import dbConnect from '@/core/db';
import { User } from '@/modules/auth/models/user.model';
import bcrypt from 'bcryptjs';

export async function seedUser() {
    await dbConnect();

    const email = 'educador@amanhecer.com';
    const existing = await User.findOne({ email });

    if (existing) {
        return { success: false, message: 'User already exists' };
    }

    const hashedPassword = await bcrypt.hash('123456', 10);

    await User.create({
        name: 'Educador Inicial',
        email,
        password: hashedPassword,
        role: 'educator',
    });

    return { success: true, message: 'User created: educador@amanhecer.com / 123456' };
}

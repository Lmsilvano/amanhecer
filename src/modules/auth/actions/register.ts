'use server';

import dbConnect from '@/core/db';
import { User } from '@/modules/auth/models/user.model';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';

export async function registerUser(prevState: string | undefined, formData: FormData) {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const cpf = formData.get('cpf') as string;
    const password = formData.get('password') as string;

    if (!name || !email || !cpf || !password) {
        return 'Todos os campos são obrigatórios.';
    }

    // Simple CPF validation (length check for MVP)
    // In production, use a library like 'cpf-cnpj-validator'
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11) {
        return 'CPF inválido.';
    }

    await dbConnect();

    const existingUser = await User.findOne({ $or: [{ email }, { cpf: cleanCpf }] });
    if (existingUser) {
        return 'Email ou CPF já cadastrados.';
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email,
            cpf: cleanCpf,
            password: hashedPassword,
            role: 'educator',
        });
    } catch (error) {
        console.error('Registration error:', error);
        return 'Erro ao criar conta.';
    }

    redirect('/login');
}

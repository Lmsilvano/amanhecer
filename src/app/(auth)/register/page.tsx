'use client';

import { useFormStatus } from 'react-dom';
import { registerUser } from '@/modules/auth/actions/register';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';

export default function RegisterPage() {
    const [errorMessage, dispatch] = useActionState(registerUser, undefined);
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 dark:bg-slate-900">
            <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-lg dark:bg-slate-800">
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500">
                        <UserPlus className="h-6 w-6 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Criar Nova Conta
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Preencha seus dados para acessar o sistema
                    </p>
                </div>

                <form action={dispatch} className="space-y-6">
                    <div>
                        <Label htmlFor="name">Nome Completo</Label>
                        <Input
                            id="name"
                            type="text"
                            name="name"
                            placeholder="Seu nome"
                            required
                            className="mt-1"
                        />
                    </div>

                    <div>
                        <Label htmlFor="cpf">CPF</Label>
                        <Input
                            id="cpf"
                            type="text"
                            name="cpf"
                            placeholder="000.000.000-00"
                            required
                            maxLength={14}
                            className="mt-1"
                            onChange={(e) => {
                                let value = e.target.value.replace(/\D/g, '');
                                if (value.length > 11) value = value.slice(0, 11);
                                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                                value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                                e.target.value = value;
                            }}
                        />
                    </div>

                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="seu@email.com"
                            required
                            className="mt-1"
                        />
                    </div>

                    <div className="relative">
                        <Label htmlFor="password">Senha</Label>
                        <Input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            placeholder="••••••••"
                            required
                            minLength={6}
                            className="mt-1 pr-10"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-9 text-slate-400 hover:text-slate-600"
                        >
                            {showPassword ? (
                                <EyeOff className="h-5 w-5" />
                            ) : (
                                <Eye className="h-5 w-5" />
                            )}
                        </button>
                    </div>

                    <RegisterButton />

                    <div
                        className="flex h-8 items-end space-x-1"
                        aria-live="polite"
                        aria-atomic="true"
                    >
                        {errorMessage && (
                            <p className="text-sm text-red-500">{errorMessage}</p>
                        )}
                    </div>

                    <div className="text-center text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                            Já tem uma conta?{' '}
                        </span>
                        <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                            Faça login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

function RegisterButton() {
    const { pending } = useFormStatus();

    return (
        <Button className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={pending}>
            {pending ? 'Criando conta...' : 'Cadastrar'}
        </Button>
    );
}

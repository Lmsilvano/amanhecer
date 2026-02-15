'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ResidentSchema, ResidentInput } from '@/modules/resident/models/resident.schema';
import { createResidentAction, updateResidentAction } from '@/modules/resident/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFeedback } from '@/context/feedback-context';

interface ResidentFormProps {
    initialData?: any; // Should be ResidentInput + _id
    isEdit?: boolean;
}

export function ResidentForm({ initialData, isEdit }: ResidentFormProps) {
    const router = useRouter();
    const { showError, showSuccess } = useFeedback();
    const [loading, setLoading] = useState(false);

    const form = useForm<ResidentInput>({
        resolver: zodResolver(ResidentSchema) as any,
        defaultValues: initialData || {
            name: '',
            status: 'active',
            medicalConditions: [],
            medications: [],
            contacts: [],
        },
    });

    async function onSubmit(data: ResidentInput) {
        setLoading(true);
        try {
            let result;
            if (isEdit && initialData?._id) {
                result = await updateResidentAction(initialData._id, data);
            } else {
                result = await createResidentAction(data);
            }

            if (result?.success) {
                showSuccess(isEdit ? 'Residente atualizado com sucesso!' : 'Residente cadastrado com sucesso!');
                router.push('/residentes');
                router.refresh();
            } else {
                showError('Falha ao salvar: ' + JSON.stringify(result?.error));
            }
        } catch (e) {
            console.error(e);
            showError('Ocorreu um erro inesperado ao salvar o residente.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nome Completo</FormLabel>
                            <FormControl>
                                <Input placeholder="Nome do residente" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="naturalness"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Naturalidade</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ex: São Paulo - SP" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Status</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione o status" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="active">Ativo (Na casa)</SelectItem>
                                        <SelectItem value="away">Ausente (Saiu)</SelectItem>
                                        <SelectItem value="inactive">Inativo (Desligado)</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                {/* Height and Weight */}
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="height"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Altura (cm)</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="175" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="weight"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Peso (kg)</FormLabel>
                                <FormControl>
                                    <Input type="number" step="0.1" placeholder="70.5" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                {/* Arrays (Medical, etc) would go here with useFieldArray. Skipped for brevity in MVP */}

                <Button type="submit" disabled={loading}>
                    {loading ? 'Salvando...' : isEdit ? 'Atualizar' : 'Cadastrar'}
                </Button>
            </form>
        </Form>
    );
}

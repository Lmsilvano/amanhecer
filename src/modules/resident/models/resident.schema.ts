import { z } from 'zod';

export const MedicalConditionSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    description: z.string().optional(),
});

export const MedicationSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    dosage: z.string().min(1, 'Dosagem é obrigatória'),
    frequency: z.string().min(1, 'Frequência é obrigatória'),
});

export const ContactSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    relation: z.string().min(1, 'Parentesco é obrigatório'),
    phone: z.string().min(1, 'Telefone é obrigatório'),
});

export const ResidentSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    naturalness: z.string().optional(),
    photoUrl: z.string().optional(),
    height: z.coerce.number().optional(), // Coerce handles string->number from forms
    weight: z.coerce.number().optional(),
    status: z.enum(['active', 'inactive', 'away']).default('active'),
    medicalConditions: z.array(MedicalConditionSchema).default([]),
    medications: z.array(MedicationSchema).default([]),
    contacts: z.array(ContactSchema).default([]),
    dischargedAt: z.date().optional().nullable(),
    dischargeReason: z.string().optional(),
});

export type ResidentInput = z.infer<typeof ResidentSchema>;

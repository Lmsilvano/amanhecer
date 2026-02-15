import { z } from 'zod';

export const ShiftSchema = z.object({
    type: z.enum(['day', 'night']),
    educators: z.array(z.string()).min(1, 'Pelo menos um educador é necessário'),
    responsibleEducator: z.string().optional(),
    notes: z.string().optional(),
});

export const CloseShiftSchema = z.object({
    notes: z.string().optional(),
});

export type ShiftInput = z.infer<typeof ShiftSchema>;

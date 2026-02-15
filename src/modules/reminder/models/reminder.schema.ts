
import { z } from 'zod';

export const ReminderSchema = z.object({
    title: z.string().min(1, 'Título é obrigatório'),
    description: z.string().optional(),
    type: z.enum(['once', 'recurring']),
    date: z.date().optional(),
    frequency: z.enum(['daily', 'weekly']).optional(),
    daysOfWeek: z.array(z.number().min(0).max(6)).optional(),
    shiftType: z.enum(['day', 'night', 'both']).default('both'),
    active: z.boolean().default(true),
}).refine(data => {
    if (data.type === 'once' && !data.date) return false;
    if (data.type === 'recurring' && !data.frequency) return false;
    if (data.type === 'recurring' && data.frequency === 'weekly' && (!data.daysOfWeek || data.daysOfWeek.length === 0)) return false;
    return true;
}, {
    message: "Configuração inválida de lembrete",
    path: ['type']
});

export type ReminderInput = z.infer<typeof ReminderSchema>;

import { z } from 'zod';

export const EventSchema = z.object({
    type: z.enum(['log', 'occurrence', 'exit', 'return', 'reminder']),
    shiftId: z.string(),
    residentId: z.string().optional(), // Optional for generic logs
    description: z.string().min(1, 'Descrição é obrigatória'),
    metadata: z.record(z.string(), z.any()).optional(),
    author: z.string().min(1, 'Autor é obrigatório'),
    relatedResidents: z.array(z.string()).optional(),
    relatedEducators: z.array(z.string()).optional(),
});

export const ExitEventSchema = z.object({
    residentId: z.string().min(1, 'Residente é obrigatório'),
    shiftId: z.string().min(1, 'Plantão é obrigatório'),
    description: z.string().optional(),
    author: z.string().min(1, 'Autor é obrigatório'),
    returnForecast: z.date().optional(), // Previsão de retorno
});

export const ReturnEventSchema = z.object({
    residentId: z.string().min(1, 'Residente é obrigatório'),
    shiftId: z.string().min(1, 'Plantão é obrigatório'),
    description: z.string().optional(),
    author: z.string().min(1, 'Autor é obrigatório'),
});

export type EventInput = z.infer<typeof EventSchema>;

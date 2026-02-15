'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input'; // Assuming input might be needed for notes
import { Sun, Moon, RefreshCw } from 'lucide-react'; // Icons
import { openShiftAction } from '@/modules/shift/actions';



import { useFeedback } from '@/context/feedback-context';

interface EmptyStateProps {
    recentShifts?: any[];
}

export function EmptyState({ recentShifts }: EmptyStateProps) {
    const [loading, setLoading] = useState(false);
    const { showError, showSuccess, requestConfirmation } = useFeedback();

    async function handleReopen(id: string) {
        const confirmed = await requestConfirmation(
            'Reabrir Plantão',
            'Deseja reabrir este plantão? Certifique-se de que não há outro plantão aberto no momento.',
            'info',
            'Sim, reabrir',
            'Cancelar'
        );

        if (!confirmed) return;

        setLoading(true);
        try {
            const { reopenShiftAction } = await import('@/modules/shift/actions');
            const result = await reopenShiftAction(id);
            if (!result.success) {
                showError('Erro ao reabrir: ' + JSON.stringify(result.error));
            } else {
                showSuccess('Plantão reaberto com sucesso!');
            }
        } catch (e) {
            console.error(e);
            showError('Erro inesperado ao reabrir plantão');
        } finally {
            setLoading(false);
        }
    }

    async function handleOpenShift(type: 'day' | 'night') {
        setLoading(true);
        try {
            // Hardcoded educator list for MVP
            const result = await openShiftAction({ type, educators: ['Educador Atual'] });
            if (!result.success) {
                showError('Erro ao abrir plantão: ' + JSON.stringify(result.error));
            } else {
                showSuccess('Plantão iniciado com sucesso!');
            }
        } catch (e) {
            console.error(e);
            showError('Erro inesperado ao abrir plantão');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex flex-col items-center justify-center h-[80vh] space-y-8">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Nenhum plantão aberto</h2>
                <p className="text-muted-foreground">Inicie um novo plantão ou reabra um recente.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
                <Card className="hover:border-sky-500 transition-colors cursor-pointer border-2 border-transparent hover:shadow-lg" onClick={() => handleOpenShift('day')}>
                    <CardHeader className="text-center">
                        <div className="mx-auto bg-sky-100 p-4 rounded-full mb-4">
                            <Sun className="w-8 h-8 text-sky-600" />
                        </div>
                        <CardTitle>Plantão Diurno</CardTitle>
                        <CardDescription>07:00 - 19:00</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <Button className="w-full" disabled={loading} variant={loading ? 'outline' : 'default'}>
                            {loading ? 'Abrindo...' : 'Iniciar Diurno'}
                        </Button>
                    </CardContent>
                </Card>

                <Card className="hover:border-indigo-500 transition-colors cursor-pointer border-2 border-transparent hover:shadow-lg" onClick={() => handleOpenShift('night')}>
                    <CardHeader className="text-center">
                        <div className="mx-auto bg-indigo-100 p-4 rounded-full mb-4">
                            <Moon className="w-8 h-8 text-indigo-600" />
                        </div>
                        <CardTitle>Plantão Noturno</CardTitle>
                        <CardDescription>19:00 - 07:00</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <Button className="w-full" variant="secondary" disabled={loading}>
                            {loading ? 'Abrindo...' : 'Iniciar Noturno'}
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {recentShifts && recentShifts.length > 0 && (
                <Card className="w-full max-w-2xl">
                    <CardHeader>
                        <CardTitle className="text-lg">Plantões Recentes Fechados</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentShifts.map((shift) => (
                                <div key={shift._id} className="flex items-center justify-between border-b pb-2 last:border-0">
                                    <div>
                                        <p className="font-medium capitalize">
                                            {shift.type === 'day' ? '🌞 Diurno' : '🌙 Noturno'} • {new Date(shift.createdAt).toLocaleDateString()}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Fechado em: {shift.closedAt ? new Date(shift.closedAt).toLocaleString() : 'N/A'}
                                        </p>
                                    </div>
                                    <Button size="sm" variant="outline" onClick={() => handleReopen(shift._id)} disabled={loading}>
                                        <RefreshCw className="w-3 h-3 mr-2" />
                                        Reabrir
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

import { getResidentById } from '@/modules/resident/services';
import { getEventsByResident } from '@/modules/event/services';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Edit, ArrowLeft, History } from 'lucide-react';
import { MarkAbsentDialog } from '@/components/resident/mark-absent-dialog';
import { MarkReturnDialog } from '@/components/resident/mark-return-dialog';
import { DischargeResidentDialog } from '@/components/resident/discharge-resident-dialog';

export default async function ResidentDetailPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const resident = await getResidentById(params.id);
    const events = await getEventsByResident(params.id);

    if (!resident) {
        return <div>Residente não encontrado</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/residentes">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <h1 className="text-3xl font-bold tracking-tight">Perfil do Residente</h1>
                <div className="ml-auto flex items-center gap-2">
                    {resident.status === 'active' && (
                        <MarkAbsentDialog residentId={resident._id.toString()} residentName={resident.name} />
                    )}
                    {resident.status === 'away' && (
                        <MarkReturnDialog residentId={resident._id.toString()} residentName={resident.name} />
                    )}
                    {resident.status !== 'inactive' && (
                        <DischargeResidentDialog residentId={resident._id.toString()} residentName={resident.name} />
                    )}
                    <Link href={`/residentes/${resident._id}/editar`}>
                        <Button variant="outline">
                            <Edit className="mr-2 h-4 w-4" /> Editar Dados
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Profile Card */}
                <Card className="md:col-span-1">
                    <CardHeader className="flex flex-col items-center">
                        <Avatar className="h-32 w-32 mb-4">
                            <AvatarImage src={resident.photoUrl} alt={resident.name} />
                            <AvatarFallback className="text-4xl">{resident.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <CardTitle>{resident.name}</CardTitle>
                        <div className="mt-2">
                            <Badge variant={resident.status === 'active' ? 'default' : resident.status === 'away' ? 'secondary' : 'destructive'}>
                                {resident.status === 'active' ? 'Na Casa' : resident.status === 'away' ? 'Ausente' : 'Inativo'}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Naturalidade</p>
                            <p>{resident.naturalness || '--'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Dados Físicos</p>
                            <p>{resident.height ? `${resident.height}cm` : '--'} / {resident.weight ? `${resident.weight}kg` : '--'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Condições Médicas</p>
                            {resident.medicalConditions?.length > 0 ? (
                                <ul className="list-disc list-inside text-sm">
                                    {resident.medicalConditions.map((c: any, i: number) => (
                                        <li key={i}>{c.name}</li>
                                    ))}
                                </ul>
                            ) : <p className="text-sm text-muted-foreground">Nenhuma registrada</p>}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Medicações</p>
                            {resident.medications?.length > 0 ? (
                                <ul className="list-disc list-inside text-sm">
                                    {resident.medications.map((m: any, i: number) => (
                                        <li key={i}>{m.name} ({m.dosage})</li>
                                    ))}
                                </ul>
                            ) : <p className="text-sm text-muted-foreground">Nenhuma registrada</p>}
                        </div>
                    </CardContent>
                </Card>

                {/* History / Content */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="h-5 w-5" /> Histórico Recente
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {events.length === 0 ? (
                                <p className="text-muted-foreground text-center py-8">Nenhum histórico encontrado.</p>
                            ) : (
                                <div className="space-y-6 relative border-l ml-2 pl-6">
                                    {events.map((event) => (
                                        <div key={event._id.toString()} className="relative">
                                            <div className="absolute -left-[31px] top-1 h-4 w-4 rounded-full bg-slate-200 border-2 border-white dark:border-slate-900" />
                                            <div className="flex flex-col gap-1">
                                                <span className="text-xs text-muted-foreground">
                                                    {new Date(event.timestamp).toLocaleString()}
                                                </span>
                                                <p className="font-medium">{event.description}</p>
                                                <p className="text-xs text-muted-foreground">Tipo: {event.type} • Autor: {event.author}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

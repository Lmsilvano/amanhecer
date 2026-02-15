import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { getResidents } from '@/modules/resident/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

export default async function ResidentListPage() {
    const residents = await getResidents();

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Residentes</h1>
                <Link href="/residentes/novo">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> Novo Residente
                    </Button>
                </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {residents.map((resident) => (
                    <Card key={resident._id.toString()} className="hover:shadow-lg transition-shadow">
                        <CardHeader className="flex flex-row items-center gap-4 pb-2">
                            <Avatar className="h-12 w-12">
                                <AvatarImage src={resident.photoUrl} alt={resident.name} />
                                <AvatarFallback>{resident.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                                <CardTitle className="text-lg">{resident.name}</CardTitle>
                                <div className="flex items-center gap-2">
                                    <Badge variant={resident.status === 'active' ? 'default' : resident.status === 'away' ? 'secondary' : 'destructive'}>
                                        {resident.status === 'active' ? 'Na Casa' : resident.status === 'away' ? 'Ausente' : 'Inativo'}
                                    </Badge>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm text-muted-foreground space-y-1">
                                <p>Natural de: {resident.naturalness || 'N/A'}</p>
                                <p>Idade: -- anos</p> {/* Need birthdate field usually, asking for Height/Weight in prompt so maybe generic info */}
                            </div>
                            <div className="mt-4 flex justify-end">
                                <Link href={`/residentes/${resident._id}`}>
                                    <Button variant="outline" size="sm">Ver Detalhes</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

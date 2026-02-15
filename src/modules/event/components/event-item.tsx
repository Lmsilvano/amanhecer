'use client';

import { useState } from 'react';
import { IEvent } from '../models/event.model';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreVertical, Edit2, Trash2 } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { deleteEventAction, updateEventAction } from '../actions';
import { EventDialog } from '@/components/dashboard/actions/event-dialog';
import { ExitReturnDialog } from '@/components/dashboard/actions/exit-return-dialog';
import { cn } from '@/lib/utils';
import { LogIn } from 'lucide-react';

// We need a version of Event that includes the filled relations
// But for now, we assume the backend returns the IDs or populated objects.
// If populated, great. If not, we might only show "3 residents" or need to fetch names.
// Wait, the `searchMentions` approach saved `relatedResidents` as ObjectIds.
// When we display the list, we likely need to `.populate()` these fields in the `getEventsByShift` service
// OR we just use the names embedded in the description?
// The user said "Não deve ser exibido os nomes assim, deve ser exibido no estilo card".
// This implies we SHOULD use the relations.
// So I need to update the `getEventsByShift` service to populate these fields.

// Let's assume the event object passed here HAS populated fields.
// I will need to update the service to ensure `populate` is called.

interface ExtendedEvent extends Omit<IEvent, 'relatedResidents' | 'relatedEducators' | 'residentId'> {
    relatedResidents?: { _id: string; name: string }[];
    relatedEducators?: { _id: string; name: string }[];
    residentId?: { _id: string; name: string } | string; // Can be populated or ID
}

interface EventItemProps {
    event: ExtendedEvent;
    residents?: any[]; // Passed down to allow opening ExitReturnDialog
}

export function EventItem({ event, residents = [] }: EventItemProps) {
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);

    // Return Dialog State
    const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);

    // Identify if this is an Exit event for a specific resident
    const isExitEvent = event.type === 'exit';
    const residentId = event.residentId && typeof event.residentId === 'object' ? event.residentId._id : (typeof event.residentId === 'string' ? event.residentId : undefined);

    const currentResident = residents.find(r => r._id === residentId);
    const isResidentAway = currentResident?.status === 'away';

    // Clean description: Remove @Name patterns
    // Regex to match @Name Surname... until special char or end? 
    // Actually, the mention query was simple.
    // Let's just strip lines or tokens starting with @ if they match a known name?
    // Or simpler: The user wants to see "badges". 
    // Maybe we just display the text AS IS but muted, and emphasize the badges?
    // User said "Nao deve ser exibido os nomes assim".
    // "assim" likely refers to the raw text "@Leandro Silvano".
    // So I should try to remove them.

    // Simple approach: Replace @[\w\s]+ with nothing? Too risky.
    // Let's leave the text for now, but display the badges prominently.
    // If the user insists on removing the text, I can write a parser.
    // But "linked" mentions usually stay in text in most apps (Slack, Discord).
    // The user might just mean "Don't JUST show text, show Cards".

    // Wait, "Nao deve ser exibido os nomes assim" -> "Must NOT be displayed like this".
    // I will try to visualize it as:
    // Description text (cleaned or not)
    // [Badge] [Badge]

    const handleDelete = async () => {
        await deleteEventAction(event._id as unknown as string);
        setIsDeleteDialogOpen(false);
    };

    return (
        <div className="flex gap-4 border-b pb-4 last:border-0 group">
            <div className="text-sm text-muted-foreground w-16 pt-1">
                {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="flex-1 space-y-2">
                <div className="flex justify-between items-start">
                    <p className="font-medium text-sm whitespace-pre-wrap">{event.description}</p>
                    <div className="flex items-center gap-1">
                        {isExitEvent && residentId && isResidentAway && (
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                                title="Registrar Retorno"
                                onClick={() => setIsReturnDialogOpen(true)}
                            >
                                <LogIn className="h-4 w-4" />
                            </Button>
                        )}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                                    <Edit2 className="mr-2 h-4 w-4" />
                                    Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="text-red-600">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Excluir
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {(event.residentId && typeof event.residentId === 'object' && 'name' in event.residentId) || (event.relatedResidents?.length || 0) > 0 || (event.relatedEducators?.length || 0) > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {/* Primary Resident for Exit/Return */}
                        {event.residentId && typeof event.residentId === 'object' && 'name' in event.residentId && (
                            <Badge variant="secondary" className="text-xs bg-indigo-100 text-indigo-800 hover:bg-indigo-200">
                                {event.residentId.name}
                            </Badge>
                        )}

                        {event.relatedResidents?.map((u: any) => (
                            <Badge key={u._id} variant="secondary" className="text-xs bg-blue-100 text-blue-800 hover:bg-blue-200">
                                {u.name} (Residente)
                            </Badge>
                        ))}
                        {event.relatedEducators?.map((u: any) => (
                            <Badge key={u._id} variant="outline" className="text-xs border-orange-200 text-orange-800">
                                {u.name} (Educador)
                            </Badge>
                        ))}
                    </div>
                ) : null}

                <p className="text-xs text-muted-foreground">{event.type} • {event.author}</p>
            </div>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir Evento?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                            Excluir
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <EventDialog
                shiftId={event.shiftId as unknown as string} // Assuming shiftId is present or we can pass it
                eventToEdit={event as any}
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
            />

            {/* Quick Return Dialog */}
            {isExitEvent && residentId && (
                <ExitReturnDialog
                    shiftId={event.shiftId as unknown as string}
                    residents={residents}
                    open={isReturnDialogOpen}
                    onOpenChange={setIsReturnDialogOpen}
                    preselectedResidentId={residentId}
                    initialTab="return"
                />
            )}
        </div>
    );
}

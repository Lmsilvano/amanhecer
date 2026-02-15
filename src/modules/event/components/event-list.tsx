'use client';

import { IEvent } from '../models/event.model';
import { EventItem } from './event-item';

export function EventList({ events, residents }: { events: any[], residents: any[] }) {
    if (events.length === 0) {
        return <p className="text-center text-muted-foreground py-10">Nenhum evento registrado ainda.</p>;
    }

    return (
        <div className="space-y-4">
            {events.map((event) => (
                <EventItem key={event._id} event={event} residents={residents} />
            ))}
        </div>
    );
}

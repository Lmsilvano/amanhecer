'use client';

import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
// Note: We need a way to check if it was completed TODAY/THIS SHIFT.
// Checking "completed" requires querying events.
// For MVP, we will assume "Front-end state" resets on reload, OR we check the logs.
// To make it robust, `ShiftReminders` (server) should fetch events and pass `isCompleted` prop.
// For now, let's implement the `complete` action.

export function ShiftReminderItem({ reminder, shiftId, isCompleted = false }: { reminder: any, shiftId: string, isCompleted?: boolean }) {
    const [completed, setCompleted] = useState(isCompleted);

    const handleCheck = async (checked: boolean) => {
        setCompleted(checked);
        // Here we would call a server action to log the completion event
        // await completeReminderAction(reminder._id, shiftId);
    };

    return (
        <div className={cn(
            "flex items-start gap-3 p-2 rounded-md transition-colors",
            completed ? "bg-green-50 text-green-800 line-through opacity-60" : "hover:bg-accent"
        )}>
            <Checkbox
                id={reminder._id}
                checked={completed}
                onCheckedChange={handleCheck}
                className="mt-1"
            />
            <div className="flex-1 space-y-1">
                <label
                    htmlFor={reminder._id}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                    {reminder.title}
                </label>
                {reminder.description && (
                    <p className="text-xs text-muted-foreground">
                        {reminder.description}
                    </p>
                )}
            </div>
        </div>
    );
}

import { getOpenShift, getRecentClosedShifts } from '@/modules/shift/services';
import { getEventsByShift } from '@/modules/event/services';
import { EmptyState } from '@/components/dashboard/empty-state';
import { ActiveShift } from '@/components/dashboard/active-shift';

import { getResidents } from '@/modules/resident/services';

export const dynamic = 'force-dynamic'; // Ensure we always check latest DB state

export default async function DashboardPage() {
    const openShift = await getOpenShift();

    if (!openShift) {
        const recentShifts = await getRecentClosedShifts();
        return <EmptyState recentShifts={recentShifts} />;
    }

    const events = await getEventsByShift(openShift._id.toString());
    const residents = await getResidents();

    return <ActiveShift shift={openShift} events={events} residents={residents} />;
}

'use server';

import dbConnect from '@/core/db';
import { User } from '@/modules/auth/models/user.model';
import { Resident } from '@/modules/resident/models/resident.model';
import { auth } from '@/auth';

export type MentionResult = {
    id: string;
    name: string;
    type: 'resident' | 'educator';
};

export async function searchMentions(query: string): Promise<MentionResult[]> {
    if (!query || query.length < 2) return [];

    await dbConnect();
    const session = await auth();
    if (!session) return [];

    const regex = new RegExp(query, 'i');

    const [residents, educators] = await Promise.all([
        Resident.find({ name: regex }).limit(5).lean(),
        User.find({ name: regex }).limit(5).lean(),
    ]);

    const results: MentionResult[] = [
        ...residents.map((r: any) => ({
            id: r._id.toString(),
            name: r.name,
            type: 'resident' as const,
        })),
        ...educators.map((u: any) => ({
            id: u._id.toString(),
            name: u.name,
            type: 'educator' as const,
        })),
    ];

    return results;
}

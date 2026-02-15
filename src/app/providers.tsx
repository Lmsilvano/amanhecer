'use client';

import { FeedbackProvider } from '@/context/feedback-context';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <FeedbackProvider>
            {children}
        </FeedbackProvider>
    );
}

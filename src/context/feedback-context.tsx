'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FeedbackDialog, FeedbackType } from '@/components/ui/feedback-dialog';

interface FeedbackContextType {
    showFeedback: (type: FeedbackType, title: string, message: string) => void;
    showError: (message: string, title?: string) => void;
    showSuccess: (message: string, title?: string) => void;
    showInfo: (message: string, title?: string) => void;
    requestConfirmation: (title: string, message: string, type?: FeedbackType, confirmLabel?: string, cancelLabel?: string) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export function FeedbackProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [config, setConfig] = useState<{
        type: FeedbackType;
        title: string;
        message: string;
        confirmLabel?: string;
        cancelLabel?: string;
        isConfirmation?: boolean;
    }>({
        type: 'info',
        title: '',
        message: '',
    });

    const [resolveConfirmation, setResolveConfirmation] = useState<((value: boolean) => void) | null>(null);

    const showFeedback = (type: FeedbackType, title: string, message: string) => {
        setConfig({ type, title, message });
        setIsOpen(true);
    };

    const requestConfirmation = (title: string, message: string, type: FeedbackType = 'warning', confirmLabel?: string, cancelLabel?: string): Promise<boolean> => {
        return new Promise((resolve) => {
            setConfig({ type, title, message, confirmLabel, cancelLabel, isConfirmation: true });
            setResolveConfirmation(() => resolve);
            setIsOpen(true);
        });
    };

    const handleConfirm = () => {
        if (resolveConfirmation) resolveConfirmation(true);
        closeFeedback();
    };

    const closeFeedback = () => {
        if (config.isConfirmation && resolveConfirmation) {
            resolveConfirmation(false);
        }
        setIsOpen(false);
        // Reset config after closing animation (timeout could be added here if needed, but simple reset is safer for now)
        setTimeout(() => {
            setConfig({ type: 'info', title: '', message: '' });
            setResolveConfirmation(null);
        }, 300);
    };

    const showError = (message: string, title: string = 'Erro') => showFeedback('error', title, message);
    const showSuccess = (message: string, title: string = 'Sucesso') => showFeedback('success', title, message);
    const showInfo = (message: string, title: string = 'Informação') => showFeedback('info', title, message);


    return (
        <FeedbackContext.Provider value={{ showFeedback, showError, showSuccess, showInfo, requestConfirmation }}>
            {children}
            <FeedbackDialog
                isOpen={isOpen}
                onClose={closeFeedback}
                onConfirm={handleConfirm}
                type={config.type}
                title={config.title}
                message={config.message}
                confirmLabel={config.confirmLabel}
                cancelLabel={config.cancelLabel}
                isConfirmation={config.isConfirmation}
            />
        </FeedbackContext.Provider>
    );
}

export function useFeedback() {
    const context = useContext(FeedbackContext);
    if (context === undefined) {
        throw new Error('useFeedback must be used within a FeedbackProvider');
    }
    return context;
}

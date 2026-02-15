'use client';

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
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export type FeedbackType = 'error' | 'success' | 'info' | 'warning';

interface FeedbackDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    type: FeedbackType;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    isConfirmation?: boolean;
}

export function FeedbackDialog({
    isOpen,
    onClose,
    onConfirm,
    type,
    title,
    message,
    confirmLabel = 'Confirmar',
    cancelLabel = 'Cancelar',
    isConfirmation = false
}: FeedbackDialogProps) {
    const getIcon = () => {
        switch (type) {
            case 'error':
                return <AlertCircle className="h-6 w-6 text-red-600" />;
            case 'success':
                return <CheckCircle2 className="h-6 w-6 text-green-600" />;
            case 'warning':
                return <AlertCircle className="h-6 w-6 text-yellow-600" />;
            case 'info':
            default:
                return <Info className="h-6 w-6 text-blue-600" />;
        }
    };

    const getTitleColor = () => {
        switch (type) {
            case 'error':
                return 'text-red-700';
            case 'success':
                return 'text-green-700';
            case 'warning':
                return 'text-yellow-700';
            case 'info':
            default:
                return 'text-blue-700';
        }
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <div className="flex items-center gap-2">
                        {getIcon()}
                        <AlertDialogTitle className={getTitleColor()}>{title}</AlertDialogTitle>
                    </div>
                    <AlertDialogDescription className="pt-2 text-base text-slate-700 whitespace-pre-wrap">
                        {message}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    {isConfirmation ? (
                        <>
                            <AlertDialogCancel onClick={onClose}>{cancelLabel}</AlertDialogCancel>
                            <AlertDialogAction onClick={onConfirm} className={type === 'error' || type === 'warning' ? 'bg-red-600 hover:bg-red-700' : ''}>
                                {confirmLabel}
                            </AlertDialogAction>
                        </>
                    ) : (
                        <AlertDialogAction onClick={onClose} className={type === 'error' ? 'bg-red-600 hover:bg-red-700' : ''}>
                            {type === 'error' ? 'Entendido' : 'Ok'}
                        </AlertDialogAction>
                    )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

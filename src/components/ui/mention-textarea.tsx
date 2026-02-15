'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { MentionResult, searchMentions } from '@/modules/search/actions/search-mentions';

interface MentionTextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    onMentionSelect?: (mention: MentionResult) => void;
}

export const MentionTextarea = React.forwardRef<
    HTMLTextAreaElement,
    MentionTextareaProps
>(({ className, onMentionSelect, onChange, onKeyDown, value, ...props }, ref) => {
    const [suggestions, setSuggestions] = React.useState<MentionResult[]>([]);
    const [showSuggestions, setShowSuggestions] = React.useState(false);
    const [suggestionIndex, setSuggestionIndex] = React.useState(0);
    const [cursorPosition, setCursorPosition] = React.useState({ top: 0, left: 0 });
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

    // Combine refs
    React.useImperativeHandle(ref, () => textareaRef.current!);

    const handleInput = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value;
        const selectionStart = e.target.selectionStart;

        // Call original onChange
        onChange?.(e);

        // Check for @
        const lastAt = val.lastIndexOf('@', selectionStart - 1);
        if (lastAt !== -1) {
            const query = val.slice(lastAt + 1, selectionStart);
            // Allow spaces in names, but maybe limit length or stop at newline
            if (!query.includes('\n') && query.length >= 1) {
                // Calculate position for popup
                // This is a simplified positioning. For production, use a library like 'textarea-caret'
                // For now, we'll position relative to the bottom of the textarea or fixed

                // Actually, let's search
                const results = await searchMentions(query);
                if (results.length > 0) {
                    setSuggestions(results);
                    setShowSuggestions(true);
                    setSuggestionIndex(0);
                    return;
                }
            }
        }
        setShowSuggestions(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (showSuggestions) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSuggestionIndex((prev) => (prev + 1) % suggestions.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSuggestionIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
            } else if (e.key === 'Enter' || e.key === 'Tab') {
                e.preventDefault();
                selectSuggestion(suggestions[suggestionIndex]);
            } else if (e.key === 'Escape') {
                setShowSuggestions(false);
            }
        }
        onKeyDown?.(e);
    };

    const selectSuggestion = (mention: MentionResult) => {
        if (!textareaRef.current) return;

        const val = textareaRef.current.value;
        const selectionStart = textareaRef.current.selectionStart;
        const lastAt = val.lastIndexOf('@', selectionStart - 1);

        if (lastAt !== -1) {
            const before = val.substring(0, lastAt);
            const after = val.substring(selectionStart);
            const newValue = `${before}@${mention.name} ${after}`;

            // Function to update parent state manually since we are hijacking the value
            // We need to simulate a change event or expose a way to set value
            // But since this is a controlled component usually, we rely on the parent updating props.value
            // Wait, standard React controlled components need the onChange to fire with new value.

            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
            nativeInputValueSetter?.call(textareaRef.current, newValue);

            const event = new Event('input', { bubbles: true });
            textareaRef.current.dispatchEvent(event);

            onMentionSelect?.(mention);
            setShowSuggestions(false);
        }
    };

    return (
        <div className="relative w-full">
            <textarea
                ref={textareaRef}
                className={cn(
                    "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                value={value}
                {...props}
            />
            {showSuggestions && (
                <div className="absolute z-50 w-64 max-h-60 overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md transition-all bottom-full mb-1 left-0">
                    {suggestions.map((suggestion, index) => (
                        <div
                            key={suggestion.id}
                            className={cn(
                                "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
                                index === suggestionIndex ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground"
                            )}
                            onClick={() => selectSuggestion(suggestion)}
                        >
                            <div className="flex flex-col">
                                <span className="font-medium">{suggestion.name}</span>
                                <span className="text-xs text-muted-foreground capitalize">
                                    {suggestion.type === 'resident' ? 'Residente' : 'Educador'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

MentionTextarea.displayName = 'MentionTextarea';

/**
 * MessageInput Component
 * Input field for sending messages with typing indicator.
 */
import { useState, useRef } from 'react';

export default function MessageInput({ onSendMessage, onTyping }) {
    const [message, setMessage] = useState('');
    const typingTimeoutRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(message);
            setMessage('');
            onTyping(false);
        }
    };

    const handleChange = (e) => {
        setMessage(e.target.value);

        // Send typing indicator
        onTyping(true);

        // Clear previous timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Stop typing indicator after 1 second of inactivity
        typingTimeoutRef.current = setTimeout(() => {
            onTyping(false);
        }, 1000);
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-white/5 backdrop-blur-sm border-t border-white/10">
            <div className="flex space-x-3">
                <input
                    type="text"
                    value={message}
                    onChange={handleChange}
                    placeholder="Type a message..."
                    className="input-field flex-1"
                />
                <button
                    type="submit"
                    disabled={!message.trim()}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-8"
                >
                    Send
                </button>
            </div>
        </form>
    );
}

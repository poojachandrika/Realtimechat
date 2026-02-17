/**
 * MessageInput Component
 * Input field for sending messages with typing indicator.
 */
import { useState, useRef } from 'react';
import { chatAPI } from '../../../api/client';

export default function MessageInput({ onSendMessage, onTyping }) {
    const [message, setMessage] = useState('');
    const typingTimeoutRef = useRef(null);
    const [showEmoji, setShowEmoji] = useState(false);
    const [fileUploading, setFileUploading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(message, null);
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
            <div className="flex items-center space-x-3">
                <button type="button" onClick={() => setShowEmoji((s) => !s)} className="px-3">
                    😊
                </button>

                <input
                    type="text"
                    value={message}
                    onChange={handleChange}
                    placeholder="Type a message..."
                    className="input-field flex-1"
                />

                <input
                    type="file"
                    onChange={async (e) => {
                        const file = e.target.files && e.target.files[0];
                        if (!file) return;
                        setFileUploading(true);
                        try {
                            const res = await chatAPI.uploadFile(file);
                            // send a message with attachment metadata
                            onSendMessage('', {
                                url: res.url,
                                type: res.type,
                                name: res.name,
                                size: res.size,
                            });
                        } catch (err) {
                            console.error('Upload failed', err);
                        } finally {
                            setFileUploading(false);
                            e.target.value = '';
                        }
                    }}
                    className="hidden"
                    id="file-upload"
                />

                <label htmlFor="file-upload" className="btn-secondary px-3 cursor-pointer">
                    {fileUploading ? 'Uploading...' : '📎'}
                </label>

                <button
                    type="submit"
                    disabled={!message.trim()}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-8"
                >
                    Send
                </button>
            </div>

            {showEmoji && (
                <div className="mt-2 p-2 bg-white/5 rounded shadow">
                    {['😀','😂','😍','😮','😢','👍','🎉','❤️'].map((em) => (
                        <button
                            key={em}
                            type="button"
                            onClick={() => {
                                setMessage((m) => m + em);
                                setShowEmoji(false);
                            }}
                            className="p-1 text-xl"
                        >
                            {em}
                        </button>
                    ))}
                </div>
            )}
        </form>
    );
}

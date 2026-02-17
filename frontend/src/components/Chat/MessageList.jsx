/**
 * MessageList Component
 * Displays chat messages with sender/receiver styling.
 */
import { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function MessageList({ messages, typingUser }) {
    const { user: currentUser } = useAuth();
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-400">
                    <p>No messages yet. Start the conversation!</p>
                </div>
            ) : (
                messages.map((message) => {
                    const isSent = message.sender_id === currentUser.id;

                    return (
                        <div
                            key={message.id}
                            className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`message-bubble ${isSent ? 'message-sent' : 'message-received'}`}>
                                {message.content && <p className="text-sm">{message.content}</p>}

                                {message.attachment && (
                                    <div className="mt-2">
                                        {message.attachment.type && message.attachment.type.startsWith('image/') ? (
                                            <img src={message.attachment.url} alt={message.attachment.name} className="max-w-xs rounded" />
                                        ) : (
                                            <a href={message.attachment.url} target="_blank" rel="noreferrer" className="underline text-primary-300">
                                                📎 {message.attachment.name}
                                            </a>
                                        )}
                                    </div>
                                )}

                                <p className="text-xs opacity-70 mt-1">
                                    {formatTime(message.timestamp)}
                                </p>
                            </div>
                        </div>
                    );
                })
            )}

            {typingUser && (
                <div className="flex justify-start">
                    <div className="message-bubble message-received">
                        <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                    </div>
                </div>
            )}

            <div ref={messagesEndRef} />
        </div>
    );
}

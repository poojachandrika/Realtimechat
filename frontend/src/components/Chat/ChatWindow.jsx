/**
 * ChatWindow Component
 * Main chat interface combining message list and input.
 */
import { useState, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

export default function ChatWindow({ selectedUser }) {
    const { messages, sendMessage, sendTypingIndicator, loadMessageHistory, typingUsers } = useChat();
    const { user: currentUser } = useAuth();
    const [currentMessages, setCurrentMessages] = useState([]);

    useEffect(() => {
        if (selectedUser) {
            // Load message history when user is selected
            loadMessageHistory(selectedUser.id);
        }
    }, [selectedUser]);

    useEffect(() => {
        if (selectedUser) {
            setCurrentMessages(messages[selectedUser.id] || []);
        }
    }, [messages, selectedUser]);

    const handleSendMessage = (content) => {
        if (selectedUser) {
            sendMessage(selectedUser.id, content);
        }
    };

    const handleTyping = (isTyping) => {
        if (selectedUser) {
            sendTypingIndicator(selectedUser.id, isTyping);
        }
    };

    if (!selectedUser) {
        return (
            <div className="glass-card h-full flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">💬</div>
                    <h3 className="text-2xl font-bold text-gray-300 mb-2">
                        Select a user to start chatting
                    </h3>
                    <p className="text-gray-400">
                        Choose someone from the list to begin your conversation
                    </p>
                </div>
            </div>
        );
    }

    const isTyping = typingUsers[selectedUser.id];

    return (
        <div className="glass-card h-full flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b border-white/10 bg-white/5">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center font-bold">
                        {selectedUser.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg">{selectedUser.username}</h3>
                        <p className="text-xs text-gray-400">{selectedUser.email}</p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <MessageList messages={currentMessages} typingUser={isTyping} />

            {/* Input */}
            <MessageInput onSendMessage={handleSendMessage} onTyping={handleTyping} />
        </div>
    );
}

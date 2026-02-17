/**
 * Chat Context
 * Manages WebSocket connection, messages, and online users.
 */
import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { chatAPI } from '../api/client';

const ChatContext = createContext(null);

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within ChatProvider');
    }
    return context;
};

export const ChatProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const [ws, setWs] = useState(null);
    const [messages, setMessages] = useState({});
    const [onlineUsers, setOnlineUsers] = useState(new Set());
    const [typingUsers, setTypingUsers] = useState({});
    const [users, setUsers] = useState([]);
    const wsRef = useRef(null);

    // Load users list
    useEffect(() => {
        if (isAuthenticated) {
            loadUsers();
        }
    }, [isAuthenticated]);

    const loadUsers = async () => {
        try {
            const usersList = await chatAPI.getUsers();
            setUsers(usersList);
        } catch (err) {
            console.error('Failed to load users:', err);
        }
    };

    // WebSocket connection
    useEffect(() => {
        if (!isAuthenticated || !user) return;

        const token = localStorage.getItem('access_token');
        const wsUrl = `ws://localhost:8000/ws?token=${token}`;

        const websocket = new WebSocket(wsUrl);

        websocket.onopen = () => {
            console.log('WebSocket connected');
            setWs(websocket);
            wsRef.current = websocket;
        };

        websocket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            handleWebSocketMessage(data);
        };

        websocket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        websocket.onclose = () => {
            console.log('WebSocket disconnected');
            setWs(null);
            wsRef.current = null;
        };

        return () => {
            if (websocket.readyState === WebSocket.OPEN) {
                websocket.close();
            }
        };
    }, [isAuthenticated, user]);

    const handleWebSocketMessage = (data) => {
        switch (data.type) {
            case 'message':
                // Add message to the conversation
                const otherUserId = data.sender_id === user.id ? data.recipient_id : data.sender_id;
                setMessages((prev) => ({
                    ...prev,
                    [otherUserId]: [...(prev[otherUserId] || []), data],
                }));
                break;

            case 'user_status':
                // Update online status
                setOnlineUsers((prev) => {
                    const newSet = new Set(prev);
                    if (data.status === 'online') {
                        newSet.add(data.user_id);
                    } else {
                        newSet.delete(data.user_id);
                    }
                    return newSet;
                });
                break;

            case 'typing_indicator':
                // Update typing status
                setTypingUsers((prev) => ({
                    ...prev,
                    [data.user_id]: data.is_typing,
                }));
                // Clear typing indicator after 3 seconds
                if (data.is_typing) {
                    setTimeout(() => {
                        setTypingUsers((prev) => ({
                            ...prev,
                            [data.user_id]: false,
                        }));
                    }, 3000);
                }
                break;

            default:
                console.log('Unknown message type:', data.type);
        }
    };

    const sendMessage = (recipientId, content, attachment = null) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
                type: 'message',
                recipient_id: recipientId,
                content: content,
                attachment: attachment,
            }));
        }
    };

    const sendTypingIndicator = (recipientId, isTyping) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
                type: 'typing',
                recipient_id: recipientId,
                is_typing: isTyping,
            }));
        }
    };

    const loadMessageHistory = async (otherUserId) => {
        try {
            const history = await chatAPI.getMessageHistory(otherUserId);
            setMessages((prev) => ({
                ...prev,
                [otherUserId]: history,
            }));
        } catch (err) {
            console.error('Failed to load message history:', err);
        }
    };

    const value = {
        messages,
        onlineUsers,
        typingUsers,
        users,
        sendMessage,
        sendTypingIndicator,
        loadMessageHistory,
        isConnected: !!ws,
    };

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

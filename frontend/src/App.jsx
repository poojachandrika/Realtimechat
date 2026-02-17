/**
 * Main App Component
 * Handles routing between authentication and chat views.
 */
import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import Layout from './components/Layout';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import UserList from './components/Chat/UserList';
import ChatWindow from './components/Chat/ChatWindow';

function AppContent() {
    const { isAuthenticated, loading } = useAuth();
    const [showRegister, setShowRegister] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                {showRegister ? (
                    <Register onSwitchToLogin={() => setShowRegister(false)} />
                ) : (
                    <Login onSwitchToRegister={() => setShowRegister(true)} />
                )}
            </div>
        );
    }

    return (
        <ChatProvider>
            <Layout>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-120px)]">
                    {/* User List */}
                    <div className="md:col-span-1">
                        <UserList selectedUser={selectedUser} onSelectUser={setSelectedUser} />
                    </div>

                    {/* Chat Window */}
                    <div className="md:col-span-2">
                        <ChatWindow selectedUser={selectedUser} />
                    </div>
                </div>
            </Layout>
        </ChatProvider>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

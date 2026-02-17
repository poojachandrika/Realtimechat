/**
 * Layout Component
 * Main layout wrapper with header and logout.
 */
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="glass-card m-4 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="text-3xl">💬</div>
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                            Real-Time Chat
                        </h1>
                    </div>

                    {user && (
                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <p className="font-semibold">{user.username}</p>
                                <p className="text-xs text-gray-400">{user.email}</p>
                            </div>
                            <button
                                onClick={logout}
                                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-4 py-2 rounded-xl transition-all duration-200 border border-red-500/30"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 px-4 pb-4">
                {children}
            </main>
        </div>
    );
}

/**
 * UserList Component
 * Displays list of users with online status.
 */
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

export default function UserList({ selectedUser, onSelectUser }) {
    const { users, onlineUsers } = useChat();
    const { user: currentUser } = useAuth();

    return (
        <div className="glass-card p-4 h-full overflow-y-auto">
            <h3 className="text-xl font-bold mb-4 text-primary-300">Users</h3>

            <div className="space-y-2">
                {users.map((user) => {
                    const isOnline = onlineUsers.has(user.id);
                    const isSelected = selectedUser?.id === user.id;

                    return (
                        <button
                            key={user.id}
                            onClick={() => onSelectUser(user)}
                            className={`w-full p-3 rounded-xl transition-all duration-200 text-left ${isSelected
                                    ? 'bg-primary-500/30 border-2 border-primary-400'
                                    : 'bg-white/5 hover:bg-white/10 border-2 border-transparent'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center font-bold">
                                            {user.username.charAt(0).toUpperCase()}
                                        </div>
                                        <div
                                            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-800 ${isOnline ? 'bg-green-500' : 'bg-gray-500'
                                                }`}
                                        />
                                    </div>
                                    <div>
                                        <p className="font-semibold">{user.username}</p>
                                        <p className="text-xs text-gray-400">
                                            {isOnline ? 'Online' : 'Offline'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

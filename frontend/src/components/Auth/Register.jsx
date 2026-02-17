/**
 * Register Component
 * Handles new user registration.
 */
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Register({ onSwitchToLogin }) {
    const { register, error } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);
    const [validationError, setValidationError] = useState('');
    const [registrationSuccess, setRegistrationSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');
        setRegistrationSuccess(false);

        if (formData.password !== formData.confirmPassword) {
            setValidationError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setValidationError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await register({
                email: formData.email,
                username: formData.username,
                password: formData.password,
            });
            setRegistrationSuccess(true);
            // Switch to login view after 2 seconds
            setTimeout(() => {
                onSwitchToLogin();
            }, 2000);
        } catch (err) {
            console.error('Registration error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const displayError = validationError || error;

    return (
        <div className="glass-card p-8 w-full max-w-md">
            <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                Create Account
            </h2>

            {registrationSuccess && (
                <div className="bg-green-500/20 border border-green-500/50 text-green-200 px-4 py-3 rounded-xl mb-4 text-center">
                    Registered successfully! You can now login.
                </div>
            )}

            {displayError && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl mb-4">
                    {displayError}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="your@email.com"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Username</label>
                    <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="johndoe"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Password</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="••••••••"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Confirm Password</label>
                    <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="••••••••"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Creating account...' : 'Register'}
                </button>
            </form>

            <p className="mt-6 text-center text-gray-400">
                Already have an account?{' '}
                <button
                    onClick={onSwitchToLogin}
                    className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
                >
                    Login
                </button>
            </p>
        </div>
    );
}

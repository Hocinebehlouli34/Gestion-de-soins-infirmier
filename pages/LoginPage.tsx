import React, { useState } from 'react';
import { User, Role } from '../types';
import GlassCard from '../components/GlassCard';
import { EnvelopeIcon } from '@heroicons/react/24/outline';

interface LoginPageProps {
    onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Dummy authentication
        if (username === 'admin' && password === 'password') {
            onLogin({ username: 'Admin User', role: Role.Admin });
        } else if (username === 'nurse' && password === 'password') {
            onLogin({ username: 'Nurse User', role: Role.Infirmier });
        } else {
            setError('Nom d\'utilisateur ou mot de passe incorrect.');
        }
    };

    return (
        <div className="min-h-screen bg-cover bg-center bg-fixed flex items-center justify-center" style={{backgroundImage: "url('https://picsum.photos/1920/1080?grayscale&blur=5')"}}>
            <GlassCard className="w-full max-w-md">
                <div className="text-center mb-8">
                     <h1 className="text-3xl font-bold text-cyan-300">GSLIBERAL</h1>
                     <p className="text-gray-400">Gestion Soins Libéral</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-300">Nom d'utilisateur</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="mt-1 w-full p-3 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            required
                        />
                    </div>
                    <div>
                         <label htmlFor="password"className="block text-sm font-medium text-gray-300">Mot de passe</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 w-full p-3 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            required
                        />
                    </div>
                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    <div>
                        <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300">
                            Connexion
                        </button>
                    </div>
                </form>
                 <div className="mt-8 pt-6 border-t border-gray-700 text-center">
                    <p className="text-sm font-medium text-gray-300 mb-4">Mes contacts:</p>
                    <div className="flex justify-center space-x-6">
                        <a 
                            href="https://www.facebook.com/hocine.behlouli.2025/" 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-gray-400 hover:text-cyan-400 transition-colors"
                            title="Facebook"
                            aria-label="Profil Facebook"
                        >
                            <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                            </svg>
                        </a>
                        <a 
                            href="mailto:bhmansoura61@gmail.com" 
                            className="text-gray-400 hover:text-cyan-400 transition-colors"
                            title="Email"
                            aria-label="Envoyer un email"
                        >
                            <EnvelopeIcon className="h-8 w-8" />
                        </a>
                        <a 
                            href="https://wa.me/213553056061" 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-gray-400 hover:text-cyan-400 transition-colors"
                            title="WhatsApp"
                            aria-label="Contacter sur WhatsApp"
                        >
                           <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                               <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zM12.04 20.12c-1.48 0-2.93-.4-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31c-.82-1.31-1.26-2.83-1.26-4.38 0-4.54 3.7-8.23 8.24-8.23 4.54 0 8.23 3.7 8.23 8.23 0 4.54-3.7 8.23-8.23 8.23zm4.52-6.14c-.25-.12-1.47-.72-1.7-.82s-.39-.12-.56.12c-.17.25-.64.82-.79 1-.15.17-.3.2-.56.07s-1.04-.38-1.98-1.22c-.74-.66-1.23-1.47-1.38-1.72s-.02-.38.11-.51c.12-.12.25-.3.38-.45s.17-.25.25-.42c.08-.17.04-.31-.02-.43s-.56-1.35-.76-1.84c-.2-.48-.4-.42-.55-.42s-.3-.01-.46-.01c-.16 0-.42.06-.64.31s-.82.8-.82 1.95c0 1.15.84 2.27.96 2.44s1.64 2.5 4 3.5c.59.24 1.05.38 1.41.48.5.15.95.13 1.3.08.4-.04 1.25-.51 1.42-1s.17-.92.12-1c-.05-.08-.19-.13-.44-.25z"/>
                           </svg>
                        </a>
                    </div>
                </div>
            </GlassCard>
        </div>
    );
};

export default LoginPage;

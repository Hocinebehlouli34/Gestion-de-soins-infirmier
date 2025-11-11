
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { ArrowLeftOnRectangleIcon, Bars3Icon, XMarkIcon, SignalSlashIcon } from '@heroicons/react/24/outline';

interface HeaderProps {
    currentUser: User | null;
    onLogout: () => void;
    isSidebarOpen: boolean;
    setSidebarOpen: (isOpen: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout, isSidebarOpen, setSidebarOpen }) => {
    const [isOffline, setIsOffline] = useState(!navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <header className="sticky top-0 bg-gray-900 bg-opacity-50 backdrop-blur-lg z-20">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 border-b border-gray-800">
                <button
                    onClick={() => setSidebarOpen(!isSidebarOpen)}
                    className="p-2 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-500"
                >
                    {isSidebarOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
                </button>
                <div className="flex items-center">
                    {isOffline && (
                        <div className="flex items-center mr-4" title="Vous êtes hors ligne. Les données peuvent ne pas être à jour.">
                            <SignalSlashIcon className="h-6 w-6 text-yellow-400" />
                        </div>
                    )}
                    <div className="text-right mr-4">
                        <p className="font-semibold text-white">{currentUser?.username}</p>
                        <p className="text-sm text-gray-400">{currentUser?.role}</p>
                    </div>
                    <button onClick={onLogout} className="p-2 rounded-full text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">
                        <ArrowLeftOnRectangleIcon className="h-6 w-6" />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;


import React, { useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

interface ToastProps {
    message: string;
    type: 'success' | 'error';
    onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 5000); // Disappear after 5 seconds

        return () => {
            clearTimeout(timer);
        };
    }, [onClose]);

    const bgColor = type === 'success' ? 'bg-green-600' : 'bg-red-600';
    const Icon = type === 'success' ? CheckCircleIcon : XCircleIcon;

    return (
        <div className={`fixed top-20 right-5 z-[100] transform transition-transform duration-300 ease-in-out animate-slide-in-right max-w-sm`}>
            <div className={`flex items-center p-4 rounded-lg shadow-lg text-white ${bgColor}`}>
                <Icon className="h-6 w-6 mr-3 flex-shrink-0" />
                <span>{message}</span>
            </div>
        </div>
    );
};

export default Toast;

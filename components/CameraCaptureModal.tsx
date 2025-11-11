
import React, { useRef, useEffect, useCallback, useState } from 'react';
import Modal from './Modal';
import { CameraIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { ArrowPathIcon } from '@heroicons/react/24/solid';

interface CameraCaptureModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCapture: (imageDataUrl: string) => void;
}

const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({ isOpen, onClose, onCapture }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }, []);

    const startCamera = useCallback(async () => {
        stopCamera();
        setError(null);
        setIsLoading(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    setIsLoading(false);
                };
            }
        } catch (err) {
            console.error("Erreur d'accès à la caméra:", err);
            setError("Impossible d'accéder à la caméra. Veuillez vérifier les permissions dans les paramètres de votre navigateur.");
            setIsLoading(false);
        }
    }, [stopCamera]);


    useEffect(() => {
        if (isOpen) {
            startCamera();
        } else {
            stopCamera();
        }
        return () => {
            stopCamera();
        };
    }, [isOpen, startCamera, stopCamera]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageDataUrl = canvas.toDataURL('image/jpeg');
                onCapture(imageDataUrl);
            }
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Prendre une Photo">
            <div className="flex flex-col items-center">
                <div className="w-full h-96 bg-gray-900 rounded-lg overflow-hidden relative border-2 border-gray-700 flex items-center justify-center">
                    {error ? (
                        <div className="text-center p-4">
                            <p className="text-red-400">{error}</p>
                            <button
                                onClick={startCamera}
                                className="mt-4 flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                            >
                                <ArrowPathIcon className="h-5 w-5 mr-2" />
                                Réessayer
                            </button>
                        </div>
                    ) : (
                        <>
                            <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-cover ${isLoading ? 'hidden' : ''}`} />
                            {isLoading && <p className="text-gray-400">Démarrage de la caméra...</p>}
                        </>
                    )}
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>
                <div className="mt-6 flex space-x-4">
                     <button
                        onClick={onClose}
                        className="flex items-center bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
                    >
                        <XMarkIcon className="h-6 w-6 mr-2" />
                        Annuler
                    </button>
                    <button
                        onClick={handleCapture}
                        disabled={!!error || isLoading}
                        className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        <CameraIcon className="h-6 w-6 mr-2" />
                        Capturer
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default CameraCaptureModal;

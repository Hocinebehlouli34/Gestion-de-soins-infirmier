
import React, { useEffect, useRef, useState } from 'react';
import Modal from './Modal';

// Declare jsQR for TypeScript
declare const jsQR: any;

interface QRCodeScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onScan: (data: string) => void;
}

const QRCodeScannerModal: React.FC<QRCodeScannerModalProps> = ({ isOpen, onClose, onScan }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const animationFrameId = useRef<number | null>(null);
    const [scanFeedback, setScanFeedback] = useState<string>("Veuillez centrer le QR code dans le cadre.");

    const drawLine = (begin: any, end: any, color: string, context: CanvasRenderingContext2D) => {
        context.beginPath();
        context.moveTo(begin.x, begin.y);
        context.lineTo(end.x, end.y);
        context.lineWidth = 4;
        context.strokeStyle = color;
        context.stroke();
    };

    const stopScanner = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
            animationFrameId.current = null;
        }
    };

    const tick = () => {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d', { willReadFrequently: true });

            if (context) {
                canvas.height = video.videoHeight;
                canvas.width = video.videoWidth;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height, {
                    inversionAttempts: "dontInvert",
                });

                if (code) {
                    drawLine(code.location.topLeftCorner, code.location.topRightCorner, "#0891b2", context);
                    drawLine(code.location.topRightCorner, code.location.bottomRightCorner, "#0891b2", context);
                    drawLine(code.location.bottomRightCorner, code.location.bottomLeftCorner, "#0891b2", context);
                    drawLine(code.location.bottomLeftCorner, code.location.topLeftCorner, "#0891b2", context);
                    
                    setScanFeedback("QR Code détecté ! Traitement...");
                    onScan(code.data);
                    stopScanner();
                    return; // Stop the loop
                } else {
                    setScanFeedback("Recherche d'un QR code...");
                }
            }
        }
        animationFrameId.current = requestAnimationFrame(tick);
    };
    
    useEffect(() => {
        if (isOpen) {
            setScanFeedback("Démarrage de la caméra...");
            navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
                .then(stream => {
                    streamRef.current = stream;
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        videoRef.current.play();
                        animationFrameId.current = requestAnimationFrame(tick);
                    }
                })
                .catch(err => {
                    console.error("Erreur d'accès à la caméra:", err);
                    setScanFeedback("Erreur: Impossible d'accéder à la caméra.");
                });
        } else {
            stopScanner();
        }

        return () => {
            stopScanner();
        };
    }, [isOpen]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Scanner le QR Code du Patient">
            <div className="flex flex-col items-center">
                <div className="w-full max-w-sm h-80 bg-gray-900 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center relative overflow-hidden">
                    <video ref={videoRef} playsInline style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                    <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <p className="mt-4 text-gray-400 h-6">{scanFeedback}</p>
            </div>
        </Modal>
    );
};

export default QRCodeScannerModal;
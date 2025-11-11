import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Nurse, TimeClockEntry } from '../types';
import GlassCard from './GlassCard';
import { CameraIcon, VideoCameraSlashIcon, ArrowPathIcon, InformationCircleIcon, ArrowRightOnRectangleIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';

// Déclare la variable globale faceapi pour TypeScript
declare const faceapi: any;

interface FacialRecognitionClockProps {
    nurses: Nurse[];
    timeClockEntries: TimeClockEntry[];
    setTimeClockEntries: React.Dispatch<React.SetStateAction<TimeClockEntry[]>>;
}

const FacialRecognitionClock: React.FC<FacialRecognitionClockProps> = ({ nurses, timeClockEntries, setTimeClockEntries }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState<string | null>('Initialisation...');
    const [cameraError, setCameraError] = useState<string | null>(null);
    const faceMatcherRef = useRef<any>(null);
    const intervalRef = useRef<number | null>(null);

    // State for showing the last clocking action
    const [lastAction, setLastAction] = useState<{ nurse: Nurse; type: 'in' | 'out'; time: Date } | null>(null);

    // Memoize nurse statuses for performance
    const nurseStatuses = useMemo(() => {
        const statuses = new Map<string, 'in' | 'out'>();
        nurses.forEach(nurse => {
            const lastEntry = timeClockEntries
                .filter(entry => entry.nurseId === nurse.id)
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
            statuses.set(nurse.id, lastEntry ? lastEntry.type : 'out');
        });
        return statuses;
    }, [nurses, timeClockEntries]);


    const startStream = useCallback(async () => {
        setCameraError(null);
        setLoadingMessage("Démarrage de la caméra...");
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream);
            streamRef.current = mediaStream;
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
            setLoadingMessage(null); // Camera is ready, hide loading message
        } catch (err) {
            console.error("Erreur d'accès à la caméra: ", err);
            setLoadingMessage(null);
            const error = err as Error;
            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                setCameraError("L'accès à la caméra a été refusé. Veuillez autoriser l'accès dans les paramètres de votre navigateur, puis réessayez.");
            } else {
                setCameraError("Impossible d'accéder à la caméra. Assurez-vous qu'elle est connectée et non utilisée par une autre application.");
            }
        }
    }, []);

    useEffect(() => {
        const setupAndStart = async () => {
            setLoadingMessage('Chargement des modèles AI...');
            const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
                faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
            ]);

            setLoadingMessage('Analyse des profils des infirmiers...');
            const labeledFaceDescriptors = await Promise.all(
                nurses.map(async (nurse) => {
                    try {
                        // NOTE: Using a public CORS proxy is not secure for production.
                        // Images should be hosted on a server with appropriate CORS headers.
                        const response = await fetch(`https://cors-anywhere.herokuapp.com/${nurse.photoUrl}`);
                        if (!response.ok) throw new Error(`Failed to fetch image for ${nurse.fullName}`);
                        const blob = await response.blob();
                        const image = await faceapi.bufferToImage(blob);
                        
                        const detection = await faceapi
                            .detectSingleFace(image)
                            .withFaceLandmarks()
                            .withFaceDescriptor();
                        
                        if (!detection) {
                            console.warn(`Aucun visage détecté pour ${nurse.fullName}`);
                            return null;
                        }
                        
                        return new faceapi.LabeledFaceDescriptors(nurse.fullName, [detection.descriptor]);
                    } catch (error) {
                        console.error(`Erreur lors du traitement de l'image pour ${nurse.fullName}:`, error);
                        return null;
                    }
                })
            );

            const validDescriptors = labeledFaceDescriptors.filter(d => d !== null) as any[];
             if (validDescriptors.length > 0) {
                faceMatcherRef.current = new faceapi.FaceMatcher(validDescriptors);
                startStream();
            } else {
                setLoadingMessage("Aucun profil d'infirmier n'a pu être chargé.");
            }
        };

        setupAndStart();

        return () => {
             if (intervalRef.current) clearInterval(intervalRef.current);
             if (streamRef.current) {
                 streamRef.current.getTracks().forEach(track => track.stop());
             }
        };
    }, [nurses, startStream]);

     // Effect to clear the last action message after a delay
    useEffect(() => {
        if (lastAction) {
            const timer = setTimeout(() => {
                setLastAction(null);
            }, 5000); // Clear after 5 seconds
            return () => clearTimeout(timer);
        }
    }, [lastAction]);

    const handleRecognition = async () => {
        if (videoRef.current && canvasRef.current && faceMatcherRef.current && !lastAction) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            
            const displaySize = { width: video.videoWidth, height: video.videoHeight };
            faceapi.matchDimensions(canvas, displaySize);

            const detections = await faceapi
                .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptors();
                
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            
            const context = canvas.getContext('2d');
            if(context){
                context.clearRect(0, 0, canvas.width, canvas.height);
            }

            for (const detection of resizedDetections) {
                const bestMatch = faceMatcherRef.current.findBestMatch(detection.descriptor);
                
                const box = detection.detection.box;
                const drawBox = new faceapi.draw.DrawBox(box, { label: bestMatch.toString() });
                drawBox.draw(canvas);

                if (bestMatch.label !== 'unknown') {
                    const matchedNurse = nurses.find(n => n.fullName === bestMatch.label);
                    if (matchedNurse) {
                        const currentStatus = nurseStatuses.get(matchedNurse.id) || 'out';
                        const newActionType = currentStatus === 'in' ? 'out' : 'in';
                        
                        const newEntry: TimeClockEntry = {
                            id: uuidv4(),
                            nurseId: matchedNurse.id,
                            timestamp: new Date().toISOString(),
                            type: newActionType,
                        };
                        
                        setTimeClockEntries(prev => [...prev, newEntry]);
                        
                        setLastAction({ nurse: matchedNurse, type: newActionType, time: new Date() });
                        setIsScanning(false);
                        if (intervalRef.current) clearInterval(intervalRef.current);
                        if(context) context.clearRect(0, 0, canvas.width, canvas.height);
                        break; 
                    }
                }
            }
        }
    };

    const handleScanClick = () => {
        setLastAction(null);
        setIsScanning(true);
        intervalRef.current = window.setInterval(handleRecognition, 300);
    };
    
    const recentEntries = useMemo(() => {
        return [...timeClockEntries]
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 5);
    }, [timeClockEntries]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Pointage par Reconnaissance Faciale</h1>
            <GlassCard>
                <div className="flex flex-col items-center">
                    <div className="w-full max-w-lg h-96 bg-gray-900 rounded-lg overflow-hidden border-2 border-gray-700 flex items-center justify-center relative">
                        {cameraError ? (
                            <div className="text-center p-4">
                                <VideoCameraSlashIcon className="h-16 w-16 text-red-400 mx-auto mb-4" />
                                <p className="text-red-400 font-semibold">Erreur de Caméra</p>
                                <p className="text-gray-300 mt-2 text-sm">{cameraError}</p>
                                <button
                                    onClick={startStream}
                                    className="mt-6 flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                                >
                                    <ArrowPathIcon className="h-5 w-5 mr-2" />
                                    Réessayer
                                </button>
                            </div>
                        ) : stream ? (
                           <>
                            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                            <canvas ref={canvasRef} className="absolute top-0 left-0"/>
                           </>
                        ) : (
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                <p className="text-white text-lg">{loadingMessage}</p>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handleScanClick}
                        disabled={isScanning || !!loadingMessage || !!cameraError || !stream || !!lastAction}
                        className="mt-6 flex items-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition duration-300 text-lg"
                    >
                        <CameraIcon className="h-6 w-6 mr-2" />
                        {isScanning ? 'Analyse en cours...' : 'Scanner & Pointer'}
                    </button>
                </div>
            </GlassCard>
            {lastAction && (
                <GlassCard className="animate-slide-in-right">
                    <div className="flex items-center">
                        <img src={lastAction.nurse.photoUrl} alt={lastAction.nurse.fullName} className={`w-24 h-24 rounded-full object-cover border-4 ${lastAction.type === 'in' ? 'border-green-500' : 'border-red-500'}`}/>
                        <div className="ml-6">
                            <h2 className={`text-2xl font-bold flex items-center ${lastAction.type === 'in' ? 'text-green-400' : 'text-red-400'}`}>
                                {lastAction.type === 'in' ? <ArrowRightOnRectangleIcon className="h-8 w-8 mr-2"/> : <ArrowLeftOnRectangleIcon className="h-8 w-8 mr-2"/>}
                                Pointage Réussi
                            </h2>
                            <p className="text-xl font-semibold">{lastAction.nurse.fullName}</p>
                            <p className="text-gray-300">
                                {lastAction.type === 'in' ? "Heure d'arrivée:" : "Heure de départ:"} {lastAction.time.toLocaleTimeString()}
                            </p>
                        </div>
                    </div>
                </GlassCard>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <GlassCard>
                    <h2 className="text-xl font-semibold text-cyan-400 mb-4">Activité Récente</h2>
                    <div className="space-y-3">
                        {recentEntries.length > 0 ? (
                            recentEntries.map(entry => {
                                const nurse = nurses.find(n => n.id === entry.nurseId);
                                return (
                                    <div key={entry.id} className="flex justify-between items-center bg-gray-900/50 p-2 rounded-md">
                                        <div className="flex items-center">
                                            {entry.type === 'in' ?
                                                <ArrowRightOnRectangleIcon className="h-5 w-5 text-green-400 mr-2"/> :
                                                <ArrowLeftOnRectangleIcon className="h-5 w-5 text-red-400 mr-2"/>
                                            }
                                            <span>{nurse?.fullName || 'Inconnu'}</span>
                                        </div>
                                        <span className="text-sm text-gray-400">{new Date(entry.timestamp).toLocaleString('fr-FR')}</span>
                                    </div>
                                );
                            })
                        ) : (
                            <p className="text-gray-500 text-center py-4">Aucun pointage enregistré.</p>
                        )}
                    </div>
                </GlassCard>

                <GlassCard>
                    <h2 className="text-xl font-semibold text-cyan-400 mb-4">Statut Actuel</h2>
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                        {nurses.map(nurse => {
                            const status = nurseStatuses.get(nurse.id);
                            return (
                                <div key={nurse.id} className="flex justify-between items-center bg-gray-900/50 p-2 rounded-md">
                                    <span>{nurse.fullName}</span>
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${status === 'in' ? 'bg-green-600' : 'bg-red-600'}`}>
                                        {status === 'in' ? 'Présent(e)' : 'Absent(e)'}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </GlassCard>
            </div>

            <GlassCard>
                <div className="flex items-center">
                    <InformationCircleIcon className="h-6 w-6 text-cyan-400 mr-3 flex-shrink-0" />
                    <p className="text-sm text-gray-400">
                        Vos données faciales sont traitées localement sur cet appareil et ne sont ni stockées ni transmises. En utilisant cette fonction, vous consentez à cette analyse temporaire.
                    </p>
                </div>
            </GlassCard>
        </div>
    );
};

export default FacialRecognitionClock;
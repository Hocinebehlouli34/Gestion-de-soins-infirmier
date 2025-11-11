
import React, { useState, useMemo } from 'react';
import GlassCard from '../../components/GlassCard';

const PerfusionCalculatorPage: React.FC = () => {
    const [volume, setVolume] = useState<number | ''>('');
    const [duration, setDuration] = useState<number | ''>('');
    const [durationUnit, setDurationUnit] = useState<'hours' | 'minutes'>('hours');
    const [dripFactor, setDripFactor] = useState<number | ''>(20); // gtt/mL

    const result = useMemo(() => {
        if (!volume || !duration || !dripFactor) return null;

        const durationInMinutes = durationUnit === 'hours' ? duration * 60 : duration;
        if (durationInMinutes === 0) return null;
        
        const mlPerHour = (volume / durationInMinutes) * 60;
        const dropsPerMinute = (volume * dripFactor) / durationInMinutes;

        return { mlPerHour, dropsPerMinute };
    }, [volume, duration, durationUnit, dripFactor]);

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Calculateur de Débit de Perfusion</h1>
            <GlassCard>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="volume" className={labelClass}>Volume à perfuser (mL)</label>
                            <input type="number" id="volume" value={volume} onChange={e => setVolume(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 1000" />
                        </div>
                        <div>
                            <label htmlFor="duration" className={labelClass}>Durée de la perfusion</label>
                            <div className="flex gap-2">
                                <input type="number" id="duration" value={duration} onChange={e => setDuration(e.target.value === '' ? '' : Number(e.target.value))} className={`${inputClass} w-2/3`} placeholder="Ex: 8" />
                                <select value={durationUnit} onChange={e => setDurationUnit(e.target.value as any)} className={`${inputClass} w-1/3`}>
                                    <option value="hours">Heures</option>
                                    <option value="minutes">Minutes</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="dripFactor" className={labelClass}>Facteur d'écoulement (gouttes/mL)</label>
                            <input type="number" id="dripFactor" value={dripFactor} onChange={e => setDripFactor(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 20" />
                        </div>
                    </div>
                    {result ? (
                        <div className="flex flex-col items-center justify-center bg-gray-900 bg-opacity-50 p-6 rounded-lg">
                            <h3 className="text-xl font-semibold text-cyan-400 mb-4">Résultats</h3>
                            <div className="text-center">
                                <p className="text-gray-400">Débit en mL/heure</p>
                                <p className="text-3xl font-bold text-white mb-4">{result.mlPerHour.toFixed(2)} mL/h</p>
                                <p className="text-gray-400">Débit en gouttes/minute</p>
                                <p className="text-3xl font-bold text-white">{result.dropsPerMinute.toFixed(2)} gtt/min</p>
                            </div>
                        </div>
                    ) : (
                         <div className="flex flex-col items-center justify-center bg-gray-900 bg-opacity-50 p-6 rounded-lg">
                             <p className="text-gray-400">Veuillez remplir tous les champs pour voir le résultat.</p>
                         </div>
                    )}
                </div>
            </GlassCard>
        </div>
    );
};

export default PerfusionCalculatorPage;

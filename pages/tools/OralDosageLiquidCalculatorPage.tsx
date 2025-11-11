
import React, { useState, useMemo } from 'react';
import GlassCard from '../../components/GlassCard';

const OralDosageLiquidCalculatorPage: React.FC = () => {
    const [prescribedDose, setPrescribedDose] = useState<number | ''>('');
    const [concentration, setConcentration] = useState<number | ''>('');
    const [volume, setVolume] = useState<number | ''>('');

    const result = useMemo(() => {
        if (prescribedDose === '' || concentration === '' || volume === '') return null;
        if (concentration === 0) return null;
        
        const volumeToAdminister = (prescribedDose * volume) / concentration;
        
        return { volumeToAdminister };
    }, [prescribedDose, concentration, volume]);

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Calcul de Dose - Forme Liquide Orale</h1>
            <GlassCard>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="prescribedDose" className={labelClass}>Dose prescrite (mg)</label>
                            <input type="number" id="prescribedDose" value={prescribedDose} onChange={e => setPrescribedDose(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 50" />
                        </div>
                        <div>
                            <label htmlFor="concentration" className={labelClass}>Concentration du produit (mg)</label>
                            <input type="number" id="concentration" value={concentration} onChange={e => setConcentration(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 125" />
                        </div>
                        <div>
                            <label htmlFor="volume" className={labelClass}>Pour un volume de (mL)</label>
                            <input type="number" id="volume" value={volume} onChange={e => setVolume(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 5" />
                        </div>
                    </div>
                    {result ? (
                        <div className="flex flex-col items-center justify-center bg-gray-900 bg-opacity-50 p-6 rounded-lg">
                            <h3 className="text-xl font-semibold text-cyan-400 mb-4">Résultat</h3>
                            <div className="text-center">
                                <p className="text-gray-400">Volume à administrer</p>
                                <p className="text-3xl font-bold text-white">{result.volumeToAdminister.toFixed(2)} mL</p>
                            </div>
                        </div>
                    ) : (
                         <div className="flex flex-col items-center justify-center bg-gray-900 bg-opacity-50 p-6 rounded-lg">
                             <p className="text-gray-400">Veuillez remplir tous les champs pour voir le résultat.</p>
                         </div>
                    )}
                </div>
            </GlassCard>
            <GlassCard>
                <h3 className="text-lg font-semibold text-cyan-400">Formule</h3>
                <p className="mt-2 text-gray-400">Volume à administrer (mL) = (Dose prescrite × Volume du produit) / Concentration du produit</p>
            </GlassCard>
        </div>
    );
};

export default OralDosageLiquidCalculatorPage;

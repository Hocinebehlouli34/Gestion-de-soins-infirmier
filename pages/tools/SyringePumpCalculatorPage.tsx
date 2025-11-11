
import React, { useState, useMemo } from 'react';
import GlassCard from '../../components/GlassCard';

const SyringePumpCalculatorPage: React.FC = () => {
    const [drugDose, setDrugDose] = useState<number | ''>('');
    const [drugVolume, setDrugVolume] = useState<number | ''>('');
    const [prescribedDose, setPrescribedDose] = useState<number | ''>('');

    const result = useMemo(() => {
        if (drugDose === '' || drugVolume === '' || prescribedDose === '') return null;
        if (drugDose === 0) return null;
        
        const flowRate = (prescribedDose * drugVolume) / drugDose;

        return { flowRate };
    }, [drugDose, drugVolume, prescribedDose]);

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Calcul de Débit pour Pousse-Seringue</h1>
            <GlassCard>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className={labelClass}>Dose de médicament dans la seringue (mg)</label>
                            <input type="number" value={drugDose} onChange={e => setDrugDose(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 50" />
                        </div>
                        <div>
                            <label className={labelClass}>Volume total dans la seringue (mL)</label>
                            <input type="number" value={drugVolume} onChange={e => setDrugVolume(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 50" />
                        </div>
                        <div>
                            <label className={labelClass}>Dose prescrite (mg/h)</label>
                            <input type="number" value={prescribedDose} onChange={e => setPrescribedDose(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 10" />
                        </div>
                    </div>
                    {result ? (
                        <div className="flex flex-col items-center justify-center bg-gray-900 bg-opacity-50 p-6 rounded-lg">
                            <h3 className="text-xl font-semibold text-cyan-400 mb-4">Résultat</h3>
                            <div className="text-center">
                                <p className="text-gray-400">Débit à régler</p>
                                <p className="text-3xl font-bold text-white">{result.flowRate.toFixed(2)} mL/h</p>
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

export default SyringePumpCalculatorPage;

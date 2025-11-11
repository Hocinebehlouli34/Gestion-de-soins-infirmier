import React, { useState } from 'react';
import GlassCard from '../../components/GlassCard';

const BloodGlucoseConverterPage: React.FC = () => {
    const [mgDl, setMgDl] = useState<number | ''>('');
    const [mmolL, setMmolL] = useState<number | ''>('');

    const GLUCOSE_CONVERSION_FACTOR = 18.0182;

    const handleMgDlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const numValue = value === '' ? '' : Number(value);
        setMgDl(numValue);
        if (numValue === '') {
            setMmolL('');
        } else {
            setMmolL(parseFloat((numValue / GLUCOSE_CONVERSION_FACTOR).toFixed(2)));
        }
    };

    const handleMmolLChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const numValue = value === '' ? '' : Number(value);
        setMmolL(numValue);
        if (numValue === '') {
            setMgDl('');
        } else {
            setMgDl(parseFloat((numValue * GLUCOSE_CONVERSION_FACTOR).toFixed(2)));
        }
    };
    
    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Convertisseur de Glycémie</h1>
            <GlassCard>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div>
                        <label className={labelClass}>Glycémie (mg/dL)</label>
                        <input 
                            type="number" 
                            value={mgDl} 
                            onChange={handleMgDlChange} 
                            className={inputClass} 
                            placeholder="Ex: 100" 
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Glycémie (mmol/L)</label>
                        <input 
                            type="number" 
                            value={mmolL} 
                            onChange={handleMmolLChange}
                            className={inputClass} 
                            placeholder="Ex: 5.5" 
                        />
                    </div>
                </div>
            </GlassCard>

            <GlassCard>
                <h2 className="text-xl font-semibold text-cyan-400 mb-4">Informations sur la Glycémie</h2>
                
                <h3 className="text-lg font-semibold text-cyan-300">Valeurs Cibles pour les Diabétiques</h3>
                <p className="mt-1 mb-3 text-sm text-gray-400 italic">
                    Ces valeurs sont des cibles générales. Les objectifs glycémiques doivent toujours être individualisés en concertation avec un médecin.
                </p>
                <div className="space-y-3 text-gray-300">
                    <div className="flex justify-between items-center p-2 rounded-md bg-gray-900/50">
                        <span className="font-semibold">À jeun (avant le repas)</span>
                        <span className="text-right font-mono">80 - 130 mg/dL<br/>4.4 - 7.2 mmol/L</span>
                    </div>
                    <div className="flex justify-between items-center p-2 rounded-md bg-gray-900/50">
                        <span className="font-semibold">2h après le début du repas</span>
                        <span className="text-right font-mono">&lt; 180 mg/dL<br/>&lt; 10.0 mmol/L</span>
                    </div>
                </div>
                
                <hr className="my-6 border-gray-700" />

                <h3 className="text-lg font-semibold text-cyan-300">Rappel de Conversion</h3>
                <p className="mt-2 text-gray-400">
                    Pour convertir la glycémie de mg/dL en mmol/L, divisez par ~18. <br/>
                    Pour convertir de mmol/L en mg/dL, multipliez par ~18.
                </p>
            </GlassCard>
        </div>
    );
};

export default BloodGlucoseConverterPage;
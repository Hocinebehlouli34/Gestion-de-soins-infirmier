
import React, { useState, useMemo } from 'react';
import GlassCard from '../../components/GlassCard';

const BMICalculatorPage: React.FC = () => {
    const [weight, setWeight] = useState<number | ''>('');
    const [height, setHeight] = useState<number | ''>('');

    const result = useMemo(() => {
        if (weight === '' || height === '') return null;
        if (height === 0) return null;
        
        const heightInMeters = height / 100;
        const bmi = weight / (heightInMeters * heightInMeters);

        let category = '';
        if (bmi < 18.5) category = 'Maigreur';
        else if (bmi >= 18.5 && bmi < 25) category = 'Poids normal';
        else if (bmi >= 25 && bmi < 30) category = 'Surpoids';
        else if (bmi >= 30 && bmi < 35) category = 'Obésité modérée';
        else if (bmi >= 35 && bmi < 40) category = 'Obésité sévère';
        else category = 'Obésité morbide';

        return { bmi, category };
    }, [weight, height]);

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Calculateur d'Indice de Masse Corporelle (IMC)</h1>
            <GlassCard>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className={labelClass}>Poids (kg)</label>
                            <input type="number" value={weight} onChange={e => setWeight(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 70" />
                        </div>
                        <div>
                            <label className={labelClass}>Taille (cm)</label>
                            <input type="number" value={height} onChange={e => setHeight(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="Ex: 175" />
                        </div>
                    </div>
                    {result ? (
                        <div className="flex flex-col items-center justify-center bg-gray-900 bg-opacity-50 p-6 rounded-lg">
                            <h3 className="text-xl font-semibold text-cyan-400 mb-4">Résultat</h3>
                            <div className="text-center">
                                <p className="text-gray-400">Votre IMC</p>
                                <p className="text-3xl font-bold text-white mb-2">{result.bmi.toFixed(2)}</p>
                                <p className="font-semibold text-lg text-cyan-300">{result.category}</p>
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

export default BMICalculatorPage;

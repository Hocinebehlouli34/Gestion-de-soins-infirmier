
import React, { useState } from 'react';
import { Settings, Page } from '../types';
import GlassCard from '../components/GlassCard';

interface SettingsPageProps {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    setCurrentPage: (page: Page) => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ settings, setSettings, setCurrentPage }) => {
    const [formData, setFormData] = useState(settings);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'number' ? parseFloat(value) : value
        });
    };
    
    const handleSave = () => {
        setSettings(formData);
        alert('Paramètres enregistrés !');
    };

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";
    
    const InfoButton = ({label, page}: {label: string, page: Page}) => (
        <button onClick={() => setCurrentPage(page)} className="w-full text-left p-4 rounded-lg bg-gray-700 hover:bg-cyan-800 transition-colors duration-200">
            {label}
        </button>
    );

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-cyan-300">Paramètres</h1>

            <GlassCard>
                <h2 className="text-xl font-semibold text-cyan-400 mb-4">Paramètres Généraux</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="currency" className={labelClass}>Devise</label>
                        <input id="currency" name="currency" type="text" value={formData.currency} onChange={handleChange} className={inputClass} />
                    </div>
                     <div>
                        <label htmlFor="logoUrl" className={labelClass}>URL du Logo</label>
                        <input id="logoUrl" name="logoUrl" type="text" value={formData.logoUrl} onChange={handleChange} className={inputClass} />
                    </div>
                </div>
                 <div className="mt-6 flex justify-end">
                    <button onClick={handleSave} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg">Enregistrer</button>
                </div>
            </GlassCard>
            
             <GlassCard>
                <h2 className="text-xl font-semibold text-cyan-400 mb-4">Paramètres de Majoration</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label htmlFor="nightSurchargeRate" className={labelClass}>Majoration Nuit (%)</label>
                        <input id="nightSurchargeRate" name="nightSurchargeRate" type="number" value={formData.nightSurchargeRate} onChange={handleChange} className={inputClass} />
                    </div>
                     <div>
                        <label htmlFor="holidaySurchargeRate" className={labelClass}>Majoration Jours Fériés (%)</label>
                        <input id="holidaySurchargeRate" name="holidaySurchargeRate" type="number" value={formData.holidaySurchargeRate} onChange={handleChange} className={inputClass} />
                    </div>
                     <div>
                        <label htmlFor="travelSurchargeRate" className={labelClass}>Majoration Déplacement ({formData.currency})</label>
                        <input id="travelSurchargeRate" name="travelSurchargeRate" type="number" value={formData.travelSurchargeRate} onChange={handleChange} className={inputClass} />
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={handleSave} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg">Enregistrer</button>
                </div>
            </GlassCard>
            
            <GlassCard>
                <h2 className="text-xl font-semibold text-cyan-400 mb-4">Protocoles et Informations</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <InfoButton label="Pieds du Diabétique" page="info_diabetic_foot" />
                    <InfoButton label="Conduite en cas d'Hémorragies" page="info_hemorrhage" />
                    <InfoButton label="Conduite en cas de Choc Anaphylactique" page="info_anaphylactic_shock" />
                </div>
            </GlassCard>

        </div>
    );
};

export default SettingsPage;

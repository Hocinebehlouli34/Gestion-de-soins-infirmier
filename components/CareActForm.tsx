import React, { useState, useEffect } from 'react';
import { CareAct, Patient, Nurse } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { ArchiveBoxXMarkIcon, ArrowUturnDownIcon } from '@heroicons/react/24/outline';

interface CareActFormProps {
    careAct: CareAct | null;
    onSave: (careAct: Partial<CareAct>) => void;
    onCancel: () => void;
    patients: Patient[];
    nurses: Nurse[];
}

const CareActForm: React.FC<CareActFormProps> = ({ careAct, onSave, onCancel, patients, nurses }) => {
    const [formData, setFormData] = useState<Partial<CareAct>>({
        name: '',
        patientId: patients[0]?.id || '',
        nurseId: nurses[0]?.id || '',
        date: new Date().toISOString().split('T')[0],
        tariff: 0,
        description: '',
        isUrgent: false,
    });
    const [tariffError, setTariffError] = useState<string | null>(null);

    // --- Draft Logic ---
    const [showRestorePrompt, setShowRestorePrompt] = useState(false);
    const draftKey = careAct ? `gsl_draft_careAct_edit_${careAct.id}` : 'gsl_draft_careAct_new';
    const debouncedFormData = useDebounce(formData, 500);

    const clearDraft = () => {
        localStorage.removeItem(draftKey);
        setShowRestorePrompt(false);
    };

    useEffect(() => {
        // Auto-save logic
        const isInitialState = !Object.values(debouncedFormData).some(v => v !== '' && v !== null && v !== false);
        if (!isInitialState) {
            if (careAct && JSON.stringify(careAct) === JSON.stringify(debouncedFormData)) {
                return;
            }
            localStorage.setItem(draftKey, JSON.stringify(debouncedFormData));
        }
    }, [debouncedFormData, draftKey, careAct]);

    useEffect(() => {
        // Check for draft on mount and decide initial form state
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            setShowRestorePrompt(true);
        } else if (careAct) {
            setFormData(careAct);
        }
    }, [careAct, draftKey]);

    const handleRestoreDraft = () => {
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            setFormData(JSON.parse(savedDraft));
        }
        setShowRestorePrompt(false);
    };

    const handleDiscardDraft = () => {
        clearDraft();
        if (careAct) {
            setFormData(careAct);
        } else {
            setFormData({
                name: '', patientId: patients[0]?.id || '', nurseId: nurses[0]?.id || '',
                date: new Date().toISOString().split('T')[0], tariff: 0, description: '', isUrgent: false,
            });
        }
    };
    // --- End Draft Logic ---


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const { checked } = e.target as HTMLInputElement;
        
        let processedValue: string | number | boolean = value;

        if (name === 'tariff') {
            const numValue = parseFloat(value);
            if (value === '' || isNaN(numValue) || numValue < 0) {
                setTariffError("Le tarif doit être un nombre positif.");
                processedValue = value === '' ? '' : numValue;
            } else {
                setTariffError(null);
                processedValue = numValue;
            }
        }
        
        setFormData({ ...formData, [name]: isCheckbox ? checked : (type === 'number' ? processedValue : value) });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (tariffError) return;
        if (formData.tariff === undefined || formData.tariff < 0 || formData.tariff === null || isNaN(Number(formData.tariff))) {
             setTariffError("Veuillez entrer un tarif valide.");
             return;
        }
        onSave(formData);
        clearDraft();
    };
    
    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             {showRestorePrompt && (
                <div className="bg-cyan-900/50 border border-cyan-700 p-3 rounded-lg mb-4 flex justify-between items-center animate-slide-in-down">
                    <p className="text-sm text-cyan-200">Un brouillon non enregistré a été trouvé.</p>
                    <div className="flex gap-2">
                        <button onClick={handleRestoreDraft} type="button" className="flex items-center text-sm bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-1 px-3 rounded-lg transition">
                            <ArrowUturnDownIcon className="h-4 w-4 mr-1" />
                            Restaurer
                        </button>
                        <button onClick={handleDiscardDraft} type="button" className="flex items-center text-sm bg-gray-600 hover:bg-gray-700 text-white font-bold py-1 px-3 rounded-lg transition">
                            <ArchiveBoxXMarkIcon className="h-4 w-4 mr-1" />
                            Ignorer
                        </button>
                    </div>
                </div>
            )}
            <div>
                <label htmlFor="name" className={labelClass}>Nom de l'acte</label>
                <input type="text" name="name" value={formData.name || ''} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="patientId" className={labelClass}>Patient</label>
                <select name="patientId" value={formData.patientId} onChange={handleChange} className={inputClass} required>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="nurseId" className={labelClass}>Infirmier(e)</label>
                <select name="nurseId" value={formData.nurseId} onChange={handleChange} className={inputClass} required>
                    {nurses.map(n => <option key={n.id} value={n.id}>{n.fullName}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="date" className={labelClass}>Date</label>
                    <input type="date" name="date" value={formData.date || ''} onChange={handleChange} className={inputClass} required />
                </div>
                <div>
                    <label htmlFor="tariff" className={labelClass}>Tarif</label>
                    <input type="number" name="tariff" value={formData.tariff ?? ''} onChange={handleChange} className={inputClass} required min="0" step="0.01" />
                    {tariffError && <p className="text-red-400 text-sm mt-1">{tariffError}</p>}
                </div>
            </div>
            <div>
                <label htmlFor="description" className={labelClass}>Description</label>
                <textarea name="description" value={formData.description || ''} onChange={handleChange} className={inputClass} rows={3}></textarea>
            </div>
             <div className="flex items-center">
                <input
                    type="checkbox"
                    id="isUrgent"
                    name="isUrgent"
                    checked={formData.isUrgent || false}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <label htmlFor="isUrgent" className="ml-2 block text-sm text-gray-300">
                    Urgent
                </label>
            </div>
            <div className="flex justify-end space-x-4 mt-6">
                <button type="button" onClick={() => { onCancel(); clearDraft(); }} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Annuler</button>
                <button 
                    type="submit" 
                    disabled={!!tariffError}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed">
                    Enregistrer
                </button>
            </div>
        </form>
    );
};

export default CareActForm;

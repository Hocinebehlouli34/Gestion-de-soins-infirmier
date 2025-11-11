
import React, { useState, useEffect } from 'react';
import { Appointment, Patient, Nurse, Physician, AppointmentStatus } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { ArchiveBoxXMarkIcon, ArrowUturnDownIcon } from '@heroicons/react/24/outline';

interface AppointmentFormProps {
    appointment: Appointment | null;
    onSave: (appointment: Partial<Appointment>, notifications: { email: boolean; sms: boolean; }) => void;
    onCancel: () => void;
    patients: Patient[];
    nurses: Nurse[];
    physicians: Physician[];
}

const AppointmentForm: React.FC<AppointmentFormProps> = ({ appointment, onSave, onCancel, patients, nurses, physicians }) => {
    
    const getInitialDate = () => {
        const now = new Date();
        now.setSeconds(0);
        now.setMilliseconds(0);
        return now.toISOString().slice(0, 16);
    };

    const [formData, setFormData] = useState<Partial<Appointment>>({
        patientId: patients[0]?.id || '',
        nurseId: nurses[0]?.id || '',
        physicianId: '',
        date: getInitialDate(),
        duration: 30,
        reason: '',
        status: AppointmentStatus.Scheduled,
    });
    
    const [dateError, setDateError] = useState<string | null>(null);
    const [notificationChoices, setNotificationChoices] = useState({ email: true, sms: true });
    const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);

    // --- Draft Logic ---
    const [showRestorePrompt, setShowRestorePrompt] = useState(false);
    const draftKey = appointment ? `gsl_draft_appointment_edit_${appointment.id}` : 'gsl_draft_appointment_new';
    const debouncedFormData = useDebounce(formData, 500);

    const clearDraft = () => {
        localStorage.removeItem(draftKey);
        setShowRestorePrompt(false);
    };

    useEffect(() => {
        // Auto-save logic
        const isInitialState = !Object.values(debouncedFormData).some(v => v !== '' && v !== null);
        if (!isInitialState) {
            const originalData = appointment ? {...appointment, date: new Date(appointment.date).toISOString().slice(0, 16)} : null;
            if (originalData && JSON.stringify(originalData) === JSON.stringify(debouncedFormData)) {
                return;
            }
            localStorage.setItem(draftKey, JSON.stringify(debouncedFormData));
        }
    }, [debouncedFormData, draftKey, appointment]);
    
    useEffect(() => {
        // Check for draft on mount and decide initial form state
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            setShowRestorePrompt(true);
        } else if (appointment) {
            const formattedDate = new Date(appointment.date).toISOString().slice(0, 16);
            setFormData({...appointment, date: formattedDate});
        }
    }, [appointment, draftKey]);
    
    const handleRestoreDraft = () => {
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            setFormData(JSON.parse(savedDraft));
        }
        setShowRestorePrompt(false);
    };

    const handleDiscardDraft = () => {
        clearDraft();
        if (appointment) {
             const formattedDate = new Date(appointment.date).toISOString().slice(0, 16);
            setFormData({...appointment, date: formattedDate});
        } else {
             setFormData({
                patientId: patients[0]?.id || '', nurseId: nurses[0]?.id || '', physicianId: '',
                date: getInitialDate(), duration: 30, reason: '', status: AppointmentStatus.Scheduled,
            });
        }
    };
    // --- End Draft Logic ---
    
    useEffect(() => {
        const patient = patients.find(p => p.id === formData.patientId);
        setCurrentPatient(patient || null);
    }, [formData.patientId, patients]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        
        if (name === 'date' && !appointment) {
            const selectedDate = new Date(value);
            if (selectedDate < new Date()) {
                setDateError("La date du rendez-vous ne peut pas être dans le passé.");
            } else {
                setDateError(null);
            }
        }
        
        setFormData(prev => ({ ...prev, [name]: name === 'duration' ? parseInt(value) : value }));
    };

    const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setNotificationChoices(prev => ({ ...prev, [name]: checked }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (dateError) return;
        
        const isoDate = formData.date ? new Date(formData.date).toISOString() : new Date().toISOString();
        
        onSave({ ...formData, date: isoDate }, notificationChoices);
        clearDraft();
    };

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";
    const appointmentStatuses = Object.values(AppointmentStatus);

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
                <label htmlFor="patientId" className={labelClass}>Patient</label>
                <select name="patientId" value={formData.patientId} onChange={handleChange} className={inputClass} required>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="nurseId" className={labelClass}>Infirmier(e)</label>
                    <select name="nurseId" value={formData.nurseId} onChange={handleChange} className={inputClass} required>
                        {nurses.map(n => <option key={n.id} value={n.id}>{n.fullName}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="physicianId" className={labelClass}>Médecin (Optionnel)</label>
                    <select name="physicianId" value={formData.physicianId || ''} onChange={handleChange} className={inputClass}>
                        <option value="">Aucun</option>
                        {physicians.map(d => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                    </select>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="date" className={labelClass}>Date et Heure</label>
                    <input type="datetime-local" name="date" value={formData.date || ''} onChange={handleChange} className={inputClass} required />
                    {dateError && <p className="text-red-400 text-sm mt-1">{dateError}</p>}
                </div>
                <div>
                    <label htmlFor="duration" className={labelClass}>Durée (minutes)</label>
                    <input type="number" name="duration" value={formData.duration || ''} onChange={handleChange} className={inputClass} required min="1" />
                </div>
            </div>
            <div>
                <label htmlFor="reason" className={labelClass}>Motif</label>
                <textarea name="reason" value={formData.reason || ''} onChange={handleChange} className={inputClass} rows={3} required />
            </div>
            <div>
                <label htmlFor="status" className={labelClass}>Statut</label>
                <select name="status" value={formData.status} onChange={handleChange} className={inputClass} required>
                    {appointmentStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                </select>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-700">
                <label className={labelClass}>Options de Notification</label>
                <div className="space-y-2 mt-2">
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="email"
                            name="email"
                            checked={notificationChoices.email}
                            onChange={handleNotificationChange}
                            disabled={!currentPatient?.notificationPreferences?.allowEmail || !currentPatient?.email}
                            className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500 disabled:opacity-50"
                        />
                        <label htmlFor="email" className="ml-2 block text-sm text-gray-300">
                            Envoyer par Email
                            {!currentPatient?.notificationPreferences?.allowEmail && <span className="text-xs text-yellow-400 ml-2">(le patient a refusé les emails)</span>}
                            {!currentPatient?.email && <span className="text-xs text-red-400 ml-2">(email manquant)</span>}
                        </label>
                    </div>
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="sms"
                            name="sms"
                            checked={notificationChoices.sms}
                            onChange={handleNotificationChange}
                            disabled={!currentPatient?.notificationPreferences?.allowSMS || !currentPatient?.phone}
                            className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500 disabled:opacity-50"
                        />
                        <label htmlFor="sms" className="ml-2 block text-sm text-gray-300">
                            Envoyer par SMS
                            {!currentPatient?.notificationPreferences?.allowSMS && <span className="text-xs text-yellow-400 ml-2">(le patient a refusé les SMS)</span>}
                            {!currentPatient?.phone && <span className="text-xs text-red-400 ml-2">(téléphone manquant)</span>}
                        </label>
                    </div>
                </div>
            </div>

            <div className="flex justify-end space-x-4">
                <button type="button" onClick={() => { onCancel(); clearDraft(); }} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Annuler</button>
                <button
                    type="submit"
                    disabled={!!dateError}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed">
                    Enregistrer
                </button>
            </div>
        </form>
    );
};

export default AppointmentForm;
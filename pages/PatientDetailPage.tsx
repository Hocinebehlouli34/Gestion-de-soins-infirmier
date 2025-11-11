
import React, { useState, useEffect } from 'react';
import { Patient, Page } from '../types';
import GlassCard from '../components/GlassCard';
import { ArrowLeftIcon, PencilSquareIcon } from '@heroicons/react/24/outline';

interface PatientDetailPageProps {
    patients: Patient[];
    setPatients: React.Dispatch<React.SetStateAction<Patient[]>>;
    setCurrentPage: (page: Page) => void;
}

const PatientDetailPage: React.FC<PatientDetailPageProps> = ({ patients, setPatients, setCurrentPage }) => {
    const [patient, setPatient] = useState<Patient | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState<Partial<Patient>>({});

    useEffect(() => {
        const patientId = localStorage.getItem('gsl_selected_patient_id');
        if (patientId) {
            const foundPatient = patients.find(p => p.id === patientId);
            if (foundPatient) {
                setPatient(foundPatient);
                setEditData(foundPatient);
            }
        }
    }, [patients]);
    
    const calculateAge = (dob: string) => {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const handleEditChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setEditData({ ...editData, [e.target.name]: e.target.value });
    };

    const handleSave = () => {
        if(patient){
            const updatedPatient = { ...patient, ...editData };
            setPatients(patients.map(p => p.id === patient.id ? updatedPatient : p));
            setPatient(updatedPatient);
        }
        setIsEditing(false);
    };

    if (!patient) {
        return <GlassCard>Patient non trouvé.</GlassCard>;
    }
    
    const InfoField = ({ label, value }: { label: string, value: string | number | undefined }) => (
        <div>
            <p className="text-sm text-gray-400">{label}</p>
            <p className="text-lg">{value || 'N/A'}</p>
        </div>
    );
    
    const HistorySection = ({ title, content, name }: { title: string, content: string, name: string }) => (
        <GlassCard className="mt-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-cyan-400">{title}</h3>
                {!isEditing && <button onClick={() => setIsEditing(true)} className="text-yellow-400 hover:text-yellow-300 p-1"><PencilSquareIcon className="h-5 w-5"/></button>}
            </div>
            {isEditing ? (
                 <textarea name={name} value={editData[name as keyof Patient] as string} onChange={handleEditChange} className="w-full mt-2 p-2 h-32 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            ) : (
                <p className="mt-2 text-gray-300 whitespace-pre-wrap">{content || 'Non spécifié'}</p>
            )}
        </GlassCard>
    );

    return (
        <div className="space-y-6">
            <button onClick={() => setCurrentPage('patients')} className="flex items-center text-cyan-400 hover:text-cyan-300">
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Retour à la liste des patients
            </button>

            <GlassCard>
                <div className="flex flex-col md:flex-row items-center md:items-start">
                    <img src={patient.photoUrl} alt={patient.fullName} className="w-32 h-32 rounded-full object-cover border-4 border-cyan-500 shadow-lg"/>
                    <div className="md:ml-8 mt-4 md:mt-0 text-center md:text-left">
                        <h1 className="text-4xl font-bold text-cyan-300">{patient.fullName}</h1>
                        <p className="text-gray-400">{calculateAge(patient.dob)} ans</p>
                    </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8 border-t border-gray-700 pt-6">
                    <InfoField label="Sexe" value={patient.gender} />
                    <InfoField label="Date de Naissance" value={new Date(patient.dob).toLocaleDateString('fr-FR')} />
                    <InfoField label="Groupe Sanguin" value={patient.bloodGroup} />
                    <InfoField label="Téléphone" value={patient.phone} />
                    <InfoField label="Email" value={patient.email} />
                    <InfoField label="Adresse" value={`${patient.address}, ${patient.city}, ${patient.country}`} />
                    <InfoField label="N° d'Assurance" value={patient.insuranceNumber} />
                    {patient.emergencyContactName && <InfoField label="Contact d'Urgence" value={patient.emergencyContactName} />}
                    {patient.emergencyContactPhone && <InfoField label="Tél. Urgence" value={patient.emergencyContactPhone} />}
                    <InfoField label="Notif. Email" value={patient.notificationPreferences?.allowEmail ? 'Oui' : 'Non'} />
                    <InfoField label="Notif. SMS" value={patient.notificationPreferences?.allowSMS ? 'Oui' : 'Non'} />
                </div>
            </GlassCard>
            
            <h2 className="text-2xl font-bold text-cyan-300">Informations Médicales</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <HistorySection title="Antécédents Médicaux" content={patient.medicalHistory} name="medicalHistory"/>
                <HistorySection title="Antécédents Chirurgicaux" content={patient.surgicalHistory} name="surgicalHistory"/>
                <HistorySection title="Médicaments Usuels" content={patient.usualMedications} name="usualMedications"/>
                <HistorySection title="Antécédents Familiaux" content={patient.familyHistory} name="familyHistory"/>
            </div>

            {isEditing && (
                 <div className="flex justify-end space-x-4">
                    <button onClick={() => setIsEditing(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Annuler</button>
                    <button onClick={handleSave} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Enregistrer</button>
                </div>
            )}
        </div>
    );
};

export default PatientDetailPage;
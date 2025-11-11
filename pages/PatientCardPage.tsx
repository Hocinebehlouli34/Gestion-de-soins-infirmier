
import React, { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';
import { Patient, Page } from '../types';
import { ArrowLeftIcon, PrinterIcon } from '@heroicons/react/24/outline';
import GlassCard from '../components/GlassCard';

interface PatientCardPageProps {
    patients: Patient[];
    setCurrentPage: (page: Page) => void;
}

const PatientCardPage: React.FC<PatientCardPageProps> = ({ patients, setCurrentPage }) => {
    const [patient, setPatient] = useState<Patient | null>(null);

    useEffect(() => {
        const patientId = localStorage.getItem('gsl_selected_patient_id');
        if (patientId) {
            setPatient(patients.find(p => p.id === patientId) || null);
        }
    }, [patients]);
    
    const calculateAge = (dob: string | undefined) => {
        if (!dob) return 'N/A';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const handlePrint = () => {
        const printContent = document.getElementById('patient-card-to-print');
        if (printContent) {
            const originalContents = document.body.innerHTML;
            document.body.innerHTML = printContent.innerHTML;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload();
        }
    };

    if (!patient) {
        return (
             <GlassCard>
                <button onClick={() => setCurrentPage('patients')} className="flex items-center text-cyan-400 hover:text-cyan-300 mb-4">
                    <ArrowLeftIcon className="h-5 w-5 mr-2" />
                    Retour
                </button>
                Patient non trouvé.
            </GlassCard>
        );
    }

    const qrValue = JSON.stringify({
        id: patient.id,
        name: patient.fullName,
        bloodGroup: patient.bloodGroup,
    });

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                 <button onClick={() => setCurrentPage('patients')} className="flex items-center text-cyan-400 hover:text-cyan-300">
                    <ArrowLeftIcon className="h-5 w-5 mr-2" />
                    Retour à la liste
                </button>
                <button
                    onClick={handlePrint}
                    className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                >
                    <PrinterIcon className="h-5 w-5 mr-2" />
                    Imprimer
                </button>
            </div>
            
            <div id="patient-card-to-print">
                <div className="w-[350px] h-[220px] bg-gradient-to-br from-gray-700 to-gray-900 rounded-2xl p-4 shadow-2xl text-white font-sans mx-auto border-2 border-cyan-500/50">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-lg font-bold text-cyan-300">Carte Patient</h2>
                            <p className="text-xs text-gray-400">Gestion Soins Libéral</p>
                        </div>
                        <img src={patient.photoUrl} alt="Patient" className="w-16 h-16 rounded-full object-cover border-2 border-cyan-400" />
                    </div>
                    <div className="mt-4 flex">
                        <div className="w-2/3 pr-2">
                             <p className="text-sm font-semibold truncate">{patient.fullName}</p>
                             <div className="text-xs text-gray-300 mt-2">
                                <p><strong>Âge:</strong> {calculateAge(patient.dob)}</p>
                                <p><strong>Adresse:</strong> {patient.address}</p>
                                <p><strong>Groupe:</strong> <span className="font-bold text-red-400">{patient.bloodGroup}</span></p>
                             </div>
                        </div>
                         <div className="w-1/3 flex items-center justify-center bg-white p-1 rounded-md">
                             <QRCode value={qrValue} size={70} />
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PatientCardPage;


import React, { useState, useMemo } from 'react';
import { Appointment, Patient, Nurse, Physician, AppointmentStatus } from '../types';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import AppointmentForm from '../components/AppointmentForm';
import { v4 as uuidv4 } from 'uuid';
import { PlusIcon, PencilSquareIcon, TrashIcon, CalendarDaysIcon, ViewColumnsIcon, EnvelopeIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline';
import AppointmentCalendar from '../components/AppointmentCalendar';
import Toast from '../components/Toast';

// --- Notification Service Simulation ---

/**
 * Simulates sending an SMS via a backend API.
 * In a real application, this would make an HTTP request to a server endpoint.
 */
const sendSmsAPI = async (phoneNumber: string, message: string): Promise<{ success: boolean }> => {
    console.log(`--- SIMULATING SMS ---`);
    console.log(`To: ${phoneNumber}`);
    console.log(`Message: ${message}`);
    console.log(`----------------------`);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    // In a real app, you'd handle potential errors from the API call.
    return { success: true };
};

/**
 * Simulates sending an email via a backend API.
 */
const sendEmailAPI = async (emailAddress: string, subject: string, body: string): Promise<{ success: boolean }> => {
    console.log(`--- SIMULATING EMAIL ---`);
    console.log(`To: ${emailAddress}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${body}`);
    console.log(`------------------------`);
    await new Promise(resolve => setTimeout(resolve, 500));
    return { success: true };
};

/**
 * Sends notifications (SMS, Email) to a patient for an appointment.
 * This is a simulated service.
 */
const sendAppointmentNotification = async (
    appointment: Appointment,
    patient: Patient,
    choices: { email: boolean; sms: boolean; },
    action: 'confirmé' | 'modifié' | 'annulé'
): Promise<{ sent: ('Email' | 'SMS')[]; }> => {
    const sentChannels: ('Email' | 'SMS')[] = [];
    const appointmentDate = new Date(appointment.date!).toLocaleString('fr-FR', {
        dateStyle: 'full',
        timeStyle: 'short',
    });

    const actionText = action === 'annulé' ? 'a été annulé.' : `est ${action} pour le ${appointmentDate}.`;
    const subjectAction = action.charAt(0).toUpperCase() + action.slice(1); // Confirmé, Modifié, Annulé

    // SMS Notification
    if (choices.sms && patient.notificationPreferences?.allowSMS && patient.phone) {
        const smsMessage = `RDV GSL: Votre rendez-vous pour "${appointment.reason}" ${actionText}`;
        const smsResult = await sendSmsAPI(patient.phone, smsMessage);
        if (smsResult.success) {
            sentChannels.push('SMS');
        }
    }

    // Email Notification
    if (choices.email && patient.notificationPreferences?.allowEmail && patient.email) {
        const emailSubject = `${subjectAction} de votre rendez-vous - ${appointment.reason}`;
        const emailBody = `Bonjour ${patient.fullName},\n\nVotre rendez-vous pour le motif "${appointment.reason}" ${actionText}\n\nCordialement,\nVotre Cabinet de Soins.`;
        const emailResult = await sendEmailAPI(patient.email, emailSubject, emailBody);
        if (emailResult.success) {
            sentChannels.push('Email');
        }
    }

    return { sent: sentChannels };
};


interface AppointmentsPageProps {
    appointments: Appointment[];
    setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
    patients: Patient[];
    nurses: Nurse[];
    physicians: Physician[];
}

const AppointmentsPage: React.FC<AppointmentsPageProps> = ({ appointments, setAppointments, patients, nurses, physicians }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [appointmentToDelete, setAppointmentToDelete] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const patientMap = useMemo(() => new Map(patients.map(p => [p.id, p.fullName])), [patients]);
    const nurseMap = useMemo(() => new Map(nurses.map(n => [n.id, n.fullName])), [nurses]);

    const handleAddAppointment = () => {
        setSelectedAppointment(null);
        setIsModalOpen(true);
    };

    const handleEditAppointment = (appointment: Appointment) => {
        setSelectedAppointment(appointment);
        setIsModalOpen(true);
    };

    const handleDeleteAppointment = (appointmentId: string) => {
        setAppointmentToDelete(appointmentId);
        setIsConfirmModalOpen(true);
    };

    const confirmDeleteAppointment = () => {
        if (appointmentToDelete) {
            setAppointments(appointments.filter(apt => apt.id !== appointmentToDelete));
        }
        setIsConfirmModalOpen(false);
        setAppointmentToDelete(null);
    };
    
    const handleSaveAppointment = async (appointmentData: Partial<Appointment>, notifications: { email: boolean; sms: boolean; }) => {
        const isNew = !selectedAppointment;
        const wasCancelled = !isNew && selectedAppointment?.status !== AppointmentStatus.Cancelled && appointmentData.status === AppointmentStatus.Cancelled;
        const action = wasCancelled ? 'annulé' : (isNew ? 'confirmé' : 'modifié');

        let savedAppointment: Appointment;
        const sentNotifications = { email: false, sms: false };

        if (notifications.email || notifications.sms) {
            const patient = patients.find(p => p.id === appointmentData.patientId);
            if (patient) {
                try {
                    const { sent } = await sendAppointmentNotification({ ...appointmentData, id: 'temp' } as Appointment, patient, notifications, action);

                    if (sent.includes('Email')) sentNotifications.email = true;
                    if (sent.includes('SMS')) sentNotifications.sms = true;
                    
                    let message = `Rendez-vous ${action}.`;
                    if (sent.length > 0) {
                        message += ` Notification simulée par ${sent.join(' et ')} envoyée.`;
                    } else {
                        message += ` Aucune notification n'a pu être envoyée (vérifiez les préférences et coordonnées du patient).`
                    }
                    setToast({ message, type: 'success' });
                } catch (error) {
                    console.error("Erreur de notification:", error);
                    setToast({ message: `RDV ${action}, mais l'envoi de la notification a échoué.`, type: 'error' });
                }
            }
        } else {
             setToast({ message: `Rendez-vous ${action} sans notification.`, type: 'success' });
        }

        if (selectedAppointment) {
            savedAppointment = { ...selectedAppointment, ...appointmentData, notificationSent: sentNotifications } as Appointment;
            setAppointments(appointments.map(apt => apt.id === selectedAppointment.id ? savedAppointment : apt));
        } else {
            savedAppointment = { ...appointmentData, id: uuidv4(), notificationSent: sentNotifications } as Appointment;
            setAppointments(prev => [...prev, savedAppointment]);
        }
        setIsModalOpen(false);
    };
    
    const getStatusColor = (status: AppointmentStatus) => {
        switch (status) {
            case AppointmentStatus.Scheduled: return 'bg-blue-500';
            case AppointmentStatus.Completed: return 'bg-green-500';
            case AppointmentStatus.Cancelled: return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    };

    const filteredAppointments = useMemo(() => 
        appointments
            .filter(apt => {
                const patientName = patientMap.get(apt.patientId)?.toLowerCase() || '';
                const term = searchTerm.toLowerCase();
                return patientName.includes(term) || apt.reason.toLowerCase().includes(term);
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), // Sort by most recent first
    [appointments, searchTerm, patientMap]);

    return (
         <div className="space-y-6">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-cyan-300">Gestion des Rendez-vous</h1>
                 <div className="flex items-center gap-4">
                    <div className="flex items-center bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                            title="Vue en liste"
                        >
                            <ViewColumnsIcon className="h-5 w-5" />
                        </button>
                        <button
                            onClick={() => setViewMode('calendar')}
                             className={`p-2 rounded-md transition-colors ${viewMode === 'calendar' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                            title="Vue en calendrier"
                        >
                            <CalendarDaysIcon className="h-5 w-5" />
                        </button>
                    </div>
                    <button
                        onClick={handleAddAppointment}
                        className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Ajouter un RDV
                    </button>
                </div>
            </div>

            {viewMode === 'list' && (
                <GlassCard>
                    <input
                        type="text"
                        placeholder="Rechercher par patient ou motif..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full mb-4 p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b-2 border-gray-700">
                                <tr>
                                    <th className="p-3">Patient</th>
                                    <th className="p-3">Infirmier(e)</th>
                                    <th className="p-3">Date & Heure</th>
                                    <th className="p-3">Durée</th>
                                    <th className="p-3">Motif</th>
                                    <th className="p-3">Statut</th>
                                    <th className="p-3">Notifications</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAppointments.map(apt => (
                                    <tr key={apt.id} className="border-b border-gray-800 hover:bg-gray-800">
                                        <td className="p-3 font-medium">{patientMap.get(apt.patientId) || 'N/A'}</td>
                                        <td className="p-3">{nurseMap.get(apt.nurseId) || 'N/A'}</td>
                                        <td className="p-3">{new Date(apt.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                                        <td className="p-3">{apt.duration} min</td>
                                        <td className="p-3">{apt.reason}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${getStatusColor(apt.status)}`}>
                                                {apt.status}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                <EnvelopeIcon className={`h-5 w-5 ${apt.notificationSent?.email ? 'text-green-400' : 'text-gray-600'}`} title={apt.notificationSent?.email ? 'Email envoyé' : 'Email non envoyé'} />
                                                <DevicePhoneMobileIcon className={`h-5 w-5 ${apt.notificationSent?.sms ? 'text-green-400' : 'text-gray-600'}`} title={apt.notificationSent?.sms ? 'SMS envoyé' : 'SMS non envoyé'} />
                                            </div>
                                        </td>
                                        <td className="p-3 flex space-x-2">
                                            <button onClick={() => handleEditAppointment(apt)} className="p-2 text-yellow-400 hover:text-yellow-300"><PencilSquareIcon className="h-5 w-5"/></button>
                                            <button onClick={() => handleDeleteAppointment(apt.id)} className="p-2 text-red-400 hover:text-red-300"><TrashIcon className="h-5 w-5"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>
            )}
            
            {viewMode === 'calendar' && (
                <AppointmentCalendar 
                    appointments={appointments}
                    patients={patients}
                    onAppointmentClick={handleEditAppointment}
                />
            )}

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedAppointment ? "Modifier le RDV" : "Ajouter un RDV"}>
                <AppointmentForm 
                    appointment={selectedAppointment} 
                    onSave={handleSaveAppointment} 
                    onCancel={() => setIsModalOpen(false)}
                    patients={patients}
                    nurses={nurses}
                    physicians={physicians}
                />
            </Modal>
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={confirmDeleteAppointment}
                title="Supprimer le rendez-vous"
                message="Êtes-vous sûr de vouloir supprimer ce rendez-vous ? Cette action est irréversible."
            />
        </div>
    );
};

export default AppointmentsPage;
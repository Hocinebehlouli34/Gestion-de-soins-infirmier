
import { v4 as uuidv4 } from 'uuid';
import { Patient, Nurse, Physician, CareAct, Invoice, Appointment, Gender, BloodGroup, AppointmentStatus } from './types';

// --- PATIENTS ---
const patient1Id = uuidv4();
const patient2Id = uuidv4();
const patient3Id = uuidv4();

export const PATIENTS_DATA: Patient[] = [
    {
        id: patient1Id,
        fullName: 'Jean Dupont',
        gender: Gender.Male,
        dob: '1955-03-12',
        address: '12 Rue de la Paix',
        city: 'Paris',
        country: 'France',
        email: 'jean.dupont@example.com',
        phone: '0123456789',
        insuranceNumber: '1550375123456',
        bloodGroup: BloodGroup.APositive,
        photoUrl: 'https://i.pravatar.cc/150?u=patient1',
        medicalHistory: 'Diabète de type 2, HTA',
        surgicalHistory: 'Appendicectomie en 1980',
        usualMedications: 'Metformine 1000mg, Ramipril 5mg',
        familyHistory: 'Père décédé d\'un infarctus du myocarde',
        emergencyContactName: 'Marie Dupont',
        emergencyContactPhone: '0612345678',
        notificationPreferences: {
            allowEmail: true,
            allowSMS: true
        }
    },
    {
        id: patient2Id,
        fullName: 'Élodie Petit',
        gender: Gender.Female,
        dob: '1988-07-25',
        address: '45 Avenue de la République',
        city: 'Lyon',
        country: 'France',
        email: 'elodie.petit@example.com',
        phone: '0456789123',
        insuranceNumber: '2880775123457',
        bloodGroup: BloodGroup.ONegative,
        photoUrl: 'https://i.pravatar.cc/150?u=patient2',
        medicalHistory: 'Asthme',
        surgicalHistory: 'Aucun',
        usualMedications: 'Ventoline si besoin',
        familyHistory: '',
        emergencyContactName: 'Thomas Petit',
        emergencyContactPhone: '0687654321',
        notificationPreferences: {
            allowEmail: true,
            allowSMS: false
        }
    },
     {
        id: patient3Id,
        fullName: 'Lucas Moreau',
        gender: Gender.Male,
        dob: '1992-11-02',
        address: '8 Boulevard de la Liberté',
        city: 'Marseille',
        country: 'France',
        email: 'lucas.moreau@example.com',
        phone: '0491234567',
        insuranceNumber: '1921113123458',
        bloodGroup: BloodGroup.BPositive,
        photoUrl: 'https://i.pravatar.cc/150?u=patient3',
        medicalHistory: 'Rien à signaler',
        surgicalHistory: 'Opération des ligaments croisés en 2018',
        usualMedications: 'Aucun',
        familyHistory: '',
        emergencyContactName: 'Sophie Moreau',
        emergencyContactPhone: '0623456789',
        notificationPreferences: {
            allowEmail: false,
            allowSMS: true
        }
    }
];

// --- NURSES ---
const nurse1Id = uuidv4();
const nurse2Id = uuidv4();

export const NURSES_DATA: Nurse[] = [
    {
        id: nurse1Id,
        fullName: 'Sophie Martin',
        grade: 'Infirmière Diplômée d\'État',
        email: 'sophie.martin@example.com',
        phone: '0698765432',
        photoUrl: 'https://i.pravatar.cc/150?u=nurse1'
    },
    {
        id: nurse2Id,
        fullName: 'Julien Dubois',
        grade: 'Infirmier Anesthésiste',
        email: 'julien.dubois@example.com',
        phone: '0611223344',
        photoUrl: 'https://i.pravatar.cc/150?u=nurse2'
    }
];

// --- PHYSICIANS ---
const physician1Id = uuidv4();
const physician2Id = uuidv4();

export const PHYSICIANS_DATA: Physician[] = [
    {
        id: physician1Id,
        fullName: 'Dr. Alain Bernard',
        specialty: 'Cardiologue',
        email: 'alain.bernard@docteur.fr',
        phone: '0198765432'
    },
    {
        id: physician2Id,
        fullName: 'Dr. Hélène Leroy',
        specialty: 'Médecin Généraliste',
        email: 'helene.leroy@docteur.fr',
        phone: '0487654321'
    }
];

// --- CARE ACTS ---
const careAct1Id = uuidv4();
const careAct2Id = uuidv4();
const careAct3Id = uuidv4();

export const CARE_ACTS_DATA: CareAct[] = [
    {
        id: careAct1Id,
        name: 'Prise de sang',
        patientId: patient1Id,
        nurseId: nurse1Id,
        date: '2024-05-20',
        tariff: 15.50,
        description: 'Bilan sanguin annuel pour diabète',
        isUrgent: false,
    },
    {
        id: careAct2Id,
        name: 'Pansement complexe',
        patientId: patient2Id,
        nurseId: nurse2Id,
        date: '2024-05-19',
        tariff: 25.00,
        description: 'Réfection pansement post-opératoire',
        isUrgent: true,
    },
    {
        id: careAct3Id,
        name: 'Injection sous-cutanée',
        patientId: patient1Id,
        nurseId: nurse1Id,
        date: '2024-05-20',
        tariff: 10.00,
        description: 'Injection héparine',
        isUrgent: false,
    },
];

// --- INVOICES ---
export const INVOICES_DATA: Invoice[] = [
    {
        id: uuidv4(),
        invoiceDate: '2024-05-21',
        patientId: patient1Id,
        nurseId: nurse1Id,
        careActIds: [careAct1Id, careAct3Id],
        subtotal: 25.50,
        nightSurcharge: 0,
        holidaySurcharge: 0,
        travelSurcharge: 5,
        total: 30.50
    }
];

// --- APPOINTMENTS ---
export const APPOINTMENTS_DATA: Appointment[] = [
    {
        id: uuidv4(),
        patientId: patient1Id,
        nurseId: nurse1Id,
        physicianId: physician1Id,
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now
        duration: 30,
        reason: 'Suivi cardiologique',
        status: AppointmentStatus.Scheduled,
        notificationSent: {
            email: true,
            sms: true
        }
    },
    {
        id: uuidv4(),
        patientId: patient2Id,
        nurseId: nurse2Id,
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        duration: 45,
        reason: 'Consultation asthme',
        status: AppointmentStatus.Completed,
        notificationSent: {
            email: true,
            sms: false
        }
    },
    {
        id: uuidv4(),
        patientId: patient3Id,
        nurseId: nurse1Id,
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now
        duration: 20,
        reason: 'Vaccination',
        status: AppointmentStatus.Scheduled,
        notificationSent: {
            email: false,
            sms: true
        }
    }
];
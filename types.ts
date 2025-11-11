
export enum Role {
    Admin = 'Administrateur',
    Infirmier = 'Infirmier',
}

export interface User {
    username: string;
    role: Role;
}

export enum Gender {
    Male = 'Homme',
    Female = 'Femme',
    Other = 'Autre',
}

export enum BloodGroup {
    APositive = 'A+',
    ANegative = 'A-',
    BPositive = 'B+',
    BNegative = 'B-',
    ABPositive = 'AB+',
    ABNegative = 'AB-',
    OPositive = 'O+',
    ONegative = 'O-',
}

export interface Patient {
    id: string;
    fullName: string;
    gender: Gender;
    dob: string; // YYYY-MM-DD
    address: string;
    city: string;
    country: string;
    email: string;
    phone: string;
    insuranceNumber: string;
    bloodGroup: BloodGroup;
    photoUrl: string;
    medicalHistory: string;
    surgicalHistory: string;
    usualMedications: string;
    familyHistory: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    notificationPreferences: {
        allowEmail: boolean;
        allowSMS: boolean;
    };
}

export interface Nurse {
    id: string;
    fullName: string;
    grade: string;
    email: string;
    phone: string;
    photoUrl: string;
}

export interface Physician {
    id: string;
    fullName: string;
    specialty: string;
    email: string;
    phone: string;
}

export interface CareAct {
    id: string;
    name: string;
    patientId: string;
    nurseId: string;
    date: string; // YYYY-MM-DD
    tariff: number;
    description: string;
    isUrgent: boolean;
}

export interface Invoice {
    id: string;
    invoiceDate: string; // YYYY-MM-DD
    patientId: string;
    nurseId: string;
    careActIds: string[];
    subtotal: number;
    nightSurcharge: number;
    holidaySurcharge: number;
    travelSurcharge: number;
    total: number;
}

export interface Settings {
    currency: string;
    logoUrl: string;
    nightSurchargeRate: number; // percentage
    holidaySurchargeRate: number; // percentage
    travelSurchargeRate: number; // fixed amount
}

export enum AppointmentStatus {
    Scheduled = 'Programmé',
    Completed = 'Terminé',
    Cancelled = 'Annulé',
}

export interface Appointment {
    id: string;
    patientId: string;
    nurseId: string;
    physicianId?: string;
    date: string; // ISO string
    duration: number; // in minutes
    reason: string;
    status: AppointmentStatus;
    notificationSent?: {
        email: boolean;
        sms: boolean;
    };
}

export interface TimeClockEntry {
    id: string;
    nurseId: string;
    timestamp: string; // ISO string
    type: 'in' | 'out';
}


export type Page = 
    | 'dashboard' 
    | 'patients' 
    | 'patientDetail'
    | 'patientCard'
    | 'nurses'
    | 'physicians'
    | 'appointments'
    | 'careActs'
    | 'billing'
    | 'clock'
    | 'settings'
    | 'tools'
    | 'developer'
    | 'info_diabetic_foot'
    | 'info_hemorrhage'
    | 'info_anaphylactic_shock'
    | 'info_care_techniques'
    | 'info_blood_test_assistant'
    | 'tool_perfusion'
    | 'tool_oral_liquid'
    | 'tool_oral_solid'
    | 'tool_flow_rate_mcg'
    | 'tool_syringe_pump'
    | 'tool_iv_injection'
    | 'tool_bmi'
    | 'tool_glucose_converter';

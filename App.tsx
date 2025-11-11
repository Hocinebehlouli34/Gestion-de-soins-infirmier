
import React, { useState } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PatientsListPage from './pages/PatientsListPage';
import PatientDetailPage from './pages/PatientDetailPage';
import PatientCardPage from './pages/PatientCardPage';
import NursesPage from './pages/NursesPage';
import PhysiciansPage from './pages/PhysiciansPage';
import CareActsPage from './pages/CareActsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import BillingPage from './pages/BillingPage';
import SettingsPage from './pages/SettingsPage';
import DeveloperPage from './pages/DeveloperPage';
import FacialRecognitionClock from './components/FacialRecognitionClock';

// Info Pages
import DiabeticFootPage from './pages/info/DiabeticFootPage';
import HemorrhagePage from './pages/info/HemorrhagePage';
import AnaphylacticShockPage from './pages/info/AnaphylacticShockPage';
import CareTechniquesPage from './pages/info/CareTechniquesPage';
import BloodTestAssistantPage from './pages/info/BloodTestAssistantPage';

// Tools Pages
import ToolsPage from './pages/ToolsPage';
import PerfusionCalculatorPage from './pages/tools/PerfusionCalculatorPage';
import OralDosageLiquidCalculatorPage from './pages/tools/OralDosageLiquidCalculatorPage';
import OralDosageSolidCalculatorPage from './pages/tools/OralDosageSolidCalculatorPage';
import FlowRateMicrogramsCalculatorPage from './pages/tools/FlowRateMicrogramsCalculatorPage';
import SyringePumpCalculatorPage from './pages/tools/SyringePumpCalculatorPage';
import IVInjectionDosageCalculatorPage from './pages/tools/IVInjectionDosageCalculatorPage';
import BMICalculatorPage from './pages/tools/BMICalculatorPage';
import BloodGlucoseConverterPage from './pages/tools/BloodGlucoseConverterPage';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { useLocalStorage } from './hooks/useLocalStorage';
import { User, Page, Patient, Nurse, Physician, CareAct, Invoice, Settings, Appointment, Gender, BloodGroup, Role, AppointmentStatus, TimeClockEntry } from './types';

// Sample Data
import { PATIENTS_DATA, NURSES_DATA, PHYSICIANS_DATA, CARE_ACTS_DATA, INVOICES_DATA, APPOINTMENTS_DATA } from './data';


const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useLocalStorage<User | null>('gsl_user', null);
    const [currentPage, setCurrentPage] = useLocalStorage<Page>('gsl_page', 'dashboard');
    
    const [patients, setPatients] = useLocalStorage<Patient[]>('gsl_patients', PATIENTS_DATA);
    const [nurses, setNurses] = useLocalStorage<Nurse[]>('gsl_nurses', NURSES_DATA);
    const [physicians, setPhysicians] = useLocalStorage<Physician[]>('gsl_physicians', PHYSICIANS_DATA);
    const [careActs, setCareActs] = useLocalStorage<CareAct[]>('gsl_care_acts', CARE_ACTS_DATA);
    const [invoices, setInvoices] = useLocalStorage<Invoice[]>('gsl_invoices', INVOICES_DATA);
    const [appointments, setAppointments] = useLocalStorage<Appointment[]>('gsl_appointments', APPOINTMENTS_DATA);
    const [timeClockEntries, setTimeClockEntries] = useLocalStorage<TimeClockEntry[]>('gsl_time_clock_entries', []);
    const [settings, setSettings] = useLocalStorage<Settings>('gsl_settings', {
        currency: '€',
        logoUrl: '',
        nightSurchargeRate: 20,
        holidaySurchargeRate: 50,
        travelSurchargeRate: 5,
    });

    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const handleLogin = (user: User) => {
        setCurrentUser(user);
        setCurrentPage('dashboard');
    };

    const handleLogout = () => {
        setCurrentUser(null);
    };

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <DashboardPage careActs={careActs} invoices={invoices} currency={settings.currency} />;
            case 'patients':
                return <PatientsListPage patients={patients} setPatients={setPatients} setCurrentPage={setCurrentPage} />;
            case 'patientDetail':
                return <PatientDetailPage patients={patients} setPatients={setPatients} setCurrentPage={setCurrentPage} />;
            case 'patientCard':
                return <PatientCardPage patients={patients} setCurrentPage={setCurrentPage} />;
            case 'nurses':
                return <NursesPage nurses={nurses} setNurses={setNurses} />;
            case 'physicians':
                return <PhysiciansPage physicians={physicians} setPhysicians={setPhysicians} />;
            case 'appointments':
                return <AppointmentsPage appointments={appointments} setAppointments={setAppointments} patients={patients} nurses={nurses} physicians={physicians} />;
            case 'careActs':
                return <CareActsPage careActs={careActs} setCareActs={setCareActs} patients={patients} nurses={nurses} settings={settings} />;
            case 'billing':
                return <BillingPage invoices={invoices} setInvoices={setInvoices} patients={patients} careActs={careActs} nurses={nurses} settings={settings} />;
            case 'clock':
                return <FacialRecognitionClock nurses={nurses} timeClockEntries={timeClockEntries} setTimeClockEntries={setTimeClockEntries} />;
            case 'settings':
                return <SettingsPage settings={settings} setSettings={setSettings} setCurrentPage={setCurrentPage} />;
            case 'developer':
                return <DeveloperPage />;
            // Info Pages
            case 'info_diabetic_foot': return <DiabeticFootPage />;
            case 'info_hemorrhage': return <HemorrhagePage />;
            case 'info_anaphylactic_shock': return <AnaphylacticShockPage />;
            case 'info_care_techniques': return <CareTechniquesPage />;
            case 'info_blood_test_assistant': return <BloodTestAssistantPage />;
            // Tools Pages
            case 'tools': return <ToolsPage setCurrentPage={setCurrentPage} />;
            case 'tool_perfusion': return <PerfusionCalculatorPage />;
            case 'tool_oral_liquid': return <OralDosageLiquidCalculatorPage />;
            case 'tool_oral_solid': return <OralDosageSolidCalculatorPage />;
            case 'tool_flow_rate_mcg': return <FlowRateMicrogramsCalculatorPage />;
            case 'tool_syringe_pump': return <SyringePumpCalculatorPage />;
            case 'tool_iv_injection': return <IVInjectionDosageCalculatorPage />;
            case 'tool_bmi': return <BMICalculatorPage />;
            case 'tool_glucose_converter': return <BloodGlucoseConverterPage />;
            default:
                return <DashboardPage careActs={careActs} invoices={invoices} currency={settings.currency} />;
        }
    };

    if (!currentUser) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 flex" style={{backgroundImage: "url('https://www.transparenttextures.com/patterns/dark-matter.png')"}}>
            <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} currentUser={currentUser} isOpen={isSidebarOpen} setOpen={setSidebarOpen} />
            <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
                <Header currentUser={currentUser} onLogout={handleLogout} isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
};

export default App;

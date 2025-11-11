
import React, { useState, useMemo } from 'react';
import { Appointment, Patient, AppointmentStatus } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';
import GlassCard from './GlassCard';

interface AppointmentCalendarProps {
    appointments: Appointment[];
    patients: Patient[];
    onAppointmentClick: (appointment: Appointment) => void;
}

const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({ appointments, patients, onAppointmentClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const patientMap = useMemo(() => new Map(patients.map(p => [p.id, p.fullName])), [patients]);

    const appointmentsByDate = useMemo(() => {
        const grouped: { [key: string]: Appointment[] } = {};
        appointments.forEach(apt => {
            const dateKey = new Date(apt.date).toISOString().split('T')[0];
            if (!grouped[dateKey]) {
                grouped[dateKey] = [];
            }
            grouped[dateKey].push(apt);
        });
        return grouped;
    }, [appointments]);
    
    const getStatusColorClasses = (status: AppointmentStatus): string => {
        switch (status) {
            case AppointmentStatus.Scheduled: return 'bg-blue-800 hover:bg-blue-700 border-blue-500';
            case AppointmentStatus.Completed: return 'bg-green-800 hover:bg-green-700 border-green-500';
            case AppointmentStatus.Cancelled: return 'bg-red-800 hover:bg-red-700 border-red-500';
            default: return 'bg-gray-700 hover:bg-gray-600 border-gray-500';
        }
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const monthName = currentDate.toLocaleString('fr-FR', { month: 'long' });
    const year = currentDate.getFullYear();
    const daysInMonth = new Date(year, currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, currentDate.getMonth(), 1).getDay();

    const calendarDays = [];
    const daysInPrevMonth = new Date(year, currentDate.getMonth(), 0).getDate();

    const startDayOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
    for (let i = startDayOffset; i > 0; i--) {
        const date = new Date(year, currentDate.getMonth() - 1, daysInPrevMonth - i + 1);
        calendarDays.push({ date, isCurrentMonth: false, appointments: [] });
    }

    for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, currentDate.getMonth(), i);
        const dateKey = date.toISOString().split('T')[0];
        const dayAppointments = appointmentsByDate[dateKey] || [];
        dayAppointments.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        calendarDays.push({ date, isCurrentMonth: true, appointments: dayAppointments });
    }

    const remainingCells = 42 - calendarDays.length;
    for (let i = 1; i <= remainingCells; i++) {
        const date = new Date(year, currentDate.getMonth() + 1, i);
        calendarDays.push({ date, isCurrentMonth: false, appointments: [] });
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    return (
        <GlassCard>
            <div className="flex justify-between items-center mb-4">
                <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-gray-700"><ChevronLeftIcon className="h-6 w-6" /></button>
                <h2 className="text-xl font-bold text-cyan-300 capitalize">{`${monthName} ${year}`}</h2>
                <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-gray-700"><ChevronRightIcon className="h-6 w-6" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-400 mb-2">
                {weekdays.map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarDays.map(({ date, isCurrentMonth, appointments: dayAppointments }, index) => {
                    const isToday = date.setHours(0, 0, 0, 0) === today.getTime();
                    return (
                        <div
                            key={index}
                            className={`h-36 rounded-lg p-2 flex flex-col overflow-hidden transition-colors duration-200 ${isCurrentMonth ? 'bg-gray-800' : 'bg-gray-900 text-gray-600'} ${isToday ? 'border-2 border-cyan-500' : 'border border-transparent'}`}
                        >
                            <span className={`font-bold ${isToday ? 'text-cyan-400' : ''}`}>{date.getDate()}</span>
                            <div className="mt-1 flex-grow overflow-y-auto text-xs space-y-1 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                                {dayAppointments.map(apt => (
                                    <button 
                                        key={apt.id} 
                                        onClick={() => onAppointmentClick(apt)} 
                                        className={`w-full text-left p-1 rounded border-l-4 text-white truncate transition-colors relative ${getStatusColorClasses(apt.status)}`}
                                        title={`${new Date(apt.date).toLocaleTimeString('fr-FR', { timeStyle: 'short' })} - ${patientMap.get(apt.patientId)} - ${apt.reason}`}
                                    >
                                        {(apt.notificationSent?.email || apt.notificationSent?.sms) && (
                                            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-green-400" title="Notification envoyée"></span>
                                        )}
                                        <div className="font-semibold">{new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        <div>{patientMap.get(apt.patientId)}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </GlassCard>
    );
};

export default AppointmentCalendar;
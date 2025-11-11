import React, { useState, useMemo } from 'react';
import { CareAct, Patient } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import GlassCard from './GlassCard';

interface CareCalendarProps {
    careActs: CareAct[];
    patients: Patient[];
    onActClick: (act: CareAct) => void;
}

const CareCalendar: React.FC<CareCalendarProps> = ({ careActs, patients, onActClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const patientMap = useMemo(() => new Map(patients.map(p => [p.id, p.fullName])), [patients]);

    const actsByDate = useMemo(() => {
        const grouped: { [key: string]: CareAct[] } = {};
        careActs.forEach(act => {
            const dateKey = act.date; // Assuming date is in 'YYYY-MM-DD' format
            if (!grouped[dateKey]) {
                grouped[dateKey] = [];
            }
            grouped[dateKey].push(act);
        });
        return grouped;
    }, [careActs]);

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

    // Days from previous month, week starts on Monday
    const startDayOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
    for (let i = startDayOffset; i > 0; i--) {
        const date = new Date(year, currentDate.getMonth() - 1, daysInPrevMonth - i + 1);
        calendarDays.push({ date, isCurrentMonth: false, acts: [] });
    }

    // Days from current month
    for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, currentDate.getMonth(), i);
        const dateKey = date.toISOString().split('T')[0];
        calendarDays.push({ date, isCurrentMonth: true, acts: actsByDate[dateKey] || [] });
    }

    // Days from next month
    const remainingCells = 42 - calendarDays.length; // 6 rows * 7 days
    for (let i = 1; i <= remainingCells; i++) {
        const date = new Date(year, currentDate.getMonth() + 1, i);
        calendarDays.push({ date, isCurrentMonth: false, acts: [] });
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
                {calendarDays.map(({ date, isCurrentMonth, acts }, index) => {
                    const isToday = date.setHours(0, 0, 0, 0) === today.getTime();
                    return (
                        <div
                            key={index}
                            className={`h-32 rounded-lg p-2 flex flex-col overflow-hidden transition-colors duration-200 ${isCurrentMonth ? 'bg-gray-800' : 'bg-gray-900 text-gray-600'} ${isToday ? 'border-2 border-cyan-500' : 'border border-transparent'}`}
                        >
                            <span className={`font-bold ${isToday ? 'text-cyan-400' : ''}`}>{date.getDate()}</span>
                            <div className="mt-1 flex-grow overflow-y-auto text-xs space-y-1 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                                {acts.map(act => (
                                    <button 
                                        key={act.id} 
                                        onClick={() => onActClick(act)} 
                                        className="w-full text-left p-1 rounded bg-cyan-800 hover:bg-cyan-700 text-white flex items-center"
                                        title={`${act.name} - ${patientMap.get(act.patientId)} ${act.isUrgent ? '(URGENT)' : ''}`}
                                    >
                                        {act.isUrgent && <ExclamationTriangleIcon className="h-4 w-4 text-red-400 mr-1 flex-shrink-0" />}
                                        <span className="truncate">{patientMap.get(act.patientId)}</span>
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

export default CareCalendar;
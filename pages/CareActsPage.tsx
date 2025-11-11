import React, { useState, useMemo } from 'react';
import { CareAct, Patient, Nurse } from '../types';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import CareActForm from '../components/CareActForm';
import { v4 as uuidv4 } from 'uuid';
import { PlusIcon, PencilSquareIcon, TrashIcon, CalendarDaysIcon, ViewColumnsIcon, ExclamationTriangleIcon, PrinterIcon } from '@heroicons/react/24/outline';
import CareCalendar from '../components/CareCalendar';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
// FIX: Changed jspdf-autotable import to use the functional approach, which avoids module augmentation issues.
import autoTable from 'jspdf-autotable';

// The original module augmentation was removed as it was causing a TypeScript error.
// The functional usage of `autoTable` is now used instead.

interface CareActsPageProps {
    careActs: CareAct[];
    setCareActs: React.Dispatch<React.SetStateAction<CareAct[]>>;
    patients: Patient[];
    nurses: Nurse[];
    settings: { currency: string };
}

const CareActsPage: React.FC<CareActsPageProps> = ({ careActs, setCareActs, patients, nurses, settings }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCareAct, setSelectedCareAct] = useState<CareAct | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [careActToDelete, setCareActToDelete] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

    const patientMap = useMemo(() => new Map(patients.map(p => [p.id, p.fullName])), [patients]);
    const nurseMap = useMemo(() => new Map(nurses.map(n => [n.id, n.fullName])), [nurses]);

    const nurseActivityData = useMemo(() => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const actsInLast30Days = careActs.filter(act => new Date(act.date) >= thirtyDaysAgo);

        const actsByNurse = actsInLast30Days.reduce((acc, act) => {
            const nurseName = nurseMap.get(act.nurseId) || 'Inconnu';
            acc[nurseName] = (acc[nurseName] || 0) + 1;
            return acc;
        }, {} as { [key: string]: number });

        return Object.entries(actsByNurse).map(([name, count]) => ({
            name,
            'Actes': count,
        }));
    }, [careActs, nurseMap]);
    
    const resetFilters = () => {
        setSearchTerm('');
        setStartDate('');
        setEndDate('');
    };

    const handleAddCareAct = () => {
        setSelectedCareAct(null);
        setIsModalOpen(true);
    };

    const handleEditCareAct = (careAct: CareAct) => {
        setSelectedCareAct(careAct);
        setIsModalOpen(true);
    };

    const handleDeleteCareAct = (careActId: string) => {
        setCareActToDelete(careActId);
        setIsConfirmModalOpen(true);
    };

    const confirmDeleteCareAct = () => {
        if (careActToDelete) {
            setCareActs(careActs.filter(act => act.id !== careActToDelete));
        }
        setIsConfirmModalOpen(false);
        setCareActToDelete(null);
    };
    
    const handleSaveCareAct = (careAct: Partial<CareAct>) => {
        if (selectedCareAct) {
            setCareActs(careActs.map(act => act.id === selectedCareAct.id ? { ...act, ...careAct } as CareAct : act));
        } else {
            setCareActs([...careActs, { ...careAct, id: uuidv4() } as CareAct]);
        }
        setIsModalOpen(false);
    };

    const filteredCareActs = useMemo(() => 
        careActs.filter(act => {
            const patientName = patientMap.get(act.patientId)?.toLowerCase() || '';
            const actName = act.name.toLowerCase();
            const term = searchTerm.toLowerCase();
            
            const termMatch = patientName.includes(term) || actName.includes(term);
            if (!termMatch) return false;

            if (startDate && act.date < startDate) return false;
            if (endDate && act.date > endDate) return false;

            return true;
        }),
    [careActs, searchTerm, patientMap, startDate, endDate]);

    const handlePrint = () => {
        const doc = new jsPDF();
        const tableColumn = ["Acte", "Patient", "Infirmier(e)", "Date", "Tarif", "Urgent"];
        const tableRows: (string | number)[][] = [];

        filteredCareActs.forEach(act => {
            const actData = [
                act.name,
                patientMap.get(act.patientId) || 'N/A',
                nurseMap.get(act.nurseId) || 'N/A',
                new Date(act.date).toLocaleDateString('fr-FR'),
                `${act.tariff.toFixed(2)} ${settings.currency}`,
                act.isUrgent ? 'Oui' : 'Non'
            ];
            tableRows.push(actData);
        });

        doc.text("Liste des Actes de Soins", 14, 16);
        // FIX: Switched to functional call for jspdf-autotable.
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 20,
            theme: 'grid',
            headStyles: { fillColor: [8, 145, 178] }, // A cyan color
        });

        doc.save('liste_actes_soins.pdf');
    };

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block text-sm font-medium text-gray-400 mb-1";

    return (
         <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-cyan-300">Actes de Soins</h1>
                 <div className="flex items-center gap-4">
                    <div className="flex items-center bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                            aria-label="Vue en liste"
                            title="Vue en liste"
                        >
                            <ViewColumnsIcon className="h-5 w-5" />
                        </button>
                        <button
                            onClick={() => setViewMode('calendar')}
                             className={`p-2 rounded-md transition-colors ${viewMode === 'calendar' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                            aria-label="Vue en calendrier"
                            title="Vue en calendrier"
                        >
                            <CalendarDaysIcon className="h-5 w-5" />
                        </button>
                    </div>
                    {viewMode === 'list' && (
                        <button
                            onClick={handlePrint}
                            className="flex items-center bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                        >
                            <PrinterIcon className="h-5 w-5 mr-2" />
                            Imprimer la liste
                        </button>
                    )}
                    <button
                        onClick={handleAddCareAct}
                        className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Ajouter un Acte
                    </button>
                </div>
            </div>

            {viewMode === 'list' && (
                <div className="space-y-6">
                    <GlassCard>
                        <h2 className="text-xl font-semibold mb-4 text-cyan-400">Activité par Infirmier(ère) (30 derniers jours)</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={nurseActivityData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                                <XAxis dataKey="name" stroke="#9ca3af" tick={{ fontSize: 12 }} />
                                <YAxis stroke="#9ca3af" allowDecimals={false} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: '1px solid #4b5563' }} />
                                <Legend />
                                <Bar dataKey="Actes" fill="#0891b2" />
                            </BarChart>
                        </ResponsiveContainer>
                    </GlassCard>
                    <GlassCard>
                         <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 items-end">
                            <div className="md:col-span-2">
                                <label htmlFor="search" className={labelClass}>Rechercher</label>
                                <input
                                    id="search"
                                    type="text"
                                    placeholder="Par acte ou patient..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label htmlFor="startDate" className={labelClass}>Date de début</label>
                                <input
                                    id="startDate"
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label htmlFor="endDate" className={labelClass}>Date de fin</label>
                                <input
                                    id="endDate"
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className={inputClass}
                                    min={startDate}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end mb-4">
                            <button onClick={resetFilters} className="text-sm text-gray-400 hover:text-white transition">Réinitialiser les filtres</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="border-b-2 border-gray-700">
                                    <tr>
                                        <th className="p-3">Acte</th>
                                        <th className="p-3">Patient</th>
                                        <th className="p-3">Infirmier(e)</th>
                                        <th className="p-3">Date</th>
                                        <th className="p-3">Tarif</th>
                                        <th className="p-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCareActs.map(act => (
                                        <tr key={act.id} className={`border-b border-gray-800 transition-colors duration-150 ${act.isUrgent ? 'bg-red-900/40 hover:bg-red-800/50' : 'hover:bg-gray-800/60'}`}>
                                            <td className="p-3">
                                                <div className="flex items-center">
                                                    {act.isUrgent && <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mr-2 flex-shrink-0" title="Urgent" />}
                                                    <span className={act.isUrgent ? 'font-semibold text-white' : 'font-medium'}>{act.name}</span>
                                                </div>
                                            </td>
                                            <td className="p-3">{patientMap.get(act.patientId) || 'N/A'}</td>
                                            <td className="p-3">{nurseMap.get(act.nurseId) || 'N/A'}</td>
                                            <td className="p-3">{new Date(act.date).toLocaleDateString()}</td>
                                            <td className="p-3">{act.tariff.toFixed(2)} {settings.currency}</td>
                                            <td className="p-3 flex space-x-2">
                                                <button onClick={() => handleEditCareAct(act)} className="p-2 text-yellow-400 hover:text-yellow-300" title="Modifier"><PencilSquareIcon className="h-5 w-5"/></button>
                                                <button onClick={() => handleDeleteCareAct(act.id)} className="p-2 text-red-400 hover:text-red-300" title="Supprimer"><TrashIcon className="h-5 w-5"/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredCareActs.length === 0 && (
                                <div className="text-center py-8 text-gray-400">
                                    Aucun acte ne correspond aux critères de recherche et de filtre.
                                </div>
                            )}
                        </div>
                    </GlassCard>
                </div>
            )}

            {viewMode === 'calendar' && (
                <CareCalendar 
                    careActs={careActs}
                    patients={patients}
                    onActClick={handleEditCareAct}
                />
            )}

             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedCareAct ? "Modifier l'Acte" : "Ajouter un Acte"}>
                <CareActForm 
                    careAct={selectedCareAct} 
                    onSave={handleSaveCareAct} 
                    onCancel={() => setIsModalOpen(false)}
                    patients={patients}
                    nurses={nurses}
                />
            </Modal>
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={confirmDeleteCareAct}
                title="Supprimer l'acte de soin"
                message="Êtes-vous sûr de vouloir supprimer cet acte de soin ? Cette action est irréversible."
            />
        </div>
    );
};

export default CareActsPage;
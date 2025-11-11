import React, { useState, useMemo } from 'react';
import { Invoice, Patient, CareAct, Nurse, Settings } from '../types';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import InvoiceDetailModal from '../components/InvoiceDetailModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { v4 as uuidv4 } from 'uuid';
import { PlusIcon, EyeIcon, TrashIcon } from '@heroicons/react/24/outline';

// --- Date Utility Functions for Surcharges ---

/**
 * Computes the date of Easter Sunday for a given year using the "anonymous Gregorian algorithm".
 * @param year The year to calculate for.
 * @returns A Date object (in UTC) for Easter Sunday.
 */
function getEasterSunday(year: number): Date {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    // Month is 1-based, Date.UTC expects 0-based month.
    return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Checks if a given date is a public holiday in France.
 * @param date The date to check (should be a UTC date object).
 * @returns True if it's a public holiday, false otherwise.
 */
function isPublicHoliday(date: Date): boolean {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1; // 1-12
    const day = date.getUTCDate();

    // Fixed holidays (month-day)
    const fixedHolidays = [
        '1-1',   // New Year's Day
        '5-1',   // Labour Day
        '5-8',   // VE Day
        '7-14',  // Bastille Day
        '8-15',  // Assumption
        '11-1',  // All Saints' Day
        '11-11', // Armistice Day
        '12-25', // Christmas
    ];

    if (fixedHolidays.includes(`${month}-${day}`)) {
        return true;
    }

    // Variable holidays based on Easter
    const easterSunday = getEasterSunday(year);
    const easterMs = easterSunday.getTime();
    const checkDateMs = date.getTime();
    const msInDay = 24 * 60 * 60 * 1000;

    const variableHolidaysMs = [
        easterMs + 1 * msInDay,  // Easter Monday
        easterMs + 39 * msInDay, // Ascension Day
        easterMs + 50 * msInDay, // Whit Monday
    ];

    return variableHolidaysMs.includes(checkDateMs);
}


interface BillingPageProps {
    invoices: Invoice[];
    setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
    patients: Patient[];
    careActs: CareAct[];
    nurses: Nurse[];
    settings: Settings;
}

// Simplified Invoice Form Component
interface InvoiceFormProps {
    onSave: (invoice: Invoice) => void;
    onCancel: () => void;
    patients: Patient[];
    careActs: CareAct[];
    invoices: Invoice[];
    nurses: Nurse[];
    settings: Settings;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ onSave, onCancel, patients, careActs, invoices, nurses, settings }) => {
    const [patientId, setPatientId] = useState<string>(patients[0]?.id || '');
    const [selectedActIds, setSelectedActIds] = useState<string[]>([]);
    
    const uninvoicedActs = useMemo(() => {
        const invoicedActIds = new Set(invoices.flatMap(inv => inv.careActIds));
        return careActs.filter(act => act.patientId === patientId && !invoicedActIds.has(act.id));
    }, [patientId, careActs, invoices]);

    const handleActToggle = (actId: string) => {
        setSelectedActIds(prev => 
            prev.includes(actId) ? prev.filter(id => id !== actId) : [...prev, actId]
        );
    };

    const handleSubmit = () => {
        const actsToInvoice = careActs.filter(act => selectedActIds.includes(act.id));
        if (actsToInvoice.length === 0) {
            alert("Veuillez sélectionner au moins un acte.");
            return;
        }

        const subtotal = actsToInvoice.reduce((sum, act) => sum + act.tariff, 0);
        
        let totalNightSurcharge = 0;
        let totalHolidaySurcharge = 0;

        actsToInvoice.forEach(act => {
            const [y, m, d] = act.date.split('-').map(Number);
            const actDate = new Date(Date.UTC(y, m - 1, d));

            // Night surcharge: applied if the act is marked as urgent.
            // This is an interpretation as time of day is not available in the data model.
            if (act.isUrgent) {
                totalNightSurcharge += act.tariff * (settings.nightSurchargeRate / 100);
            }

            // Holiday/Sunday surcharge
            const dayOfWeek = actDate.getUTCDay(); // 0 is Sunday
            const isSunday = dayOfWeek === 0;
            if (isSunday || isPublicHoliday(actDate)) {
                 totalHolidaySurcharge += act.tariff * (settings.holidaySurchargeRate / 100);
            }
        });
        
        // Travel surcharge: a fixed amount for each unique day of care.
        const uniqueDates = new Set(actsToInvoice.map(act => act.date));
        const travelSurcharge = uniqueDates.size * settings.travelSurchargeRate;
        
        const total = subtotal + totalNightSurcharge + totalHolidaySurcharge + travelSurcharge;

        const newInvoice: Omit<Invoice, 'id'> = {
            invoiceDate: new Date().toISOString().split('T')[0],
            patientId,
            nurseId: actsToInvoice[0].nurseId, // Assumption: all acts in one invoice are by the same nurse.
            careActIds: selectedActIds,
            subtotal,
            nightSurcharge: totalNightSurcharge,
            holidaySurcharge: totalHolidaySurcharge,
            travelSurcharge,
            total
        };

        onSave(newInvoice as Invoice);
    };

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <div className="space-y-4">
            <div>
                <label htmlFor="patient" className={labelClass}>Sélectionner un patient</label>
                <select id="patient" value={patientId} onChange={e => { setPatientId(e.target.value); setSelectedActIds([]); }} className={inputClass}>
                    <option value="">-- Choisissez un patient --</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </select>
            </div>
            
            {patientId && (
                <div>
                    <label className={labelClass}>Actes non facturés pour ce patient</label>
                    <div className="max-h-60 overflow-y-auto p-2 border border-gray-600 rounded-md space-y-2">
                        {uninvoicedActs.length > 0 ? uninvoicedActs.map(act => (
                            <div key={act.id} className="flex items-center bg-gray-700 p-2 rounded">
                                <input 
                                    type="checkbox" 
                                    id={`act-${act.id}`}
                                    checked={selectedActIds.includes(act.id)}
                                    onChange={() => handleActToggle(act.id)}
                                    className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                                />
                                <label htmlFor={`act-${act.id}`} className="ml-3 text-sm text-gray-200 flex-grow">{act.name} - {new Date(act.date).toLocaleDateString()}</label>
                                <span className="text-sm font-semibold">{act.tariff.toFixed(2)} {settings.currency}</span>
                            </div>
                        )) : <p className="text-gray-400">Aucun acte à facturer pour ce patient.</p>}
                    </div>
                </div>
            )}

            <div className="flex justify-end space-x-4 mt-6">
                <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg">Annuler</button>
                <button type="button" onClick={handleSubmit} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg">Créer la Facture</button>
            </div>
        </div>
    );
};


const BillingPage: React.FC<BillingPageProps> = ({ invoices, setInvoices, patients, careActs, nurses, settings }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null);

    const patientMap = useMemo(() => new Map(patients.map(p => [p.id, p])), [patients]);
    const nurseMap = useMemo(() => new Map(nurses.map(n => [n.id, n])), [nurses]);

    const handleCreateInvoice = () => {
        setSelectedInvoice(null);
        setIsCreateModalOpen(true);
    };
    
    const handleViewDetails = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setIsDetailModalOpen(true);
    };

    const handleDeleteInvoice = (invoiceId: string) => {
        setInvoiceToDelete(invoiceId);
        setIsConfirmModalOpen(true);
    };

    const confirmDeleteInvoice = () => {
        if (invoiceToDelete) {
            setInvoices(invoices.filter(inv => inv.id !== invoiceToDelete));
        }
        setIsConfirmModalOpen(false);
        setInvoiceToDelete(null);
    };

    const handleSaveInvoice = (invoice: Invoice) => {
        if (selectedInvoice) {
            setInvoices(invoices.map(i => i.id === invoice.id ? invoice : i));
        } else {
            setInvoices([...invoices, { ...invoice, id: uuidv4() }]);
        }
        setIsCreateModalOpen(false);
    };

    const filteredInvoices = useMemo(() =>
        invoices.filter(invoice => {
            const patient = patientMap.get(invoice.patientId);
            return patient?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || invoice.id.toLowerCase().includes(searchTerm.toLowerCase());
        }),
        [invoices, searchTerm, patientMap]
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-cyan-300">Facturation</h1>
                <button
                    onClick={handleCreateInvoice}
                    className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Créer une Facture
                </button>
            </div>

            <GlassCard>
                 <input
                    type="text"
                    placeholder="Rechercher par patient ou N° de facture..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full mb-4 p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-gray-700">
                            <tr>
                                <th className="p-3">N° Facture</th>
                                <th className="p-3">Patient</th>
                                <th className="p-3">Date</th>
                                <th className="p-3">Total</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.map(invoice => (
                                <tr key={invoice.id} className="border-b border-gray-800 hover:bg-gray-800">
                                    <td className="p-3 font-mono text-sm">{invoice.id.substring(0, 8)}...</td>
                                    <td className="p-3 font-medium">{patientMap.get(invoice.patientId)?.fullName || 'N/A'}</td>
                                    <td className="p-3">{new Date(invoice.invoiceDate).toLocaleDateString()}</td>
                                    <td className="p-3 font-semibold">{invoice.total.toFixed(2)} {settings.currency}</td>
                                    <td className="p-3 flex space-x-2">
                                        <button onClick={() => handleViewDetails(invoice)} className="p-2 text-blue-400 hover:text-blue-300"><EyeIcon className="h-5 w-5"/></button>
                                        <button onClick={() => handleDeleteInvoice(invoice.id)} className="p-2 text-red-400 hover:text-red-300"><TrashIcon className="h-5 w-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
            
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Créer une Facture">
                <InvoiceForm 
                    onSave={handleSaveInvoice} 
                    onCancel={() => setIsCreateModalOpen(false)} 
                    patients={patients}
                    careActs={careActs}
                    invoices={invoices}
                    nurses={nurses}
                    settings={settings}
                />
            </Modal>
            
            {selectedInvoice && patientMap.get(selectedInvoice.patientId) && nurseMap.get(selectedInvoice.nurseId) && (
                <InvoiceDetailModal 
                    isOpen={isDetailModalOpen} 
                    onClose={() => setIsDetailModalOpen(false)}
                    invoice={selectedInvoice}
                    patient={patientMap.get(selectedInvoice.patientId)!}
                    nurse={nurseMap.get(selectedInvoice.nurseId)!}
                    careActs={careActs.filter(act => selectedInvoice.careActIds.includes(act.id))}
                    settings={settings}
                />
            )}
            
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => {
                    setIsConfirmModalOpen(false);
                    setInvoiceToDelete(null);
                }}
                onConfirm={confirmDeleteInvoice}
                title="Supprimer la facture"
                message="Veuillez confirmer la suppression de cette facture. Attention, cette action est définitive et irréversible."
            />
        </div>
    );
};

export default BillingPage;
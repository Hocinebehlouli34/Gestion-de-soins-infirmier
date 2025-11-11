
import React, { useState, useMemo } from 'react';
import { Patient, Page } from '../types';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import PatientForm from '../components/PatientForm';
import ConfirmationModal from '../components/ConfirmationModal';
import { v4 as uuidv4 } from 'uuid';
import { GENDERS, BLOOD_GROUPS } from '../constants';
import { PlusIcon, PencilSquareIcon, TrashIcon, IdentificationIcon, EyeIcon, AdjustmentsHorizontalIcon, XMarkIcon, ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

interface PatientsListPageProps {
    patients: Patient[];
    setPatients: React.Dispatch<React.SetStateAction<Patient[]>>;
    setCurrentPage: (page: Page) => void;
}

const PatientsListPage: React.FC<PatientsListPageProps> = ({ patients, setPatients, setCurrentPage }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [patientToDelete, setPatientToDelete] = useState<string | null>(null);
    
    // State for advanced filtering and sorting
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    const [filters, setFilters] = useState({
        gender: 'All',
        minAge: '',
        maxAge: '',
        bloodGroup: 'All',
        medicalHistory: '',
    });
    const [sortConfig, setSortConfig] = useState<{ key: keyof Patient | 'age'; direction: 'ascending' | 'descending' } | null>({ key: 'fullName', direction: 'ascending' });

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

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const resetFilters = () => {
        setFilters({
            gender: 'All',
            minAge: '',
            maxAge: '',
            bloodGroup: 'All',
            medicalHistory: '',
        });
        setSearchTerm('');
    };
    
    const requestSort = (key: keyof Patient | 'age') => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const filteredAndSortedPatients = useMemo(() => {
        let processablePatients = [...patients];

        // Filtering
        processablePatients = processablePatients.filter(patient => {
            if (searchTerm && !patient.fullName.toLowerCase().includes(searchTerm.toLowerCase())) return false;
            if (filters.gender !== 'All' && patient.gender !== filters.gender) return false;
            
            const age = calculateAge(patient.dob);
            const minAge = filters.minAge ? parseInt(filters.minAge, 10) : null;
            const maxAge = filters.maxAge ? parseInt(filters.maxAge, 10) : null;
            if (minAge !== null && age < minAge) return false;
            if (maxAge !== null && age > maxAge) return false;

            if (filters.bloodGroup !== 'All' && patient.bloodGroup !== filters.bloodGroup) return false;
            if (filters.medicalHistory && !patient.medicalHistory.toLowerCase().includes(filters.medicalHistory.toLowerCase())) return false;

            return true;
        });
        
        // Sorting
        if (sortConfig !== null) {
            processablePatients.sort((a, b) => {
                let aValue: string | number, bValue: string | number;

                if (sortConfig.key === 'age') {
                    aValue = calculateAge(a.dob);
                    bValue = calculateAge(b.dob);
                } else {
                    aValue = a[sortConfig.key as keyof Patient] as string | number;
                    bValue = b[sortConfig.key as keyof Patient] as string | number;
                }
                
                if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }

        return processablePatients;
    }, [patients, searchTerm, filters, sortConfig]);


    const handleAddPatient = () => {
        setSelectedPatient(null);
        setIsModalOpen(true);
    };

    const handleEditPatient = (patient: Patient) => {
        setSelectedPatient(patient);
        setIsModalOpen(true);
    };

    const handleDeletePatient = (patientId: string) => {
        setPatientToDelete(patientId);
        setIsConfirmModalOpen(true);
    };

    const confirmDeletePatient = () => {
        if (patientToDelete) {
            setPatients(patients.filter(p => p.id !== patientToDelete));
        }
        setIsConfirmModalOpen(false);
        setPatientToDelete(null);
    };

    const handleSavePatient = (patient: Patient) => {
        if (selectedPatient) {
            setPatients(patients.map(p => p.id === patient.id ? patient : p));
        } else {
            setPatients([...patients, { ...patient, id: uuidv4() }]);
        }
        setIsModalOpen(false);
    };

    const handleViewDetails = (patientId: string) => {
        localStorage.setItem('gsl_selected_patient_id', patientId);
        setCurrentPage('patientDetail');
    }
    
    const handleViewCard = (patientId: string) => {
        localStorage.setItem('gsl_selected_patient_id', patientId);
        setCurrentPage('patientCard');
    }
    
    const SortableHeader = ({ label, sortKey }: { label: string, sortKey: keyof Patient | 'age' }) => (
        <th className="p-3">
            <button onClick={() => requestSort(sortKey)} className="flex items-center gap-2 hover:text-cyan-300 transition-colors">
                {label}
                {sortConfig?.key === sortKey ? (
                    sortConfig.direction === 'ascending' ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />
                ) : <div className="h-4 w-4"></div>}
            </button>
        </th>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-cyan-300">Liste des Patients</h1>
                <button
                    onClick={handleAddPatient}
                    className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Ajouter un Patient
                </button>
            </div>

            <GlassCard className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <input
                        type="text"
                        placeholder="Rechercher un patient par nom..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                     <button
                        onClick={() => setIsFilterVisible(!isFilterVisible)}
                        className="flex items-center justify-center bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                    >
                        <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2" />
                        {isFilterVisible ? 'Cacher les filtres' : 'Filtres avancés'}
                    </button>
                </div>
            </GlassCard>
            
            {isFilterVisible && (
                <div className="animate-slide-in-down">
                <GlassCard>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Sexe</label>
                            <select name="gender" value={filters.gender} onChange={handleFilterChange} className="w-full p-2 rounded-md bg-gray-700 border-gray-600">
                                <option value="All">Tous</option>
                                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Âge Min</label>
                            <input type="number" name="minAge" value={filters.minAge} onChange={handleFilterChange} className="w-full p-2 rounded-md bg-gray-700 border-gray-600" placeholder="Ex: 30" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Âge Max</label>
                            <input type="number" name="maxAge" value={filters.maxAge} onChange={handleFilterChange} className="w-full p-2 rounded-md bg-gray-700 border-gray-600" placeholder="Ex: 65" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Groupe Sanguin</label>
                             <select name="bloodGroup" value={filters.bloodGroup} onChange={handleFilterChange} className="w-full p-2 rounded-md bg-gray-700 border-gray-600">
                                <option value="All">Tous</option>
                                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Antécédents</label>
                            <input type="text" name="medicalHistory" value={filters.medicalHistory} onChange={handleFilterChange} className="w-full p-2 rounded-md bg-gray-700 border-gray-600" placeholder="Diabète..." />
                        </div>
                    </div>
                     <div className="flex justify-end mt-4">
                        <button onClick={resetFilters} className="text-gray-400 hover:text-white transition">Réinitialiser les filtres</button>
                    </div>
                </GlassCard>
                </div>
            )}

            <GlassCard>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-gray-700">
                            <tr>
                                <SortableHeader label="Nom complet" sortKey="fullName" />
                                <SortableHeader label="Sexe" sortKey="gender" />
                                <SortableHeader label="Age" sortKey="age" />
                                <th className="p-3">Téléphone</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAndSortedPatients.map(patient => (
                                <tr key={patient.id} className="border-b border-gray-800 hover:bg-gray-800 bg-opacity-50">
                                    <td className="p-3 font-medium">{patient.fullName}</td>
                                    <td className="p-3">{patient.gender}</td>
                                    <td className="p-3">{calculateAge(patient.dob)}</td>
                                    <td className="p-3">{patient.phone}</td>
                                    <td className="p-3 flex space-x-2">
                                        <button onClick={() => handleViewDetails(patient.id)} className="p-2 text-blue-400 hover:text-blue-300"><EyeIcon className="h-5 w-5"/></button>
                                        <button onClick={() => handleViewCard(patient.id)} className="p-2 text-purple-400 hover:text-purple-300"><IdentificationIcon className="h-5 w-5"/></button>
                                        <button onClick={() => handleEditPatient(patient)} className="p-2 text-yellow-400 hover:text-yellow-300"><PencilSquareIcon className="h-5 w-5"/></button>
                                        <button onClick={() => handleDeletePatient(patient.id)} className="p-2 text-red-400 hover:text-red-300"><TrashIcon className="h-5 w-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredAndSortedPatients.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                            Aucun patient ne correspond aux critères de recherche et de filtre.
                        </div>
                    )}
                </div>
            </GlassCard>
            
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedPatient ? 'Modifier Patient' : 'Ajouter Patient'}>
                <PatientForm patient={selectedPatient} onSave={handleSavePatient} onCancel={() => setIsModalOpen(false)} />
            </Modal>
            
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={confirmDeletePatient}
                title="Supprimer le patient"
                message="Êtes-vous sûr de vouloir supprimer ce patient ? Cette action est irréversible."
            />
        </div>
    );
};

export default PatientsListPage;
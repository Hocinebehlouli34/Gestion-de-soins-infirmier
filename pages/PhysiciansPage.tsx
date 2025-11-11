
import React, { useState } from 'react';
import { Physician } from '../types';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { v4 as uuidv4 } from 'uuid';
import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';

interface PhysicianFormProps {
    physician: Physician | null;
    onSave: (physician: Physician) => void;
    onCancel: () => void;
}

const PhysicianForm: React.FC<PhysicianFormProps> = ({ physician, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Physician>({
        id: '',
        fullName: '',
        specialty: '',
        email: '',
        phone: '',
    });

    React.useEffect(() => {
        if (physician) {
            setFormData(physician);
        }
    }, [physician]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };
    
    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div>
                <label htmlFor="fullName" className={labelClass}>Nom complet</label>
                <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className={inputClass} required />
            </div>
             <div>
                <label htmlFor="specialty" className={labelClass}>Spécialité</label>
                <input type="text" name="specialty" value={formData.specialty} onChange={handleChange} className={inputClass} required />
            </div>
             <div>
                <label htmlFor="email" className={labelClass}>Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClass} required />
            </div>
             <div>
                <label htmlFor="phone" className={labelClass}>Téléphone</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputClass} required />
            </div>
            <div className="flex justify-end space-x-4 mt-6">
                <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Annuler</button>
                <button type="submit" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Enregistrer</button>
            </div>
        </form>
    );
};


interface PhysiciansPageProps {
    physicians: Physician[];
    setPhysicians: React.Dispatch<React.SetStateAction<Physician[]>>;
}

const PhysiciansPage: React.FC<PhysiciansPageProps> = ({ physicians, setPhysicians }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPhysician, setSelectedPhysician] = useState<Physician | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [physicianToDelete, setPhysicianToDelete] = useState<string | null>(null);

    const handleAddPhysician = () => {
        setSelectedPhysician(null);
        setIsModalOpen(true);
    };

    const handleEditPhysician = (physician: Physician) => {
        setSelectedPhysician(physician);
        setIsModalOpen(true);
    };

    const handleDeletePhysician = (physicianId: string) => {
        setPhysicianToDelete(physicianId);
        setIsConfirmModalOpen(true);
    };
    
    const confirmDeletePhysician = () => {
        if (physicianToDelete) {
            setPhysicians(physicians.filter(p => p.id !== physicianToDelete));
        }
        setIsConfirmModalOpen(false);
        setPhysicianToDelete(null);
    };

    const handleSavePhysician = (physician: Physician) => {
        if (selectedPhysician) {
            setPhysicians(physicians.map(p => p.id === physician.id ? physician : p));
        } else {
            setPhysicians([...physicians, { ...physician, id: uuidv4() }]);
        }
        setIsModalOpen(false);
    };

    return (
         <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-cyan-300">Liste des Médecins</h1>
                <button
                    onClick={handleAddPhysician}
                    className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Ajouter un Médecin
                </button>
            </div>

            <GlassCard>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-gray-700">
                            <tr>
                                <th className="p-3">Nom</th>
                                <th className="p-3">Spécialité</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Téléphone</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {physicians.map(physician => (
                                <tr key={physician.id} className="border-b border-gray-800 hover:bg-gray-800">
                                    <td className="p-3 font-medium">{physician.fullName}</td>
                                    <td className="p-3">{physician.specialty}</td>
                                    <td className="p-3">{physician.email}</td>
                                    <td className="p-3">{physician.phone}</td>
                                    <td className="p-3 flex space-x-2">
                                        <button onClick={() => handleEditPhysician(physician)} className="p-2 text-yellow-400 hover:text-yellow-300"><PencilSquareIcon className="h-5 w-5"/></button>
                                        <button onClick={() => handleDeletePhysician(physician.id)} className="p-2 text-red-400 hover:text-red-300"><TrashIcon className="h-5 w-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </GlassCard>

             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedPhysician ? 'Modifier Médecin' : 'Ajouter Médecin'}>
                <PhysicianForm physician={selectedPhysician} onSave={handleSavePhysician} onCancel={() => setIsModalOpen(false)} />
            </Modal>
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={confirmDeletePhysician}
                title="Supprimer le médecin"
                message="Êtes-vous sûr de vouloir supprimer ce médecin ? Cette action est irréversible."
            />
        </div>
    );
};

export default PhysiciansPage;

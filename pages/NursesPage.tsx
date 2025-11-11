
import React, { useState } from 'react';
import { Nurse } from '../types';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { v4 as uuidv4 } from 'uuid';
import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';

interface NurseFormProps {
    nurse: Nurse | null;
    onSave: (nurse: Nurse) => void;
    onCancel: () => void;
}

const NurseForm: React.FC<NurseFormProps> = ({ nurse, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Nurse>({
        id: '',
        fullName: '',
        grade: '',
        email: '',
        phone: '',
        photoUrl: `https://picsum.photos/seed/${Date.now()}/200`,
    });

    React.useEffect(() => {
        if (nurse) {
            setFormData(nurse);
        }
    }, [nurse]);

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
                <label htmlFor="grade" className={labelClass}>Grade</label>
                <input type="text" name="grade" value={formData.grade} onChange={handleChange} className={inputClass} required />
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


interface NursesPageProps {
    nurses: Nurse[];
    setNurses: React.Dispatch<React.SetStateAction<Nurse[]>>;
}

const NursesPage: React.FC<NursesPageProps> = ({ nurses, setNurses }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedNurse, setSelectedNurse] = useState<Nurse | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [nurseToDelete, setNurseToDelete] = useState<string | null>(null);

    const handleAddNurse = () => {
        setSelectedNurse(null);
        setIsModalOpen(true);
    };

    const handleEditNurse = (nurse: Nurse) => {
        setSelectedNurse(nurse);
        setIsModalOpen(true);
    };

    const handleDeleteNurse = (nurseId: string) => {
        setNurseToDelete(nurseId);
        setIsConfirmModalOpen(true);
    };

    const confirmDeleteNurse = () => {
        if (nurseToDelete) {
            setNurses(nurses.filter(n => n.id !== nurseToDelete));
        }
        setIsConfirmModalOpen(false);
        setNurseToDelete(null);
    };
    
    const handleSaveNurse = (nurse: Nurse) => {
        if (selectedNurse) {
            setNurses(nurses.map(n => n.id === nurse.id ? nurse : n));
        } else {
            setNurses([...nurses, { ...nurse, id: uuidv4() }]);
        }
        setIsModalOpen(false);
    };

    return (
         <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-cyan-300">Liste des Infirmiers</h1>
                <button
                    onClick={handleAddNurse}
                    className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Ajouter un Infirmier
                </button>
            </div>

            <GlassCard>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {nurses.map(nurse => (
                        <div key={nurse.id} className="bg-gray-900 bg-opacity-75 p-4 rounded-lg border border-gray-700 flex flex-col items-center text-center">
                            <img src={nurse.photoUrl} alt={nurse.fullName} className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-cyan-500"/>
                            <h3 className="text-xl font-semibold">{nurse.fullName}</h3>
                            <p className="text-cyan-400">{nurse.grade}</p>
                            <p className="text-gray-400 text-sm mt-2">{nurse.email}</p>
                            <p className="text-gray-400 text-sm">{nurse.phone}</p>
                            <div className="mt-4 flex space-x-2">
                                <button onClick={() => handleEditNurse(nurse)} className="p-2 text-yellow-400 hover:text-yellow-300"><PencilSquareIcon className="h-5 w-5"/></button>
                                <button onClick={() => handleDeleteNurse(nurse.id)} className="p-2 text-red-400 hover:text-red-300"><TrashIcon className="h-5 w-5"/></button>
                            </div>
                        </div>
                    ))}
                </div>
            </GlassCard>

             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedNurse ? 'Modifier Infirmier' : 'Ajouter Infirmier'}>
                <NurseForm nurse={selectedNurse} onSave={handleSaveNurse} onCancel={() => setIsModalOpen(false)} />
            </Modal>

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={confirmDeleteNurse}
                title="Supprimer l'infirmier(e)"
                message="Êtes-vous sûr de vouloir supprimer cet(te) infirmier(e) ? Cette action est irréversible."
            />
        </div>
    );
};

export default NursesPage;


import React, { useState, useEffect, useRef } from 'react';
import { Patient, Gender, BloodGroup } from '../types';
import { GENDERS, BLOOD_GROUPS, COUNTRIES } from '../constants';
import { UserCircleIcon } from '@heroicons/react/24/solid';
import { CameraIcon, MapPinIcon, ArchiveBoxXMarkIcon, ArrowUturnDownIcon } from '@heroicons/react/24/outline';
import CameraCaptureModal from './CameraCaptureModal';
import { useDebounce } from '../hooks/useDebounce';

interface PatientFormProps {
    patient: Patient | null;
    onSave: (patient: Patient) => void;
    onCancel: () => void;
}

const PatientForm: React.FC<PatientFormProps> = ({ patient, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partial<Patient>>({
        fullName: '',
        gender: Gender.Male,
        dob: '',
        address: '',
        city: '',
        country: 'France',
        email: '',
        phone: '',
        insuranceNumber: '',
        bloodGroup: BloodGroup.APositive,
        photoUrl: '',
        medicalHistory: '',
        surgicalHistory: '',
        usualMedications: '',
        familyHistory: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        notificationPreferences: {
            allowEmail: true,
            allowSMS: true,
        },
    });
    const [dobError, setDobError] = useState<string | null>(null);
    const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
    const [isGeolocating, setIsGeolocating] = useState(false);
    const [geolocationError, setGeolocationError] = useState<string | null>(null);
    
    // State for address autocomplete
    const [addressSuggestions, setAddressSuggestions] = useState<any[]>([]);
    const [isAddressLoading, setIsAddressLoading] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const suggestionsRef = useRef<HTMLDivElement>(null);
    
    // --- Draft Logic ---
    const [showRestorePrompt, setShowRestorePrompt] = useState(false);
    const draftKey = patient ? `gsl_draft_patient_edit_${patient.id}` : 'gsl_draft_patient_new';
    const debouncedFormData = useDebounce(formData, 500);

    const clearDraft = () => {
        localStorage.removeItem(draftKey);
        setShowRestorePrompt(false);
    };

    useEffect(() => {
        // Auto-save logic
        const isInitialState = !Object.values(debouncedFormData).some(v => v !== '' && v !== null && (Array.isArray(v) ? v.length > 0 : true));
        if (!isInitialState) {
             if (patient && JSON.stringify(patient) === JSON.stringify(debouncedFormData)) {
                return; // Don't save if it's identical to the original patient data
            }
            localStorage.setItem(draftKey, JSON.stringify(debouncedFormData));
        }
    }, [debouncedFormData, draftKey, patient]);

    useEffect(() => {
        // Check for draft on mount and decide initial form state
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            setShowRestorePrompt(true);
        } else if (patient) {
            setFormData(patient);
        }
        setDobError(validateDob(patient?.dob));
    }, [patient, draftKey]);

    const handleRestoreDraft = () => {
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            const draftData = JSON.parse(savedDraft);
            setFormData(draftData);
            setDobError(validateDob(draftData.dob));
        }
        setShowRestorePrompt(false);
    };
    
     const handleDiscardDraft = () => {
        clearDraft();
        if (patient) {
            setFormData(patient);
        } else {
             setFormData({
                fullName: '', gender: Gender.Male, dob: '', address: '', city: '', country: 'France',
                email: '', phone: '', insuranceNumber: '', bloodGroup: BloodGroup.APositive, photoUrl: '',
                medicalHistory: '', surgicalHistory: '', usualMedications: '', familyHistory: '',
                emergencyContactName: '', emergencyContactPhone: '',
                notificationPreferences: { allowEmail: true, allowSMS: true },
            });
        }
    };
    // --- End Draft Logic ---

    const validateDob = (dob: string | undefined): string | null => {
        if (!dob) {
            return null; // Let 'required' handle empty field
        }
        const birthDate = new Date(dob);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Compare dates only

        if (birthDate > today) {
            return "La date de naissance ne peut pas être dans le futur.";
        }

        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (age > 120) {
            return "L'âge doit être inférieur à 120 ans.";
        }

        return null;
    };
    
    // Debounced effect for fetching address suggestions
    useEffect(() => {
        const address = formData.address;
        if (!address || address.length < 3) {
            setAddressSuggestions([]);
            // Do not hide suggestions immediately to allow showing "no results"
            return;
        }

        const handler = setTimeout(async () => {
            setIsAddressLoading(true);
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&addressdetails=1&accept-language=fr&limit=5`);
                const data = await response.json();
                setAddressSuggestions(data);
            } catch (error) {
                console.error("Failed to fetch address suggestions", error);
            } finally {
                setIsAddressLoading(false);
            }
        }, 500); // 500ms debounce

        return () => {
            clearTimeout(handler);
        };
    }, [formData.address]);

    // Effect for handling clicks outside the suggestions box
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (name === 'dob') {
            setDobError(validateDob(value));
        }
        if (name === 'address') {
            setShowSuggestions(true);
        }
    };
    
    const handleSuggestionClick = (suggestion: any) => {
        const { address } = suggestion;
        const street = `${address.road || ''} ${address.house_number || ''}`.trim();

        setFormData(prev => ({
            ...prev,
            address: street || suggestion.display_name.split(',')[0],
            city: address.city || address.town || address.village || '',
            country: address.country || '',
        }));
        setShowSuggestions(false);
    };

    const handlePreferenceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            notificationPreferences: {
                // Ensure notificationPreferences is not undefined
                ...(prev.notificationPreferences || { allowEmail: false, allowSMS: false }),
                [name]: checked,
            }
        }));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePhotoCapture = (imageDataUrl: string) => {
        setFormData(prev => ({ ...prev, photoUrl: imageDataUrl }));
        setIsCameraModalOpen(false);
    };

    const handleGeolocate = () => {
        if (!navigator.geolocation) {
            setGeolocationError("La géolocalisation n'est pas supportée par votre navigateur.");
            return;
        }

        setIsGeolocating(true);
        setGeolocationError(null);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    // Using OpenStreetMap's Nominatim for reverse geocoding
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=fr`);
                    if (!response.ok) {
                        throw new Error('Failed to fetch address data.');
                    }
                    const data = await response.json();
                    
                    if (data && data.address) {
                        const { road, house_number, city, town, village, postcode, country } = data.address;
                         setFormData(prev => ({
                            ...prev,
                            address: `${house_number || ''} ${road || ''}`.trim() || prev.address,
                            city: city || town || village || prev.city,
                            country: country || prev.country,
                        }));
                    } else {
                         throw new Error('Address not found for these coordinates.');
                    }
                } catch (error) {
                    console.error("Reverse geocoding error:", error);
                    setGeolocationError("Impossible de récupérer l'adresse. Veuillez la saisir manuellement.");
                } finally {
                    setIsGeolocating(false);
                }
            },
            (error) => {
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        setGeolocationError("Vous avez refusé l'accès à la géolocalisation.");
                        break;
                    case error.POSITION_UNAVAILABLE:
                        setGeolocationError("Les informations de localisation ne sont pas disponibles.");
                        break;
                    case error.TIMEOUT:
                        setGeolocationError("La demande de géolocalisation a expiré.");
                        break;
                    default:
                        setGeolocationError("Une erreur inconnue est survenue.");
                        break;
                }
                setIsGeolocating(false);
            }
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (dobError) return;
        onSave(formData as Patient);
        clearDraft();
    };

    const inputClass = "w-full p-2 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500";
    const labelClass = "block mb-1 text-sm font-medium text-gray-300";

    return (
        <>
            <form onSubmit={handleSubmit} className="space-y-4">
                {showRestorePrompt && (
                    <div className="bg-cyan-900/50 border border-cyan-700 p-3 rounded-lg mb-4 flex justify-between items-center animate-slide-in-down">
                        <p className="text-sm text-cyan-200">Un brouillon non enregistré a été trouvé.</p>
                        <div className="flex gap-2">
                            <button onClick={handleRestoreDraft} type="button" className="flex items-center text-sm bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-1 px-3 rounded-lg transition">
                                <ArrowUturnDownIcon className="h-4 w-4 mr-1" />
                                Restaurer
                            </button>
                            <button onClick={handleDiscardDraft} type="button" className="flex items-center text-sm bg-gray-600 hover:bg-gray-700 text-white font-bold py-1 px-3 rounded-lg transition">
                                <ArchiveBoxXMarkIcon className="h-4 w-4 mr-1" />
                                Ignorer
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    {/* Photo Uploader */}
                    <div className="flex-shrink-0 flex flex-col items-center">
                        {formData.photoUrl ? (
                            <img src={formData.photoUrl} alt="Patient" className="w-32 h-32 rounded-full object-cover border-4 border-gray-600" />
                        ) : (
                            <UserCircleIcon className="w-32 h-32 text-gray-600" />
                        )}
                        <div className="mt-2 flex flex-col space-y-2 w-full">
                            <label htmlFor="photo-upload" className="w-full text-center cursor-pointer bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 text-sm">
                                Uploader une photo
                            </label>
                            <input
                                id="photo-upload"
                                name="photoUrl"
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                             <button
                                type="button"
                                onClick={() => setIsCameraModalOpen(true)}
                                className="w-full flex items-center justify-center bg-cyan-800 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 text-sm"
                            >
                                <CameraIcon className="h-5 w-5 mr-2" />
                                Prendre une photo
                            </button>
                        </div>
                    </div>

                    {/* Main personal info */}
                    <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                        <div>
                            <label htmlFor="fullName" className={labelClass}>Nom complet</label>
                            <input type="text" name="fullName" value={formData.fullName || ''} onChange={handleChange} className={inputClass} required />
                        </div>
                        <div>
                            <label htmlFor="dob" className={labelClass}>Date de naissance</label>
                            <input type="date" name="dob" value={formData.dob || ''} onChange={handleChange} className={inputClass} required />
                            {dobError && <p className="text-red-400 text-sm mt-1">{dobError}</p>}
                        </div>
                        <div>
                            <label htmlFor="gender" className={labelClass}>Sexe</label>
                            <select name="gender" value={formData.gender} onChange={handleChange} className={inputClass}>
                                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="bloodGroup" className={labelClass}>Groupe Sanguin</label>
                            <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className={inputClass}>
                                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <hr className="border-gray-700" />

                <div className="pt-2">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold text-cyan-400">Coordonnées et Informations Administratives</h3>
                        <button
                            type="button"
                            onClick={handleGeolocate}
                            disabled={isGeolocating}
                            className="flex items-center text-sm bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-lg transition duration-300 disabled:opacity-50 flex-shrink-0"
                        >
                            <MapPinIcon className={`h-5 w-5 mr-2 ${isGeolocating ? 'animate-pulse' : ''}`} />
                            {isGeolocating ? 'Recherche...' : 'Remplir avec ma position'}
                        </button>
                    </div>
                    {geolocationError && <p className="text-red-400 text-sm text-right mb-2">{geolocationError}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="phone" className={labelClass}>Téléphone</label>
                        <input type="tel" name="phone" value={formData.phone || ''} onChange={handleChange} className={inputClass} required />
                    </div>
                    <div>
                        <label htmlFor="email" className={labelClass}>Email</label>
                        <input type="email" name="email" value={formData.email || ''} onChange={handleChange} className={inputClass} required />
                    </div>
                    <div className="relative">
                        <label htmlFor="address" className={labelClass}>Adresse</label>
                        <input type="text" name="address" value={formData.address || ''} onChange={handleChange} className={inputClass} autoComplete="off" />
                        {showSuggestions && (formData.address?.length || 0) > 2 && (
                            <div ref={suggestionsRef} className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                {isAddressLoading ? (
                                    <div className="p-3 text-gray-400">Recherche...</div>
                                ) : addressSuggestions.length > 0 ? (
                                    <ul>
                                        {addressSuggestions.map(suggestion => (
                                            <li key={suggestion.place_id} onClick={() => handleSuggestionClick(suggestion)} className="p-3 text-sm hover:bg-cyan-800 cursor-pointer">
                                                {suggestion.display_name}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="p-3 text-gray-400">Aucun résultat trouvé.</div>
                                )}
                            </div>
                        )}
                    </div>
                    <div>
                        <label htmlFor="city" className={labelClass}>Ville</label>
                        <input type="text" name="city" value={formData.city || ''} onChange={handleChange} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="country" className={labelClass}>Pays</label>
                        <select name="country" value={formData.country} onChange={handleChange} className={inputClass}>
                            {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="insuranceNumber" className={labelClass}>N° d'Assurance Maladie</label>
                        <input type="text" name="insuranceNumber" value={formData.insuranceNumber || ''} onChange={handleChange} className={inputClass} />
                    </div>
                </div>

                <hr className="border-gray-700" />

                <h3 className="text-lg font-semibold text-cyan-400 pt-2">Contact d'Urgence</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="emergencyContactName" className={labelClass}>Nom du contact</label>
                        <input type="text" name="emergencyContactName" value={formData.emergencyContactName || ''} onChange={handleChange} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="emergencyContactPhone" className={labelClass}>Téléphone du contact</label>
                        <input type="tel" name="emergencyContactPhone" value={formData.emergencyContactPhone || ''} onChange={handleChange} className={inputClass} />
                    </div>
                </div>

                 <hr className="border-gray-700" />

                <h3 className="text-lg font-semibold text-cyan-400 pt-2">Préférences de Notification</h3>
                <div className="flex items-center gap-8">
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="allowEmail"
                            name="allowEmail"
                            checked={formData.notificationPreferences?.allowEmail || false}
                            onChange={handlePreferenceChange}
                            className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                        />
                        <label htmlFor="allowEmail" className="ml-2 block text-sm text-gray-300">
                            Accepte les notifications par e-mail
                        </label>
                    </div>
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="allowSMS"
                            name="allowSMS"
                            checked={formData.notificationPreferences?.allowSMS || false}
                            onChange={handlePreferenceChange}
                            className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                        />
                        <label htmlFor="allowSMS" className="ml-2 block text-sm text-gray-300">
                            Accepte les notifications par SMS
                        </label>
                    </div>
                </div>


                <div className="flex justify-end space-x-4 mt-6">
                    <button type="button" onClick={() => { onCancel(); clearDraft(); }} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Annuler</button>
                    <button 
                        type="submit" 
                        disabled={!!dobError}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        Enregistrer
                    </button>
                </div>
            </form>
            <CameraCaptureModal
                isOpen={isCameraModalOpen}
                onClose={() => setIsCameraModalOpen(false)}
                onCapture={handlePhotoCapture}
            />
        </>
    );
};

export default PatientForm;
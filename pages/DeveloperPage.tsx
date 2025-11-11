import React from 'react';
import GlassCard from '../components/GlassCard';
import { PhoneIcon, GlobeAltIcon } from '@heroicons/react/24/outline';

const DeveloperPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-cyan-300">Page du Développeur</h1>
      <GlassCard>
        <div className="flex flex-col items-center text-center p-4">
            <img 
                src="https://i.pravatar.cc/150?u=devHocine" 
                alt="Developer" 
                className="w-32 h-32 rounded-full object-cover border-4 border-cyan-500 shadow-lg mb-4"
            />
            <h2 className="text-2xl font-bold text-white">BEHLOULI HOCINE</h2>
            <p className="text-gray-400 mt-4 max-w-xl">
                Cette application a été développée avec passion par un développeur indépendant. Pour toute question, suggestion ou opportunité de collaboration, n'hésitez pas à me contacter via les informations ci-dessous.
            </p>
            <div className="mt-6 border-t border-gray-700 pt-6 w-full max-w-sm space-y-4">
                 <div className="flex items-center justify-center text-lg">
                    <PhoneIcon className="h-6 w-6 mr-3 text-cyan-400" />
                    <a href="tel:+2130553056061" className="text-gray-300 hover:text-cyan-300 transition-colors">+213 0553 05 60 61</a>
                 </div>
                 <div className="flex items-center justify-center text-lg">
                    <GlobeAltIcon className="h-6 w-6 mr-3 text-cyan-400" />
                     <a 
                        href="https://www.facebook.com/hocine.behlouli.2025/" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
                    >
                        Profil Facebook
                    </a>
                 </div>
            </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default DeveloperPage;

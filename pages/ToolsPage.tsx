import React from 'react';
import { Page } from '../types';
import GlassCard from '../components/GlassCard';
import { BeakerIcon } from '@heroicons/react/24/outline';

interface ToolsPageProps {
    setCurrentPage: (page: Page) => void;
}

// FIX: Refactored the local ToolButton component to be more explicit with React.FC and a props type. This resolves a TypeScript error where the 'key' prop was being incorrectly inferred as a standard prop.
interface ToolButtonProps {
    label: string;
    page: Page;
    setCurrentPage: (page: Page) => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({ label, page, setCurrentPage }) => (
    <button onClick={() => setCurrentPage(page)} className="w-full text-left p-4 rounded-lg bg-gray-700 hover:bg-cyan-800 transition-colors duration-200 flex items-center">
        <BeakerIcon className="h-6 w-6 mr-3 text-cyan-400" />
        {label}
    </button>
);

const ToolsPage: React.FC<ToolsPageProps> = ({ setCurrentPage }) => {
    
    const tools = [
        { label: 'Calcul de débit de perfusion', page: 'tool_perfusion' },
        { label: 'Calcul de dose - Solide oral', page: 'tool_oral_solid' },
        { label: 'Calcul de dose - Liquide oral', page: 'tool_oral_liquid' },
        { label: 'Calcul de débit en µg/kg/min', page: 'tool_flow_rate_mcg' },
        { label: 'Calcul de pousse-seringue', page: 'tool_syringe_pump' },
        { label: 'Calcul de dose pour injection IV', page: 'tool_iv_injection' },
        { label: 'Calculateur d\'IMC', page: 'tool_bmi' },
        { label: 'Convertisseur de glycémie', page: 'tool_glucose_converter' },
        { label: 'Assistant d\'analyse sanguine', page: 'info_blood_test_assistant' },
    ] as const;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Outils de Calcul</h1>
            <GlassCard>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tools.map(tool => (
                        <ToolButton key={tool.page} label={tool.label} page={tool.page} setCurrentPage={setCurrentPage} />
                    ))}
                </div>
            </GlassCard>
        </div>
    );
};

export default ToolsPage;
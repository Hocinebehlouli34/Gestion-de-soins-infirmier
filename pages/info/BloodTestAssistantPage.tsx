
import React, { useState } from 'react';
import GlassCard from '../../components/GlassCard';
import { GoogleGenAI } from '@google/genai';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const BloodTestAssistantPage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            setError("Veuillez entrer un terme de recherche.");
            return;
        }
        
        if (!process.env.API_KEY) {
            setError("La clé API n'est pas configurée. Veuillez contacter le développeur.");
            return;
        }

        setIsLoading(true);
        setResult('');
        setError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const model = 'gemini-2.5-pro';
            const prompt = `En tant qu'assistant pour infirmier(e), explique clairement et simplement le marqueur sanguin suivant : "${searchTerm}". 
            Incluis les points suivants sous forme de liste à puces :
            - À quoi ça sert / Qu'est-ce que ça mesure ?
            - Quelles sont les valeurs normales (en précisant les unités communes) ?
            - Quelles pourraient être les causes d'une valeur élevée ?
            - Quelles pourraient être les causes d'une valeur basse ?
            - Y a-t-il des considérations spéciales pour le prélèvement ?
            
            IMPORTANT: Commence ta réponse par un titre "### ${searchTerm.toUpperCase()}" et termine par une note de bas de page en italique indiquant que ces informations sont à titre indicatif et ne remplacent pas un avis médical.
            Utilise le format Markdown.`;
            
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    thinkingConfig: { thinkingBudget: 32768 }
                }
            });

            setResult(response.text);

        } catch (e: any) {
            console.error(e);
            setError("Une erreur est survenue lors de la communication avec l'IA. Veuillez réessayer.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderMarkdown = (text: string) => {
        return text
            .replace(/### (.*)/g, '<h3 class="text-xl font-bold text-cyan-400 mb-3">$1</h3>')
            .replace(/-\s(.*?)\n/g, '<li class="ml-4">$1</li>')
            .replace(/-\s(.*?)$/g, '<li class="ml-4">$1</li>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-cyan-300">Assistant d'Analyse Sanguine (IA)</h1>
            <GlassCard>
                <p className="text-gray-400 mb-4">
                    Entrez le nom d'un marqueur sanguin (ex: "Créatinine", "Hémoglobine", "CRP") pour obtenir des informations générales. Ce module utilise un modèle d'IA avancé pour des réponses plus détaillées.
                </p>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder="Ex: Hémoglobine glyquée"
                        className="w-full p-3 rounded-md bg-gray-900 bg-opacity-75 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSearch}
                        disabled={isLoading}
                        className="flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
                        {isLoading ? 'Recherche...' : 'Rechercher'}
                    </button>
                </div>
            </GlassCard>

            {error && (
                <GlassCard className="border-l-4 border-red-500">
                    <p className="text-red-400">{error}</p>
                </GlassCard>
            )}

            {isLoading && (
                 <GlassCard>
                    <div className="flex justify-center items-center p-8">
                         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
                         <p className="ml-4 text-gray-300">L'IA réfléchit à votre question complexe...</p>
                    </div>
                </GlassCard>
            )}

            {result && (
                <GlassCard>
                    <div className="prose prose-invert max-w-none text-gray-300" dangerouslySetInnerHTML={{ __html: renderMarkdown(result) }} />
                </GlassCard>
            )}
        </div>
    );
};

export default BloodTestAssistantPage;

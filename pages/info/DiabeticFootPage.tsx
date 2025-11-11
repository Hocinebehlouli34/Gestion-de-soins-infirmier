
import React from 'react';
import GlassCard from '../../components/GlassCard';

const DiabeticFootPage: React.FC = () => {
  return (
    <GlassCard>
      <h1 className="text-3xl font-bold text-cyan-300 mb-4">Soins du Pied Diabétique</h1>
      <div className="space-y-4 text-gray-300">
        <p>Les soins des pieds chez les personnes diabétiques sont cruciaux pour prévenir les complications graves. Voici un guide des bonnes pratiques.</p>
        
        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Inspection Quotidienne</h2>
        <ul className="list-disc list-inside ml-4">
          <li>Inspectez vos pieds tous les jours, y compris entre les orteils. Utilisez un miroir si nécessaire.</li>
          <li>Recherchez coupures, ampoules, rougeurs, gonflements ou problèmes d'ongles.</li>
        </ul>

        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Hygiène</h2>
        <ul className="list-disc list-inside ml-4">
          <li>Lavez vos pieds tous les jours à l'eau tiède.</li>
          <li>Séchez-les délicatement, surtout entre les orteils.</li>
          <li>Appliquez une lotion hydratante sur le dessus et le dessous, mais pas entre les orteils.</li>
        </ul>
        
        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Soins des Ongles</h2>
        <ul className="list-disc list-inside ml-4">
          <li>Coupez vos ongles droits et limez doucement les bords.</li>
          <li>Évitez de couper les coins trop courts pour prévenir les ongles incarnés.</li>
        </ul>

        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Chaussures et Chaussettes</h2>
         <ul className="list-disc list-inside ml-4">
          <li>Portez toujours des chaussures et des chaussettes. Ne marchez jamais pieds nus.</li>
          <li>Portez des chaussures confortables qui vous vont bien.</li>
          <li>Vérifiez l'intérieur de vos chaussures avant de les enfiler.</li>
        </ul>
      </div>
    </GlassCard>
  );
};

export default DiabeticFootPage;

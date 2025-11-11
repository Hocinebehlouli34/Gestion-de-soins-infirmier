
import React from 'react';
import GlassCard from '../../components/GlassCard';

const HemorrhagePage: React.FC = () => {
  return (
    <GlassCard>
      <h1 className="text-3xl font-bold text-cyan-300 mb-4">Conduite à Tenir en Cas d'Hémorragie</h1>
      <div className="space-y-4 text-gray-300">
        <p>Une hémorragie externe non contrôlée peut être mortelle. Il est vital d'agir rapidement et efficacement.</p>
        
        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Étapes Immédiates</h2>
        <ol className="list-decimal list-inside ml-4 space-y-2">
          <li><strong>Alerter les secours :</strong> Appelez immédiatement les services d'urgence (15, 112).</li>
          <li><strong>Protéger :</strong> Assurez-vous que la zone est sûre pour vous et la victime. Utilisez des gants si possible.</li>
          <li><strong>Allonger la victime :</strong> Allongez la personne pour éviter qu'elle ne tombe et pour faciliter la circulation sanguine vers le cerveau.</li>
          <li><strong>Compression manuelle :</strong> Appuyez fermement et directement sur la plaie avec un tissu propre (ou vos mains si rien d'autre n'est disponible). Maintenez une pression constante.</li>
          <li><strong>Pansement compressif :</strong> Si disponible, appliquez un pansement compressif sur la plaie tout en maintenant la pression.</li>
          <li><strong>Surélever le membre :</strong> Si la blessure est sur un bras ou une jambe, surélevez le membre au-dessus du niveau du cœur, si cela ne cause pas de douleur supplémentaire.</li>
          <li><strong>Garrot (en dernier recours) :</strong> Le garrot ne doit être utilisé que si la compression directe est inefficace et que la vie de la personne est en danger. Il doit être posé par une personne formée.</li>
        </ol>

        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Signes de Gravité</h2>
        <ul className="list-disc list-inside ml-4">
            <li>Saignement en jet ou qui imbibe rapidement plusieurs pansements.</li>
            <li>Pâleur, sueurs, soif intense, anxiété.</li>
            <li>Perte de connaissance.</li>
        </ul>
      </div>
    </GlassCard>
  );
};

export default HemorrhagePage;

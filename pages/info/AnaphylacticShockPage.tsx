
import React from 'react';
import GlassCard from '../../components/GlassCard';

const AnaphylacticShockPage: React.FC = () => {
  return (
    <GlassCard>
      <h1 className="text-3xl font-bold text-cyan-300 mb-4">Conduite à Tenir en Cas de Choc Anaphylactique</h1>
      <div className="space-y-4 text-gray-300">
        <p>Le choc anaphylactique est une réaction allergique sévère et rapide qui peut être mortelle. Reconnaître les signes et agir vite est essentiel.</p>
        
        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Signes et Symptômes</h2>
        <p>Les symptômes peuvent apparaître en quelques minutes et incluent :</p>
        <ul className="list-disc list-inside ml-4">
          <li><strong>Respiratoires :</strong> Difficulté à respirer, toux, sifflements, gonflement de la gorge.</li>
          <li><strong>Cutanés :</strong> Urticaire, démangeaisons, rougeurs, gonflement du visage, des lèvres ou des yeux.</li>
          <li><strong>Cardiovasculaires :</strong> Chute de tension, pouls rapide et faible, pâleur, vertiges, perte de connaissance.</li>
          <li><strong>Digestifs :</strong> Nausées, vomissements, crampes abdominales, diarrhée.</li>
        </ul>

        <h2 className="text-xl font-semibold text-cyan-400 mt-6">Procédure d'Urgence</h2>
        <ol className="list-decimal list-inside ml-4 space-y-2">
          <li><strong>Alerter immédiatement :</strong> Appelez les services d'urgence (15 ou 112) même si les symptômes semblent s'améliorer.</li>
          <li><strong>Injecter de l'adrénaline :</strong> Si la personne possède un auto-injecteur d'adrénaline (type EpiPen®, Anapen®), administrez-le immédiatement dans la face externe de la cuisse.</li>
          <li><strong>Position de la victime :</strong>
            <ul className="list-disc list-inside ml-8">
                <li>Si la personne a des difficultés à respirer, aidez-la à s'asseoir.</li>
                <li>Si elle se sent faible ou étourdie, allongez-la sur le dos avec les jambes surélevées.</li>
                <li>En cas de vomissements, mettez-la en position latérale de sécurité (PLS).</li>
            </ul>
          </li>
          <li><strong>Rassurer :</strong> Restez avec la personne et essayez de la calmer jusqu'à l'arrivée des secours.</li>
          <li><strong>Surveiller :</strong> Surveillez la respiration et l'état de conscience. Soyez prêt à commencer la réanimation cardio-pulmonaire (RCP) si nécessaire.</li>
        </ol>
      </div>
    </GlassCard>
  );
};

export default AnaphylacticShockPage;

import React, { useState } from 'react';
import GlassCard from '../../components/GlassCard';
import { ChevronDownIcon } from '@heroicons/react/24/solid';

const techniques = [
    {
        title: "Pose d'une voie veineuse périphérique (VVP)",
        objective: "Permettre l'administration de médicaments, de solutés, de produits sanguins ou pour des prélèvements sanguins répétés.",
        equipment: [
            "Gants non stériles",
            "Compresses et antiseptique",
            "Cathéter de la taille appropriée",
            "Garrot",
            "Pansement transparent adhésif",
            "Seringue de 10ml de NaCl 0.9%",
            "Tubulure et soluté si perfusion"
        ],
        procedure: [
            "Préparer le matériel et informer le patient.",
            "Installer confortablement le patient et choisir la veine.",
            "Mettre les gants et poser le garrot.",
            "Désinfecter la zone de ponction.",
            "Insérer le cathéter, biseau vers le haut, jusqu'à l'obtention d'un retour veineux.",
            "Retirer le mandrin, connecter la tubulure ou le bouchon, et rincer avec le NaCl.",
            "Fixer le cathéter avec le pansement et noter la date de pose."
        ],
        vigilance: [
            "Respecter les règles d'asepsie stricte.",
            "Vérifier l'absence de signes d'inflammation (rougeur, chaleur, douleur, gonflement) au point de ponction.",
            "Assurer la perméabilité de la voie avant chaque utilisation.",
            "Changer le site de ponction selon les protocoles de l'établissement (généralement toutes les 72-96h)."
        ]
    },
    {
        title: "Sondage urinaire",
        objective: "Permettre l'évacuation des urines en cas de rétention, surveiller la diurèse, ou lors d'une intervention chirurgicale.",
        equipment: [
            "Set de sondage stérile (compresses, cupules, champ stérile)",
            "Sonde urinaire de calibre adapté",
            "Antiseptique",
            "Lubrifiant urologique anesthésiant",
            "Seringue de 10ml d'eau stérile pour le ballonnet",
            "Sac collecteur d'urines"
        ],
        procedure: [
            "Informer le patient et préserver son intimité.",
            "Réaliser une toilette intime.",
            "Mettre en place le champ stérile.",
            "Désinfecter le méat urinaire.",
            "Lubrifier la sonde et l'introduire doucement jusqu'à l'obtention d'un écoulement d'urine.",
            "Gonfler le ballonnet avec l'eau stérile.",
            "Connecter la sonde au sac collecteur et le fixer en déclive."
        ],
        vigilance: [
            "Maintenir le système clos pour prévenir les infections.",
            "Surveiller l'aspect et la quantité des urines.",
            "Prévenir les tractions sur la sonde.",
            "Assurer une hygiène rigoureuse du méat urinaire."
        ]
    },
    {
        title: "Injection intramusculaire (IM)",
        objective: "Administrer un médicament qui nécessite une absorption rapide dans la circulation systémique.",
        equipment: ["Seringue et aiguille adaptées au produit et à la corpulence du patient", "Médicament à injecter", "Compresses et antiseptique", "Gants"],
        procedure: [
            "Vérifier la prescription médicale (5B : Bon patient, Bon médicament, Bonne dose, Bonne voie, Bon moment).",
            "Préparer le médicament.",
            "Choisir le site d'injection (deltoïde, fessier, cuisse).",
            "Désinfecter la peau.",
            "Injecter l'aiguille à 90°, aspirer pour vérifier l'absence de reflux sanguin, puis injecter lentement le produit.",
            "Retirer l'aiguille et appliquer une compresse."
        ],
        vigilance: ["Ne jamais récapuchonner l'aiguille.", "Alterner les sites d'injection en cas de traitement prolongé.", "Surveiller les réactions locales (hématome, induration)."]
    },
    {
        title: "Réfection de pansement complexe",
        objective: "Favoriser la cicatrisation d'une plaie chronique (ulcère, escarre) en maintenant un milieu humide et en gérant l'exsudat et l'infection.",
        equipment: ["Gants stériles et non stériles", "Set à pansement stérile", "Sérum physiologique pour le nettoyage", "Antiseptique si besoin", "Pansement primaire adapté au stade de la plaie (alginate, hydrofibre, etc.)", "Pansement secondaire pour recouvrir et fixer"],
        procedure: [
            "Retirer l'ancien pansement avec des gants non stériles.",
            "Évaluer la plaie (taille, profondeur, aspect, odeur, exsudat).",
            "Mettre des gants stériles.",
            "Nettoyer la plaie au sérum physiologique, du plus propre au plus sale.",
            "Sécher le pourtour de la plaie.",
            "Appliquer le pansement primaire adapté.",
            "Recouvrir avec le pansement secondaire."
        ],
        vigilance: ["Respecter une asepsie rigoureuse.", "Adapter le type de pansement à l'évolution de la plaie.", "Surveiller les signes d'infection locale ou systémique.", "Prendre en charge la douleur du patient."]
    },
     {
        title: "Surveillance des constantes vitales",
        objective: "Évaluer l'état hémodynamique, respiratoire et neurologique d'un patient pour détecter toute dégradation ou complication.",
        equipment: ["Tensiomètre", "Oxymètre de pouls", "Thermomètre", "Montre ou chronomètre"],
        procedure: [
            "Mesurer la pression artérielle (PA) au repos.",
            "Mesurer la fréquence cardiaque (pouls) sur une minute.",
            "Mesurer la saturation en oxygène (SpO2).",
            "Compter la fréquence respiratoire sur une minute.",
            "Mesurer la température corporelle.",
            "Évaluer la conscience (score de Glasgow si nécessaire) et la douleur (échelle EVA/EN)."
        ],
        vigilance: ["Comparer les valeurs aux valeurs de référence du patient.", "Être attentif aux variations brutales.", "Interpréter les chiffres dans le contexte clinique global du patient.", "Alerter le médecin en cas d'anomalie significative."]
    },
    {
        title: "Préparation et administration des médicaments per os",
        objective: "Administrer un traitement médicamenteux par voie orale en toute sécurité.",
        equipment: ["Prescription médicale", "Médicament(s)", "Verre d'eau", "Pilon (si nécessaire)", "Plateau"],
        procedure: [
            "Vérifier la prescription (5B : Bon patient, Bon médicament, Bonne dose, Bonne voie, Bon moment).",
            "Se laver les mains.",
            "Préparer le médicament sans le toucher avec les doigts (utiliser le blister).",
            "Vérifier l'identité du patient (bracelet, questionnement).",
            "Expliquer le traitement, son but et ses effets attendus.",
            "Aider le patient à s'installer dans une position confortable (assise si possible).",
            "Lui donner le médicament avec un verre d'eau.",
            "S'assurer que le médicament a bien été avalé (demander au patient d'ouvrir la bouche si nécessaire).",
            "Tracer l'administration dans le dossier de soins."
        ],
        vigilance: [
            "Respecter scrupuleusement les horaires d'administration.",
            "Vérifier les allergies du patient avant toute administration.",
            "Ne jamais écraser les médicaments à libération prolongée (LP) ou gastro-résistants.",
            "Surveiller l'apparition d'effets secondaires ou d'inefficacité du traitement."
        ]
    },
    {
        title: "Prélèvement sanguin veineux (prise de sang)",
        objective: "Obtenir un échantillon de sang pour des analyses biologiques.",
        equipment: ["Gants non stériles", "Garrot", "Tubes de prélèvement adaptés", "Corps de pompe (vacutainer)", "Aiguille", "Compresses", "Antiseptique", "Pansement ou sparadrap"],
        procedure: [
            "Vérifier l'identité du patient et la concordance avec les examens prescrits.",
            "Informer le patient du déroulement et du but du prélèvement.",
            "Installer le patient confortablement (assis ou allongé) et choisir le site de ponction (pli du coude en général).",
            "Mettre le garrot à environ 10-15 cm au-dessus du site.",
            "Désinfecter la zone de ponction.",
            "Piquer la veine, biseau de l'aiguille vers le haut.",
            "Connecter le premier tube et le laisser se remplir.",
            "Remplir les autres tubes en respectant l'ordre de prélèvement.",
            "Desserrer le garrot dès que le sang afflue dans le dernier tube.",
            "Retirer l'aiguille, appliquer immédiatement une compresse sèche et demander au patient de comprimer.",
            "Éliminer l'aiguille dans un conteneur adapté.",
            "Étiqueter les tubes au chevet du patient."
        ],
        vigilance: [
            "Respecter impérativement l'ordre de remplissage des tubes pour éviter la contamination par les additifs.",
            "Ne pas laisser le garrot en place plus d'une minute.",
            "Assurer une hémostase correcte du point de ponction pour éviter les hématomes.",
            "Gérer l'anxiété du patient et surveiller les signes de malaise vagal."
        ]
    },
    {
        title: "Pose d'une sonde naso-gastrique (SNG)",
        objective: "Assurer une nutrition entérale, une décompression gastrique (aspiration) ou un lavage gastrique.",
        equipment: ["Sonde de calibre adapté (Charrière)", "Lubrifiant hydrosoluble", "Seringue de 60ml à gros embout", "Stéthoscope", "Sparadrap ou système de fixation", "Gants", "Verre d'eau avec paille", "Protection pour le patient"],
        procedure: [
            "Expliquer le soin au patient, obtenir son consentement et l'installer en position semi-assise.",
            "Mesurer la longueur de la sonde à insérer (distance nez -> lobe de l'oreille -> appendice xiphoïde).",
            "Lubrifier généreusement l'extrémité de la sonde.",
            "Insérer la sonde via une narine, perpendiculairement au visage.",
            "Une fois la sonde au niveau du pharynx, demander au patient de pencher la tête en avant et de déglutir (boire de l'eau à la paille) pour faciliter le passage dans l'œsophage.",
            "Progresser doucement jusqu'à la marque préalablement faite.",
            "Vérifier le bon positionnement : injecter 20-30ml d'air et ausculter un gargouillis au niveau de l'estomac; aspirer du liquide gastrique et vérifier le pH (doit être acide < 5.5).",
            "Fixer la sonde au nez du patient sans causer de point de pression."
        ],
        vigilance: [
            "Arrêter immédiatement en cas de toux, de cyanose ou de détresse respiratoire (signe de passage dans les voies aériennes).",
            "Toujours vérifier le positionnement de la sonde avant chaque utilisation (nutrition ou administration de médicament).",
            "Surveiller l'état cutané du nez pour prévenir les escarres.",
            "Assurer une bonne hygiène buccale pour le confort du patient."
        ]
    },
    {
        title: "Aspiration endotrachéale",
        objective: "Dégager les voies aériennes d'un patient intubé ou trachéotomisé pour maintenir leur perméabilité et favoriser les échanges gazeux.",
        equipment: ["Système d'aspiration fonctionnel", "Sonde d'aspiration stérile de calibre adapté (inférieur à la moitié du diamètre interne de la canule/sonde)", "Gants stériles et non stériles", "Lunettes de protection", "Source d'oxygène pour pré-oxygénation"],
        procedure: [
            "Informer le patient (même si sédaté).",
            "Se laver les mains et mettre des lunettes de protection.",
            "Augmenter l'oxygénation du patient (pré-oxygénation à 100% pendant 1 à 2 minutes).",
            "Mettre les gants stériles.",
            "Connecter la sonde stérile au système d'aspiration, sans aspirer.",
            "Introduire la sonde dans la canule ou le tube d'intubation sans aspirer, jusqu'à sentir une résistance (carène) ou jusqu'à la longueur recommandée.",
            "Retirer la sonde de 1-2 cm.",
            "Aspirer de manière intermittente en retirant la sonde avec un mouvement de rotation. L'aspiration ne doit pas dépasser 10-15 secondes.",
            "Ré-oxygéner le patient et évaluer son état clinique (coloration, fréquence cardiaque, SpO2).",
            "Rincer le tuyau d'aspiration."
        ],
        vigilance: [
            "Pratiquer le soin de manière strictement stérile pour prévenir les infections nosocomiales.",
            "Surveiller la saturation en oxygène et la fréquence cardiaque du patient pendant et après le soin.",
            "Ne pas aspirer de manière systématique mais uniquement sur indication (encombrement audible, toux, désaturation).",
            "Adapter la pression d'aspiration pour éviter les lésions de la muqueuse trachéale."
        ]
    },
    {
        title: "Prise en charge de la douleur",
        objective: "Évaluer, soulager et prévenir la douleur pour améliorer le confort, le bien-être et la récupération du patient.",
        equipment: ["Échelle d'évaluation de la douleur (Numérique, Visuelle Analogique, Algoplus pour patient non-communicant)", "Prescription d'antalgiques", "Moyens non-pharmacologiques (poches de chaud/froid, coussins de positionnement, musique, etc.)"],
        procedure: [
            "Évaluer systématiquement la douleur à l'aide d'une échelle adaptée, au repos et à la mobilisation.",
            "Questionner le patient sur les caractéristiques de sa douleur (localisation, type, intensité, facteurs aggravants/soulageants).",
            "Administrer les antalgiques prescrits en respectant les paliers de l'OMS et les horaires.",
            "Proposer des méthodes complémentaires non-pharmacologiques : relaxation, distraction, positionnement confortable, application de chaud ou de froid selon la prescription et le type de douleur.",
            "Réévaluer l'efficacité du traitement 30 à 60 minutes après l'intervention.",
            "Tracer l'évaluation, les actions menées et les résultats dans le dossier de soins pour assurer un suivi."
        ],
        vigilance: [
            "Croire le patient lorsqu'il exprime une douleur. La douleur est ce que le patient dit qu'elle est.",
            "Anticiper la douleur lors des soins potentiellement douloureux (mobilisation, réfection de pansement) en administrant un antalgique en amont si possible.",
            "Surveiller les effets secondaires des antalgiques (somnolence, nausées, constipation pour les opiacés).",
            "Adapter la prise en charge à chaque patient, car la perception de la douleur est subjective."
        ]
    }
];

const TechniqueDetail: React.FC<{ technique: typeof techniques[0] }> = ({ technique }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-gray-700 last:border-b-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left p-4 hover:bg-gray-700/50 transition-colors"
            >
                <h3 className="text-lg font-semibold text-cyan-400">{technique.title}</h3>
                <ChevronDownIcon className={`h-6 w-6 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-screen' : 'max-h-0'}`}>
                <div className="p-4 space-y-4 bg-gray-900/50">
                    <div>
                        <h4 className="font-bold text-gray-300">Objectif</h4>
                        <p className="mt-1 text-gray-400">{technique.objective}</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-300">Matériel</h4>
                        <ul className="list-disc list-inside mt-1 text-gray-400 space-y-1">
                            {technique.equipment.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-300">Déroulement</h4>
                        <ol className="list-decimal list-inside mt-1 text-gray-400 space-y-1">
                            {technique.procedure.map((step, i) => <li key={i}>{step}</li>)}
                        </ol>
                    </div>
                     <div>
                        <h4 className="font-bold text-gray-300">Points de vigilance</h4>
                        <ul className="list-disc list-inside mt-1 text-gray-400 space-y-1">
                            {technique.vigilance.map((point, i) => <li key={i}>{point}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CareTechniquesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-cyan-300">Techniques de Soins</h1>
      <GlassCard className="p-0">
        <div className="divide-y divide-gray-700">
            {techniques.map(tech => (
                <TechniqueDetail key={tech.title} technique={tech} />
            ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default CareTechniquesPage;
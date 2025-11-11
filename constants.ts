
// FIX: Corrected import path. The error was due to types.ts not being a valid module because its content was missing.
import { Gender, BloodGroup } from './types';

export const GENDERS: Gender[] = Object.values(Gender);
export const BLOOD_GROUPS: BloodGroup[] = Object.values(BloodGroup);

export const COUNTRIES: string[] = [
    'France', 'Belgique', 'Suisse', 'Luxembourg', 'Canada', 'Algérie', 'Maroc', 'Tunisie',
    'Afghanistan', 'Afrique du Sud', 'Albanie', 'Allemagne', 'Andorre', 'Angola', 'Antigua-et-Barbuda', 'Arabie saoudite', 
    'Argentine', 'Arménie', 'Australie', 'Autriche', 'Azerbaïdjan', 'Bahamas', 'Bahreïn', 'Bangladesh', 'Barbade', 
    'Biélorussie', 'Belize', 'Bénin', 'Bhoutan', 'Bolivie', 'Bosnie-Herzégovine', 'Botswana', 'Brésil', 'Brunei', 
    'Bulgarie', 'Burkina Faso', 'Burundi', 'Cambodge', 'Cameroun', 'Cap-Vert', 'Chili', 'Chine', 'Chypre', 'Colombie', 
    'Comores', 'Congo-Brazzaville', 'Congo-Kinshasa', 'Corée du Nord', 'Corée du Sud', 'Costa Rica', 'Côte d\'Ivoire', 
    'Croatie', 'Cuba', 'Danemark', 'Djibouti', 'Dominique', 'Égypte', 'Émirats arabes unis', 'Équateur', 'Érythrée', 
    'Espagne', 'Estonie', 'Eswatini', 'État de Palestine', 'États-Unis', 'Éthiopie', 'Fidji', 'Finlande', 'Gabon', 
    'Gambie', 'Géorgie', 'Ghana', 'Grèce', 'Grenade', 'Guatemala', 'Guinée', 'Guinée équatoriale', 'Guinée-Bissau', 
    'Guyana', 'Haïti', 'Honduras', 'Hongrie', 'Îles Cook', 'Îles Marshall', 'Îles Salomon', 'Inde', 'Indonésie', 'Irak', 
    'Iran', 'Irlande', 'Islande', 'Israël', 'Italie', 'Jamaïque', 'Japon', 'Jordanie', 'Kazakhstan', 'Kenya', 'Kirghizistan', 
    'Kiribati', 'Koweït', 'Laos', 'Lesotho', 'Lettonie', 'Liban', 'Liberia', 'Libye', 'Liechtenstein', 'Lituanie', 'Madagascar', 
    'Malaisie', 'Malawi', 'Maldives', 'Mali', 'Malte', 'Maurice', 'Mauritanie', 'Mexique', 'Micronésie', 'Moldavie', 'Monaco', 
    'Mongolie', 'Monténégro', 'Mozambique', 'Myanmar (Birmanie)', 'Namibie', 'Nauru', 'Népal', 'Nicaragua', 'Niger', 'Nigeria', 
    'Niue', 'Norvège', 'Nouvelle-Zélande', 'Oman', 'Ouganda', 'Ouzbékistan', 'Pakistan', 'Palaos', 'Panama', 'Papouasie-Nouvelle-Guinée', 
    'Paraguay', 'Pays-Bas', 'Pérou', 'Philippines', 'Pologne', 'Portugal', 'Qatar', 'République centrafricaine', 'République dominicaine', 
    'République tchèque', 'Roumanie', 'Royaume-Uni', 'Russie', 'Rwanda', 'Saint-Christophe-et-Niévès', 'Saint-Marin', 'Saint-Vincent-et-les-Grenadines', 
    'Sainte-Lucie', 'Salvador', 'Samoa', 'São Tomé-et-Principe', 'Sénégal', 'Serbie', 'Seychelles', 'Sierra Leone', 'Singapour', 'Slovaquie', 
    'Slovénie', 'Somalie', 'Soudan', 'Soudan du Sud', 'Sri Lanka', 'Suède', 'Syrie', 'Tadjikistan', 'Tanzanie', 'Tchad', 'Thaïlande', 
    'Timor oriental', 'Togo', 'Tonga', 'Trinité-et-Tobago', 'Turkménistan', 'Turquie', 'Tuvalu', 'Ukraine', 'Uruguay', 'Vanuatu', 'Vatican', 
    'Venezuela', 'Viêt Nam', 'Yémen', 'Zambie', 'Zimbabwe'
];
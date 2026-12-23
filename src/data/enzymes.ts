import type { DrugCategory, EnzymeInfo, Lang } from '../types';

export const CATEGORY_LABELS: Record<DrugCategory, string> = {
  antidepressivi: 'Antidepressivi',
  benzodiazepine: 'Benzodiazepine e ipnotici',
  psichiatria: 'Antipsicotici e stabilizzatori',
  neurologia: 'Neurologia e ADHD',
  cuore: 'Cardiologia e sangue',
  stomaco: 'Gastroenterologia',
  antibiotici: 'Infettivologia',
  endocrino: 'Endocrinologia e diabete',
  ormoni_peptidi: 'Ormoni, Peptidi e Doping',
  pneumo: 'Pneumologia e allergie',
  dolore: 'Dolore, reumatologia e urologia',
  immuno: 'Immunologia e oncologia',
  sostanze_nootropi: 'Sostanze, Nootropi e Integratori',
  quotidiano: 'Alimenti, fitoterapici e abitudini',
};

export const CATEGORY_LABELS_EN: Record<DrugCategory, string> = {
  antidepressivi: 'Antidepressants',
  benzodiazepine: 'Benzodiazepines & Z-drugs',
  psichiatria: 'Antipsychotics & Mood Stabilizers',
  neurologia: 'Neurology & ADHD',
  cuore: 'Cardiology & Blood',
  stomaco: 'Gastroenterology',
  antibiotici: 'Infectious Diseases',
  endocrino: 'Endocrinology & Diabetes',
  ormoni_peptidi: 'Hormones, Peptides & Doping',
  pneumo: 'Pulmonology & Allergy',
  dolore: 'Pain, Rheumatology & Urology',
  immuno: 'Immunology & Oncology',
  sostanze_nootropi: 'Substances, Nootropics & Supplements',
  quotidiano: 'Food, Herbals & Lifestyle',
};

export function categoryLabel(cat: DrugCategory, lang: Lang): string {
  return lang === 'en' ? CATEGORY_LABELS_EN[cat] : CATEGORY_LABELS[cat];
}

export const ENZYMES: EnzymeInfo[] = [
  {
    id: 'CYP3A4',
    name: 'Citocromo P450 3A4',
    enName: 'Cytochrome P450 3A4',
    kind: 'citocromo',
    shareLabel: '~40–50% dei farmaci',
    enShareLabel: '~40–50% of drugs',
    location: 'Fegato e parete intestinale',
    enLocation: 'Liver & intestinal wall',
    description:
      'È l’enzima più attivo nel metabolismo dei farmaci. Interviene su moltissimi psicofarmaci, statine, anticoagulanti e calcio-antagonisti.',
    enDescription:
      'The most abundant drug-metabolizing enzyme. Clears a large share of psychotropics, statins, anticoagulants, and calcium-channel blockers.',
    clinicalNote:
      'Molto sensibile a inibitori forti (claritromicina, itraconazolo, pompelmo) e induttori forti (carbamazepina, rifampicina, iperico).',
    enClinicalNote:
      'Highly sensitive to strong inhibitors (clarithromycin, itraconazole, grapefruit) and strong inducers (carbamazepine, rifampin, St. John’s wort).',
  },
  {
    id: 'CYP2D6',
    name: 'Citocromo P450 2D6',
    enName: 'Cytochrome P450 2D6',
    kind: 'citocromo',
    shareLabel: '~20–25% dei farmaci',
    enShareLabel: '~20–25% of drugs',
    location: 'Fegato',
    enLocation: 'Liver',
    description:
      'Cruciale per antidepressivi, antipsicotici, beta-bloccanti e per attivare oppioidi profarmaci come codeina e tramadolo.',
    enDescription:
      'Essential for antidepressants, antipsychotics, beta-blockers, and activating prodrug opioids (codeine, tramadol) and tamoxifen.',
    clinicalNote:
      'Altamente polimorfico geneticamente e facile da bloccare con inibitori forti (fluoxetina, paroxetina, bupropione, terbinafina).',
    enClinicalNote:
      'Highly polymorphic genetically and easily phenoconverted by strong inhibitors (fluoxetine, paroxetine, bupropion, terbinafine).',
  },
  {
    id: 'CYP2C19',
    name: 'Citocromo P450 2C19',
    enName: 'Cytochrome P450 2C19',
    kind: 'citocromo',
    shareLabel: '~10% dei farmaci',
    enShareLabel: '~10% of drugs',
    location: 'Fegato',
    enLocation: 'Liver',
    description:
      'Gestisce gastroprotettori (IPP), diversi antidepressivi SSRI, diazepam e attiva il profarmaco antiaggregante clopidogrel.',
    enDescription:
      'Metabolizes PPIs, several SSRIs, diazepam, clobazam, and activates the antiplatelet prodrug clopidogrel.',
    clinicalNote:
      'Forte variabilità genetica (lenti *2/*2 e ultrarapidi *17/*17); inibitori come omeprazolo e fluvoxamina riducono l’attivazione del clopidogrel.',
    enClinicalNote:
      'Strong genetic variability (poor *2/*2 and ultrarapid *17/*17); inhibitors like omeprazole and fluvoxamine reduce clopidogrel activation.',
  },
  {
    id: 'CYP2C9',
    name: 'Citocromo P450 2C9',
    enName: 'Cytochrome P450 2C9',
    kind: 'citocromo',
    shareLabel: '~15% dei farmaci',
    enShareLabel: '~15% of drugs',
    location: 'Fegato',
    enLocation: 'Liver',
    description:
      'Smaltisce warfarin e acenocumarolo (forma più attiva), diversi FANS, fenitoina, sulfaniluree e attiva il losartan.',
    enDescription:
      'Clears warfarin/acenocoumarol (most active isomer), many NSAIDs, phenytoin, sulfonylureas, and activates losartan.',
    clinicalNote:
      'Le varianti *2 e *3 sono molto comuni in Europa (~30–35% intermedi): massima cautela su warfarin, Sintrom e fenitoina.',
    enClinicalNote:
      'Variants *2 and *3 are very common in Europeans (~30–35% intermediate): high vigilance with warfarin, acenocoumarol, and phenytoin.',
  },
  {
    id: 'CYP1A2',
    name: 'Citocromo P450 1A2',
    enName: 'Cytochrome P450 1A2',
    kind: 'citocromo',
    shareLabel: '~8–10% dei farmaci',
    enShareLabel: '~8–10% of drugs',
    location: 'Fegato',
    enLocation: 'Liver',
    description:
      'Via principale per caffeina, melatonina, teofillina, tizanidina, agomelatina, duloxetina, olanzapina e clozapina.',
    enDescription:
      'Primary pathway for caffeine, melatonin, theophylline, tizanidine, agomelatine, duloxetine, olanzapine, and clozapine.',
    clinicalNote:
      'Il fumo di sigaretta lo induce fortemente (e smettere bruscamente fa salire i substrati!), mentre fluvoxamina e ciprofloxacina lo bloccano.',
    enClinicalNote:
      'Tobacco smoke strongly induces it (abrupt cessation spikes substrate levels!), while fluvoxamine and ciprofloxacin strongly block it.',
  },
  {
    id: 'CYP2B6',
    name: 'Citocromo P450 2B6',
    enName: 'Cytochrome P450 2B6',
    kind: 'citocromo',
    shareLabel: '~4–6% dei farmaci',
    enShareLabel: '~4–6% of drugs',
    location: 'Fegato',
    enLocation: 'Liver',
    description:
      'Via principale di bupropione, metadone e attivazione del prasugrel.',
    enDescription:
      'Primary clearance pathway for bupropion, methadone, and prasugrel activation.',
    clinicalNote:
      'Induttori forti come carbamazepina, fenitoina e rifampicina ne accelerano rapidamente l’attività.',
    enClinicalNote:
      'Strong inducers such as carbamazepine, phenytoin, and rifampin rapidly accelerate clearance.',
  },
  {
    id: 'CYP2C8',
    name: 'Citocromo P450 2C8',
    enName: 'Cytochrome P450 2C8',
    kind: 'citocromo',
    shareLabel: '~5% dei farmaci',
    enShareLabel: '~5% of drugs',
    location: 'Fegato',
    enLocation: 'Liver',
    description:
      'Coinvolto nello smaltimento di repaglinide, pioglitazone, montelukast, amiodarone e idrossiclorochina.',
    enDescription:
      'Clears repaglinide, pioglitazone, montelukast, amiodarone, and hydroxychloroquine.',
    clinicalNote:
      'Gemfibrozil è un inibitore fortissimo di CYP2C8; anche clopidogrel e cotrimoxazolo (Bactrim) lo inibiscono moderatamente.',
    enClinicalNote:
      'Gemfibrozil is a potent CYP2C8 inhibitor; clopidogrel and trimethoprim-sulfamethoxazole also moderately inhibit it.',
  },
  {
    id: 'CYP2E1',
    name: 'Citocromo P450 2E1',
    enName: 'Cytochrome P450 2E1',
    kind: 'citocromo',
    shareLabel: '~2–3% dei farmaci',
    enShareLabel: '~2–3% of drugs',
    location: 'Fegato',
    enLocation: 'Liver',
    description:
      'Coinvolto nella via secondaria del paracetamolo che forma il metabolita epatotossico NAPQI.',
    enDescription:
      'Drives the minor acetaminophen pathway generating hepatotoxic NAPQI.',
    clinicalNote:
      'L’uso cronico ed elevato di alcol induce CYP2E1, aumentando il rischio epatico con paracetamolo.',
    enClinicalNote:
      'Chronic heavy alcohol use induces CYP2E1, increasing hepatic stress with acetaminophen/paracetamol.',
  },
  {
    id: 'P-gp',
    name: 'Glicoproteina P (P-gp)',
    enName: 'P-glycoprotein (P-gp)',
    kind: 'trasportatore',
    shareLabel: 'Trasportatore chiave',
    enShareLabel: 'Key efflux transporter',
    location: 'Intestino, reni e barriera emato-encefalica',
    enLocation: 'Gut, kidneys & blood-brain barrier',
    description:
      'Pompa di efflusso che regola quanto farmaco entra nel sangue. Lavora spesso in coppia con CYP3A4.',
    enDescription:
      'Efflux pump regulating drug absorption and excretion; frequently paired with CYP3A4.',
    clinicalNote:
      'Critica per anticoagulanti DOAC (apixaban, rivaroxaban, dabigatran, edoxaban), digossina, colchicina e tacrolimus.',
    enClinicalNote:
      'Critical for DOACs (apixaban, rivaroxaban, dabigatran, edoxaban), digoxin, colchicine, and tacrolimus.',
  },
];

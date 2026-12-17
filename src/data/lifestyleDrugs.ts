import type { Drug } from '../types';

/**
 * Abitudini quotidiane, alimenti e cambiamenti di stile di vita con impatto
 * documentato su farmacocinetica (CYP/P-gp) o farmacodinamica.
 */
export const LIFESTYLE_DRUGS: Drug[] = [
  {
    id: 'alcol-acuto',
    name: 'Alcol (uso acuto / occasionale)',
    enName: 'Alcohol (acute / occasional intake)',
    brands: ['Vino', 'Birra', 'Superalcolici'],
    category: 'quotidiano',
    summary:
      'Anche in quantità moderate somma sedazione con benzodiazepine, oppioidi e antistaminici e aumenta il rischio gastrico con i FANS.',
    roles: [],
    source: 'FDA · NIAAA Alcohol-Medication Interactions',
  },
  {
    id: 'stop-fumo',
    name: 'Smettere di fumare bruscamente',
    enName: 'Abrupt smoking cessation',
    brands: ['Stop sigarette', 'Passaggio a sigaretta elettronica / cerotti nicotina'],
    category: 'quotidiano',
    summary:
      'Quando si smette di fumare tabacco combusto, l’induzione di CYP1A2 scompare in pochi giorni: i livelli di clozapina, olanzapina, teofillina e caffeina possono salire del 40–70% (effetto equivalente a un forte rallentamento di CYP1A2!).',
    roles: [{ enzyme: 'CYP1A2', role: 'inhibitor', strength: 'strong' }],
    source: 'CPIC / Clinical Pharmacokinetics Smoking Cessation',
  },
  {
    id: 'arancia-siviglia',
    name: 'Arancia amara / Pomelo / Lime',
    enName: 'Seville orange / Pomelo / Lime',
    brands: ['Marmellata arancia amara', 'Pomelo', 'Agrumi furanocumarine'],
    category: 'quotidiano',
    summary:
      'Contengono furanocumarine simili al pompelmo: inibiscono CYP3A4 intestinale (le arance dolci comuni invece non lo fanno).',
    roles: [{ enzyme: 'CYP3A4', role: 'inhibitor', strength: 'moderate' }],
    source: 'FDA · Bailey et al. CMAJ',
  },
  {
    id: 'vitamina-k',
    name: 'Verdure a foglia verde / Vitamina K alta (variazioni brusche)',
    enName: 'High Vitamin K leafy greens (sudden dietary shifts)',
    brands: ['Spinaci', 'Cavoli', 'Broccoli', 'Bietole'],
    category: 'quotidiano',
    summary:
      'Non agisce sui citocromi, ma antagonizza direttamente warfarin e acenocumarolo (Sintrom): conta mantenere un consumo costante, evitando sbalzi improvvisi.',
    roles: [],
    source: 'FDA Warfarin Patient Guide · AIFA',
  },
  {
    id: 'liquirizia',
    name: 'Liquirizia nera (consumo frequente)',
    enName: 'Black licorice (regular intake)',
    brands: ['Radice di liquirizia', 'Tisane/caramelle alla liquirizia pura'],
    category: 'quotidiano',
    summary:
      'La glicirrizina favorisce ritenzione idrica, pressione alta e calo del potassio: interazione importante con diuretici, digossina e antipertensivi.',
    roles: [],
    source: 'FDA Consumer Update · EMA HMPC',
  },
  {
    id: 'te-verde',
    name: 'Tè verde (estratti concentrati / EGCG)',
    enName: 'Green tea (concentrated EGCG extracts)',
    brands: ['Integratori tè verde', 'Matcha ad alte dosi'],
    category: 'quotidiano',
    summary:
      'Gli estratti concentrati possono inibire P-gp e trasportatori intestinali OATP (alterando assorbimento di alcuni beta-bloccanti/statine/fexofenadina).',
    roles: [{ enzyme: 'P-gp', role: 'inhibitor', strength: 'weak' }],
    source: 'NCCIH · Clinical Pharmacology Reviews',
  },
  {
    id: 'curcuma-piperina',
    name: 'Curcuma + Piperina (integratori concentrati)',
    enName: 'Turmeric + Piperine (concentrated supplements)',
    brands: ['Curcumina', 'Pepe nero / Piperina'],
    category: 'quotidiano',
    summary:
      'La piperina aggiunta per aumentare l’assorbimento inibisce moderatamente CYP3A4 e P-gp (attenzione con anticoagulanti e substrati CYP3A4).',
    roles: [
      { enzyme: 'CYP3A4', role: 'inhibitor', strength: 'moderate', lowDoseStrength: 'weak' },
      { enzyme: 'P-gp', role: 'inhibitor', strength: 'moderate', lowDoseStrength: 'weak' },
    ],
    source: 'NCCIH · Drug Metabolism Reviews',
  },
  {
    id: 'carne-brace',
    name: 'Carne alla brace / cotture carbonizzate (frequenti)',
    enName: 'Charbroiled / heavily grilled meat (frequent)',
    brands: ['Grigliate frequenti'],
    category: 'quotidiano',
    summary:
      'Gli idrocarburi policiclici generati dalla carbonizzazione inducono moderatamente CYP1A2 (meccanismo simile al fumo, in forma più lieve).',
    roles: [{ enzyme: 'CYP1A2', role: 'inducer', strength: 'moderate', lowDoseStrength: 'weak' }],
    source: 'Flockhart Table · Clinical Pharmacology',
  },
  {
    id: 'mirtillo-rosso',
    name: 'Mirtillo rosso americano / Cranberry (succo o estratti)',
    enName: 'Cranberry (concentrated juice / supplements)',
    brands: ['Integratori cistite Cranberry'],
    category: 'quotidiano',
    summary:
      'A dosi elevate/concentrate può interferire leggermente con CYP2C9 e potenziare l’effetto di warfarin/acenocumarolo (monitorare INR).',
    roles: [{ enzyme: 'CYP2C9', role: 'inhibitor', strength: 'weak', highDoseStrength: 'moderate' }],
    source: 'EMA / FDA Warfarin Dietary Notes',
  },
  {
    id: 'modafinil',
    name: 'Modafinil',
    enName: 'Modafinil',
    brands: ['Provigil'],
    category: 'neurologia',
    summary:
      'Promotore della veglia (narcolessia/apnee): induttore moderato di CYP3A4, inibitore moderato di CYP2C19 e substrato CYP3A4.',
    doseHints: {
      low: '100 mg/mattina',
      standard: '200 mg/mattina',
      high: '400 mg/die',
      causalNote:
        'A dosi standard/alte riduce i livelli di substrati CYP3A4 (inclusi contraccettivi orali!) e somma attivazione su veglia e cuore con altri stimolanti o caffeina.',
    },
    roles: [
      { enzyme: 'CYP3A4', role: 'inducer', strength: 'moderate' },
      { enzyme: 'CYP2C19', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
    ],
    source: 'FDA Label Provigil · Flockhart Table',
  },
  {
    id: 'pseudoefedrina',
    name: 'Pseudoefedrina (decongestionante nasale)',
    enName: 'Pseudoephedrine (OTC decongestant)',
    brands: ['Actigrip', 'Reactine', 'Nurofen Influenza', 'Narhinel orale'],
    category: 'pneumo',
    summary:
      'Decongestionante simpaticomimetico da banco: non usa CYP450, ma stimola cuore, pressione e veglia (insonnia e tachicardia se sommato a stimolanti/caffeina).',
    roles: [],
    source: 'FDA OTC Sympathomimetic Monograph',
  },
  {
    id: 'energy-drink',
    name: 'Energy drink / Pre-workout (caffeina alta + guaranà)',
    enName: 'Energy drinks / Pre-workout (high caffeine + guarana)',
    brands: ['Red Bull', 'Monster', 'Pre-workout', 'Guaranà'],
    category: 'quotidiano',
    summary:
      'Alte dosi concentrate di caffeina e stimolanti vegetali (substrato CYP1A2): amplificano molto tachicardia, ansia, tremori e insonnia in combinazione con farmaci attivanti.',
    roles: [{ enzyme: 'CYP1A2', role: 'substrate', weight: 'primary' }],
    source: 'EFSA Caffeine Safety · FDA',
  },
  {
    id: 'nicotina-non-combusta',
    name: 'Nicotina senza combustione (svapo / cerotti / gomme)',
    enName: 'Non-combusted nicotine (vape / patches / gum)',
    brands: ['Sigaretta elettronica', 'Nicorette', 'Niquitin'],
    category: 'quotidiano',
    summary:
      'A differenza del fumo combusto NON induce CYP1A2, ma resta uno stimolante del sistema nervoso che influisce su veglia, battito e qualità del sonno.',
    roles: [],
    source: 'Clinical Pharmacokinetics · FDA NRT',
  },
  {
    id: 'valeriana',
    name: 'Valeriana / Passiflora / Camomilla concentrata (sonno)',
    enName: 'Valerian / Passionflower (herbal sleep aids)',
    brands: ['Integratori rilassanti / sonno'],
    category: 'quotidiano',
    summary:
      'Fitoterapici sedativi da banco: basso impatto sui citocromi, ma possono sommare sonnolenza diurna e rallentamento con benzodiazepine, ipnotici o alcol.',
    roles: [],
    source: 'EMA HMPC · NCCIH',
  },
  {
    id: 'privazione-sonno',
    name: 'Privazione di sonno / Insonnia cronica (< 5–6 h/notte)',
    enName: 'Sleep deprivation / Chronic insomnia (< 5–6 h/night)',
    brands: ['Turni notturni', 'Sonno scarso'],
    category: 'quotidiano',
    summary:
      'Fattore di stile di vita chiave: riduce vigilanza e attenzione, amplifica ansia/tachicardia da stimolanti e abbassa la soglia convulsiva con farmaci come bupropione o tramadolo.',
    roles: [],
    source: 'Sleep Medicine Reviews · FDA Labeling',
  },
];

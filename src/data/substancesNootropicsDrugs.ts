import type { Drug } from '../types';

/**
 * Sostanze d'abuso/ricreative, nootropi/borderline e integratori selezionati
 * con interazioni farmacocinetiche o tossicologiche clinicamente documentate.
 *
 * Scelta rigorosa: solo composti con rilevanza reale in pronto soccorso,
 * farmacologia clinica, psichiatria o riduzione del danno (niente integratori
 * privi di evidenze d'interazione).
 *
 * Fonti: FDA Warnings, EMA/AIFA RCP, NIH NCCIH, NIH LiverTox, EUDA (EMCDDA),
 * NIDA, Flockhart Table™, letteratura di tossicologia clinica.
 */
export const SUBSTANCES_NOOTROPICS_DRUGS: Drug[] = [
  // ==================== SOSTANZE D'ABUSO / RICREATIVE ====================
  {
    id: 'cocaina',
    name: 'Cocaina',
    enName: 'Cocaine',
    brands: ['Coca', 'Crack'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Potente stimolante simpaticomimetico e bloccante dei canali del sodio: inibitore moderato CYP2D6; altissimo rischio cardiaco con alcol (cocaetilene), beta-bloccanti non selettivi, IMAO, stimolanti e farmaci QT.',
    doseHints: {
      low: 'Uso occasionale / singolo episodio',
      standard: 'Uso ripetuto nella stessa serata',
      high: 'Uso intenso / binge (altissimo rischio cardiaco)',
      causalNote:
        'Non esiste una dose sicura: anche dosi basse possono causare vasospasmo coronarico, aritmie o picchi pressori, specie con alcol (forma cocaetilene più cardiotossico) o beta-bloccanti non selettivi.',
    },
    roles: [
      { enzyme: 'CYP2D6', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' },
    ],
    source: 'NIDA · EUDA · Clinical Toxicology · AHA Cocaine Chest Pain Statement',
  },
  {
    id: 'mdma',
    name: 'MDMA (Ecstasy)',
    enName: 'MDMA (Ecstasy / Molly)',
    brands: ['Ecstasy', 'Molly'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Entactogeno a massiccio rilascio di serotonina e forte inibitore meccanismo-dipendente di CYP2D6: rischio gravissimo di sindrome serotoninergica (specie con IMAO/Linezolid), ipertermia e iponatriemia (SIADH).',
    doseHints: {
      low: 'Studi clinici PTSD: 75–80 mg (controllati)',
      standard: 'Uso ricreativo: 100–150 mg (purezza incerta)',
      high: '≥ 200 mg o redosing (alto rischio ipertermia/5-HT)',
      causalNote:
        'L’MDMA auto-inibisce fortemente CYP2D6 per giorni: riassumere dosi nella stessa notte o combinarla con inibitori CYP2D6, IMAO, tramadolo, SSRI o altri serotoninergici amplifica drasticamente tossicità e rischio di iponatriemia.',
    },
    roles: [
      { enzyme: 'CYP2D6', role: 'inhibitor', strength: 'strong' },
      { enzyme: 'CYP2D6', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' },
    ],
    source: 'EUDA · NIDA · Clinical Pharmacokinetics MDMA · Flockhart Table',
  },
  {
    id: 'cannabis-thc',
    name: 'Cannabis / THC',
    enName: 'Cannabis / THC',
    brands: ['Marijuana', 'Hashish', 'Bedrocan', 'Sativex', 'Edibles THC'],
    category: 'sostanze_nootropi',
    summary:
      'Cannabinoide psicoattivo (uso medico o ricreativo): substrato CYP2C9 e CYP3A4, inibitore moderato CYP2C9 (può alzare l’INR con Warfarin); fumata induce CYP1A2. Somma sedazione e tachicardia.',
    doseHints: {
      low: '2,5–5 mg THC (uso medico iniziale / basso)',
      standard: '10–20 mg THC / uso regolare',
      high: 'Alte concentrazioni / edibles / uso quotidiano intenso',
      causalNote:
        'Se assunta per bocca (edibles/oli) l’effetto dura molto più a lungo e il passaggio epatico su CYP2C9/CYP3A4 è maggiore (attenzione con Warfarin, tacrolimus e sedativi); fumata induce CYP1A2 come il tabacco.',
    },
    roles: [
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'moderate', lowDoseStrength: 'weak' },
      { enzyme: 'CYP2C9', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP1A2', role: 'inducer', strength: 'weak', highDoseStrength: 'moderate' },
    ],
    source: 'FDA Cannabis DDI · Clinical Pharmacology · EMA SmPC Sativex',
  },
  {
    id: 'ketamina',
    name: 'Ketamina (e Esketamina)',
    enName: 'Ketamine (and Esketamine)',
    brands: ['Special K', 'Spravato', 'Ketamina anestetica'],
    category: 'sostanze_nootropi',
    summary:
      'Dissociativo antagonista NMDA (uso ospedaliero/psichiatrico o ricreativo): substrato CYP3A4 e CYP2B6; somma sedazione/depressione respiratoria con BZD, oppioidi e alcol, e alza la pressione arteriosa.',
    doseHints: {
      low: 'Uso clinico psichiatrico (esketamina 28–56 mg / 0,5 mg/kg EV)',
      standard: 'Uso clinico max (84 mg) o ricreativo moderato',
      high: 'Uso ricreativo intenso / cronico (rischio vescica e SNC)',
      causalNote:
        'Gli inibitori forti di CYP3A4 (claritromicina, itraconazolo, pompelmo) ne prolungano la sedazione; l’associazione con benzodiazepine, alcol o GHB aumenta il rischio di perdita di coscienza e aspirazione.',
    },
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP2B6', role: 'substrate', weight: 'primary' },
    ],
    source: 'EMA SmPC Spravato · FDA Label Ketamine · EUDA',
  },
  {
    id: 'ghb',
    name: 'GHB / GBL (Sodio oxibato)',
    enName: 'GHB / GBL (Sodium oxybate)',
    brands: ['Xyrem', 'Alcover', 'GBL', 'G'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Potente depressore GABA-B a margine strettissimo (farmaco per narcolessia/alcolismo e sostanza d’abuso): combinazione potenzialmente LETALE con alcol, benzodiazepine, oppioidi, phenibut o gabapentinoidi.',
    doseHints: {
      low: 'Uso medico iniziale (Xyrem 4,5 g/notte divisi in 2)',
      standard: 'Uso medico (6–9 g/notte) · ricreativo ~1–2 g',
      high: '≥ 3 g o dosi ravvicinate (alto rischio coma/arresto respiro)',
      causalNote:
        'La curva dose-risposta è ripidissima: mezzo millilitro in più o la presenza di alcol/benzodiazepine/oppioidi può far passare bruscamente da sedazione a coma profondo e arresto respiratorio.',
    },
    roles: [],
    source: 'EMA SmPC Xyrem · FDA Boxed Warning · EUDA · Clinical Toxicology',
  },
  {
    id: 'eroina-oppioidi-strada',
    name: 'Eroina / Oppioidi non prescritti',
    enName: 'Heroin / Illicit opioids',
    brands: ['Eroina', 'Oppiacei di strada', 'Rischio contaminazione Fentanyl'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Agonista μ-oppioide ad altissimo rischio di overdose respiratoria (aggravato da possibili tagli con fentanyl/nitazeni): letale con benzodiazepine, alcol, GHB, phenibut o gabapentinoidi.',
    doseHints: {
      low: 'Qualsiasi dose ha purezza non controllata',
      standard: 'Rischio elevato dopo pause (calo tolleranza)',
      high: 'Associazione con sedativi o via EV (emergenza naloxone)',
      causalNote:
        'Dopo giorni di sospensione o in presenza di benzodiazepine, alcol, GHB o pregabalin, anche quantità minime possono provocare arresto respiratorio; la buprenorfina può scatenare crisi d’astinenza acuta precipitata.',
    },
    roles: [],
    source: 'NIDA · EUDA · WHO Opioid Overdose Guidelines',
  },
  {
    id: 'metanfetamina',
    name: 'Metanfetamina',
    enName: 'Methamphetamine',
    brands: ['Crystal meth', 'Shaboo', 'Ice'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Potentissimo stimolante simpaticomimetico a lunga durata: substrato CYP2D6 (sensibile al pH urinario); grave rischio di crisi ipertensive, aritmie, psicosi, convulsioni e sindrome serotoninergica.',
    doseHints: {
      low: 'Qualsiasi uso non medico è ad alto rischio',
      standard: 'Dosi ripetute: accumulo > 12–24 ore',
      high: 'Binge / inalata / EV (rischio ictus, aritmie, psicosi)',
      causalNote:
        'Ha emivita molto lunga (10–12 ore) e viene bloccata da inibitori CYP2D6 (fluoxetina, paroxetina, bupropione, ritonavir) e alcalinizzanti urinari (topiramato, bicarbonato), moltiplicando tossicità cardiaca e neurologica.',
    },
    roles: [{ enzyme: 'CYP2D6', role: 'substrate', weight: 'primary' }],
    source: 'NIDA · EUDA · Clinical Toxicology · FDA Label Desoxyn',
  },
  {
    id: 'lsd-psilocibina',
    name: 'LSD / Psilocibina (Psichedelici)',
    enName: 'LSD / Psilocybin (Classic psychedelics)',
    brands: ['Acido', 'Funghi allucinogeni', 'DMT / Ayahuasca'],
    category: 'sostanze_nootropi',
    summary:
      'Agonisti serotoninergici 5-HT2A: interazione grave documentata con LITIO (rischio convulsioni e stati confusionali severi) e Tramadolo; gli SSRI ne attenuano l’effetto, gli IMAO potenziano drasticamente DMT/triptamine.',
    doseHints: {
      low: 'Microdosing / dose bassa (studi clinici esplorativi)',
      standard: 'Dose piena (studi psilocibina 25 mg · LSD 100 mcg)',
      high: 'Dosi alte o associazione con IMAO/cannabis/litio',
      causalNote:
        'L’associazione con Litio è la più pericolosa in letteratura (case series con convulsioni generalizzate e ricoveri in PS); attenzione anche a Tramadolo (abbassa soglia convulsiva) e a preparati con IMAO (Ayahuasca).',
    },
    roles: [{ enzyme: 'CYP2D6', role: 'substrate', weight: 'secondary' }],
    source: 'Nayak et al. Pharmacopsychiatry 2021 · EUDA · Clinical Toxicology',
  },
  {
    id: 'protossido-azoto',
    name: 'Protossido d’azoto (N2O)',
    enName: 'Nitrous oxide (Laughing gas / N2O)',
    brands: ['Gas esilarante', 'Bomboline N2O', 'Whippets'],
    category: 'sostanze_nootropi',
    summary:
      'Gas dissociativo che inattiva irreversibilmente la Vitamina B12: l’uso ripetuto provoca neuropatia e danni al midollo spinale, aggravati da metformina, gastroprotettori IPP e metotrexato.',
    doseHints: {
      low: 'Uso sporadico (rischio ipossia acuta)',
      standard: 'Uso frequente settimanale (esaurimento B12)',
      high: 'Uso quotidiano/intenso (rischio paralisi/mielopatia subacuta)',
      causalNote:
        'Ossidando il cobalto della Vitamina B12 blocca la sintesi della mielina e del DNA (interazione tossica nota con metotrexato); chi prende metformina o omeprazolo ha già riserve di B12 ridotte.',
    },
    roles: [],
    source: 'EUDA Nitrous Oxide Report · BMJ Clinical Review · EMA Safety',
  },
  {
    id: 'poppers',
    name: 'Poppers (Nitriti alchilici)',
    enName: 'Poppers (Alkyl nitrites)',
    brands: ['Nitrito di amile', 'Nitrito di isobutile', 'Nitrito di pentile'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Vasodilatatori rapidissimi donatori di ossido nitrico: CONTROINDICAZIONE ASSOLUTA con sildenafil, tadalafil e vardenafil (rischio collasso pressorio letale), oltre a rischio di metaemoglobinemia.',
    doseHints: {
      low: 'Singola inalazione (calo pressorio rapido)',
      standard: 'Inalazioni ripetute (cefalea, ipotensione)',
      high: 'Uso prolungato o ingestione (metaemoglobinemia / emergenza)',
      causalNote:
        'Agiscono con lo stesso meccanismo dei nitrati cardiaci: se associati a Viagra, Cialis o Levitra (anche presi ore prima!) possono causare crollo drastico della pressione e arresto cardiaco.',
    },
    roles: [],
    source: 'FDA Consumer Alert Nitrites · EUDA · EMA PDE5 SmPC',
  },
  {
    id: 'catinoni-sintetici',
    name: 'Catinoni sintetici (3-MMC / 4-MMC)',
    enName: 'Synthetic cathinones (3-MMC / 4-MMC / Mephedrone)',
    brands: ['Mefedrone', '3-MMC', '4-MMC', 'MDPV'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Stimolanti/entactogeni sintetici ad alta azione su serotonina e dopamina (substrato CYP2D6): forte rischio di sindrome serotoninergica con antidepressivi/IMAO, vasospasmo, tachiaritmie e iponatriemia.',
    doseHints: {
      low: 'Purezza e composizione sconosciute',
      standard: 'Redosing frequente (forte compulsione)',
      high: 'Binge multi-dose (crisi ipertensive, aritmie, agitazione grave)',
      causalNote:
        'Le combinazioni con SSRI, SNRI, IMAO, tramadolo o altri stimolanti espongono a ipertermia, tachicardia severa, convulsioni e sindrome serotoninergica.',
    },
    roles: [{ enzyme: 'CYP2D6', role: 'substrate', weight: 'primary' }],
    source: 'EUDA Early Warning System · NIDA · Clinical Toxicology',
  },

  // ==================== NOOTROPI E SOSTANZE BORDERLINE ====================
  {
    id: 'kratom',
    name: 'Kratom (Mitragyna speciosa)',
    enName: 'Kratom (Mitragyna speciosa)',
    brands: ['Mitraginina', '7-idrossimitraginina', 'Estratti Kratom'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Pianta ad azione oppioide e stimolante (NON approvata, vietata in Italia): inibitore FORTE di CYP2D6 e moderato CYP3A4; rischio di depressione respiratoria con sedativi, allungamento QT e danno epatico.',
    doseHints: {
      low: '1–3 g foglia (effetto stimolante lieve — non approvato)',
      standard: '4–6 g foglia (effetto oppioide / sedativo)',
      high: '≥ 8 g o estratti concentrati 7-OH (alto rischio tossico)',
      causalNote:
        'Studi clinici di farmacocinetica dimostrano forte inibizione di CYP2D6 (fa accumulare antidepressivi, antipsicotici, metoprololo e riduce l’attivazione di codeina/tramadolo) e segnalazioni di epatotossicità, convulsioni e QT lungo.',
    },
    roles: [
      { enzyme: 'CYP2D6', role: 'inhibitor', strength: 'strong' },
      { enzyme: 'CYP3A4', role: 'inhibitor', strength: 'moderate', lowDoseStrength: 'weak' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
    ],
    source: 'FDA Kratom Warning · NIH LiverTox · Clinical Pharmacology & Therapeutics',
  },
  {
    id: 'phenibut',
    name: 'Phenibut',
    enName: 'Phenibut',
    brands: ['Acido beta-fenil-GABA', 'Noofen', 'Anvifen'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Analogo GABA-B e gabapentinoide (NON approvato EMA/FDA, diffuso online): forte rischio di sedazione profonda e arresto respiratorio con alcol, benzodiazepine, oppioidi, GHB e pregabalin; rapida dipendenza.',
    doseHints: {
      low: '250–500 mg/die (uso clinico est-europeo)',
      standard: '750–1.500 mg/die (alto rischio tolleranza)',
      high: '≥ 2 g/die (rischio coma con sedativi e astinenza grave)',
      causalNote:
        'Ha emivita lunga e agisce sia sui recettori GABA-B sia sui canali calcio (come pregabalin): l’associazione con alcol, BZD o oppioidi può deprimere il respiro, e la sospensione brusca può causare delirio e agitazione grave.',
    },
    roles: [],
    source: 'FDA Dietary Supplement Warning · EUDA · Clinical Toxicology',
  },
  {
    id: 'armodafinil',
    name: 'Armodafinil',
    enName: 'Armodafinil',
    brands: ['Nuvigil', 'Waklert'],
    category: 'sostanze_nootropi',
    summary:
      'Promotore della veglia (enantiomero R del modafinil a durata più lunga): induttore moderato CYP3A4 (riduce efficacia della pillola anticoncezionale!) e inibitore moderato CYP2C19.',
    doseHints: {
      low: '50–75 mg/mattina',
      standard: '150 mg/mattina (RCP FDA Nuvigil)',
      high: '250 mg/mattina (max RCP)',
      causalNote:
        'RCP FDA Nuvigil: l’induzione di CYP3A4 riduce i livelli dei contraccettivi ormonali (serve contraccezione alternativa fino a 1 mese dopo la sospensione) e di ciclosporina/substrati CYP3A4; prolunga la veglia fino a tarda sera.',
    },
    roles: [
      { enzyme: 'CYP3A4', role: 'inducer', strength: 'moderate' },
      { enzyme: 'CYP2C19', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
    ],
    source: 'FDA Label Nuvigil · Flockhart Table',
  },
  {
    id: 'piracetam',
    name: 'Piracetam (e Racetam)',
    enName: 'Piracetam (and Racetams)',
    brands: ['Nootropil', 'Aniracetam', 'Oxiracetam', 'Noopept'],
    category: 'sostanze_nootropi',
    summary:
      'Nootropo classico (eliminato dai reni, non CYP450): riduce l’aggregazione piastrinica (attenzione sanguinamento con anticoagulanti/antiaggreganti) e in scheda tecnica sono segnalati agitazione/confusione con ormoni tiroidei.',
    doseHints: {
      low: '1,2–2,4 g/die (supporto cognitivo)',
      standard: '2,4–4,8 g/die (RCP Nootropil)',
      high: '7,2–24 g/die (RCP mioclono corticale)',
      causalNote:
        'RCP AIFA Nootropil: non passa dai citocromi, ma ad alte dosi o insieme a warfarin, DOAC, aspirina o clopidogrel aumenta il rischio emorragico; va ridotto nell’insufficienza renale.',
    },
    roles: [],
    source: 'AIFA / EMA SmPC Nootropil',
  },
  {
    id: 'feniletilamina-dmha',
    name: 'DMAA / DMHA / Sinefrina (Pre-workout)',
    enName: 'DMAA / DMHA / Synephrine (Stimulant pre-workouts)',
    brands: ['1,3-DMAA', 'Octodrina / DMHA', 'Arancia amara / Sinefrina'],
    category: 'sostanze_nootropi',
    summary:
      'Stimolanti simpaticomimetici presenti in pre-workout e bruciagrassi (DMAA vietata FDA/WADA): rischio di picchi pressori, tachiaritmie e ischemia se sommati a caffeina alta, stimolanti, T3, clenbuterolo o IMAO.',
    doseHints: {
      low: 'Sinefrina 10–20 mg (integratori UE)',
      standard: 'Sinefrina 30–50 mg + caffeina / DMHA 100 mg',
      high: 'DMAA o mix multi-stimolanti (alto rischio CV)',
      causalNote:
        'La combinazione con caffeina concentrata, efedrina/pseudoefedrina, anfetamine, metilfenidato, IMAO o clenbuterolo è associata in letteratura a crisi ipertensive, aritmie e casi di ictus.',
    },
    roles: [],
    source: 'FDA Warning DMAA/DMHA · EFSA Synephrine · WADA',
  },
  {
    id: 'yohimbina',
    name: 'Yohimbina (Yohimbe)',
    enName: 'Yohimbine (Yohimbe bark)',
    brands: ['Yohimbine HCl', 'Estratto Yohimbe'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Antagonista α2-adrenergico (spesso usato per dimagrire o in integratori online): inibitore moderato CYP2D6; causa ansia acuta, tachicardia e crisi ipertensive con IMAO, triciclici, SNRI, stimolanti e antagonizza la clonidina.',
    doseHints: {
      low: '2,5–5 mg/die',
      standard: '10–15 mg/die (studi clinici storici)',
      high: '≥ 20 mg/die (alto rischio crisi pressoria e panico)',
      causalNote:
        'Inibisce CYP2D6 e aumenta fortemente il rilascio di noradrenalina: può scatenare crisi ipertensive con IMAO/triciclici/SNRI/bupropione e annulla l’effetto antipertensivo della clonidina. Vietata negli integratori UE (EFSA).',
    },
    roles: [
      { enzyme: 'CYP2D6', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP2D6', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' },
    ],
    source: 'EFSA Yohimbe Safety Opinion · NIH NCCIH · Clinical Pharmacology',
  },
  {
    id: 'l-teanina',
    name: 'L-Teanina',
    enName: 'L-Theanine',
    brands: ['Suntheanine', 'L-Teanina capsule'],
    category: 'sostanze_nootropi',
    summary:
      'Aminoacido naturale del tè usato come nootropo/rilassante (spesso insieme alla caffeina): nessuna interazione significativa sui citocromi CYP450; possibile lieve calo pressorio o somma sedativa con ansiolitici.',
    doseHints: {
      low: '100 mg/die',
      standard: '200 mg/die (dose più usata negli studi clinici)',
      high: '400 mg/die',
      causalNote:
        'Profilo di sicurezza favorevole negli studi clinici (100–400 mg/die): tende ad attenuare il nervosismo da caffeina senza bloccare gli enzimi epatici; cautela solo in chi ha pressione molto bassa o assume sedativi forti.',
    },
    roles: [],
    source: 'NIH NCCIH · Clinical Nutrition & Psychopharmacology Trials',
  },
  {
    id: 'citicolina-alfa-gpc',
    name: 'Citicolina / Alpha-GPC (Colinergici)',
    enName: 'Citicoline / Alpha-GPC (Cholinergics)',
    brands: ['CDP-Colina', 'Cognizin', 'Alpha-GPC', 'Colina alfoscerato'],
    category: 'sostanze_nootropi',
    summary:
      'Precursori dell’acetilcolina usati in neurologia e nei stack nootropici (non CYP450): antagonizzano farmaci anticolinergici e possono sommare effetti colinergici con donepezil/rivastigmina.',
    doseHints: {
      low: '250–300 mg/die',
      standard: '500–1.000 mg/die (studi clinici / RCP)',
      high: '≥ 1.200 mg/die (attenzione cefalea/tensione/profilo CV)',
      causalNote:
        'Citicolina (500–1.000 mg/die) ha buona tollerabilità; per Alpha-GPC ad uso cronico prolungato studi osservazionali recenti (JAMA Network Open 2021) raccomandano prudenza sul rischio vascolare.',
    },
    roles: [],
    source: 'AIFA SmPC Colina alfoscerato · JAMA Network Open 2021 · NCCIH',
  },
  {
    id: 'tianeptina',
    name: 'Tianeptina',
    enName: 'Tianeptine',
    brands: ['Stablon', 'Coaxil', 'Prodotti non regolati online'],
    category: 'sostanze_nootropi',
    narrowTherapeuticIndex: true,
    summary:
      'Antidepressivo atipico (approvato in alcuni paesi UE a basse dosi, ma abusato online ad alte dosi come agonista μ-oppioide — allerta FDA): rischio di arresto respiratorio con sedativi/alcol e crisi con IMAO.',
    doseHints: {
      low: '12,5 mg × 2/die (dose ridotta anziano — RCP UE)',
      standard: '12,5 mg × 3/die = 37,5 mg/die (RCP UE)',
      high: '≥ 100–500+ mg/die (abuso oppioide · allerta FDA)',
      causalNote:
        'A 37,5 mg/die è un antidepressivo con profilo distinto (controindicato con IMAO); a dosi sovrafisiologiche vendute online agisce come forte oppioide, con grave dipendenza e rischio letale insieme a benzodiazepine o alcol.',
    },
    roles: [],
    source: 'FDA Tianeptine Warning · EMA/ANSM SmPC Stablon · Clinical Toxicology',
  },

  // ==================== INTEGRATORI NOTI CON INTERAZIONI PROVATE ====================
  {
    id: '5-htp',
    name: '5-HTP / L-Triptofano (Griffonia)',
    enName: '5-HTP / L-Tryptophan (Griffonia)',
    brands: ['Griffonia simplicifolia', '5-idrossitriptofano', 'L-Triptofano'],
    category: 'sostanze_nootropi',
    summary:
      'Precursore diretto della serotonina molto diffuso per umore e sonno: ALTO RISCHIO di sindrome serotoninergica se combinato con antidepressivi (SSRI, SNRI, IMAO, TCA), tramadolo, triptani, linezolid o MDMA.',
    doseHints: {
      low: '50–100 mg/die (5-HTP)',
      standard: '150–300 mg/die (studi clinici)',
      high: '≥ 400 mg/die (o L-triptofano ≥ 2 g/die)',
      causalNote:
        'A differenza dei farmaci, molti pazienti non riferiscono la Griffonia/5-HTP al medico: sommata a SSRI, SNRI, IMAO, tramadolo o MDMA può scatenare agitazione, sudorazione, tremori, febbre e sindrome serotoninergica.',
    },
    roles: [],
    source: 'NIH NCCIH · MedlinePlus · Clinical Toxicology',
  },
  {
    id: 'ashwagandha',
    name: 'Ashwagandha (Withania somnifera)',
    enName: 'Ashwagandha (Withania somnifera)',
    brands: ['KSM-66', 'Sensoril', 'Withania'],
    category: 'sostanze_nootropi',
    summary:
      'Adattogeno popolarissimo: può stimolare la tiroide (casi documentati di tireotossicosi con levotiroxina/T3), sommare sedazione con benzodiazepine e provocare rari casi di danno epatico acuto (LiverTox).',
    doseHints: {
      low: '250–300 mg/die estratto standardizzato',
      standard: '500–600 mg/die (studi clinici ansia/cortisolo)',
      high: '≥ 1.000 mg/die (maggior cautela fegato e tiroide)',
      causalNote:
        'Segnalati casi clinici di ipertiroidismo/tireotossicosi (prudenza con levotiroxina, T3 o malattie tiroidee) e rare epatiti colestatiche documentate su NIH LiverTox; può abbassare lievemente glicemia e pressione.',
    },
    roles: [],
    source: 'NIH LiverTox Ashwagandha · NIH NCCIH · Clinical Endocrinology Reports',
  },
  {
    id: 'ginseng',
    name: 'Ginseng (Panax ginseng)',
    enName: 'Ginseng (Panax ginseng)',
    brands: ['Ginseng coreano', 'Ginseng rosso', 'Estratto Panax'],
    category: 'sostanze_nootropi',
    summary:
      'Tonico vegetale con interazioni cliniche documentate: può ridurre l’efficacia del Warfarin (calo INR in studi randomizzati), potenziare l’ipoglicemia con antidiabetici/insulina e sommare agitazione con stimolanti o IMAO.',
    doseHints: {
      low: '100–200 mg/die estratto standardizzato',
      standard: '200–400 mg/die (studi clinici)',
      high: '≥ 1.000 mg/die (maggior rischio insonnia/interazioni)',
      causalNote:
        'Un noto trial clinico (Yuan et al., Ann Intern Med) ha dimostrato una riduzione significativa dell’INR con Warfarin; attenzione anche con insulina/sulfaniluree (calo glicemia) e IMAO (insonnia, cefalea, agitazione).',
    },
    roles: [],
    source: 'NIH NCCIH · Yuan et al. Ann Intern Med · EMA HMPC',
  },
  {
    id: 'rodiola',
    name: 'Rhodiola rosea (Rodiola)',
    enName: 'Rhodiola rosea',
    brands: ['Rodiola estratto', 'SHR-5'],
    category: 'sostanze_nootropi',
    summary:
      'Adattogeno energizzante: studi clinici mostrano inibizione lieve/moderata di CYP2C9 (può alterare losartan o warfarin) e lieve effetto serotoninergico/attivante da valutare con SSRI, SNRI, IMAO o stimolanti.',
    doseHints: {
      low: '100–200 mg/die',
      standard: '200–400 mg/die (studi clinici fatica/stress)',
      high: '≥ 600 mg/die (rischio agitazione/insonnia)',
      causalNote:
        'Uno studio clinico su volontari sani (Thu et al., 2016) ha mostrato riduzione dell’attività di CYP2C9 (~21%); per la lieve attività monoaminergica conviene cautela con antidepressivi serotoninergici e IMAO.',
    },
    roles: [
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'weak', highDoseStrength: 'moderate' },
    ],
    source: 'NIH NCCIH · EMA HMPC Rhodiola · Clinical Pharmacology Trials',
  },
  {
    id: 'sam-e',
    name: 'SAMe (S-Adenosilmetionina)',
    enName: 'SAMe (S-Adenosylmethionine)',
    brands: ['Samyr', 'Donamet', 'Ademetionina'],
    category: 'sostanze_nootropi',
    summary:
      'Cofattore usato per umore, articolazioni e fegato (farmaco e integratore): aumenta i neurotrasmettitori monoaminergici → rischio serotoninergico con SSRI/SNRI/IMAO/tramadolo e possibile riduzione dell’effetto della levodopa.',
    doseHints: {
      low: '200–400 mg/die',
      standard: '400–800 mg/die (studi clinici / RCP)',
      high: '1.200–1.600 mg/die (studi depressione)',
      causalNote:
        'Da usare con cautela insieme ad antidepressivi serotoninergici e IMAO (rischio sindrome serotoninergica o viraggio maniacale nel disturbo bipolare) e nel Parkinson con levodopa (può ridurne l’efficacia nel tempo).',
    },
    roles: [],
    source: 'NIH NCCIH SAMe · AIFA SmPC Samyr',
  },
  {
    id: 'kava',
    name: 'Kava (Piper methysticum)',
    enName: 'Kava (Piper methysticum)',
    brands: ['Kava-kava', 'Kavalattoni'],
    category: 'sostanze_nootropi',
    summary:
      'Ansiolitico vegetale soggetto a restrizioni per rischio di EPATOTOSSICITÀ grave (EMA/FDA/LiverTox): inibisce CYP1A2, CYP2C19 e CYP2E1, somma sedazione con BZD/alcol e può peggiorare il Parkinson (antagonizza la levodopa).',
    doseHints: {
      low: '60–120 mg kavalattoni/die',
      standard: '120–240 mg kavalattoni/die (studi clinici)',
      high: '≥ 250 mg/die o uso prolungato (alto rischio epatico)',
      causalNote:
        'NIH LiverTox e FDA segnalano casi di epatite grave e insufficienza epatica (evitare con alcol, paracetamolo alto, statine o steroidi orali); frena inoltre CYP1A2/CYP2C19 e somma sonnolenza con benzodiazepine.',
    },
    roles: [
      { enzyme: 'CYP1A2', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP2C19', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP2E1', role: 'inhibitor', strength: 'moderate' },
    ],
    source: 'NIH LiverTox Kava · FDA Advisory · NIH NCCIH',
  },
  {
    id: 'omega-3',
    name: 'Omega-3 ad alte dosi (EPA/DHA)',
    enName: 'High-dose Omega-3 (EPA/DHA)',
    brands: ['Olio di pesce', 'Eskim', 'Seacor', 'Icosapent etile'],
    category: 'sostanze_nootropi',
    summary:
      'Acidi grassi marini (non CYP450): a dosi ≥ 2–4 g/die esercitano un lieve effetto antiaggregante (prudenza sanguinamento con warfarin, DOAC e aspirina) e nei trial recenti (REDUCE-IT/STRENGTH) lieve aumento di fibrillazione atriale.',
    doseHints: {
      low: '1 g/die (integrazione base)',
      standard: '2–3 g/die (trigliceridi — RCP)',
      high: '4 g/die (REDUCE-IT · max RCP)',
      causalNote:
        'A 1 g/die le interazioni sono minime; a 3–4 g/die conviene controllare eventuali lividi/sanguinamenti se associati ad anticoagulanti o antiaggreganti e tenere presente la segnalazione EMA di fibrillazione atriale.',
    },
    roles: [],
    source: 'EMA PRAC Omega-3 Safety · FDA Label Vascepa · NIH NCCIH',
  },
  {
    id: 'aglio-estratto',
    name: 'Aglio (integratori concentrati)',
    enName: 'Garlic (concentrated supplements)',
    brands: ['Estratto d’aglio invecchiato', 'Allicina capsule'],
    category: 'sostanze_nootropi',
    summary:
      'Integratore vascolare concentrato (non l’aglio in cucina): induce P-gp e parzialmente CYP3A4 (calo documentato di farmaci HIV/substrati P-gp) e ha effetto antiaggregante con anticoagulanti e aspirina.',
    doseHints: {
      low: '300–600 mg/die estratto',
      standard: '600–1.200 mg/die (studi clinici pressione/lipidi)',
      high: '≥ 1.800 mg/die (maggior rischio sanguinamento/P-gp)',
      causalNote:
        'Gli estratti concentrati possono ridurre l’esposizione di substrati P-gp/CYP3A4 e aumentare il rischio di sanguinamento con warfarin, DOAC, aspirina o clopidogrel (spesso sospesi 7–10 giorni prima di interventi chirurgici).',
    },
    roles: [
      { enzyme: 'P-gp', role: 'inducer', strength: 'moderate', lowDoseStrength: 'weak' },
      { enzyme: 'CYP3A4', role: 'inducer', strength: 'weak', highDoseStrength: 'moderate' },
    ],
    source: 'NIH NCCIH Garlic · Piscitelli et al. Clin Infect Dis · EMA HMPC',
  },
  {
    id: 'cardo-mariano',
    name: 'Cardo mariano / Silimarina',
    enName: 'Milk thistle / Silymarin',
    brands: ['Legalon', 'Silimarina', 'Silybum marianum'],
    category: 'sostanze_nootropi',
    summary:
      'Fitoterapico epatoprotettore molto usato (specie in palestra): in estratti ad alta biodisponibilità inibisce debolmente/moderatamente CYP2C9 e P-gp (attenzione con warfarin, losartan e statine).',
    doseHints: {
      low: '140–200 mg/die silimarina',
      standard: '280–420 mg/die (studi clinici / Legalon)',
      high: '≥ 600 mg/die o forme fitosomiali ad alto assorbimento',
      causalNote:
        'Le formulazioni standard hanno basso assorbimento, ma gli estratti ad alta dose o fitosomiali (silibina-fosfatidilcolina) possono rallentare CYP2C9 e P-gp (prudenza con warfarin, losartan, metronidazolo).',
    },
    roles: [
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'weak', highDoseStrength: 'moderate' },
      { enzyme: 'P-gp', role: 'inhibitor', strength: 'weak' },
    ],
    source: 'NIH NCCIH Milk Thistle · EMA HMPC · Clinical Pharmacology',
  },
  {
    id: 'zinco-rame',
    name: 'Zinco (integratore / ZMA)',
    enName: 'Zinc (supplement / ZMA)',
    brands: ['Zinco picolinato', 'Zinco gluconato', 'ZMA'],
    category: 'sostanze_nootropi',
    summary:
      'Minerale comunissimo (non CYP450): nello stomaco CHELA e blocca l’assorbimento di antibiotici fluorochinoloni (ciprofloxacina, levofloxacina), tetracicline (doxiciclina) e levotiroxina se non distanziato di 2–4 ore.',
    doseHints: {
      low: '10–15 mg/die (fabbisogno / multivitaminico)',
      standard: '25–30 mg/die (integrazione / ZMA)',
      high: '≥ 40–50 mg/die (limite EFSA/NIH · rischio carenza di rame)',
      causalNote:
        'Distanziare sempre di almeno 2–4 ore da ciprofloxacina, levofloxacina, doxiciclina, levotiroxina e penicillamina; oltre 40 mg/die per mesi può indurre anemia da carenza di rame.',
    },
    roles: [],
    source: 'NIH ODS Zinc · EFSA Tolerable Upper Intake · AIFA SmPC',
  },
];

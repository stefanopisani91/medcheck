import { describe, expect, it } from 'vitest';
import { DRUGS, findDrug } from '../data/drugs';
import { DEFAULT_GENETIC_PROFILE } from '../data/pharmacogenomics';
import { analyzeTherapy } from '../domain/analyzer';
import { searchDrugs } from '../domain/search';
import { decodeTherapyHash, encodeTherapyHash } from '../state/therapyPersistence';

function pick(...ids: string[]) {
  return ids.map((id) => {
    const drug = findDrug(id);
    if (!drug) throw new Error(`Farmaco non trovato: ${id}`);
    return drug;
  });
}

describe('Motore CYP450 e Dosaggio MedCheck', () => {
  it('contiene Topiramato, Anfetamina e almeno 60 voci univoche', () => {
    expect(DRUGS.length).toBeGreaterThanOrEqual(60);
    expect(findDrug('topiramato')).toBeDefined();
    expect(findDrug('anfetamina')).toBeDefined();
    const ids = new Set(DRUGS.map((d) => d.id));
    expect(ids.size).toBe(DRUGS.length);
  });

  it('rileva la doppia via bloccata su Aripiprazolo (CYP2D6 + CYP3A4)', () => {
    const result = analyzeTherapy(
      pick('aripiprazolo', 'fluoxetina', 'claritromicina'),
      { aripiprazolo: 'high' },
    );
    const arip = result.drugSummaries.find((s) => s.drug.id === 'aripiprazolo');
    expect(arip?.dualPathwayHit).toBe(true);
    expect(arip?.status).toBe('increase-strong');
    expect(arip?.doseSummaryNote).toContain('Alto');
  });

  it('modella l’induzione dose-dipendente del Topiramato su CYP3A4 (basso vs alto ≥200 mg)', () => {
    const lowDose = analyzeTherapy(pick('aripiprazolo', 'topiramato'), {
      topiramato: 'low',
      aripiprazolo: 'standard',
    });
    const highDose = analyzeTherapy(pick('aripiprazolo', 'topiramato'), {
      topiramato: 'high',
      aripiprazolo: 'low',
    });

    expect(lowDose.interactions[0]?.strength).toBe('weak');
    expect(highDose.interactions[0]?.strength).toBe('moderate');
    expect(highDose.interactions[0]?.level).toBe('high');
    expect(highDose.interactions[0]?.doseCausalNote).toContain('dose-dipendente');
  });

  it('rileva la doppia pressione su Anfetamina con Topiramato (pH urinario) + Fluoxetina (CYP2D6)', () => {
    const result = analyzeTherapy(
      pick('topiramato', 'anfetamina', 'fluoxetina'),
      { topiramato: 'high', anfetamina: 'standard', fluoxetina: 'standard' },
    );
    const anf = result.drugSummaries.find((s) => s.drug.id === 'anfetamina');
    expect(anf?.dualPathwayHit).toBe(true);
    expect(anf?.status).toBe('increase-strong');
    expect(anf?.enzymesImpacted).toContain('CYP2D6');
    expect(anf?.enzymesImpacted).toContain('Renale / pH');
  });

  it('rileva il calo ~40-48% del Topiramato con Carbamazepina', () => {
    const result = analyzeTherapy(pick('topiramato', 'carbamazepina'));
    const top = result.drugSummaries.find((s) => s.drug.id === 'topiramato');
    expect(top?.status).toBe('decrease-strong');
    expect(
      result.interactions.some(
        (i) => i.substrate.id === 'topiramato' && i.enzyme === 'Epatico',
      ),
    ).toBe(true);
  });

  it('rileva spinte opposte su Olanzapina e profarmaco Clopidogrel + Omeprazolo', () => {
    const conflict = analyzeTherapy(pick('olanzapina', 'fluvoxamina', 'fumo'));
    expect(
      conflict.drugSummaries.find((s) => s.drug.id === 'olanzapina')?.hasConflict,
    ).toBe(true);

    const prodrug = analyzeTherapy(pick('clopidogrel', 'omeprazolo'));
    expect(
      prodrug.drugSummaries.find((s) => s.drug.id === 'clopidogrel')?.status,
    ).toBe('prodrug-impaired');
  });

  it('include tutti i principali antidepressivi (Escitalopram, Vortioxetina, Agomelatina, TCA, ecc.) e ne rileva le interazioni chiave', () => {
    const antidepressants = DRUGS.filter((d) => d.category === 'antidepressivi');
    expect(antidepressants.length).toBeGreaterThanOrEqual(24);

    // Escitalopram + Omeprazolo (CYP2C19)
    const escOmep = analyzeTherapy(pick('escitalopram', 'omeprazolo'), {
      escitalopram: 'high',
    });
    expect(
      escOmep.drugSummaries.find((s) => s.drug.id === 'escitalopram')?.status,
    ).toBe('increase-moderate');

    // Agomelatina + Ciprofloxacina (CYP1A2 forte + margine stretto)
    const agoCipro = analyzeTherapy(pick('agomelatina', 'ciprofloxacina'));
    expect(agoCipro.counts.high).toBe(1);
    expect(
      agoCipro.drugSummaries.find((s) => s.drug.id === 'agomelatina')?.status,
    ).toBe('increase-strong');

    // Vortioxetina + Bupropione (CYP2D6 forte)
    const vortBup = analyzeTherapy(pick('vortioxetina', 'bupropione'));
    expect(
      vortBup.drugSummaries.find((s) => s.drug.id === 'vortioxetina')?.status,
    ).toBe('increase-strong');

    // Amitriptilina + Fluoxetina (doppia via CYP2D6 + CYP2C19)
    const amiFlu = analyzeTherapy(pick('amitriptilina', 'fluoxetina'));
    expect(
      amiFlu.drugSummaries.find((s) => s.drug.id === 'amitriptilina')
        ?.dualPathwayHit,
    ).toBe(true);
  });

  it('distingue benzodiazepine CYP-dipendenti (Triazolam, Bromazepam, Clonazepam) dal gruppo LOT senza interazioni CYP (Lorazepam, Lormetazepam)', () => {
    const bzd = DRUGS.filter((d) => d.category === 'benzodiazepine');
    expect(bzd.length).toBeGreaterThanOrEqual(15);

    // Triazolam + Claritromicina (CYP3A4 forte) -> alta attenzione
    const triClari = analyzeTherapy(pick('triazolam', 'claritromicina'));
    expect(triClari.counts.high).toBe(1);
    expect(
      triClari.drugSummaries.find((s) => s.drug.id === 'triazolam')?.status,
    ).toBe('increase-strong');

    // Lorazepam + Claritromicina -> stabile (UGT diretto, nessun CYP)
    const loraClari = analyzeTherapy(pick('lorazepam', 'claritromicina'));
    expect(loraClari.interactions.length).toBe(0);

    // Bromazepam + Fluvoxamina -> aumento tramite CYP1A2
    const bromFluv = analyzeTherapy(pick('bromazepam', 'fluvoxamina'));
    expect(
      bromFluv.drugSummaries.find((s) => s.drug.id === 'bromazepam')?.status,
    ).toBe('increase-strong');
  });

  it('copre tutte le specialità (oltre 150 voci univoche) e rileva interazioni chiave non-CYP e multi-specialità', () => {
    expect(DRUGS.length).toBeGreaterThanOrEqual(150);
    const ids = new Set(DRUGS.map((d) => d.id));
    expect(ids.size).toBe(DRUGS.length);

    // Lamotrigina + Acido valproico (UGT -> raddoppio esposizione)
    const lamVal = analyzeTherapy(pick('lamotrigina', 'valproato'));
    expect(lamVal.counts.high).toBe(1);
    expect(
      lamVal.drugSummaries.find((s) => s.drug.id === 'lamotrigina')?.status,
    ).toBe('increase-strong');

    // Litio + Ibuprofene (clearance renale)
    const litIbu = analyzeTherapy(pick('litio', 'ibuprofene'));
    expect(litIbu.counts.high).toBe(1);

    // Tamoxifene + Paroxetina (profarmaco CYP2D6 ridotto)
    const tamPar = analyzeTherapy(pick('tamoxifene', 'paroxetina'));
    expect(
      tamPar.drugSummaries.find((s) => s.drug.id === 'tamoxifene')?.status,
    ).toBe('prodrug-impaired');

    // Colchicina + Claritromicina (doppia via CYP3A4 + P-gp)
    const colClari = analyzeTherapy(pick('colchicina', 'claritromicina'));
    expect(
      colClari.drugSummaries.find((s) => s.drug.id === 'colchicina')
        ?.dualPathwayHit,
    ).toBe(true);
  });

  it('include i farmaci geriatrici e di politerapia più comuni (oltre 250 voci univoche) e coglie le trappole classiche', () => {
    expect(DRUGS.length).toBeGreaterThanOrEqual(250);
    const ids = new Set(DRUGS.map((d) => d.id));
    expect(ids.size).toBe(DRUGS.length);

    // Terbinafina (funghi unghie) + Metoprololo -> blocco forte CYP2D6
    const terbMet = analyzeTherapy(pick('terbinafina', 'metoprololo'));
    expect(terbMet.counts.high).toBe(1);

    // Tizanidina + Ciprofloxacina -> blocco forte CYP1A2
    const tizCipro = analyzeTherapy(pick('tizanidina', 'ciprofloxacina'));
    expect(tizCipro.counts.high).toBe(1);

    // Cotrimoxazolo (Bactrim) + Acenocumarolo (Sintrom) -> CYP2C9 su margine stretto
    const bactSint = analyzeTherapy(pick('cotrimoxazolo', 'acenocumarolo'));
    expect(bactSint.counts.high).toBe(1);

    // Gemfibrozil + Repaglinide -> blocco forte CYP2C8
    const gemRep = analyzeTherapy(pick('gemfibrozil', 'repaglinide'));
    expect(gemRep.counts.high).toBe(1);

    // Lercanidipina + Pompelmo -> CYP3A4 forte
    const lercPomp = analyzeTherapy(pick('lercanidipina', 'pompelmo'));
    expect(lercPomp.counts.high).toBe(1);

    // Farmaci puliti sui citocromi (Cardioaspirin + Enalapril + Metformina + Fosfomicina) -> 0 interazioni CYP
    const clean = analyzeTherapy(
      pick('aspirina', 'enalapril', 'metformina', 'fosfomicina'),
    );
    expect(clean.interactions.length).toBe(0);
  });

  it('rileva polimorfismi genetici CPIC e fenoconversione (Drug-Gene-Drug)', () => {
    // CYP2D6 Ultrarapido + Codeina -> allerta CPIC alta (conversione ultrarapida)
    const umCodeine = analyzeTherapy(pick('codeina'), {}, {
      CYP2D6: 'UM',
      CYP2C19: 'NM',
      CYP2C9: 'NM',
    });
    expect(umCodeine.geneticAlerts.length).toBe(1);
    expect(umCodeine.geneticAlerts[0]?.level).toBe('high');
    expect(umCodeine.geneticAlerts[0]?.direction).toBe('prodrug-increased');

    // CYP2C19 Lento + Clopidogrel -> profarmaco ridotto
    const pmClop = analyzeTherapy(pick('clopidogrel'), {}, {
      CYP2D6: 'NM',
      CYP2C19: 'PM',
      CYP2C9: 'NM',
    });
    expect(
      pmClop.drugSummaries.find((s) => s.drug.id === 'clopidogrel')?.status,
    ).toBe('prodrug-impaired');

    // Fenoconversione: genotipo NM su CYP2D6 + Fluoxetina -> diventa PM funzionale
    const pheno = analyzeTherapy(pick('aripiprazolo', 'fluoxetina'));
    expect(pheno.phenoconversions.some((p) => p.enzyme === 'CYP2D6' && p.effective === 'PM')).toBe(true);
  });

  it('rileva interazioni abitudinarie e non metaboliche (Triple Whammy, QT, BZD+Oppioide, Serotonina, Nitrati+PDE5, ACB, Vit.K) anche in inglese', () => {
    // Smettere di fumare bruscamente + Clozapina -> rialzo CYP1A2
    const stopSmoke = analyzeTherapy(pick('stop-fumo', 'clozapina'));
    expect(stopSmoke.counts.high).toBe(1);

    // Triple Whammy renale: Ramipril + Furosemide + Ibuprofene
    const triple = analyzeTherapy(pick('ramipril', 'furosemide', 'ibuprofene'));
    expect(triple.pdAlerts.some((a) => a.kind === 'triple-whammy' && a.level === 'high')).toBe(true);

    // QT CredibleMeds: Citalopram + Claritromicina
    const qt = analyzeTherapy(pick('citalopram', 'claritromicina'));
    expect(qt.pdAlerts.some((a) => a.kind === 'qt' && a.level === 'high')).toBe(true);

    // BZD + Oppioide (FDA Boxed Warning)
    const cns = analyzeTherapy(pick('lorazepam', 'ossicodone'));
    expect(cns.pdAlerts.some((a) => a.kind === 'cns-sedation' && a.level === 'high')).toBe(true);

    // Nitrati + Sildenafil (controindicazione assoluta)
    const hypo = analyzeTherapy(pick('isosorbide', 'sildenafil'));
    expect(hypo.pdAlerts.some((a) => a.kind === 'hypotension' && a.level === 'high')).toBe(true);

    // Vitamina K + Warfarin & Calcio + Levotiroxina
    const food = analyzeTherapy(pick('vitamina-k', 'warfarin', 'calcio', 'levotiroxina'));
    expect(food.pdAlerts.filter((a) => a.kind === 'food-absorption').length).toBe(2);

    // Versione inglese completa
    const enResult = analyzeTherapy(
      pick('ramipril', 'furosemide', 'ibuprofene'),
      {},
      { CYP2D6: 'NM', CYP2C19: 'NM', CYP2C9: 'NM' },
      'en',
    );
    expect(enResult.pdAlerts[0]?.title).toContain('Triple Whammy');
  });

  it('rileva interazioni su vigilanza, veglia, attenzione e sonno (Caffeina + Ritalin + Anfetamina e coppie singole)', () => {
    // Tutte e 3 insieme: Caffeina + Metilfenidato (Ritalin) + Anfetamina -> sovraccarico stimolante ALTO
    const tripleStim = analyzeTherapy(pick('caffeina', 'metilfenidato', 'anfetamina'));
    expect(
      tripleStim.pdAlerts.some(
        (a) => a.kind === 'stimulant-overload' && a.level === 'high',
      ),
    ).toBe(true);

    // Coppia singola: Caffeina + Metilfenidato -> moderata
    const cafRit = analyzeTherapy(pick('caffeina', 'metilfenidato'));
    expect(
      cafRit.pdAlerts.some(
        (a) => a.kind === 'stimulant-overload' && a.level === 'moderate',
      ),
    ).toBe(true);

    // Coppia singola: Caffeina + Anfetamina -> moderata
    const cafAnf = analyzeTherapy(pick('caffeina', 'anfetamina'));
    expect(
      cafAnf.pdAlerts.some(
        (a) => a.kind === 'stimulant-overload' && a.level === 'moderate',
      ),
    ).toBe(true);

    // Coppia singola: Metilfenidato + Anfetamina -> alta
    const ritAnf = analyzeTherapy(pick('metilfenidato', 'anfetamina'));
    expect(
      ritAnf.pdAlerts.some(
        (a) => a.kind === 'stimulant-overload' && a.level === 'high',
      ),
    ).toBe(true);

    // Conflitto sonno-veglia: Anfetamina + Zolpidem & Alcol acuto + Energy drink
    const tugOfWar = analyzeTherapy(pick('anfetamina', 'zolpidem'));
    expect(
      tugOfWar.pdAlerts.some((a) => a.kind === 'sleep-wake-conflict'),
    ).toBe(true);

    const alcoholMask = analyzeTherapy(pick('alcol-acuto', 'energy-drink'));
    expect(
      alcoholMask.pdAlerts.some(
        (a) => a.kind === 'sleep-wake-conflict' && a.level === 'high',
      ),
    ).toBe(true);

    // Privazione di sonno + Bupropione -> allerta alta architettura sonno/soglia
    const sleepDep = analyzeTherapy(pick('privazione-sonno', 'bupropione'));
    expect(
      sleepDep.pdAlerts.some(
        (a) => a.kind === 'sleep-architecture' && a.level === 'high',
      ),
    ).toBe(true);
  });

  it('risolve tutti i gap critici P0 e P1 emersi dalla revisione dei tre medici', () => {
    // Catalogo aggiornato >= 300 voci univoche
    expect(DRUGS.length).toBeGreaterThanOrEqual(300);
    expect(new Set(DRUGS.map((d) => d.id)).size).toBe(DRUGS.length);

    // 1. Duplicazioni & RAAS: doppio anticoagulante, Entresto + Ramipril, doppio FANS, statina + riso rosso
    const dupAnticoag = analyzeTherapy(pick('apixaban', 'warfarin'));
    expect(
      dupAnticoag.pdAlerts.some((a) => a.kind === 'duplication' && a.level === 'high'),
    ).toBe(true);

    const entrestoAce = analyzeTherapy(pick('sacubitril-valsartan', 'ramipril'));
    expect(
      entrestoAce.pdAlerts.some((a) => a.id === 'pd:dup-sacubitril-acei' && a.level === 'high'),
    ).toBe(true);

    const dupNsaid = analyzeTherapy(pick('ibuprofene', 'ketorolac'));
    expect(
      dupNsaid.pdAlerts.some((a) => a.id === 'pd:dup-nsaids' && a.level === 'high'),
    ).toBe(true);

    const statinRedYeast = analyzeTherapy(pick('atorvastatina', 'riso-rosso'));
    expect(
      statinRedYeast.pdAlerts.some((a) => a.id === 'pd:dup-statin-red-yeast'),
    ).toBe(true);

    // 2. Cuore: Beta-bloccante + Verapamil, Ivabradina + Diltiazem, Digossina + Furosemide, Donepezil + Bisoprololo
    const bbCcb = analyzeTherapy(pick('atenololo', 'verapamil'));
    expect(
      bbCcb.pdAlerts.some((a) => a.kind === 'bradycardia' && a.level === 'high'),
    ).toBe(true);

    const digFuro = analyzeTherapy(pick('digossina', 'furosemide'));
    expect(
      digFuro.pdAlerts.some(
        (a) => a.id === 'pd:bradycardia-digoxin-diuretic' && a.level === 'high',
      ),
    ).toBe(true);

    // 3. Interazioni ospedaliere / non-CYP critiche: Simvastatina+Gemfibrozil, Azatioprina+Allopurinolo, Meropenem+Valproato, Litio+Idroclorotiazide
    const simGem = analyzeTherapy(pick('simvastatina', 'gemfibrozil'));
    expect(
      simGem.interactions.some(
        (i) => i.enzyme === 'OATP1B1 / BCRP' && i.level === 'high',
      ),
    ).toBe(true);

    const azaAllo = analyzeTherapy(pick('azatioprina', 'allopurinolo'));
    expect(
      azaAllo.interactions.some(
        (i) => i.enzyme === 'Xantina ossidasi' && i.level === 'high',
      ),
    ).toBe(true);

    const meroVal = analyzeTherapy(pick('meropenem', 'valproato'));
    expect(
      meroVal.interactions.some(
        (i) => i.substrate.id === 'valproato' && i.direction === 'decrease' && i.level === 'high',
      ),
    ).toBe(true);

    const litHctz = analyzeTherapy(pick('litio', 'idroclorotiazide'));
    expect(
      litHctz.interactions.some(
        (i) => i.substrate.id === 'litio' && i.level === 'high',
      ),
    ).toBe(true);

    // 4. Metotrexato + Cotrimoxazolo (pancitopenia) & Cotrimoxazolo + Ramipril (iperkaliemia)
    const mtxBactrim = analyzeTherapy(pick('metotrexato', 'cotrimoxazolo'));
    expect(
      mtxBactrim.pdAlerts.some(
        (a) => a.id === 'pd:renal-mtx-cotrimoxazole' && a.level === 'high',
      ),
    ).toBe(true);

    const bactrimAce = analyzeTherapy(pick('cotrimoxazolo', 'ramipril'));
    expect(
      bactrimAce.pdAlerts.some((a) => a.kind === 'hyperkalemia' && a.level === 'high'),
    ).toBe(true);

    // 5. Fix Ossicodone + Claritromicina + Fluoxetina (NO falso conflitto che maschera overdose CYP3A4!)
    const oxyCombo = analyzeTherapy(pick('ossicodone', 'claritromicina', 'fluoxetina'));
    const oxySummary = oxyCombo.drugSummaries.find((s) => s.drug.id === 'ossicodone');
    expect(oxySummary?.hasConflict).toBe(false);
    expect(oxySummary?.status).toBe('increase-strong');

    // 6. Fix Paxlovid + Clopidogrel (ridotto) vs Paxlovid + Prasugrel (NON ridotto)
    const paxClop = analyzeTherapy(pick('paxlovid', 'clopidogrel'));
    expect(
      paxClop.drugSummaries.find((s) => s.drug.id === 'clopidogrel')?.status,
    ).toBe('prodrug-impaired');

    const paxPras = analyzeTherapy(pick('paxlovid', 'prasugrel'));
    expect(
      paxPras.drugSummaries.find((s) => s.drug.id === 'prasugrel')?.status,
    ).not.toBe('prodrug-impaired');

    // 7. Fix Fenoconversione PGx: CYP2D6 UM + Paroxetina + Codeina -> fenotipo effettivo PM (NO allerta tossica UM!)
    const umBlocked = analyzeTherapy(pick('codeina', 'paroxetina'), {}, { CYP2D6: 'UM' });
    expect(umBlocked.geneticAlerts.some((a) => a.direction === 'prodrug-increased')).toBe(
      false,
    );
    expect(
      umBlocked.geneticAlerts.some(
        (a) => a.direction === 'prodrug-reduced' && a.effectivePhenotype === 'PM',
      ),
    ).toBe(true);

    // 8. Nuovi geni CPIC: SLCO1B1 + Simvastatina, VKORC1 + Warfarin, CYP3A5 + Tacrolimus
    const slcoSimva = analyzeTherapy(pick('simvastatina'), {}, { SLCO1B1: 'PM' });
    expect(
      slcoSimva.geneticAlerts.some((a) => a.enzyme === 'SLCO1B1' && a.level === 'high'),
    ).toBe(true);

    const vkorcWarf = analyzeTherapy(pick('warfarin'), {}, { VKORC1: 'PM' });
    expect(
      vkorcWarf.geneticAlerts.some((a) => a.enzyme === 'VKORC1' && a.level === 'high'),
    ).toBe(true);

    const cyp3a5Tac = analyzeTherapy(pick('tacrolimus'), {}, { CYP3A5: 'NM' });
    expect(
      cyp3a5Tac.geneticAlerts.some(
        (a) =>
          a.enzyme === 'CYP3A5' &&
          a.direction === 'decrease' &&
          a.level === 'high' &&
          a.evidenceTier === 'cpic-guideline',
      ),
    ).toBe(true);

    // Verifica nomenclatura CPIC v0.2: CYP3A5 PM (*3/*3) è standard EU (0 alert), SLCO1B1 usa "Funzione scarsa", VKORC1 usa "A/A"
    const cyp3a5EuDefault = analyzeTherapy(pick('tacrolimus'), {}, { CYP3A5: 'PM' });
    expect(cyp3a5EuDefault.geneticAlerts.length).toBe(0);
    expect(slcoSimva.geneticAlerts[0]?.phenotypeLabel).toContain('Funzione scarsa');
    expect(vkorcWarf.geneticAlerts[0]?.phenotypeLabel).toContain('A/A');

    // Verifica distinzione fonti: Clopidogrel CYP2C19 = linea guida CPIC, ma un substrato senza linea guida CPIC (es. Cilostazolo) = pk-extrapolated
    const nonCpicSub = analyzeTherapy(pick('cilostazolo'), {}, { CYP2C19: 'PM' });
    expect(nonCpicSub.geneticAlerts[0]?.evidenceTier).toBe('pk-extrapolated');
    expect(nonCpicSub.geneticAlerts[0]?.source).not.toContain('CPIC® 2023');

    // Verifica ondansetron CPIC 2017: solo UM (nessun alert in PM!)
    const ondaPm = analyzeTherapy(pick('ondansetron'), {}, { CYP2D6: 'PM' });
    const ondaUm = analyzeTherapy(pick('ondansetron'), {}, { CYP2D6: 'UM' });
    expect(ondaPm.geneticAlerts.length).toBe(0);
    expect(ondaUm.geneticAlerts.some((a) => a.evidenceTier === 'cpic-guideline')).toBe(true);

    // Verifica classificazione clinica + fonti consultabili con URL verificati
    expect(simGem.interactions[0]?.clinicalRelevance).toBe('contraindicated');
    expect(simGem.interactions[0]?.sourceRefs.every((r) => r.url.startsWith('https://'))).toBe(
      true,
    );
    expect(entrestoAce.pdAlerts[0]?.clinicalRelevance).toBe('contraindicated');
    expect(entrestoAce.pdAlerts[0]?.sourceRefs.length).toBeGreaterThan(0);

    // 9. Sindromi P1: SIADH, Ipoglicemia, ACB numerico + Antagonismo Demenza, Parkinson, Soglia convulsiva, Ferro + Levodopa, Pompelmo + Bilastina
    const siadh = analyzeTherapy(pick('idroclorotiazide', 'escitalopram'));
    expect(siadh.pdAlerts.some((a) => a.kind === 'hyponatremia' && a.level === 'high')).toBe(
      true,
    );

    const hypo = analyzeTherapy(pick('glimepiride', 'propranololo'));
    expect(hypo.pdAlerts.some((a) => a.kind === 'hypoglycemia')).toBe(true);

    const acbDem = analyzeTherapy(pick('donepezil', 'ossibutinina'));
    expect(
      acbDem.pdAlerts.some((a) => a.id === 'pd:anticholinergic-chei-antagonism'),
    ).toBe(true);
    expect(
      acbDem.pdAlerts.some((a) => a.id === 'pd:anticholinergic' && a.title.includes('ACB 3')),
    ).toBe(true);

    const parkinson = analyzeTherapy(pick('levodopa', 'metoclopramide'));
    expect(parkinson.pdAlerts.some((a) => a.kind === 'dopamine' && a.level === 'high')).toBe(
      true,
    );

    const seizureStandalone = analyzeTherapy(pick('bupropione', 'tramadolo'));
    expect(
      seizureStandalone.pdAlerts.some((a) => a.kind === 'seizure' && a.level === 'high'),
    ).toBe(true);

    const ironDopa = analyzeTherapy(pick('ferro-orale', 'levodopa'));
    expect(
      ironDopa.pdAlerts.some((a) => a.id === 'pd:food-iron-levodopa' && a.level === 'high'),
    ).toBe(true);

    const grapefruitBilastina = analyzeTherapy(pick('pompelmo', 'bilastina'));
    expect(
      grapefruitBilastina.interactions.some(
        (i) => i.enzyme === 'OATP1A2' && i.direction === 'decrease',
      ),
    ).toBe(true);

    // 10. Linezolid + Metilfenidato (crisi ipertensiva IMAO) & Ossicodone + Pregabalin (FDA high)
    const linezStim = analyzeTherapy(pick('linezolid', 'metilfenidato'));
    expect(
      linezStim.pdAlerts.some((a) => a.id === 'pd:maoi-hypertensive-crisis' && a.level === 'high'),
    ).toBe(true);

    const oxyPregab = analyzeTherapy(pick('ossicodone', 'pregabalin'));
    expect(
      oxyPregab.pdAlerts.some((a) => a.id === 'pd:cns-opioid-gabapentinoid' && a.level === 'high'),
    ).toBe(true);

    // 11. IMAO A/B/correlati, Tiramina, Sonirem e Z-drug/DORA (314 voci)
    expect(DRUGS.length).toBeGreaterThanOrEqual(314);
    expect(findDrug('zolpidem')?.brands).toContain('Sonirem');

    const maoiTyramine = analyzeTherapy(pick('tranilcipromina', 'tiramina'));
    expect(
      maoiTyramine.pdAlerts.some(
        (a) => a.id === 'pd:maoi-tyramine-crisis' && a.clinicalRelevance === 'contraindicated',
      ),
    ).toBe(true);

    const dupMaoi = analyzeTherapy(pick('fenelzina', 'safinamide'));
    expect(
      dupMaoi.pdAlerts.some(
        (a) => a.id === 'pd:dup-maoi' && a.clinicalRelevance === 'contraindicated',
      ),
    ).toBe(true);

    const mbSsri = analyzeTherapy(pick('blu-di-metilene', 'escitalopram'));
    expect(mbSsri.pdAlerts.some((a) => a.kind === 'serotonin' && a.level === 'high')).toBe(
      true,
    );

    const doraCyp = analyzeTherapy(pick('daridorexant', 'claritromicina'));
    expect(
      doraCyp.interactions.some(
        (i) => i.substrate.id === 'daridorexant' && i.enzyme === 'CYP3A4' && i.level === 'high',
      ),
    ).toBe(true);

    const eszopOpioid = analyzeTherapy(pick('eszopiclone', 'ossicodone'));
    expect(
      eszopOpioid.pdAlerts.some((a) => a.id === 'pd:cns-bzd-opioid' && a.level === 'high'),
    ).toBe(true);

    // 12. Farmacologia classica da manuale (Goodman & Gilman / reparto — 336 voci)
    expect(DRUGS.length).toBeGreaterThanOrEqual(336);
    expect(new Set(DRUGS.map((d) => d.id)).size).toBe(DRUGS.length);

    // Effetto Antabuse: Disulfiram + Alcol (controindicata) & Metronidazolo + Alcol
    const antabuse = analyzeTherapy(pick('disulfiram', 'alcol-acuto'));
    expect(
      antabuse.pdAlerts.some(
        (a) => a.id === 'pd:classic-disulfiram-alcohol' && a.clinicalRelevance === 'contraindicated',
      ),
    ).toBe(true);

    // Ergotismo storico: Ergotamina + Claritromicina (controindicata)
    const ergot = analyzeTherapy(pick('ergotamina', 'claritromicina'));
    expect(
      ergot.interactions.some(
        (i) => i.substrate.id === 'ergotamina' && i.clinicalRelevance === 'contraindicated',
      ),
    ).toBe(true);

    // Pseudotumor cerebri: Isotretinoina + Doxiciclina (controindicata)
    const pseudo = analyzeTherapy(pick('isotretinoina', 'doxiciclina'));
    expect(
      pseudo.pdAlerts.some(
        (a) => a.id === 'pd:classic-pseudotumor-cerebri' && a.clinicalRelevance === 'contraindicated',
      ),
    ).toBe(true);

    // Ototossicità & nefrotossicità: Vancomicina + Gentamicina / Furosemide / Piperacillina-Tazobactam
    const vancOto = analyzeTherapy(pick('vancomicina', 'furosemide'));
    expect(
      vancOto.pdAlerts.some(
        (a) => a.id === 'pd:classic-aminoglycoside-toxicity' && a.title.includes('ototossicità'),
      ),
    ).toBe(true);

    const vancPip = analyzeTherapy(pick('vancomicina', 'piperacillina-tazobactam'));
    expect(
      vancPip.pdAlerts.some((a) => a.id === 'pd:classic-aminoglycoside-toxicity'),
    ).toBe(true);

    // Blocco tubulare renale OAT: Probenecid + Metotrexato
    const probMtx = analyzeTherapy(pick('probenecid', 'metotrexato'));
    expect(
      probMtx.interactions.some((i) => i.id === 'oat:probenecid->metotrexato' && i.level === 'high'),
    ).toBe(true);

    // Sequestro fisico GI: Colestiramina + Warfarin & Carbone attivo + Levotiroxina
    const resin = analyzeTherapy(pick('colestiramina', 'warfarin'));
    expect(
      resin.pdAlerts.some((a) => a.id === 'pd:classic-cholestyramine-binding' && a.level === 'high'),
    ).toBe(true);

    // Antagonismo GI: Buscopan (scopolamina) vs Levopraid (levosulpiride)
    const giAntag = analyzeTherapy(pick('scopolamina', 'levosulpiride'));
    expect(
      giAntag.pdAlerts.some((a) => a.id === 'pd:classic-gi-antagonism'),
    ).toBe(true);

    // Chinidina + Digossina (classico blocco P-gp + QT)
    const quinDig = analyzeTherapy(pick('chinidina', 'digossina'));
    expect(
      quinDig.interactions.some((i) => i.enzyme === 'P-gp' && i.substrate.id === 'digossina'),
    ).toBe(true);

    // Destrometorfano (sciroppo tosse) + Paroxetina -> CYP2D6 + Serotonina!
    const dxmParox = analyzeTherapy(pick('destrometorfano', 'paroxetina'));
    expect(dxmParox.interactions.some((i) => i.enzyme === 'CYP2D6')).toBe(true);
    expect(dxmParox.pdAlerts.some((a) => a.kind === 'serotonin')).toBe(true);
  });

  it('copre ormoni sostitutivi, peptidi dimagranti (GLP-1/GIP), steroidi anabolizzanti e sostanze da palestra', () => {
    const uniqueIds = new Set(DRUGS.map((d) => d.id));
    expect(uniqueIds.size).toBeGreaterThanOrEqual(360);

    // 1. Oxandrolone + Warfarin -> CYP2C9 forte + potenziamento epatico VKA
    const oxaWarf = analyzeTherapy(pick('oxandrolone', 'warfarin'));
    expect(
      oxaWarf.interactions.some(
        (i) => i.modulator.id === 'oxandrolone' && i.substrate.id === 'warfarin' && i.level === 'high',
      ),
    ).toBe(true);

    // 2. Tirzepatide + Etinilestradiolo (pillola) -> calo assorbimento FDA/EMA + svuotamento gastrico
    const tirzPill = analyzeTherapy(pick('tirzepatide', 'etinilestradiolo'));
    expect(
      tirzPill.interactions.some((i) => i.id === 'gastric:tirzepatide->etinilestradiolo'),
    ).toBe(true);
    expect(
      tirzPill.pdAlerts.some((a) => a.kind === 'gastric-emptying'),
    ).toBe(true);

    // 3. Tirzepatide + Insulina -> ipoglicemia
    const tirzIns = analyzeTherapy(pick('tirzepatide', 'insulina'));
    expect(
      tirzIns.pdAlerts.some((a) => a.id === 'pd:glp1-hypoglycemia' && a.level === 'high'),
    ).toBe(true);

    // 4. Clenbuterolo + Furosemide + Liotironina (T3) -> ipopotassiemia/QT + tempesta adrenergica
    const clenStack = analyzeTherapy(pick('clenbuterolo', 'furosemide', 'liotironina'));
    expect(
      clenStack.pdAlerts.some((a) => a.id === 'pd:clenbuterol-hypokalemia-qt'),
    ).toBe(true);
    expect(
      clenStack.pdAlerts.some((a) => a.id === 'pd:clenbuterol-adrenergic-storm'),
    ).toBe(true);

    // 5. Stanozololo + Atorvastatina -> epatotossicità cumulativa
    const stanoStat = analyzeTherapy(pick('stanozololo', 'atorvastatina'));
    expect(
      stanoStat.pdAlerts.some((a) => a.kind === 'hepatotoxicity' && a.level === 'high'),
    ).toBe(true);

    // 6. Estradiolo (TOS) + Lamotrigina & Levotiroxina -> UGT1A4 & TBG
    const estCombo = analyzeTherapy(pick('estradiolo-tos', 'lamotrigina', 'levotiroxina'));
    expect(
      estCombo.interactions.some((i) => i.id === 'ugt:estradiolo-tos->lamotrigina'),
    ).toBe(true);
    expect(
      estCombo.interactions.some((i) => i.id === 'hepatic:estradiolo-tos->levotiroxina-tbg'),
    ).toBe(true);

    // 7. Somatropina (GH) + Idrocortisone -> 11β-HSD1
    const ghHydro = analyzeTherapy(pick('somatropina', 'idrocortisone'));
    expect(
      ghHydro.interactions.some((i) => i.id === 'hepatic:somatropina->idrocortisone'),
    ).toBe(true);

    // 8. Clomifene + Fluoxetina -> profarmaco CYP2D6 ridotto
    const clomFlux = analyzeTherapy(pick('clomifene', 'fluoxetina'));
    expect(
      clomFlux.interactions.some(
        (i) => i.substrate.id === 'clomifene' && i.direction === 'prodrug-reduced',
      ),
    ).toBe(true);

    // 9. Peptidi sperimentali non approvati (Retatrutide, MK-677, BPC-157) -> avviso trasparente
    const expPeptides = analyzeTherapy(pick('retatrutide', 'mk-677', 'bpc-157', 'metformina'), {}, undefined, 'en');
    expect(
      expPeptides.pdAlerts.some((a) => a.kind === 'unapproved-peptide'),
    ).toBe(true);
    expect(
      expPeptides.pdAlerts.some((a) => a.id === 'pd:hormone-insulin-resistance'),
    ).toBe(true);
  });

  it('copre sostanze d’abuso, nootropi, integratori e avviso purezza solo condizionale', () => {
    const uniqueIds = new Set(DRUGS.map((d) => d.id));
    expect(uniqueIds.size).toBeGreaterThanOrEqual(390);
    expect(uniqueIds.size).toBe(DRUGS.length);

    // 1. Neutralità: su farmaci o integratori normali NON deve apparire l'avviso Drug Checking / purezza
    const standardCheck = analyzeTherapy(pick('escitalopram', '5-htp'));
    expect(
      standardCheck.pdAlerts.some((a) => a.id === 'pd:tox-purity-adulteration-notice'),
    ).toBe(false);
    expect(
      standardCheck.pdAlerts.some((a) => a.kind === 'serotonin' && a.level === 'high'),
    ).toBe(true);

    // 2. Avviso purezza/spettrometria appare SOLO se selezionata deliberatamente una sostanza non regolamentata
    const streetCheck = analyzeTherapy(pick('cocaina', 'alcol-acuto', 'propranololo'));
    expect(
      streetCheck.pdAlerts.some((a) => a.id === 'pd:tox-purity-adulteration-notice'),
    ).toBe(true);
    expect(
      streetCheck.pdAlerts.some((a) => a.id === 'pd:tox-cocaine-alcohol-cocaethylene' && a.level === 'high'),
    ).toBe(true);
    expect(
      streetCheck.pdAlerts.some((a) => a.id === 'pd:tox-cocaine-betablocker' && a.clinicalRelevance === 'contraindicated'),
    ).toBe(true);

    // 3. Poppers + Sildenafil -> controindicazione collasso pressorio
    const poppersCheck = analyzeTherapy(pick('poppers', 'sildenafil'));
    expect(
      poppersCheck.pdAlerts.some((a) => a.id === 'pd:tox-poppers-pde5' && a.clinicalRelevance === 'contraindicated'),
    ).toBe(true);

    // 4. GHB + Alprazolam -> coma / arresto respiratorio
    const ghbBzd = analyzeTherapy(pick('ghb', 'alprazolam'));
    expect(
      ghbBzd.pdAlerts.some((a) => a.id === 'pd:tox-ghb-sedatives' && a.clinicalRelevance === 'contraindicated'),
    ).toBe(true);

    // 5. LSD / Psilocibina + Litio -> convulsioni gravi
    const lsdLithium = analyzeTherapy(pick('lsd-psilocibina', 'litio'));
    expect(
      lsdLithium.pdAlerts.some((a) => a.id === 'pd:tox-lsd-lithium' && a.clinicalRelevance === 'contraindicated'),
    ).toBe(true);

    // 6. Protossido d'azoto + Metformina -> inattivazione B12
    const n2oMet = analyzeTherapy(pick('protossido-azoto', 'metformina'));
    expect(
      n2oMet.pdAlerts.some((a) => a.id === 'pd:tox-nitrous-b12-depletion' && a.level === 'high'),
    ).toBe(true);

    // 7. Kratom (forte CYP2D6) + Codeina (profarmaco)
    const kratomCod = analyzeTherapy(pick('kratom', 'codeina'));
    expect(
      kratomCod.interactions.some((i) => i.substrate.id === 'codeina' && i.direction === 'prodrug-reduced'),
    ).toBe(true);

    // 8. Ginseng + Warfarin (calo INR) & Zinco + Ciprofloxacina (chelazione) & Ashwagandha + Levotiroxina
    const suppCombo = analyzeTherapy(
      pick('ginseng', 'warfarin', 'zinco-rame', 'ciprofloxacina', 'ashwagandha', 'levotiroxina'),
    );
    expect(suppCombo.interactions.some((i) => i.id === 'hepatic:ginseng->warfarin')).toBe(true);
    expect(suppCombo.pdAlerts.some((a) => a.id === 'pd:tox-zinc-chelation')).toBe(true);
    expect(suppCombo.pdAlerts.some((a) => a.id === 'pd:tox-ashwagandha-thyroid')).toBe(true);

    // 9. Kava + Paracetamolo (LiverTox) & Yohimbina + Clonidina
    const kavaYoh = analyzeTherapy(pick('kava', 'paracetamolo', 'yohimbina', 'clonidina'));
    expect(kavaYoh.pdAlerts.some((a) => a.id === 'pd:tox-herbal-hepatotoxicity' && a.level === 'high')).toBe(true);
    expect(kavaYoh.pdAlerts.some((a) => a.id === 'pd:tox-yohimbine-hypertensive' && a.level === 'high')).toBe(true);
  });

  it('codifica e ripristina il link terapia (con dosi, genetica e vista) filtrando voci non valide', () => {
    const hash = encodeTherapyHash({
      selectedIds: ['escitalopram', 'warfarin', 'testosterone', 'id-inesistente'],
      doses: { escitalopram: 'high', warfarin: 'low', testosterone: 'standard' },
      genetics: { ...DEFAULT_GENETIC_PROFILE, CYP2D6: 'PM' },
      lang: 'en',
      viewMode: 'patient',
    });
    expect(hash.startsWith('#')).toBe(true);
    expect(hash).not.toContain('id-inesistente');

    const decoded = decodeTherapyHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.selectedIds).toEqual(['escitalopram', 'warfarin', 'testosterone']);
    expect(decoded?.doses).toEqual({ escitalopram: 'high', warfarin: 'low' });
    expect(decoded?.genetics.CYP2D6).toBe('PM');
    expect(decoded?.lang).toBe('en');
    expect(decoded?.viewMode).toBe('patient');
    expect(decodeTherapyHash('')).toBeNull();
  });

  it('trova farmaci anche con piccoli refusi, senza accenti o tramite sinonimi comuni', () => {
    expect(searchDrugs(DRUGS, 'escitalopran', 'all', 'it')[0]?.id).toBe('escitalopram');
    expect(searchDrugs(DRUGS, 'ozempik', 'all', 'it').some((d) => d.id === 'semaglutide')).toBe(true);
    expect(searchDrugs(DRUGS, 'ashwaganda', 'all', 'it')[0]?.id).toBe('ashwagandha');
    expect(searchDrugs(DRUGS, 'caffe', 'all', 'it').some((d) => d.id === 'caffeina')).toBe(true);
    expect(searchDrugs(DRUGS, '5htp', 'all', 'it')[0]?.id).toBe('5-htp');
    expect(searchDrugs(DRUGS, 'tiroide', 'all', 'it').some((d) => d.id === 'levotiroxina')).toBe(true);
    expect(searchDrugs(DRUGS, 'pillola', 'all', 'it').some((d) => d.id === 'etinilestradiolo')).toBe(true);
    expect(searchDrugs(DRUGS, 'colesterolo', 'all', 'it').some((d) => d.id === 'atorvastatina')).toBe(true);
  });
});

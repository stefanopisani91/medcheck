# MedCheck — Polypharmacy Interaction & Pharmacogenomics Explorer

**Live Demo:** https://medcheck-rx.netlify.app *(100% client-side, bilingual IT/EN, zero tracking)*

**MedCheck** is a clean, client-side, bilingual (**Italian / English**) scientific web app for exploring complex polypharmacy interactions across **301 curated medications and lifestyle factors**, **9 human CYP450 / P-gp pathways + hepatic/renal transporters (OATP1B1/BCRP, OATP1A2, OCT2, UGT, xanthine oxidase)**, **19 non-metabolic pharmacodynamic domains**, **dose-tier causal effects**, and **6 CPIC® pharmacogenomics genes with live phenoconversion detection**.

> **Disclaimer:** MedCheck is strictly an educational and clinical-pharmacology exploration tool. It does not replace medical advice, clinical judgment, or therapeutic drug monitoring, and must never be used to start, stop, or alter a prescription independently.

## Key Capabilities

- **301 Verified Medications & Lifestyle Factors (12 Medical Specialties):** Covers antidepressants, benzodiazepines & Z-drugs, antipsychotics & mood stabilizers, neurology/ADHD/geriatrics, cardiology & anticoagulants (including enoxaparin, sotalol), gastroenterology, infectious diseases (including linezolid, moxifloxacin, meropenem), endocrinology & diabetes, pulmonology, pain/rheumatology/urology (including thiocolchicoside), immunology/oncology (including azathioprine), plus lifestyle factors and key minerals/vitamins (grapefruit, St. John's wort, smoking & abrupt cessation, caffeine, energy drinks, alcohol, oral iron, magnesium/antacids, potassium supplements, Vitamin K, Vitamin B12, folic acid, black licorice, sleep deprivation).
- **Multi-Drug CYP450, P-gp & Transporter Engine:** Maps substrates, inhibitors, and inducers across `CYP3A4`, `CYP2D6`, `CYP2C19`, `CYP2C9`, `CYP1A2`, `CYP2B6`, `CYP2C8`, `CYP2E1`, and `P-gp`, plus non-CYP PK rules (`OATP1B1/BCRP` statins + gemfibrozil/cyclosporine, `OATP1A2` grapefruit + fexofenadine/bilastine, `OCT2/MATE1` metformin, xanthine oxidase azathioprine + allopurinol/febuxostat, carbapenem + valproate, UGT1A4 lamotrigine + valproate/estrogens, urinary pH topiramate + amphetamine/memantine, renal lithium clearance with NSAIDs/diuretics/ACE-i/ARBs, Paxlovid + clopidogrel).
- **Dose-Tier Causal Modeling (`Low` / `Standard` / `High`):** Adjusts dose-dependent modulators and FDA caps (e.g., Topiramate `≥ 200 mg/day`, Simvastatin `20 mg` cap with Amlodipine, high-dose Sertraline/Fluconazole).
- **CPIC® Pharmacogenomics (6 Genes) & Effective Phenoconversion:** Configure patient phenotypes for `CYP2D6`, `CYP2C19`, `CYP2C9`, `SLCO1B1` (statins), `VKORC1` (warfarin/acenocoumarol), and `CYP3A5` (tacrolimus), with live **drug-induced phenoconversion** driving effective alerts and HLA-B\*15:02 / HLA-B\*58:01 safety notes.
- **19 Non-Metabolic (Pharmacodynamic & Organ) Domains:** Screens therapeutic duplications & RAAS contraindications (Sacubitril/Valsartan + ACE-i, dual anticoagulants, dual NSAIDs, statin + red yeast rice), bradycardia/AV block & digoxin hypokalemia, CredibleMeds® QT prolongation + K+-losing diuretics, CNS sedation (Opioids + BZD or Gabapentinoids, Buprenorphine conflict), serotonin syndrome & MAOI/Linezolid hypertensive crisis, alertness/stimulant overload & sleep–wake conflicts, renal Triple Whammy & methotrexate (including co-trimoxazole/PPIs/leflunomide), bleeding, hyperkalemia, hyponatremia/SIADH, hypoglycemia & beta-blocker masking, orthostatic falls (FRIDs), weighted numeric **ACB score** + dementia antagonism, dopamine/Parkinson antagonism, standalone seizure threshold, gastric pH, and mineral chelation.
- **Bilingual (`IT / EN`) & Full-Report A4 Print Sheet:** Instant language toggle, automatic suggested lab/clinical monitoring checklist, and full multi-section A4 print view for medical appointments.

## Scientific References

- **FDA** — *Drug Development and Drug Interactions: Table of Substrates, Inhibitors and Inducers* & *Table of Pharmacogenetic Associations*
- **Indiana University School of Medicine** — *Flockhart Table™* of Cytochrome P450 Drug Interactions
- **CPIC®** — *Clinical Pharmacogenetics Implementation Consortium* Guidelines (`cpicpgx.org`) & **PharmGKB / ClinPGx**
- **CredibleMeds®** — *QTdrugs.org* QT Prolongation Risk Lists
- **AGS Beers Criteria®** — Geriatric Polypharmacy & Anticholinergic Cognitive Burden (ACB)

## Quick Start

```bash
npm install
npm run dev      # Start local dev server (http://localhost:5174)
npm test         # Run unit test suite (Vitest)
npm run build    # Type-check & production bundle
```

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS · Lucide Icons · Vitest — 100% client-side, zero tracking, zero external API keys required.

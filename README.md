# MedCheck — Polypharmacy Interaction & Pharmacogenomics Explorer

**Live Demo:** https://medcheck-rx.netlify.app *(100% client-side, bilingual IT/EN, zero tracking)*

**MedCheck (v0.03)** is a clean, client-side, bilingual (**Italian / English**) scientific web app for exploring complex polypharmacy interactions across **336 curated medications and lifestyle factors**, **9 human CYP450 / P-gp pathways + hepatic/renal transporters (OATP1B1/BCRP, OATP1A2, OCT2/MATE1, OAT1/OAT3, UGT, xanthine oxidase)**, **19 non-metabolic pharmacodynamic domains**, **dose-tier causal effects**, and **6 CPIC® pharmacogenomics genes with live phenoconversion detection** and clickable official source links.

> **Disclaimer:** MedCheck is strictly an educational and clinical-pharmacology exploration tool. It does not replace medical advice, clinical judgment, or therapeutic drug monitoring, and must never be used to start, stop, or alter a prescription independently.

## Key Capabilities

- **336 Verified Medications, Classic Ward Drugs & Lifestyle Factors (12 Medical Specialties):** Covers antidepressants (including irreversible & selective MAO-A/B inhibitors), benzodiazepines, Z-drugs & DORA hypnotics (including zolpidem/Sonirem, zaleplon, eszopiclone, etizolam, daridorexant, suvorexant), antipsychotics & mood stabilizers (including pimozide, levosulpiride), classic hospital/textbook agents (vancomycin, gentamicin, piperacillin/tazobactam, isoniazid, chloramphenicol, disulfiram, ergotamine, quinidine, primidone, probenecid, indomethacin, cholestyramine, sucralfate, isotretinoin, pethidine, dextromethorphan, scopolamine, biperiden, methyldopa, methylene blue), plus dietary/lifestyle triggers (tyramine-rich foods, activated charcoal, grapefruit, St. John's wort, smoking & abrupt cessation, caffeine, energy drinks, alcohol, oral iron, magnesium/antacids, potassium supplements, Vitamin K, Vitamin B12, folic acid, black licorice, sleep deprivation).
- **Concise Clinical Output with Expandable Details:** Priority summary banner at the top, structured 4-field cards (Clinical Relevance, Interacting Pair, Effect/Mechanism, Flexible Management Options) with collapsible "Show details" panels and direct clickable links to official guidelines (CPIC®, FDA, Flockhart, CredibleMeds®, Beers 2023, STOPP v3, AIFA, EMA).
- **Audited CPIC® Pharmacogenomics (6 Genes) & Official Nomenclature:** Uses exact official nomenclature (`CYP2D6`, `CYP2C19`, `CYP2C9`, `SLCO1B1` Normal/Decreased/Poor Function, `VKORC1` `-1639G>A` genotypes, `CYP3A5` Poor Metabolizer `*3/*3` as European standard), explicitly separates official **CPIC® Guidelines** and **FDA PGx Table** entries from expected PK mechanisms, and models live **drug-induced phenoconversion**.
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

## Credits

Concept & direction by **Stefano Pisani** · Co-authored with **Gemini Neon**.

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS · Lucide Icons · Vitest — 100% client-side, zero tracking, zero external API keys required.

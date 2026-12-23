# MedCheck — Polypharmacy Interaction & Pharmacogenomics Explorer

**Live Demo:** https://medcheck-rx.netlify.app *(100% client-side, bilingual IT/EN, zero tracking)*

**MedCheck (v0.04)** is a clean, client-side, bilingual (**Italian / English**) scientific web app for exploring complex polypharmacy interactions across **362 curated medications, hormones, peptides, and lifestyle factors**, **9 human CYP450 / P-gp pathways + hepatic/renal transporters (OATP1B1/BCRP, OATP1A2, OCT2/MATE1, OAT1/OAT3, UGT, xanthine oxidase)**, **23 non-metabolic pharmacodynamic domains**, **dose-tier causal effects aligned with official labels and clinical trials**, and **6 CPIC® pharmacogenomics genes with live phenoconversion detection** and clickable official source links.

> **Disclaimer:** MedCheck is strictly an educational and clinical-pharmacology exploration tool. It does not replace medical advice, clinical judgment, or therapeutic drug monitoring, and must never be used to start, stop, or alter a prescription independently.

## Key Capabilities

- **362 Verified Medications, Hormones, Peptides & Lifestyle Factors (13 Medical Specialties):** Covers antidepressants (including irreversible & selective MAO-A/B inhibitors), benzodiazepines, Z-drugs & DORA hypnotics, antipsychotics & mood stabilizers, classic hospital/textbook agents, **replacement & anabolic hormones, weight-loss incretin peptides (GLP-1/GIP/triple agonists), gym ancillaries & clearly flagged investigational peptides (Endocrine Society, AIFA/EMA/FDA, WADA)**, plus dietary/lifestyle triggers.
- **Concise Clinical Output with Expandable Details:** Priority summary banner at the top, structured 4-field cards (Clinical Relevance, Interacting Pair, Effect/Mechanism, Flexible Management Options) with collapsible "Show details" panels and direct clickable links to official guidelines (CPIC®, FDA, Flockhart, CredibleMeds®, Beers 2023, STOPP v3, AIFA, EMA).
- **Audited CPIC® Pharmacogenomics (6 Genes) & Official Nomenclature:** Uses exact official nomenclature (`CYP2D6`, `CYP2C19`, `CYP2C9`, `SLCO1B1` Normal/Decreased/Poor Function, `VKORC1` `-1639G>A` genotypes, `CYP3A5` Poor Metabolizer `*3/*3` as European standard), explicitly separates official **CPIC® Guidelines** and **FDA PGx Table** entries from expected PK mechanisms, and models live **drug-induced phenoconversion**.
- **23 Non-Metabolic (Pharmacodynamic & Organ) Domains:** Screens therapeutic duplications & RAAS contraindications, bradycardia/AV block & digoxin hypokalemia, CredibleMeds® QT prolongation + K+-losing diuretics, CNS sedation, serotonin syndrome & MAOI/Linezolid hypertensive crisis, alertness/stimulant overload & sleep–wake conflicts, renal Triple Whammy & methotrexate, bleeding, hyperkalemia, hyponatremia/SIADH, hypoglycemia & beta-blocker masking, orthostatic falls (FRIDs), weighted numeric **ACB score** + dementia antagonism, dopamine/Parkinson antagonism, standalone seizure threshold, gastric pH & mineral chelation, plus **GLP-1 gastric emptying & dehydration AKI, cumulative 17α-alkylated hepatotoxicity, hormone CV/thrombosis/BP & Clenbuterol K+/QT risk, and transparent unapproved-peptide notices**.
- **Bilingual (`IT / EN`) & Full-Report A4 Print Sheet:** Instant language toggle, automatic suggested lab/clinical monitoring checklist, and full multi-section A4 print view for medical appointments.

## Scientific References

- **FDA** — *Drug Development and Drug Interactions: Table of Substrates, Inhibitors and Inducers* & *Table of Pharmacogenetic Associations*
- **Indiana University School of Medicine** — *Flockhart Table™* of Cytochrome P450 Drug Interactions
- **CPIC®** — *Clinical Pharmacogenetics Implementation Consortium* Guidelines (`cpicpgx.org`) & **PharmGKB / ClinPGx**
- **CredibleMeds®** — *QTdrugs.org* QT Prolongation Risk Lists
- **AGS Beers Criteria®** — Geriatric Polypharmacy & Anticholinergic Cognitive Burden (ACB)
- **Endocrine Society & WADA** — Replacement Hormone Guidelines, AAS Cardiovascular/Hepatic Safety & Prohibited List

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

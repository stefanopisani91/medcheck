# MedCheck — Polypharmacy Interaction & Pharmacogenomics Explorer

**Live Demo:** https://medcheck-rx.netlify.app *(100% client-side, bilingual IT/EN, zero tracking)*

**MedCheck (v0.05)** is a clean, client-side, bilingual (**Italian / English**) scientific web app with **Clinician & Patient view modes** for exploring complex polypharmacy interactions across **392 curated medications, hormones, peptides, substances, nootropics, and supplements**, **9 human CYP450 / P-gp pathways + hepatic/renal transporters (OATP1B1/BCRP, OATP1A2, OCT2/MATE1, OAT1/OAT3, UGT, xanthine oxidase)**, **24 non-metabolic clinical & toxicological domains**, **dose-tier causal effects aligned with official labels and clinical trials**, and **6 CPIC® pharmacogenomics genes with live phenoconversion detection** and clickable official source links.

> **Disclaimer:** MedCheck is strictly an educational and clinical-pharmacology exploration tool. It does not replace medical advice, clinical judgment, or therapeutic drug monitoring, and must never be used to start, stop, or alter a prescription independently.

## Key Capabilities

- **392 Verified Medications, Hormones, Peptides, Substances & Supplements (14 Categories):** Covers antidepressants (including irreversible & selective MAO-A/B inhibitors), benzodiazepines, Z-drugs & DORA hypnotics, antipsychotics & mood stabilizers, classic hospital/textbook agents, **replacement & anabolic hormones, weight-loss incretin peptides (GLP-1/GIP/triple agonists), gym ancillaries & clearly flagged investigational peptides**, plus **30 clinically documented recreational/illicit substances, nootropics/borderline compounds, and high-impact supplements** (Endocrine Society, AIFA/EMA/FDA, WADA, NIH NCCIH, NIH LiverTox, EUDA, NIDA) and dietary/lifestyle triggers.
- **Dual Clinician / Patient Interface:** Instant header switcher defaulting to the technical **Clinician** view (CYP450, CPIC® genetics, SmPC dosing, lab monitoring) and switching in one click to a calm, plain-language **Patient** orientation guide with unified priority cards and a doctor-visit A4 print sheet.
- **24 Non-Metabolic (Pharmacodynamic, Organ & Clinical Toxicology) Domains:** Screens therapeutic duplications & RAAS contraindications, bradycardia/AV block & digoxin hypokalemia, CredibleMeds® QT prolongation + K+-losing diuretics, CNS sedation, serotonin syndrome & MAOI/Linezolid hypertensive crisis, alertness/stimulant overload & sleep–wake conflicts, renal Triple Whammy & methotrexate, bleeding, hyperkalemia, hyponatremia/SIADH, hypoglycemia & beta-blocker masking, orthostatic falls (FRIDs), weighted numeric **ACB score** + dementia antagonism, dopamine/Parkinson antagonism, standalone seizure threshold, gastric pH & mineral chelation, GLP-1 gastric emptying & dehydration AKI, cumulative hepatotoxicity, hormone CV/thrombosis/BP & Clenbuterol K+/QT risk, transparent unapproved-peptide notices, and **acute clinical toxicology / supplement risks** (including a conditional purity & Drug Checking notice shown only when an unregulated substance is selected).
- **Bilingual (`IT / EN`) & Full-Report A4 Print Sheet:** Instant language toggle, automatic suggested lab/clinical monitoring checklist, and full multi-section A4 print view for medical appointments.

## Scientific References

- **FDA** — *Drug Development and Drug Interactions: Table of Substrates, Inhibitors and Inducers* & *Table of Pharmacogenetic Associations*
- **Indiana University School of Medicine** — *Flockhart Table™* of Cytochrome P450 Drug Interactions
- **CPIC®** — *Clinical Pharmacogenetics Implementation Consortium* Guidelines (`cpicpgx.org`) & **PharmGKB / ClinPGx**
- **CredibleMeds®** — *QTdrugs.org* QT Prolongation Risk Lists
- **AGS Beers Criteria®** — Geriatric Polypharmacy & Anticholinergic Cognitive Burden (ACB)
- **Endocrine Society & WADA** — Replacement Hormone Guidelines, AAS Cardiovascular/Hepatic Safety & Prohibited List
- **NIH NCCIH, NIH LiverTox®, EUDA & NIDA** — Herbal/Supplement Interactions, Drug-Induced Liver Injury & Clinical Toxicology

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

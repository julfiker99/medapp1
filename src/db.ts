/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Disease, Drug, DrugInteraction, InvestigationTest, ClinicalImage, ActivityLog } from './types';

const DB_NAME = 'MedicalPlatformDB';
const DB_VERSION = 1;

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = request.result;

      // Users Store
      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
        userStore.createIndex('username', 'username', { unique: true });
      }

      // Diseases Store
      if (!db.objectStoreNames.contains('diseases')) {
        const diseaseStore = db.createObjectStore('diseases', { keyPath: 'id', autoIncrement: true });
        diseaseStore.createIndex('name', 'name', { unique: true });
        diseaseStore.createIndex('specialty', 'specialty', { unique: false });
      }

      // Drugs Store
      if (!db.objectStoreNames.contains('drugs')) {
        const drugStore = db.createObjectStore('drugs', { keyPath: 'id', autoIncrement: true });
        drugStore.createIndex('genericName', 'genericName', { unique: true });
        drugStore.createIndex('drugClass', 'drugClass', { unique: false });
      }

      // Interactions Store
      if (!db.objectStoreNames.contains('interactions')) {
        const interactionStore = db.createObjectStore('interactions', { keyPath: 'id', autoIncrement: true });
        interactionStore.createIndex('drugA', 'drugA', { unique: false });
        interactionStore.createIndex('drugB', 'drugB', { unique: false });
      }

      // Tests Store
      if (!db.objectStoreNames.contains('tests')) {
        const testStore = db.createObjectStore('tests', { keyPath: 'id', autoIncrement: true });
        testStore.createIndex('testName', 'testName', { unique: true });
      }

      // Images Store
      if (!db.objectStoreNames.contains('images')) {
        const imageStore = db.createObjectStore('images', { keyPath: 'id', autoIncrement: true });
        imageStore.createIndex('category', 'category', { unique: false });
      }

      // Activities Store
      if (!db.objectStoreNames.contains('activities')) {
        const activityStore = db.createObjectStore('activities', { keyPath: 'id', autoIncrement: true });
        activityStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

// Password hashing helper using standard browser Web Crypto API
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Generic CRUD operations
export function getAll<T>(storeName: string): Promise<T[]> {
  return openDatabase().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

export function getById<T>(storeName: string, id: number): Promise<T | undefined> {
  return openDatabase().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

export function addRecord<T>(storeName: string, record: T): Promise<number> {
  return openDatabase().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(record);

      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  });
}

export function updateRecord<T>(storeName: string, record: T): Promise<void> {
  return openDatabase().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(record);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

export function deleteRecord(storeName: string, id: number): Promise<void> {
  return openDatabase().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

export function clearStore(storeName: string): Promise<void> {
  return openDatabase().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

// Logging Activity Helper
export async function logActivity(username: string, action: string, details: string): Promise<void> {
  const log: ActivityLog = {
    username,
    action,
    details,
    timestamp: Date.now()
  };
  try {
    await addRecord('activities', log);
  } catch (err) {
    console.error('Error logging activity:', err);
  }
}

// Check database seed state and insert sample records
let seedingPromise: Promise<void> | null = null;

export function seedDatabaseIfEmpty(): Promise<void> {
  if (seedingPromise) {
    return seedingPromise;
  }

  seedingPromise = (async () => {
    const users = await getAll<User>('users');
    if (users.length > 0) return; // DB already seeded

    console.log('IndexedDB is empty. Seeding initial clinical data...');

  // 1. Seed Users (Default Admin, Doctor, Student)
  const adminHash = await hashPassword('admin123');
  const doctorHash = await hashPassword('doctor123');
  const studentHash = await hashPassword('student123');

  await addRecord<User>('users', {
    username: 'admin',
    passwordHash: adminHash,
    role: 'Administrator',
    fullName: 'Dr. Sarah Mitchell (System Director)',
    email: 'sarah.mitchell@medicaledu.org',
    specialty: 'Medical Education',
    createdTime: Date.now()
  });

  await addRecord<User>('users', {
    username: 'doctor',
    passwordHash: doctorHash,
    role: 'Doctor',
    fullName: 'Dr. James Carter, MD',
    email: 'j.carter@hospital.org',
    specialty: 'Internal Medicine',
    createdTime: Date.now()
  });

  await addRecord<User>('users', {
    username: 'student',
    passwordHash: studentHash,
    role: 'Student',
    fullName: 'Emily Watson (Clinical Intern)',
    email: 'e.watson@university.edu',
    createdTime: Date.now()
  });

  // 2. Seed Diseases
  const sampleDiseases: Disease[] = [
    {
      name: 'Community-Acquired Pneumonia (CAP)',
      icd10: 'J18.9',
      icd11: 'CA40.0',
      specialty: 'Pulmonology',
      definition: 'An acute infection of the lung parenchyma in a patient who has acquired the infection in the community, causing alveolar inflammation and exudation.',
      epidemiology: 'Affects millions globally each year, particularly adults >65 or children <5. Represents a major source of hospitalization and mortality from infectious etiology.',
      etiology: 'Commonly bacterial (Streptococcus pneumoniae, Haemophilus influenzae, Mycoplasma pneumoniae) or viral (Influenza, RSV, SARS-CoV-2).',
      riskFactors: ['Advanced Age (>65)', 'Chronic Lung Disease (COPD, Asthma)', 'Immunosuppression', 'Active Smoking', 'Alcohol Abuse', 'Dysphagia / Aspiration Risk'],
      pathogenesis: 'Inhalation or microaspiration of pathogens, defeating upper airway defense mechanisms and multiplying in alveolar spaces. Activates inflammatory cascades, filling alveoli with exudative fluid, leading to V/Q mismatch and consolidation.',
      classification: 'Classified by CURB-65 severity score (0-5 scale) or PSI (Pneumonia Severity Index). Outpatient vs. Inpatient vs. ICU.',
      symptoms: ['Fever', 'Productive Cough', 'Dyspnea', 'Pleuritic Chest Pain', 'Chills', 'Fatigue', 'Sputum Production', 'Myalgia'],
      signs: ['Tachypnea', 'Tachycardia', 'Crackles', 'Dullness on percussion', 'Decreased breath sounds', 'Bronchial breath sounds', 'Egophony'],
      symptomWeights: {
        'Fever': 2,
        'Productive Cough': 3,
        'Dyspnea': 3,
        'Pleuritic Chest Pain': 2,
        'Tachypnea': 4,
        'Crackles': 5,
        'Dullness on percussion': 3
      },
      exclusionRules: [
        'If Cough absent, decrease score by 3',
        'If Crackles absent, decrease score by 2'
      ],
      confirmatorySigns: ['Lobar or patchy consolidation on Chest X-ray', 'Leukocytosis on CBC', 'Elevated CRP / Procalcitonin'],
      differentialDiagnoses: ['Acute Bronchitis', 'Pulmonary Embolism', 'Heart Failure / Pulmonary Edema', 'Atelectasis', 'Lung Malignancy'],
      diagnosticCriteria: 'Symptom constellation of acute lower respiratory infection (fever, cough, sputum, dyspnea) combined with new focal chest signs and radiographic evidence of a new pulmonary infiltrate.',
      redFlagSigns: ['SPO2 < 90% on Room Air', 'Systolic BP < 90 mmHg', 'Altered Mental Status (Confusion)', 'Respiratory Rate >= 30 bpm', 'Uremia (BUN > 19 mg/dL)'],
      complications: ['Pleural Effusion / Empyema', 'Lung Abscess', 'Acute Respiratory Distress Syndrome (ARDS)', 'Sepsis & Septic Shock', 'Respiratory Failure'],
      investigations: ['Chest X-ray (PA & Lateral)', 'Complete Blood Count (CBC) with differential', 'Sputum Culture & Gram Stain', 'Blood Cultures x2', 'Arterial Blood Gas (ABG)', 'Serum Electrolytes & Urea'],
      normalValues: 'WBC count: 4.5 - 11.0 x 10^3/uL, Oxygen Saturation: 95% - 100%, BUN: 7 - 20 mg/dL',
      interpretationRules: 'Leukocytosis with left shift (increased band neutrophils) highly suggestive of pyogenic bacterial etiology. Radiographic infiltrate is the diagnostic gold standard.',
      treatmentPlans: 'Outpatient (Healthy): Amoxicillin 1g TID OR Doxycycline 100mg BID.\nOutpatient with Comorbidities: Co-amoxiclav + Macrolide (e.g. Clarithromycin).\nInpatient (Non-severe): Respiratory Fluoroquinolone (Levofloxacin) OR Beta-lactam (Ceftriaxone) + Macrolide.',
      followUp: 'Repeat Chest X-ray in 6-8 weeks to confirm clearance, particularly in smokers or older adults to rule out underlying malignancy. Clinical reassessment in 48-72 hours if no improvement.',
      prognosis: 'Excellent in healthy young outpatients (mortality <1%). Moderate to high in elderly with multi-lobar involvement or comorbidities (mortality up to 10-12% in hospitalized CAP).',
      prevention: 'Pneumococcal Vaccination (PCV13, PPSV23), Annual Influenza Vaccine, Covid-19 boosters, smoking cessation, hand hygiene.',
      pearlsAndPitfalls: [
        'A negative initial Chest X-ray can occur in profound dehydration; rehydrate and repeat if clinical suspicion is high.',
        'Elderly patients often present atypically with confusion, falls, or tachypnea, without classic fever or cough.'
      ],
      clinicalNotes: 'CURB-65 score should always guide the site-of-care decision. A score of 0-1 is suitable for home treatment, 2 indicates hospital admission, and 3 or more indicates severe pneumonia prompting ICU consideration.',
      references: 'Metlay JP, et al. Diagnosis and Treatment of Adults with Community-acquired Pneumonia. American Journal of Respiratory and Critical Care Medicine, 2019.',
      guidelines: 'ATS/IDSA 2019 Guidelines for Community-Acquired Pneumonia.',
      images: [],
      imagingFindings: 'Chest X-ray classically demonstrates dense alveolar consolidation, air bronchograms, or lobar infiltrates (typically right lower lobe or left lower lobe in Streptococcus pneumoniae).',
      viewCount: 0
    },
    {
      name: 'Acute Coronary Syndrome (ACS)',
      icd10: 'I24.9',
      icd11: 'BA41',
      specialty: 'Cardiology',
      definition: 'A spectrum of clinical presentations ranging from Unstable Angina (UA) to Non-ST-Elevation Myocardial Infarction (NSTEMI) and ST-Elevation Myocardial Infarction (STEMI), caused by acute myocardial ischemia secondary to coronary artery plaque rupture or erosion.',
      epidemiology: 'Leading cause of cardiovascular morbidity and mortality worldwide. Accounts for over 1 million emergency department visits annually in developed nations.',
      etiology: 'Atherosclerosis with plaque rupture leading to thrombus formation, coronary vasospasm, coronary dissection, or acute supply/demand mismatch.',
      riskFactors: ['Hypertension', 'Diabetes Mellitus', 'Hyperlipidemia', 'Active Cigarette Smoking', 'Family History of Premature CAD', 'Sedentary Lifestyle', 'Obesity'],
      pathogenesis: 'Disruption of a vulnerable lipid-rich atheromatous plaque triggers platelet activation, adhesion, and aggregation. Thrombus forms on the plaque, causing partial or complete coronary lumen occlusion, producing ischemia or infarction.',
      classification: 'STEMI (ST elevation on ECG, elevated troponin); NSTEMI (No ST elevation, ST depression/T-wave inversion, elevated troponin); Unstable Angina (ischemic ECG changes, clinical presentation of unstable chest pain, normal cardiac enzymes).',
      symptoms: ['Substernal Chest Pain', 'Radiation to left arm', 'Radiation to jaw', 'Diaphoresis', 'Shortness of breath / Dyspnea', 'Nausea / Vomiting', 'Lightheadedness', 'Palpitations'],
      signs: ['S4 gallop', 'Mitral regurgitation murmur (papillary muscle dysfunction)', 'Pulmonary crackles (heart failure)', 'Hypotension', 'Bradycardia or Tachycardia', 'Cool/clammy skin'],
      symptomWeights: {
        'Substernal Chest Pain': 5,
        'Radiation to left arm': 3,
        'Radiation to jaw': 3,
        'Diaphoresis': 3,
        'Shortness of breath / Dyspnea': 2,
        'Nausea / Vomiting': 1
      },
      exclusionRules: [
        'If chest pain completely absent and no atypical equivalents, decrease score by 5',
        'If chest pain is positional or reproduced by chest wall palpation, decrease score by 4'
      ],
      confirmatorySigns: ['ST-Segment Elevation (>=1mm in 2 contiguous leads)', 'New Left Bundle Branch Block (LBBB)', 'T-wave inversion / ST depression', 'Elevated High-Sensitivity Cardiac Troponin (I or T)'],
      differentialDiagnoses: ['Aortic Dissection', 'Pulmonary Embolism', 'Myocarditis / Pericarditis', 'Gastroesophageal Reflux Disease (GERD) / Esophageal Spasm', 'Pneumothorax', 'Costochondritis'],
      diagnosticCriteria: 'Requires at least 2 of 3: Clinical ischemic chest pain, diagnostic ECG changes, rise/fall of cardiac biomarkers (Troponin).',
      redFlagSigns: ['Persistent chest pain refractory to sublingual nitroglycerin', 'Cardiogenic shock (hypotension, cold extremities)', 'Pulmonary edema / Acute heart failure', 'Malignant ventricular arrhythmias (VT/VF)'],
      complications: ['Arrhythmias (VF, VT, Bradycardias)', 'Cardiogenic Shock', 'Congestive Heart Failure', 'Myocardial Free Wall Rupture / Papillary Muscle Rupture', 'Ventricular Aneurysm'],
      investigations: ['12-lead Electrocardiogram (within 10 mins of arrival)', 'Serial Troponin (0h, 1h, 3h)', 'Complete Blood Count & Basic Metabolic Panel', 'Coagulation studies (PT, INR, APTT)', 'Echocardiogram', 'Coronary Angiography'],
      normalValues: 'Troponin I: < 0.04 ng/mL (highly assay-specific), ECG: Normal sinus rhythm with no ST/T anomalies.',
      interpretationRules: 'ST elevations represent acute, transmural coronary occlusion requiring emergent reperfusion (Primary PCI). ST depressions or T-wave inversions represent subtotal occlusion (NSTEMI/UA).',
      treatmentPlans: 'Immediate: Aspirin 300mg chewed, Nitroglycerin sublingual, P2Y12 inhibitor (Ticagrelor 180mg or Clopidogrel 300mg), Anticoagulation (Unfractionated Heparin or LMWH).\nReperfusion: Emergent Coronary Angiography & PCI for STEMI (Door-to-balloon <90 mins).\nLong-term: Dual Antiplatelet Therapy (DAPT) for 12 months, Beta-blocker, ACE-inhibitor, High-intensity statin.',
      followUp: 'Cardiology clinic in 2-4 weeks. Monitor lipid profile, kidney function, and drug compliance. Cardiac Rehabilitation program referral.',
      prognosis: 'STEMI in-hospital mortality is ~4-5% if treated promptly with primary PCI, but can exceed 15-20% if complicated by cardiogenic shock or delayed presentation.',
      prevention: 'Strict control of cardiovascular risk factors: aggressive lipid-lowering (LDL <55 mg/dL), smoking cessation, BP <130/80 mmHg, lifestyle and dietary modification, daily low-dose aspirin (secondary prevention).',
      pearlsAndPitfalls: [
        'Do not wait for Troponin results before activating the cath lab if the ECG shows clear ST elevations.',
        'Diabetics, elderly, and females often present with atypical symptoms like dyspnea, fatigue, epigastric pain, or nausea instead of standard chest pain.'
      ],
      clinicalNotes: 'TIMI and GRACE scores should be used for risk stratification in NSTEMI/UA to guide early invasive strategies versus medical management.',
      references: 'Collet JP, et al. 2020 ESC Guidelines for the management of acute coronary syndromes in patients presenting without persistent ST-segment elevation.',
      guidelines: 'AHA/ACC 2020 Guidelines for ACS Management.',
      images: [],
      imagingFindings: 'Echocardiography shows regional wall motion abnormalities (hypokinesia/akinesia) matching the infarcted coronary artery territory. Angiography shows thrombus/stenosis.',
      viewCount: 0
    },
    {
      name: 'Acute Appendicitis',
      icd10: 'K35.8',
      icd11: 'DB10',
      specialty: 'General Surgery',
      definition: 'Acute inflammation of the vermiform appendix, typically secondary to lumen obstruction, leading to intraluminal pressure buildup, venous congestion, ischemia, and potential bacterial invasion and perforation.',
      epidemiology: 'The most common surgical emergency of the abdomen. Lifetime risk is approximately 7-8%, peak incidence between ages 10 and 30.',
      etiology: 'Obstruction of the appendiceal lumen by a fecalith (adults), lymphoid hyperplasia (children), foreign body, parasites, or tumors.',
      riskFactors: ['Age (Adolescence / Young adult)', 'Low Fiber Diet', 'Male Sex (slightly higher incidence)', 'Family History'],
      pathogenesis: 'Obstruction leads to mucous accumulation, high pressure, tissue hypoxia, bacterial overgrowth (Escherichia coli, Bacteroides fragilis), transmural inflammation, venous thrombosis, and eventually gangrene and perforation within 24-36 hours.',
      classification: 'Simple (catarrhal, phlegmonous) appendicitis vs. Complex (gangrenous, perforated, appendiceal mass/abscess) appendicitis.',
      symptoms: ['Periumbilical Pain', 'Migration of pain to Right Lower Quadrant (RLQ)', 'Anorexia', 'Nausea', 'Vomiting', 'Low-Grade Fever', 'Constipation or Diarrhea'],
      signs: ['McBurney point tenderness', 'Rovsing sign', 'Psoas sign', 'Obturator sign', 'Rebound tenderness / Guarding', 'Percussion tenderness'],
      symptomWeights: {
        'Periumbilical Pain': 2,
        'Migration of pain to Right Lower Quadrant (RLQ)': 4,
        'McBurney point tenderness': 5,
        'Anorexia': 2,
        'Nausea': 1,
        'Rebound tenderness / Guarding': 4,
        'Low-Grade Fever': 2
      },
      exclusionRules: [
        'If pain migrates to left side, appendicitis is highly unlikely'
      ],
      confirmatorySigns: ['Aperistaltic, non-compressible appendix >6mm on Ultrasound', 'Thickened wall, appendiceal enhancement, fat stranding, or fecalith on CT Scan', 'Leukocytosis with neutrophilia'],
      differentialDiagnoses: ['Mesenteric Lymphadenitis', 'Ovarian Torsion / Ruptured Ovarian Cyst', 'Ectopic Pregnancy', 'Gastroenteritis', 'Crohn\'s Disease / Cecal Diverticulitis', 'Ureteral Colic / Urinary Tract Infection'],
      diagnosticCriteria: 'Based on clinical symptom constellation, supported by Alvarado score or Pediatric Appendicitis Score, and confirmed with abdominal imaging (ultrasound or CT).',
      redFlagSigns: ['High-grade fever (>38.5 C) with severe diffuse abdominal pain (suggesting perforation)', 'Board-like rigidity of abdominal wall (generalized peritonitis)', 'Tachycardia & Hypotension (Septic shock)'],
      complications: ['Appendiceal Perforation / Generalized Peritonitis', 'Appendiceal Abscess / Phlegmon', 'Pylephlebitis (portal vein septic thrombophlebitis)', 'Intestinal Obstruction / Ileus', 'Wound Infection post-op'],
      investigations: ['Complete Blood Count (CBC)', 'C-Reactive Protein (CRP)', 'Urinalysis (to rule out UTI/nephrolithiasis)', 'Beta-hCG (mandatory in females of childbearing age)', 'Abdominal Ultrasound', 'Abdominal CT with IV contrast'],
      normalValues: 'WBC: 4.5-11.0 x 10^3/uL, CRP: <0.5 mg/dL, Urinalysis: <5 WBC/hpf, Pregnancy test: Negative.',
      interpretationRules: 'Alvarado Score >= 7 strongly suggests appendicitis. Leukocytosis (WBC >10,000) with elevated CRP has 90%+ sensitivity for acute appendicitis when combined.',
      treatmentPlans: 'Surgical: Laparoscopic Appendectomy is the gold standard.\nPre-operative: NPO (nil per os), IV fluids (normal saline/Ringer\'s lactate), single dose of IV antibiotics (Cefoxitin 2g or Ceftriaxone 2g + Metronidazole 500mg).\nConservative (selected simple cases): IV antibiotics followed by oral antibiotics, under close surgical observation.',
      followUp: 'Post-operative visit in 1-2 weeks. Monitor for wound complications, surgical site infection, or intra-abdominal abscess.',
      prognosis: 'Excellent with early surgical intervention (mortality <0.1% in uncomplicated cases). Rises if perforation occurs (especially in elderly).',
      prevention: 'No specific preventive measures. High-fiber diet may decrease fecalith formation risk.',
      pearlsAndPitfalls: [
        'Anorexia is extremely common ("hamburger sign"); if the patient is hungry, suspect other diagnoses.',
        'A retrocecal appendix may present with atypical features, lacking anterior RLQ tenderness but causing positive psoas sign.'
      ],
      clinicalNotes: 'Always perform a pregnancy test on female patients of childbearing age presenting with lower abdominal pain. Normal appendix can be visualized on CT, but ultrasound is preferred in children and pregnant women to avoid radiation.',
      references: 'Di Saverio S, et al. Diagnosis and treatment of acute appendicitis: 2020 update of the WSES Jerusalem guidelines.',
      guidelines: 'WSES Jerusalem Guidelines 2020.',
      images: [],
      imagingFindings: 'CT scan classically shows an enlarged appendix (>6 mm in outer-to-outer diameter), wall thickening (>2 mm) with target sign, periappendiceal fat stranding, and occasionally a calcified fecalith.',
      viewCount: 0
    }
  ];

  for (const d of sampleDiseases) {
    await addRecord<Disease>('diseases', d);
  }

  // 3. Seed Drugs
  const sampleDrugs: Drug[] = [
    {
      genericName: 'Amoxicillin-Clavulanate',
      brandNames: ['Augmentin', 'Clavulin', 'Amoclan'],
      drugClass: 'Penicillin-Class Antibiotic & Beta-lactamase Inhibitor',
      mechanismOfAction: 'Amoxicillin binds to penicillin-binding proteins to inhibit bacterial cell wall synthesis. Clavulanate is a beta-lactamase inhibitor that prevents enzymatic degradation of amoxicillin, extending its spectrum of action.',
      indications: ['Community-Acquired Pneumonia', 'Acute Otitis Media', 'Acute Bacterial Sinusitis', 'Skin & Soft Tissue Infections', 'Urinary Tract Infections'],
      contraindications: ['History of severe penicillin hypersensitivity (anaphylaxis)', 'Amoxicillin-clavulanate associated cholestatic jaundice or hepatic dysfunction'],
      pregnancyCategory: 'B',
      lactationSafety: 'Safe. Excreted in breastmilk in tiny amounts; monitor infant for diarrhea or diaper rash.',
      renalDoseAdjustment: 'eGFR 10-30 mL/min: Dose 250-500 mg q12h. eGFR <10 mL/min: Dose 250-500 mg q24h. Avoid 875/125 mg tablets in severe renal impairment.',
      hepaticDoseAdjustment: 'Use with caution. Monitor liver function tests periodically.',
      interactionsText: 'Increases methotrexate toxicity. Decreases efficacy of oral contraceptives (theoretical, barrier method recommended). Allopurinol increases risk of skin rash. Warfarin co-administration can increase INR / bleeding risk.',
      commonSideEffects: ['Diarrhea (extremely common, clavulanate-induced)', 'Nausea & Vomiting', 'Oral/Vaginal candidiasis (thrush)', 'Mild skin rash'],
      seriousAdverseEffects: ['Anaphylaxis / Angioedema', 'Clostridioides difficile-associated diarrhea (pseudomembranous colitis)', 'Stevens-Johnson Syndrome / TEN', 'Drug-induced hepatitis / Cholestatic jaundice'],
      dosageForms: ['Oral suspension (125/31.25, 250/62.5, 400/57, 600/42.9 mg per 5mL)', 'Oral Tablet (500/125, 875/125, 1000/62.5 XR mg)', 'Intravenous injection (500/100, 1000/200 mg)'],
      administrationRoutes: ['Oral', 'Intravenous'],
      viewCount: 0
    },
    {
      genericName: 'Aspirin',
      brandNames: ['Ecotrin', 'Bayer Aspirin', 'Angettes'],
      drugClass: 'Antiplatelet & Non-Steroidal Anti-inflammatory Drug (NSAID)',
      mechanismOfAction: 'Irreversibly inhibits Cyclooxygenase-1 and 2 (COX-1 and COX-2) via acetylation, preventing the synthesis of Thromboxane A2. This permanently inhibits platelet aggregation for the lifespan of the platelet (~7-10 days).',
      indications: ['Acute Coronary Syndrome (ACS)', 'Secondary cardiovascular prevention', 'Acute Ischemic Stroke / TIA', 'Mild-to-moderate pain and fever'],
      contraindications: ['Severe active gastrointestinal bleeding or peptic ulcer disease', 'History of aspirin-induced asthma or anaphylaxis', 'Children/Adolescents with viral infection (Reye\'s Syndrome risk)', 'Severe renal or hepatic impairment'],
      pregnancyCategory: 'D',
      lactationSafety: 'Generally avoided. Excreted in breast milk; risk of bleeding and Reye\'s syndrome in the infant. Use low-dose with caution.',
      renalDoseAdjustment: 'eGFR <10 mL/min: Avoid use. High doses can worsen kidney perfusion.',
      hepaticDoseAdjustment: 'Avoid in severe cirrhosis / liver disease (increased bleeding risk and coagulopathy).',
      interactionsText: 'With other antiplatelets/anticoagulants (Heparin, Warfarin, Clopidogrel): increases bleeding risk. NSAIDs (Ibuprofen): can block aspirin\'s cardioprotective antiplatelet effect; take aspirin 2 hours before Ibuprofen.',
      commonSideEffects: ['Dyspepsia / Heartburn', 'Epigastric discomfort', 'Increased bruising', 'Bleeding tendency'],
      seriousAdverseEffects: ['Gastrointestinal hemorrhage / Peptic Ulcer perforation', 'Intracranial hemorrhage', 'Aspirin-induced asthma / Bronchospasm', 'Salicylate toxicity (tinnitus, metabolic acidosis)', 'Reye\'s Syndrome'],
      dosageForms: ['Chewable Tablet (75 mg, 81 mg)', 'Enteric Coated Tablet (81 mg, 325 mg)', 'Suppository (300 mg)'],
      administrationRoutes: ['Oral', 'Rectal'],
      viewCount: 0
    },
    {
      genericName: 'Atorvastatin',
      brandNames: ['Lipitor', 'Atorva', 'Liprimar'],
      drugClass: 'HMG-CoA Reductase Inhibitor (Statin)',
      mechanismOfAction: 'Selectively and competitively inhibits HMG-CoA reductase, the rate-limiting enzyme that converts HMG-CoA to mevalonate (a cholesterol precursor). Up-regulates LDL receptors on hepatocytes, increasing LDL clearance from blood.',
      indications: ['Hypercholesterolemia', 'Primary and secondary cardiovascular prevention', 'Familial Hypercholesterolemia'],
      contraindications: ['Active liver disease or unexplained persistent transaminase elevations', 'Pregnancy and lactation'],
      pregnancyCategory: 'X',
      lactationSafety: 'Prohibited. Contraindicated during breastfeeding.',
      renalDoseAdjustment: 'No dosage adjustments required in renal impairment.',
      hepaticDoseAdjustment: 'Contraindicated in active liver disease. Monitor transaminases closely.',
      interactionsText: 'Strong CYP3A4 inhibitors (Clarithromycin, Ketoconazole, Ritonavir) significantly increase atorvastatin plasma levels, risking myopathy. Increases digoxin levels. Fibrates (Gemfibrozil) increase risk of rhabdomyolysis.',
      commonSideEffects: ['Myalgia (muscle ache)', 'Nasopharyngitis', 'Headache', 'Diarrhea / Dyspepsia', 'Mild elevation in blood glucose / HbA1c'],
      seriousAdverseEffects: ['Myopathy / Myositis', 'Rhabdomyolysis with acute kidney injury', 'Hepatotoxicity (Drug-induced liver injury)', 'Immune-mediated necrotizing myopathy'],
      dosageForms: ['Oral Tablet (10 mg, 20 mg, 40 mg, 80 mg)'],
      administrationRoutes: ['Oral'],
      viewCount: 0
    },
    {
      genericName: 'Warfarin',
      brandNames: ['Coumadin', 'Marevan'],
      drugClass: 'Vitamin K Antagonist Anticoagulant',
      mechanismOfAction: 'Inhibits the multiunit enzyme Vitamin K Epoxide Reductase Complex 1 (VKORC1), preventing the conversion of oxidized Vitamin K to its reduced form. This depletes active Vitamin K, inhibiting the synthesis of clotting factors II, VII, IX, and X, as well as proteins C and S.',
      indications: ['Prophylaxis and treatment of venous thromboembolism (DVT/PE)', 'Stroke prevention in atrial fibrillation', 'Prevention of thromboembolism in mechanical heart valves'],
      contraindications: ['Severe active bleeding or high-risk hemorrhagic conditions', 'Severe uncontrolled hypertension', 'Recent central nervous system or ocular surgery', 'Pregnancy (teratogenic, except mechanical heart valves)'],
      pregnancyCategory: 'X',
      lactationSafety: 'Safe. Highly protein bound, does not pass into breastmilk. Monitor infant for bruising.',
      renalDoseAdjustment: 'No adjustment needed. Monitor INR carefully.',
      hepaticDoseAdjustment: 'Use with extreme caution. Hepatic dysfunction decreases clotting factor synthesis, dramatically increasing sensitivity to warfarin.',
      interactionsText: 'Metabolized by CYP2C9. Inhibitors (Amiodarone, Fluconazole, Metronidazole) double INR. Inducers (Rifampin, Carbamazepine) decrease INR. NSAIDs/Aspirin dramatically increase bleeding risk without necessarily changing INR.',
      commonSideEffects: ['Bleeding (epistaxis, gingival, hematuria, ecchymosis)', 'Nausea / Abdominal cramps'],
      seriousAdverseEffects: ['Life-threatening hemorrhage', 'Warfarin-induced skin necrosis (especially with protein C deficiency)', 'Purple toe syndrome', 'Teratogenicity (skeletal anomalies)'],
      dosageForms: ['Oral Tablet (1 mg, 2 mg, 2.5 mg, 3 mg, 4 mg, 5 mg, 6 mg, 7.5 mg, 10 mg)'],
      administrationRoutes: ['Oral'],
      viewCount: 0
    },
    {
      genericName: 'Clarithromycin',
      brandNames: ['Biaxin', 'Klacid'],
      drugClass: 'Macrolide Antibiotic',
      mechanismOfAction: 'Reversibly binds to the 50S ribosomal subunit of susceptible microorganisms, inhibiting RNA-dependent protein synthesis.',
      indications: ['Community-Acquired Pneumonia', 'Pharyngitis / Tonsillitis', 'Helicobacter pylori eradication (triple therapy)', 'Mycobacterium avium complex (MAC) infection'],
      contraindications: ['History of macrolide hypersensitivity', 'History of QT prolongation or ventricular cardiac arrhythmias (Torsades de Pointes)', 'Concomitant use with ergot derivatives, pimozide, or statins (atorvastatin, simvastatin)'],
      pregnancyCategory: 'C',
      lactationSafety: 'Safe with caution. Excreted in breastmilk; monitor infant for diarrhea, vomiting, or thrush.',
      renalDoseAdjustment: 'eGFR <30 mL/min: Reduce dose by 50% (e.g. 250 mg daily instead of 500 mg daily).',
      hepaticDoseAdjustment: 'Use with caution. Avoid in severe hepatic failure combined with renal impairment.',
      interactionsText: 'Strong inhibitor of CYP3A4 and P-glycoprotein. Increases levels of Statins (rhabdomyolysis), Digoxin (toxicity), Carbamazepine, Cyclosporine, Colchicine. Prolongs QT interval when combined with class IA or III antiarrhythmics.',
      commonSideEffects: ['Dysgeusia (metallic taste)', 'Nausea & Diarrhea', 'Abdominal pain', 'Headache'],
      seriousAdverseEffects: ['QT interval prolongation & Ventricular tachycardia (Torsades)', 'Drug-induced liver injury / Cholestatic hepatitis', 'Anaphylaxis', 'Clostridioides difficile-associated diarrhea'],
      dosageForms: ['Oral Tablet (250 mg, 500 mg)', 'Extended-Release Tablet (500 mg)', 'Oral suspension (125 mg/5mL, 250 mg/5mL)'],
      administrationRoutes: ['Oral', 'Intravenous'],
      viewCount: 0
    }
  ];

  for (const dr of sampleDrugs) {
    await addRecord<Drug>('drugs', dr);
  }

  // 4. Seed Interactions
  const sampleInteractions: DrugInteraction[] = [
    {
      drugA: 'Aspirin',
      drugB: 'Warfarin',
      severity: 'Major',
      explanation: 'Concomitant administration significantly increases the risk of serious gastrointestinal and systemic hemorrhage. Aspirin inhibits platelet function, and both drugs injure gastric mucosa, while warfarin inhibits coagulation.',
      recommendedAction: 'Avoid combination unless explicitly indicated (e.g., mechanical valve + CAD). If co-administered, monitor INR meticulously, lower warfarin target if appropriate, utilize enteric-coated aspirin, and implement prophylactic proton pump inhibitor (PPI) therapy.'
    },
    {
      drugA: 'Atorvastatin',
      drugB: 'Clarithromycin',
      severity: 'Major',
      explanation: 'Clarithromycin is a potent inhibitor of CYP3A4, the primary metabolic pathway of Atorvastatin. Co-administration results in a 4-to-5-fold increase in Atorvastatin exposure, drastically increasing the risk of statin-induced myopathy and life-threatening rhabdomyolysis.',
      recommendedAction: 'Hold Atorvastatin therapy during the course of Clarithromycin treatment. Alternatively, use a non-CYP3A4 metabolized statin (e.g., Rosuvastatin or Pravastatin) at low doses, or select a non-macrolide antibiotic.'
    },
    {
      drugA: 'Aspirin',
      drugB: 'Ibuprofen',
      severity: 'Moderate',
      explanation: 'Ibuprofen can competitively block the active site of COX-1, preventing Aspirin from irreversibly acetylating platelets. This nullifies the cardioprotective and antiplatelet benefits of low-dose Aspirin.',
      recommendedAction: 'Instruct the patient to take low-dose immediate-release Aspirin at least 2 hours before, or 8 hours after, taking Ibuprofen.'
    }
  ];

  for (const inter of sampleInteractions) {
    await addRecord<DrugInteraction>('interactions', inter);
  }

  // 5. Seed Investigation Tests
  const sampleTests: InvestigationTest[] = [
    {
      testName: 'Hemoglobin',
      normalRangeMale: '13.5 - 17.5',
      normalRangeFemale: '12.0 - 15.5',
      unit: 'g/dL',
      interpretationRules: {
        low: 'Anemia. Microcytic (MCV<80) suggests Iron Deficiency, Thalassemia, or Anemia of Chronic Disease. Macrocytic (MCV>100) suggests B12/Folate deficiency or alcohol/liver issues.',
        normal: 'Normal. Adequate oxygen-carrying capacity of the blood.',
        high: 'Polycythemia. May be primary (Polycythemia Vera) or secondary (COPD, high altitude, heavy smoking, dehydration, erythropoietin-secreting tumor).'
      },
      clinicalSignificance: 'Crucial for evaluating oxygen transport capacity, diagnosing anemia types, monitoring active bleeding, and guiding blood transfusion protocols.'
    },
    {
      testName: 'Serum Creatinine',
      normalRangeMale: '0.70 - 1.30',
      normalRangeFemale: '0.60 - 1.10',
      unit: 'mg/dL',
      interpretationRules: {
        low: 'Low muscle mass, severe malnutrition, muscle wasting diseases, or pregnancy.',
        normal: 'Normal glomerular filtration and kidney clearance.',
        high: 'Kidney Dysfunction. Indicates acute kidney injury (AKI) or chronic kidney disease (CKD). Can be pre-renal (dehydration), renal (glomerulonephritis, ATN), or post-renal (obstructive uropathy).'
      },
      clinicalSignificance: 'A byproduct of muscle metabolism cleared solely by the kidneys. Used to estimate Glomerular Filtration Rate (eGFR) and determine medication dosing.'
    },
    {
      testName: 'Potassium',
      normalRangeMale: '3.5 - 5.1',
      normalRangeFemale: '3.5 - 5.1',
      unit: 'mEq/L',
      interpretationRules: {
        low: 'Hypokalemia. Causes: diuretics, vomiting, diarrhea, hyperaldosteronism. Risks: muscle weakness, ileus, ECG changes (U-waves, QT prolongation, arrhythmias).',
        normal: 'Normal intracellular and extracellular electrolyte balance.',
        high: 'Hyperkalemia. Causes: acute/chronic renal failure, ACE inhibitors, potassium-sparing diuretics, hemolysis, metabolic acidosis. Risks: fatal arrhythmias, muscle weakness, ECG changes (peaked T-waves, PR prolongation, wide QRS).'
      },
      clinicalSignificance: 'Major intracellular cation critical for maintaining cardiac conduction and neuromuscular excitability.'
    }
  ];

  for (const st of sampleTests) {
    await addRecord<InvestigationTest>('tests', st);
  }

  // 6. Seed Clinical Images with SVG vector drawings (100% offline, fully responsive, zero-latency!)
  const sampleImages: ClinicalImage[] = [
    {
      title: 'Lobar Pneumonia (Right Lower Lobe Consolidation)',
      category: 'X-ray',
      description: 'Standard posterior-anterior (PA) chest radiograph showing dense alveolar opacification with air bronchograms in the right lower zone, characteristic of Streptococcus pneumoniae pneumonia.',
      findings: 'Increased density/consolidation in the right lower hemithorax. Heart borders are preserved (indicating consolidation is in the lower lobe, not middle lobe). Air bronchograms are visible inside the density.',
      svgMarkup: `<svg viewBox="0 0 400 300" class="w-full h-full bg-slate-950 rounded-lg shadow-inner">
        <!-- Chest wall outline -->
        <path d="M 100 20 Q 200 10 300 20 C 350 100 370 200 360 280 C 260 290 200 290 200 295 C 200 290 140 290 40 280 C 30 200 50 100 100 20 Z" fill="#1e293b" stroke="#64748b" stroke-width="4" />
        
        <!-- Trachea -->
        <line x1="200" y1="20" x2="200" y2="100" stroke="#0f172a" stroke-width="12" />
        <path d="M 200 100 L 170 140 M 200 100 L 230 140" stroke="#0f172a" stroke-width="8" stroke-linecap="round" />
        
        <!-- Ribs left -->
        <path d="M 100 40 Q 150 60 190 65 M 95 80 Q 145 105 190 110 M 80 120 Q 140 150 190 155 M 70 160 Q 130 195 190 200 M 60 200 Q 120 240 190 245" stroke="#475569" stroke-width="3" fill="none" opacity="0.4" />
        
        <!-- Ribs right -->
        <path d="M 300 40 Q 250 60 210 65 M 305 80 Q 255 105 210 110 M 320 120 Q 260 150 210 155 M 330 160 Q 270 195 210 200 M 340 200 Q 280 240 210 245" stroke="#475569" stroke-width="3" fill="none" opacity="0.4" />
        
        <!-- Lungs background -->
        <path d="M 185 40 Q 130 50 110 100 C 90 150 70 240 85 270 C 120 250 160 240 185 240 Z" fill="#090d16" stroke="#475569" stroke-width="1" />
        <path d="M 215 40 Q 270 50 290 100 C 310 150 330 240 315 270 C 280 250 240 240 215 240 Z" fill="#090d16" stroke="#475569" stroke-width="1" />
        
        <!-- Cardiac Silhouette (Heart) -->
        <path d="M 175 110 C 130 170 140 240 185 240 C 210 240 245 235 250 180 C 255 120 210 100 175 110 Z" fill="#475569" stroke="#94a3b8" stroke-width="2" opacity="0.8" />
        
        <!-- Gastric bubble -->
        <circle cx="115" cy="265" r="14" fill="#020617" stroke="#334155" stroke-dasharray="2,2" />
        <text x="105" y="269" fill="#475569" font-size="10" font-family="sans-serif">GAS</text>

        <!-- LOBAR CONSOLIDATION (Right lung base) -->
        <path d="M 215 190 C 240 185 295 180 310 220 C 300 250 260 255 215 240 Z" fill="#e2e8f0" opacity="0.75" filter="blur(3px)" />
        
        <!-- Air Bronchograms (dark lines inside white consolidation) -->
        <path d="M 230 205 L 250 225 M 245 210 L 265 215 M 260 225 L 285 235" stroke="#090d16" stroke-width="2.5" stroke-linecap="round" opacity="0.9" />
        
        <!-- Right marker -->
        <text x="340" y="40" fill="#f8fafc" font-size="16" font-weight="bold" font-family="sans-serif">R</text>
        
        <!-- Annotated Arrow -->
        <path d="M 270 140 L 260 180" stroke="#f43f5e" stroke-width="2" fill="none" stroke-linecap="round" marker-end="url(#arrow)" />
        <text x="255" y="130" fill="#f43f5e" font-size="10" font-family="sans-serif" font-weight="bold">RLL Consolidation</text>
      </svg>`
    },
    {
      title: 'Acute Anteroseptal STEMI (Tombstone ST Elevation)',
      category: 'ECG',
      description: 'Classic 12-lead electrocardiogram demonstrating severe "tombstoning" ST-segment elevations in the precordial leads V2 through V4, indicating acute occlusion of the Left Anterior Descending (LAD) coronary artery.',
      findings: 'ST-segment elevation of 6mm with a convex upward morphology in leads V2-V4. Reciprocal ST-segment depression in inferior leads (II, III, aVF). Loss of R-wave progression.',
      svgMarkup: `<svg viewBox="0 0 400 200" class="w-full h-full bg-red-50 rounded-lg shadow-inner">
        <!-- Grid pattern background -->
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="none" stroke="#fca5a5" stroke-width="0.3" />
            <path d="M 0 0 L 10 0 M 0 0 L 0 10" stroke="#fca5a5" stroke-width="1.2" stroke-opacity="0.5" />
          </pattern>
        </defs>
        <rect width="400" height="200" fill="url(#grid)" />
        
        <!-- Reference boxes and labels -->
        <text x="15" y="25" fill="#ef4444" font-size="12" font-family="monospace" font-weight="bold">Lead V3 (Anteroseptal)</text>
        <text x="280" y="25" fill="#b91c1c" font-size="10" font-family="monospace">25 mm/s | 10 mm/mV</text>

        <!-- Electrocardiogram Wave (Tombstone STEMI) -->
        <path d="
          M 20 120 
          L 60 120 
          L 68 117 
          L 73 123 
          L 78 120
          L 83 120
          L 86 120
          L 92 110 (P wave)
          L 98 120
          L 108 120
          L 112 125 (Q wave)
          L 118 40 (Emergent hyperacute R wave)
          L 125 70 (ST elevation high takeoff - Tombstone shape)
          Q 150 65, 175 75 (High plateau ST segment)
          T 210 120 (T-wave descent)
          L 250 120 
          L 258 117
          L 263 123
          L 268 120
          L 274 110 (Next P wave)
          L 280 120
          L 290 120
          L 294 125
          L 300 40
          L 307 70
          Q 332 65, 357 75
          T 392 120
          " 
          fill="none" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />

        <!-- Annotations -->
        <line x1="125" y1="70" x2="125" y2="120" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="2,2" />
        <path d="M 125 95 L 145 95" stroke="#ef4444" stroke-width="1.5" marker-end="url(#arrow)" />
        <text x="150" y="100" fill="#ef4444" font-size="11" font-family="sans-serif" font-weight="bold">> 6mm ST Elevation</text>
      </svg>`
    }
  ];

  for (const img of sampleImages) {
    await addRecord<ClinicalImage>('images', img);
  }

  // 7. Seed initial Activity Log
  await addRecord<ActivityLog>('activities', {
    username: 'admin',
    action: 'Database Initialization',
    details: 'Initial system seeding with 3 major diseases, 5 clinical drugs, 3 core interactions, 3 lab tests, and 2 visual vectors completed successfully.',
    timestamp: Date.now()
  });

    console.log('IndexedDB database seed completed successfully!');
  })().catch((err) => {
    seedingPromise = null;
    throw err;
  });
  return seedingPromise;
}

// Authentication handlers
export async function authenticateUser(username: string, passwordPlain: string): Promise<User | null> {
  const users = await getAll<User>('users');
  const user = users.find(u => u.username === username.toLowerCase().trim());
  if (!user) return null;

  const targetHash = await hashPassword(passwordPlain);
  if (user.passwordHash === targetHash) {
    return user;
  }
  return null;
}

export async function registerUser(
  username: string,
  passwordPlain: string,
  fullName: string,
  role: 'Administrator' | 'Doctor' | 'Student'
): Promise<boolean> {
  const users = await getAll<User>('users');
  const normalized = username.toLowerCase().trim();
  const exists = users.some(u => u.username === normalized);
  if (exists) return false;

  const hash = await hashPassword(passwordPlain);
  await addRecord<User>('users', {
    username: normalized,
    passwordHash: hash,
    fullName,
    role,
    createdTime: Date.now()
  });
  return true;
}

// openDB alias matching App.tsx imports
export async function openDB(): Promise<IDBDatabase> {
  const db = await openDatabase();
  await seedDatabaseIfEmpty();
  return db;
}


/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Administrator' | 'Doctor' | 'Student';

export interface User {
  id?: number;
  username: string;
  passwordHash: string; // SHA-256 string
  role: UserRole;
  fullName: string;
  email?: string;
  specialty?: string;
  createdTime: number;
}

export interface Disease {
  id?: number;
  name: string;
  icd10: string;
  icd11: string;
  specialty: string;
  definition: string;
  epidemiology: string;
  etiology: string;
  riskFactors: string[];
  pathogenesis: string;
  classification: string;
  signs: string[];     // Used for scoring in Differential Diagnosis
  symptoms: string[];  // Used for scoring in Differential Diagnosis
  symptomWeights: Record<string, number>; // e.g. { "Fever": 2, "Cough": 3, "Crackles": 5 }
  exclusionRules: string[]; // e.g. ["If wheeze absent, Asthma score decreases"]
  confirmatorySigns: string[];
  differentialDiagnoses: string[];
  diagnosticCriteria: string;
  redFlagSigns: string[];
  complications: string[];
  investigations: string[];
  normalValues: string;
  interpretationRules: string;
  treatmentPlans: string;
  followUp: string;
  prognosis: string;
  prevention: string;
  pearlsAndPitfalls: string[];
  clinicalNotes: string;
  references: string;
  guidelines: string;
  images: string[]; // Base64 or local paths
  imagingFindings: string;
  viewCount: number;
}

export interface Drug {
  id?: number;
  genericName: string;
  brandNames: string[];
  drugClass: string;
  mechanismOfAction: string;
  indications: string[];
  contraindications: string[];
  pregnancyCategory: 'A' | 'B' | 'C' | 'D' | 'X' | 'N/A';
  lactationSafety: string;
  renalDoseAdjustment: string;
  hepaticDoseAdjustment: string;
  interactionsText: string;
  commonSideEffects: string[];
  seriousAdverseEffects: string[];
  dosageForms: string[];
  administrationRoutes: string[];
  viewCount: number;
}

export interface DrugInteraction {
  id?: number;
  drugA: string; // generic name
  drugB: string; // generic name
  severity: 'Major' | 'Moderate' | 'Minor';
  explanation: string;
  recommendedAction: string;
}

export interface InvestigationTest {
  id?: number;
  testName: string;
  normalRangeMale: string; // e.g. "13.5 - 17.5"
  normalRangeFemale: string; // e.g. "12.0 - 15.5"
  unit: string; // e.g. "g/dL"
  interpretationRules: {
    low: string;
    normal: string;
    high: string;
  };
  clinicalSignificance: string;
}

export interface PatientAssessment {
  id?: number;
  age: number;
  sex: 'Male' | 'Female' | 'Other';
  weight: number; // kg
  height: number; // cm
  bmi: number;
  chiefComplaints: string;
  presentIllness: string;
  signs: string[];
  symptoms: string[];
  examinationFindings: string;
  vitalSigns: {
    temp: string;
    bp: string;
    hr: string;
    rr: string;
    spo2: string;
  };
  pastHistory: string;
  drugHistory: string;
  allergyHistory: string;
  familyHistory: string;
  createdTime: number;
}

export interface ActivityLog {
  id?: number;
  username: string;
  action: string;
  details: string;
  timestamp: number;
}

export interface ClinicalImage {
  id?: number;
  title: string;
  category: 'X-ray' | 'CT' | 'MRI' | 'Ultrasound' | 'Histopathology' | 'ECG' | 'Clinical Photograph';
  description: string;
  findings: string;
  svgMarkup: string; // Using interactive inline SVGs for high quality offline vectors
}

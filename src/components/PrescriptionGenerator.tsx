/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Printer, RefreshCw, FileText, Plus, Trash2, Search, Check, ShieldAlert } from 'lucide-react';
import { getAll, addRecord } from '../db';
import { Drug } from '../types';

interface PrescriptionGeneratorProps {
  userRole: 'Administrator' | 'Doctor' | 'Student';
  draftData: {
    patient: any;
    diagnosis: string;
    treatmentPlan: string;
  } | null;
  onClearDraft: () => void;
}

interface MedicationItem {
  id: string;
  drugName: string; // generic or brand
  dose: string; // e.g. "500 mg"
  frequency: string; // e.g. "Three times daily (TID)"
  route: string; // e.g. "Oral"
  duration: string; // e.g. "7 Days"
  instructions: string; // e.g. "Take after food"
}

export default function PrescriptionGenerator({ userRole, draftData, onClearDraft }: PrescriptionGeneratorProps) {
  const [drugs, setDrugs] = useState<Drug[]>([]);

  // Prescription Core Details
  const [doctorName, setDoctorName] = useState('Dr. James Carter, MD');
  const [doctorCredentials, setDoctorCredentials] = useState('Senior Consultant - Internal Medicine | Reg No: 84321');
  const [patientName, setPatientName] = useState('John Doe');
  const [patientAge, setPatientAge] = useState('32');
  const [patientSex, setPatientSex] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [patientBmi, setPatientBmi] = useState('22.8');
  const [chiefComplaints, setChiefComplaints] = useState('');
  const [allergies, setAllergies] = useState('Penicillin (mild rash)');
  
  // Vitals
  const [temp, setTemp] = useState('101.8');
  const [bp, setBp] = useState('115/75');
  const [hr, setHr] = useState('98');
  const [rr, setRr] = useState('28');
  const [spo2, setSpo2] = useState('94');

  const [diagnosis, setDiagnosis] = useState('');
  const [medications, setMedications] = useState<MedicationItem[]>([]);
  const [customInstructions, setCustomInstructions] = useState('Drink plenty of warm fluids. Return immediately if breathing worsens or SPO2 drops below 92%.');
  const [followUp, setFollowUp] = useState('In 7 days for clinical review and repeat chest auscultation.');

  // Template select
  const [template, setTemplate] = useState<'general' | 'pediatric' | 'followup' | 'discharge'>('general');

  // Input states for active medication adder
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrugGeneric, setSelectedDrugGeneric] = useState('');
  const [activeDose, setActiveDose] = useState('500 mg');
  const [activeFrequency, setActiveFrequency] = useState('Three times daily (TID)');
  const [activeRoute, setActiveRoute] = useState('Oral');
  const [activeDuration, setActiveDuration] = useState('7 Days');
  const [activeInstruction, setActiveInstruction] = useState('Take after food');

  // Clinical presentation and investigations states
  const [availableSymptoms, setAvailableSymptoms] = useState<string[]>([
    'Fever', 'Productive Cough', 'Dyspnea', 'Pleuritic Chest Pain', 'Substernal Chest Pain',
    'Diaphoresis', 'Anorexia', 'Nausea', 'Vomiting', 'Chills', 'Wheezing',
    'Headache', 'Myalgia', 'Sore Throat', 'Fatigue', 'Abdominal Pain', 'Runny Nose'
  ]);
  const [availableSigns, setAvailableSigns] = useState<string[]>([
    'Tachypnea', 'Crackles', 'Dullness on percussion', 'McBurney point tenderness',
    'Rebound tenderness', 'Tachycardia', 'Low-Grade Fever', 'Pallor', 'Icterus',
    'Cyanosis', 'Clubbing', 'Lymphadenopathy', 'Edema', 'Dehydration', 'Wheeze on Auscultation'
  ]);
  const [availableInvestigations, setAvailableInvestigations] = useState<string[]>([
    'Complete Blood Count (CBC)', 'Chest X-Ray (CXR)', 'Electrocardiogram (ECG)',
    'Urine R/M', 'Serum Creatinine', 'Blood Urea Nitrogen (BUN)', 'Liver Function Test (LFT)',
    'Ultrasonography (USG) of Abdomen', 'Echocardiography', 'CT Scan Brain',
    'HbA1c', 'Serum Electrolytes', 'Thyroid Profile (TSH, T3, T4)', 'D-Dimer'
  ]);

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedSigns, setSelectedSigns] = useState<string[]>([]);
  const [selectedInvestigations, setSelectedInvestigations] = useState<string[]>([]);

  // Input states for adding custom items
  const [newSymptomInput, setNewSymptomInput] = useState('');
  const [newSignInput, setNewSignInput] = useState('');
  const [newInvestigationInput, setNewInvestigationInput] = useState('');

  useEffect(() => {
    loadDrugsAndTests();
  }, []);

  const loadDrugsAndTests = async () => {
    const list = await getAll<Drug>('drugs');
    setDrugs(list);

    // Load custom lab reference tests from DB as suggestions
    try {
      const testsFromDB = await getAll<any>('tests');
      if (testsFromDB && testsFromDB.length > 0) {
        const testNames = testsFromDB.map(t => t.testName);
        setAvailableInvestigations(prev => {
          const merged = [...prev, ...testNames];
          return Array.from(new Set(merged));
        });
      }
    } catch (err) {
      console.error("Error loading tests from DB:", err);
    }
  };

  const handleAddSymptomToSystem = () => {
    if (!newSymptomInput.trim()) return;
    const item = newSymptomInput.trim();
    if (!availableSymptoms.includes(item)) {
      setAvailableSymptoms(prev => [...prev, item]);
    }
    if (!selectedSymptoms.includes(item)) {
      setSelectedSymptoms(prev => [...prev, item]);
    }
    setNewSymptomInput('');
  };

  const handleAddSignToSystem = () => {
    if (!newSignInput.trim()) return;
    const item = newSignInput.trim();
    if (!availableSigns.includes(item)) {
      setAvailableSigns(prev => [...prev, item]);
    }
    if (!selectedSigns.includes(item)) {
      setSelectedSigns(prev => [...prev, item]);
    }
    setNewSignInput('');
  };

  const handleAddInvestigationToSystem = async () => {
    if (!newInvestigationInput.trim()) return;
    const item = newInvestigationInput.trim();
    
    if (!availableInvestigations.includes(item)) {
      setAvailableInvestigations(prev => [...prev, item]);
    }
    if (!selectedInvestigations.includes(item)) {
      setSelectedInvestigations(prev => [...prev, item]);
    }

    try {
      await addRecord<any>('tests', {
        testName: item,
        normalRangeMale: 'Standard reference limits',
        normalRangeFemale: 'Standard reference limits',
        unit: 'varies',
        interpretationRules: {
          low: 'Value below normal reference range.',
          normal: 'Value is within normal physiological limits.',
          high: 'Value exceeds standard reference range.'
        },
        clinicalSignificance: 'Added via Prescription Workspace'
      });
    } catch (err) {
      console.warn("Test already exists or error saving to DB:", err);
    }

    setNewInvestigationInput('');
  };

  const handleToggleSymptom = (sym: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(sym) ? prev.filter(item => item !== sym) : [...prev, sym]
    );
  };

  const handleToggleSign = (sign: string) => {
    setSelectedSigns(prev =>
      prev.includes(sign) ? prev.filter(item => item !== sign) : [...prev, sign]
    );
  };

  const handleToggleInvestigation = (inv: string) => {
    setSelectedInvestigations(prev =>
      prev.includes(inv) ? prev.filter(item => item !== inv) : [...prev, inv]
    );
  };

  // Auto-fill if drafted from DiagnosisEngine
  useEffect(() => {
    if (draftData) {
      const p = draftData.patient;
      setPatientAge(String(p.age));
      setPatientSex(p.sex);
      setPatientBmi(p.bmi ? p.bmi.toFixed(1) : '22.8');
      setChiefComplaints(p.chiefComplaints || '');
      setAllergies(p.allergyHistory || 'None');
      setDiagnosis(draftData.diagnosis || '');
      
      if (p.vitalSigns) {
        setTemp(p.vitalSigns.temp);
        setBp(p.vitalSigns.bp);
        setHr(p.vitalSigns.hr);
        setRr(p.vitalSigns.rr);
        setSpo2(p.vitalSigns.spo2);
      }

      if (p.symptoms) {
        setSelectedSymptoms(p.symptoms);
        setAvailableSymptoms(prev => Array.from(new Set([...prev, ...p.symptoms])));
      }
      if (p.signs) {
        setSelectedSigns(p.signs);
        setAvailableSigns(prev => Array.from(new Set([...prev, ...p.signs])));
      }

      // Parse auto treatment plans if available
      const tx = draftData.treatmentPlan;
      if (tx) {
        // Parse a drug line if we can match
        if (tx.includes('Amoxicillin')) {
          setMedications([
            {
              id: String(Date.now()),
              drugName: 'Amoxicillin-Clavulanate (Augmentin)',
              dose: '1000 mg (1g)',
              frequency: 'Three times daily (TID)',
              route: 'Oral',
              duration: '7 Days',
              instructions: 'Take after meals. Stop and report if severe diarrhea occurs.'
            }
          ]);
        } else if (tx.includes('Aspirin')) {
          setMedications([
            {
              id: String(Date.now()),
              drugName: 'Aspirin (Ecotrin)',
              dose: '300 mg',
              frequency: 'Once immediately (STAT)',
              route: 'Oral (Chewed)',
              duration: '1 Day',
              instructions: 'Chew and swallow immediately.'
            }
          ]);
        }
      }
    }
  }, [draftData]);

  // Handle template switch auto-fills
  const handleTemplateChange = (tempType: 'general' | 'pediatric' | 'followup' | 'discharge') => {
    setTemplate(tempType);
    if (tempType === 'pediatric') {
      setPatientAge('6');
      setPatientBmi('15.4');
      setCustomInstructions('Give oral rehydration fluids. Avoid cold food.');
      setMedications([
        {
          id: String(Date.now()),
          drugName: 'Amoxicillin Suspension',
          dose: '5 mL',
          frequency: 'Three times daily (TID)',
          route: 'Oral',
          duration: '5 Days',
          instructions: 'Shake bottle well before use.'
        }
      ]);
    } else if (tempType === 'followup') {
      setDiagnosis('Resolving CAP');
      setCustomInstructions('Continue deep breathing exercises. Maintain adequate nutrition.');
      setFollowUp('In 14 days to confirm radiographic clearance of infiltrates.');
    }
  };

  const handleAddMedication = () => {
    if (!selectedDrugGeneric && !searchQuery) {
      alert('Please enter or select a drug name.');
      return;
    }

    const item: MedicationItem = {
      id: String(Date.now()),
      drugName: selectedDrugGeneric || searchQuery,
      dose: activeDose,
      frequency: activeFrequency,
      route: activeRoute,
      duration: activeDuration,
      instructions: activeInstruction
    };

    setMedications([...medications, item]);
    // Reset selection query only
    setSearchQuery('');
    setSelectedDrugGeneric('');
  };

  const handleDeleteMedication = (id: string) => {
    setMedications(medications.filter((item) => item.id !== id));
  };

  // Trigger Native Print action
  const handlePrint = () => {
    window.print();
  };

  // Filtered drug dropdown list
  const filteredDrugs = drugs.filter((d) =>
    d.genericName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden" id="prescription-generator-root">
      
      {/* LEFT WORKSPACE: INTERACTIVE CONTROLS */}
      <div className="xl:col-span-6 bg-slate-50 border-r border-slate-100 p-5 flex flex-col h-full overflow-y-auto space-y-4">
        <div className="flex justify-between items-center px-1 shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Prescription Draft Workspace</h2>
          </div>
          {draftData && (
            <button
              onClick={onClearDraft}
              className="text-[10px] bg-amber-50 text-amber-800 hover:bg-amber-100 px-2 py-0.5 rounded font-bold transition-all"
            >
              Clear Auto-Draft
            </button>
          )}
        </div>

        <div className="space-y-3 flex-1 overflow-y-auto text-xs pr-1">
          {/* Templates Selector */}
          <div className="bg-white p-3 rounded-xl border">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Prescription Layout Templates</span>
            <div className="grid grid-cols-4 gap-1.5">
              {(['general', 'pediatric', 'followup', 'discharge'] as const).map((tempType) => (
                <button
                  key={tempType}
                  onClick={() => handleTemplateChange(tempType)}
                  className={`py-1.5 rounded-lg text-[10px] font-bold border transition-colors ${
                    template === tempType
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tempType === 'general' ? 'General OPD' : tempType === 'pediatric' ? 'Pediatric' : tempType === 'followup' ? 'Follow-Up' : 'Discharge'}
                </button>
              ))}
            </div>
          </div>

          {/* Clinician Profile */}
          <div className="grid grid-cols-2 gap-2.5 bg-white p-3 rounded-xl border">
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Doctor Name</label>
              <input type="text" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900 font-medium" />
            </div>
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Credentials / Reg No</label>
              <input type="text" value={doctorCredentials} onChange={(e) => setDoctorCredentials(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900" />
            </div>
          </div>

          {/* Patient Details form */}
          <div className="bg-white p-3 rounded-xl border space-y-2.5">
            <h3 className="font-bold text-slate-800 mb-1 border-b border-slate-100 pb-1 uppercase text-[10px]">Patient Case Information</h3>
            <div className="grid grid-cols-4 gap-2">
              <div className="col-span-2">
                <label className="block text-slate-500 font-bold mb-0.5">Name</label>
                <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900 font-bold" />
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-0.5">Age</label>
                <input type="number" value={patientAge} onChange={(e) => setPatientAge(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900" />
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-0.5">Sex</label>
                <select value={patientSex} onChange={(e: any) => setPatientSex(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-slate-500 font-bold mb-0.5">Allergies</label>
                <input type="text" value={allergies} onChange={(e) => setAllergies(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900" />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-500 font-bold mb-0.5">Primary Diagnosis *</label>
                <input type="text" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Lobar Pneumonia" className="w-full bg-slate-50 p-1.5 rounded border text-slate-900 font-semibold" />
              </div>
            </div>
          </div>

          {/* Clinical Presentation & Lab Workup Widget */}
          <div className="bg-white p-3.5 rounded-xl border space-y-3 shadow-xs">
            <h3 className="font-extrabold text-slate-800 mb-1 border-b border-slate-100 pb-1 uppercase text-[10px] tracking-wider">Clinical Presentation & Lab Workup</h3>
            
            {/* Symptoms (Complaints) */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-slate-700 font-bold text-[11px]">Symptoms (Chief Complaints)</label>
                {selectedSymptoms.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSymptoms([])}
                    className="text-[9px] text-rose-500 hover:underline font-semibold"
                  >
                    Clear Selected
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Enter custom symptom..."
                  value={newSymptomInput}
                  onChange={(e) => setNewSymptomInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSymptomToSystem(); } }}
                  className="flex-1 bg-slate-50 text-[11px] px-2 py-1.5 rounded border focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddSymptomToSystem}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3 rounded transition-all shrink-0"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-[85px] overflow-y-auto border p-1.5 rounded bg-slate-50">
                {availableSymptoms.map((sym) => {
                  const isSelected = selectedSymptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => handleToggleSymptom(sym)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Signs (On Examination) */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-slate-700 font-bold text-[11px]">Physical Signs (On Examination)</label>
                {selectedSigns.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSigns([])}
                    className="text-[9px] text-rose-500 hover:underline font-semibold"
                  >
                    Clear Selected
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Enter custom physical sign..."
                  value={newSignInput}
                  onChange={(e) => setNewSignInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSignToSystem(); } }}
                  className="flex-1 bg-slate-50 text-[11px] px-2 py-1.5 rounded border focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddSignToSystem}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3 rounded transition-all shrink-0"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-[85px] overflow-y-auto border p-1.5 rounded bg-slate-50">
                {availableSigns.map((sign) => {
                  const isSelected = selectedSigns.includes(sign);
                  return (
                    <button
                      key={sign}
                      type="button"
                      onClick={() => handleToggleSign(sign)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {sign}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Investigations Advised */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-slate-700 font-bold text-[11px]">Investigations Advised (Tests)</label>
                {selectedInvestigations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedInvestigations([])}
                    className="text-[9px] text-rose-500 hover:underline font-semibold"
                  >
                    Clear Selected
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Enter custom lab/imaging test..."
                  value={newInvestigationInput}
                  onChange={(e) => setNewInvestigationInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddInvestigationToSystem(); } }}
                  className="flex-1 bg-slate-50 text-[11px] px-2 py-1.5 rounded border focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddInvestigationToSystem}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3 rounded transition-all shrink-0"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-[85px] overflow-y-auto border p-1.5 rounded bg-slate-50">
                {availableInvestigations.map((inv) => {
                  const isSelected = selectedInvestigations.includes(inv);
                  return (
                    <button
                      key={inv}
                      type="button"
                      onClick={() => handleToggleInvestigation(inv)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {inv}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Medication Adder Widget */}
          <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-3">
            <span className="font-extrabold text-indigo-950 uppercase tracking-wider text-[10px] block border-b border-indigo-100 pb-1">Medication Scheduler (Rx)</span>
            
            {/* Drug search list */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2.5" />
              <input
                type="text"
                placeholder="Search generic monographs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white text-xs pl-7 pr-3 py-1.5 rounded border text-slate-900 focus:outline-none"
              />
              
              {searchQuery && (
                <div className="absolute z-10 w-full bg-white border rounded shadow-md mt-1 max-h-[150px] overflow-y-auto">
                  {filteredDrugs.map((d) => (
                    <div
                      key={d.id}
                      onClick={() => {
                        setSelectedDrugGeneric(`${d.genericName} (${d.brandNames[0] || 'Generic'})`);
                        setSearchQuery('');
                      }}
                      className="p-2 hover:bg-slate-100 cursor-pointer text-[11px] font-semibold text-slate-900"
                    >
                      {d.genericName} {d.brandNames.length > 0 && `(${d.brandNames[0]})`}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedDrugGeneric && (
              <div className="text-[11px] bg-indigo-100 text-indigo-900 p-1.5 rounded font-extrabold flex justify-between items-center">
                <span>Selected: {selectedDrugGeneric}</span>
                <button onClick={() => setSelectedDrugGeneric('')} className="text-[9px] underline">Clear</button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Dose</label>
                <input type="text" value={activeDose} onChange={(e) => setActiveDose(e.target.value)} className="w-full bg-white p-1.5 rounded border text-slate-900" />
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Frequency</label>
                <select value={activeFrequency} onChange={(e) => setActiveFrequency(e.target.value)} className="w-full bg-white p-1.5 rounded border text-slate-900">
                  <option value="Once immediately (STAT)">Once immediately (STAT)</option>
                  <option value="Once daily (QD)">Once daily (QD)</option>
                  <option value="Twice daily (BID)">Twice daily (BID)</option>
                  <option value="Three times daily (TID)">Three times daily (TID)</option>
                  <option value="Four times daily (QID)">Four times daily (QID)</option>
                  <option value="As required (PRN)">As required (PRN)</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Route</label>
                <input type="text" value={activeRoute} onChange={(e) => setActiveRoute(e.target.value)} className="w-full bg-white p-1.5 rounded border text-slate-900" />
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Duration</label>
                <input type="text" value={activeDuration} onChange={(e) => setActiveDuration(e.target.value)} className="w-full bg-white p-1.5 rounded border text-slate-900" />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-0.5 text-[11px]">Administration Instruction</label>
              <input type="text" value={activeInstruction} onChange={(e) => setActiveInstruction(e.target.value)} className="w-full bg-white p-1.5 rounded border text-slate-900 text-[11px]" />
            </div>

            <button
              onClick={handleAddMedication}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add to Medication List
            </button>
          </div>

          {/* Advice & Follow Up */}
          <div className="bg-white p-3 rounded-xl border space-y-2.5">
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Special Dietary / Clinical Advice</label>
              <textarea value={customInstructions} onChange={(e) => setCustomInstructions(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border h-12 text-slate-900" />
            </div>
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Follow-Up Directions</label>
              <input type="text" value={followUp} onChange={(e) => setFollowUp(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900" />
            </div>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="w-full bg-slate-900 hover:bg-black text-white font-black py-2.5 rounded-xl text-xs shadow-md transition-colors shrink-0 flex items-center justify-center gap-2"
        >
          <Printer className="w-4 h-4" />
          Print Prescription Document
        </button>
      </div>

      {/* RIGHT WORKSPACE: FIDELITY MEDICAL PRINT PREVIEW */}
      <div className="xl:col-span-6 p-6 flex flex-col h-full bg-slate-200/50 border-l border-slate-200 overflow-y-auto">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-1">Interactive Print-A-Doc Preview</h3>
        
        {/* Prescription A4 container */}
        <div 
          className="bg-white border shadow-lg rounded-md p-8 w-full max-w-[500px] mx-auto min-h-[600px] flex flex-col justify-between text-[11px] font-sans text-slate-900 relative" 
          id="prescription-print-zone"
        >
          {/* Header */}
          <div className="border-b-2 border-slate-800 pb-3 mb-4">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-black text-slate-950 uppercase">{doctorName}</h4>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{doctorCredentials}</p>
              </div>
              <div className="text-right">
                <h5 className="font-extrabold text-indigo-700 uppercase tracking-wider text-[11px]">Clinical Center</h5>
                <p className="text-[10px] text-slate-400 mt-0.5">Medical Education OPD Division</p>
              </div>
            </div>
          </div>

          {/* Patient metrics info card */}
          <div className="grid grid-cols-4 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4 text-[10px]">
            <div className="col-span-2">
              <span className="text-slate-500 block">PATIENT NAME</span>
              <span className="font-extrabold text-slate-800">{patientName}</span>
            </div>
            <div>
              <span className="text-slate-500 block">AGE / SEX</span>
              <span className="font-bold text-slate-800">{patientAge} yrs / {patientSex[0]}</span>
            </div>
            <div>
              <span className="text-slate-500 block">BMI STATUS</span>
              <span className="font-bold text-slate-800">{patientBmi} kg/m²</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block">MEASURED VITALS</span>
              <span className="font-bold text-slate-800 truncate">
                {temp}°F | {bp} mmHg | {hr} bpm | SpO₂ {spo2}%
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block text-[9px]">CLINICAL ALLERGIES</span>
              <span className="font-bold text-rose-600 truncate">{allergies}</span>
            </div>
          </div>

          {/* Rx Clinical medications list */}
          {selectedSymptoms.length > 0 || selectedSigns.length > 0 || selectedInvestigations.length > 0 ? (
            <div className="flex-1 grid grid-cols-12 gap-3 mt-2">
              {/* Left Column (Clinical Context) */}
              <div className="col-span-4 border-r border-slate-200 pr-2 space-y-3 text-left">
                {selectedSymptoms.length > 0 && (
                  <div>
                    <span className="text-[8px] font-extrabold text-indigo-900 uppercase tracking-wider block border-b border-slate-200 pb-0.5 mb-1">Symptoms</span>
                    <ul className="list-disc pl-3 text-[9px] text-slate-800 space-y-0.5">
                      {selectedSymptoms.map((sym, idx) => (
                        <li key={idx} className="font-semibold leading-tight">{sym}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedSigns.length > 0 && (
                  <div>
                    <span className="text-[8px] font-extrabold text-indigo-900 uppercase tracking-wider block border-b border-slate-200 pb-0.5 mb-1">Physical Signs</span>
                    <ul className="list-disc pl-3 text-[9px] text-slate-800 space-y-0.5">
                      {selectedSigns.map((sign, idx) => (
                        <li key={idx} className="font-semibold leading-tight">{sign}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedInvestigations.length > 0 && (
                  <div>
                    <span className="text-[8px] font-extrabold text-indigo-900 uppercase tracking-wider block border-b border-slate-200 pb-0.5 mb-1">Investigations</span>
                    <ul className="list-disc pl-3 text-[9px] text-slate-900 space-y-0.5">
                      {selectedInvestigations.map((inv, idx) => (
                        <li key={idx} className="font-bold leading-tight text-slate-950">{inv}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right Column (Rx Treatment Plan) */}
              <div className="col-span-8 pl-1 text-left">
                <div className="flex justify-between items-center border-b pb-1 mb-2">
                  <span className="text-lg font-extrabold font-serif italic text-slate-950">Rx</span>
                  {diagnosis && (
                    <span className="text-[9px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded truncate max-w-[150px]" title={diagnosis}>
                      Diagnosis: {diagnosis}
                    </span>
                  )}
                </div>

                {medications.length === 0 ? (
                  <div className="flex items-center justify-center py-12 text-slate-400 font-medium italic text-[10px]">
                    No medications added yet. Prescribe generic drugs in the scheduler.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {medications.map((med, idx) => (
                      <div key={med.id} className="relative pb-2 border-b border-dashed border-slate-200 text-[10px]">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-black text-slate-950 text-[10px]">{idx + 1}. {med.drugName}</span>
                            <div className="text-slate-500 mt-0.5 font-medium">
                              {med.dose} ⎯ {med.frequency} ⎯ {med.route}
                            </div>
                            {med.instructions && (
                              <div className="text-slate-600 mt-0.5 italic">
                                Instruction: {med.instructions}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded text-[9px]">{med.duration}</span>
                            {userRole !== 'Student' && (
                              <button
                                onClick={() => handleDeleteMedication(med.id)}
                                className="block text-rose-500 mt-1 hover:underline text-[8px] w-full text-right print:hidden"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 space-y-4">
              <div className="flex justify-between items-center border-b pb-1 mb-2">
                <span className="text-lg font-extrabold font-serif italic text-slate-950">Rx</span>
                {diagnosis && (
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    Diagnosis: {diagnosis}
                  </span>
                )}
              </div>

              {medications.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-slate-400 font-medium italic">
                  No medications added yet. Prescribe generic drugs in the scheduler.
                </div>
              ) : (
                <div className="space-y-3">
                  {medications.map((med, idx) => (
                    <div key={med.id} className="relative pb-2.5 border-b border-dashed border-slate-200 text-[10px]">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-black text-slate-950 text-[11px]">{idx + 1}. {med.drugName}</span>
                          <div className="text-slate-500 mt-0.5 font-medium">
                            {med.dose} ⎯ {med.frequency} ⎯ {med.route}
                          </div>
                          {med.instructions && (
                            <div className="text-slate-600 mt-0.5 italic">
                              Instruction: {med.instructions}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-[10px]">{med.duration}</span>
                          {userRole !== 'Student' && (
                            <button
                              onClick={() => handleDeleteMedication(med.id)}
                              className="block text-rose-500 mt-1 hover:underline text-[9px] w-full text-right print:hidden"
                              id={`delete-med-${med.id}`}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Instructions and advice */}
          <div className="border-t pt-3 mt-4 space-y-3 shrink-0">
            <div className="grid grid-cols-2 gap-4 text-[10px]">
              <div>
                <span className="font-bold text-slate-800 block">General Advice / Instructions:</span>
                <p className="text-slate-600 leading-normal text-justify mt-1">{customInstructions || 'None.'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-800 block">Follow-Up Directions:</span>
                <p className="text-slate-600 leading-normal text-justify mt-1">{followUp || 'None.'}</p>
              </div>
            </div>

            {/* Signature & disclaimer section */}
            <div className="flex justify-between items-end border-t border-slate-100 pt-3">
              <div className="text-[8px] text-slate-400 leading-relaxed max-w-[260px] flex items-center gap-1.5 border border-slate-150 p-1.5 rounded bg-slate-50">
                <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  <strong>Clinical disclaimer:</strong> Generated for academic validation. All pharmaceutical parameters must be cross-referenced against official hospital drug codes prior to clinical use.
                </span>
              </div>
              <div className="text-center">
                <div className="w-28 border-b border-slate-400 mx-auto mb-1 h-8 flex items-end justify-center">
                  <span className="text-[10px] font-serif italic text-slate-500">Dr. J. Carter</span>
                </div>
                <span className="text-[8px] text-slate-400 block uppercase">Authorized Signature</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Activity, Stethoscope, AlertOctagon, Sparkles, Printer, Check, AlertTriangle } from 'lucide-react';
import { getAll } from '../db';
import { Disease, PatientAssessment } from '../types';

interface DiagnosisEngineProps {
  userRole: 'Administrator' | 'Doctor' | 'Student';
  onDraftPrescription: (patient: any, diseaseName: string, treatmentPlan: string) => void;
}

export default function DiagnosisEngine({ userRole, onDraftPrescription }: DiagnosisEngineProps) {
  const [diseases, setDiseases] = useState<Disease[]>([]);

  // Patient parameters state
  const [age, setAge] = useState('32');
  const [sex, setSex] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('175');
  const [chiefComplaints, setChiefComplaints] = useState('Productive cough for 4 days, with sudden high fever and chest soreness on coughing.');
  const [presentIllness, setPresentIllness] = useState('Symptom onset was abrupt. Patient reports shaking chills and thick yellow-greenish sputum. Pain is sharp and worsens on deep inspiration.');
  const [pastHistory, setPastHistory] = useState('No previous lung diseases. Non-smoker.');
  const [drugHistory, setDrugHistory] = useState('None.');
  const [allergyHistory, setAllergyHistory] = useState('Penicillin (claims mild rash as a child).');
  const [familyHistory, setFamilyHistory] = useState('Father had early coronary artery disease.');

  // Vital Signs
  const [temp, setTemp] = useState('101.8');
  const [bp, setBp] = useState('115/75');
  const [hr, setHr] = useState('98');
  const [rr, setRr] = useState('28');
  const [spo2, setSpo2] = useState('94');

  // Interactive Checklist of Symptoms/Signs
  const [availableSymptoms, setAvailableSymptoms] = useState<string[]>([
    'Fever',
    'Productive Cough',
    'Dyspnea',
    'Pleuritic Chest Pain',
    'Substernal Chest Pain',
    'Radiation to left arm',
    'Radiation to jaw',
    'Diaphoresis',
    'Periumbilical Pain',
    'Migration of pain to Right Lower Quadrant (RLQ)',
    'Anorexia',
    'Nausea',
    'Vomiting',
    'Chills',
    'Wheezing',
  ]);

  const [availableSigns, setAvailableSigns] = useState<string[]>([
    'Tachypnea',
    'Crackles',
    'Dullness on percussion',
    'McBurney point tenderness',
    'Rebound tenderness / Guarding',
    'Tachycardia',
    'Low-Grade Fever',
  ]);

  const [customSymptomInput, setCustomSymptomInput] = useState('');
  const [customSignInput, setCustomSignInput] = useState('');

  const [checkedSymptoms, setCheckedSymptoms] = useState<string[]>(['Fever', 'Productive Cough', 'Dyspnea', 'Pleuritic Chest Pain', 'Chills']);
  const [checkedSigns, setCheckedSigns] = useState<string[]>(['Tachypnea', 'Crackles']);

  const handleAddCustomSymptom = () => {
    if (!customSymptomInput.trim()) return;
    const item = customSymptomInput.trim();
    if (!availableSymptoms.includes(item)) {
      setAvailableSymptoms(prev => [...prev, item]);
    }
    if (!checkedSymptoms.includes(item)) {
      setCheckedSymptoms(prev => [...prev, item]);
    }
    setCustomSymptomInput('');
  };

  const handleAddCustomSign = () => {
    if (!customSignInput.trim()) return;
    const item = customSignInput.trim();
    if (!availableSigns.includes(item)) {
      setAvailableSigns(prev => [...prev, item]);
    }
    if (!checkedSigns.includes(item)) {
      setCheckedSigns(prev => [...prev, item]);
    }
    setCustomSignInput('');
  };

  // Match analysis results
  const [results, setResults] = useState<any[]>([]);
  const [selectedResult, setSelectedResult] = useState<any | null>(null);

  useEffect(() => {
    loadDiseases();
  }, []);

  const loadDiseases = async () => {
    const list = await getAll<Disease>('diseases');
    setDiseases(list);
  };

  const handleToggleSymptom = (sym: string) => {
    setCheckedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleToggleSign = (sign: string) => {
    setCheckedSigns((prev) =>
      prev.includes(sign) ? prev.filter((s) => s !== sign) : [...prev, sign]
    );
  };

  // Run the clinical matching engine
  const handleAnalyze = () => {
    const allChecked = [...checkedSymptoms, ...checkedSigns];
    const matchResults: any[] = [];

    diseases.forEach((dis) => {
      let matchedWeight = 0;
      let totalWeight = 0;
      const matchingFeatures: string[] = [];
      const missingFeatures: string[] = [];

      // Look at weighted symptoms/signs
      const weights = dis.symptomWeights || {};
      Object.entries(weights).forEach(([feature, weightValue]) => {
        totalWeight += Number(weightValue);
        if (allChecked.some((item) => item.toLowerCase() === feature.toLowerCase())) {
          matchedWeight += Number(weightValue);
          matchingFeatures.push(feature);
        } else {
          missingFeatures.push(feature);
        }
      });

      // Calculate initial percentage score
      let score = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;
      let exclusionFactors: string[] = [];

      // Check for exclusion rules in disease monograph
      if (dis.exclusionRules && dis.exclusionRules.length > 0) {
        dis.exclusionRules.forEach((rule) => {
          // Rule parser
          if (rule.includes('wheeze absent') && rule.includes('Asthma')) {
            if (!allChecked.some((f) => f.toLowerCase() === 'wheezing')) {
              score = Math.max(0, score - 35); // Apply penalty
              exclusionFactors.push('Exclusion applied: Absent wheezing significantly decreases Asthma probability.');
            }
          }
          if (rule.includes('chest pain completely absent') && rule.includes('decrease score')) {
            if (!allChecked.some((f) => f.toLowerCase().includes('chest pain'))) {
              score = Math.max(0, score - 50);
              exclusionFactors.push('Exclusion applied: Absence of chest pain rules out classic acute coronary syndrome.');
            }
          }
        });
      }

      // Check for red flags
      const activeRedFlags = dis.redFlagSigns.filter((rf) => {
        if (rf.includes('SPO2 < 90%') && parseFloat(spo2) < 90) return true;
        if (rf.includes('Systolic BP < 90') && bp.split('/')[0] && parseFloat(bp.split('/')[0]) < 90) return true;
        if (rf.includes('Respiratory Rate >= 30') && parseFloat(rr) >= 30) return true;
        return false;
      });

      if (score > 10) {
        matchResults.push({
          disease: dis,
          confidence: Math.round(score),
          matchingFeatures,
          missingFeatures,
          exclusionFactors,
          redFlags: activeRedFlags,
          clinicalReasoning: `"${dis.name}" ranked with ${Math.round(score)}% match because key parameters: ${matchingFeatures.join(', ')} matched ${matchingFeatures.length} of ${Object.keys(weights).length} declared diagnostic indicators.`
        });
      }
    });

    // Sort by confidence decreasing
    matchResults.sort((a, b) => b.confidence - a.confidence);
    setResults(matchResults);
    if (matchResults.length > 0) {
      setSelectedResult(matchResults[0]);
    } else {
      setSelectedResult(null);
    }
  };

  // Run automatically on load or with preset
  useEffect(() => {
    if (diseases.length > 0) {
      handleAnalyze();
    }
  }, [diseases]);

  // Compute live BMI for clinical review
  const w = parseFloat(weight);
  const h = parseFloat(height);
  const calculatedBmi = w && h ? w / Math.pow(h / 100, 2) : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden" id="diagnosis-engine-root">
      {/* Patient assessment input forms */}
      <div className="xl:col-span-5 bg-slate-50 border-r border-slate-100 p-5 flex flex-col h-full overflow-y-auto space-y-4">
        <div className="flex items-center gap-2 px-1 shrink-0">
          <Stethoscope className="w-5 h-5 text-indigo-600 animate-pulse" />
          <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Patient Assessment Form</h2>
        </div>

        <div className="space-y-3 flex-1 overflow-y-auto text-xs pr-1">
          {/* Demographic Grid */}
          <div className="grid grid-cols-3 gap-2.5 bg-white p-3 rounded-xl border">
            <div>
              <label className="block text-slate-500 font-bold mb-1">Age (years)</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border focus:ring-1 focus:ring-indigo-500 text-slate-900" />
            </div>
            <div>
              <label className="block text-slate-500 font-bold mb-1">Biological Sex</label>
              <select value={sex} onChange={(e: any) => setSex(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 font-bold mb-1">Weight (kg)</label>
              <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border text-slate-900" />
            </div>
          </div>

          {/* Presenting Symptoms and Medical History */}
          <div className="bg-white p-3 rounded-xl border space-y-2.5">
            <div>
              <label className="block text-slate-500 font-bold mb-1">Chief Complaints</label>
              <textarea value={chiefComplaints} onChange={(e) => setChiefComplaints(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border h-14 focus:ring-1 text-slate-900" />
            </div>
            <div>
              <label className="block text-slate-500 font-bold mb-1">History of Present Illness (HPI)</label>
              <textarea value={presentIllness} onChange={(e) => setPresentIllness(e.target.value)} className="w-full bg-slate-50 p-1.5 rounded border h-14 text-slate-900" />
            </div>
            <div>
              <label className="block text-slate-500 font-bold mb-1">Drug & Allergy History</label>
              <input type="text" value={allergyHistory} onChange={(e) => setAllergyHistory(e.target.value)} placeholder="Allergies..." className="w-full bg-slate-50 p-1.5 rounded border text-slate-900" />
            </div>
          </div>

          {/* Objective Vitals Panel */}
          <div className="bg-white p-3 rounded-xl border">
            <h3 className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-1 uppercase text-[10px]">Vital Signs</h3>
            <div className="grid grid-cols-5 gap-1.5">
              <div>
                <span className="text-[10px] text-slate-500 block mb-0.5">Temp (°F)</span>
                <input type="text" value={temp} onChange={(e) => setTemp(e.target.value)} className="w-full bg-slate-50 p-1 rounded border text-center text-slate-900" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block mb-0.5">BP (mmHg)</span>
                <input type="text" value={bp} onChange={(e) => setBp(e.target.value)} className="w-full bg-slate-50 p-1 rounded border text-center text-slate-900" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block mb-0.5">HR (bpm)</span>
                <input type="text" value={hr} onChange={(e) => setHr(e.target.value)} className="w-full bg-slate-50 p-1 rounded border text-center text-slate-900" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block mb-0.5">RR (bpm)</span>
                <input type="text" value={rr} onChange={(e) => setRr(e.target.value)} className="w-full bg-slate-50 p-1 rounded border text-center text-slate-900" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block mb-0.5">SpO₂ (%)</span>
                <input type="text" value={spo2} onChange={(e) => setSpo2(e.target.value)} className="w-full bg-slate-50 p-1 rounded border text-center text-slate-900" />
              </div>
            </div>
          </div>

          {/* Interactive Checklist of Symptoms & Signs */}
          <div className="bg-white p-3.5 rounded-xl border space-y-3.5 shadow-xs">
            {/* Symptoms */}
            <div className="space-y-2">
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <h3 className="font-bold text-slate-800 uppercase text-[10px]">Patient Symptoms Checklist</h3>
                {checkedSymptoms.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedSymptoms([])}
                    className="text-[9px] text-rose-500 hover:underline font-semibold font-mono"
                  >
                    Clear Selected
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Add custom symptom..."
                  value={customSymptomInput}
                  onChange={(e) => setCustomSymptomInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomSymptom(); } }}
                  className="flex-1 bg-slate-50 text-[10px] px-2 py-1.5 rounded border text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSymptom}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] px-3 rounded shrink-0 transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-[120px] overflow-y-auto pr-1">
                {availableSymptoms.map((sym) => {
                  const isChecked = checkedSymptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      onClick={() => handleToggleSymptom(sym)}
                      className={`px-2 py-0.5 rounded text-[10px] transition-colors border ${
                        isChecked
                          ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Signs */}
            <div className="space-y-2">
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <h3 className="font-bold text-slate-800 uppercase text-[10px]">Physical Signs Checklist</h3>
                {checkedSigns.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedSigns([])}
                    className="text-[9px] text-rose-500 hover:underline font-semibold font-mono"
                  >
                    Clear Selected
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Add custom sign..."
                  value={customSignInput}
                  onChange={(e) => setCustomSignInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomSign(); } }}
                  className="flex-1 bg-slate-50 text-[10px] px-2 py-1.5 rounded border text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSign}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] px-3 rounded shrink-0 transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-[120px] overflow-y-auto pr-1">
                {availableSigns.map((sign) => {
                  const isChecked = checkedSigns.includes(sign);
                  return (
                    <button
                      key={sign}
                      onClick={() => handleToggleSign(sign)}
                      className={`px-2 py-0.5 rounded text-[10px] transition-colors border ${
                        isChecked
                          ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {sign}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleAnalyze}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 rounded-xl text-xs shadow-md transition-colors shrink-0 flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Run Differential Diagnosis Engine
        </button>
      </div>

      {/* Matching differential diagnosis output report */}
      <div className="xl:col-span-7 p-6 flex flex-col h-full overflow-y-auto space-y-6">
        <div className="border-b border-slate-100 pb-4 flex justify-between items-start shrink-0">
          <div>
            <h3 className="text-lg font-black text-slate-950">Explainable Clinical Reasoning Output</h3>
            <p className="text-xs text-slate-500 mt-0.5">Weighted scoring analysis based on structured clinical signs and symptoms.</p>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 text-slate-400 py-12">
            <Activity className="w-12 h-12 stroke-1 mb-2 text-slate-300" />
            <p className="text-xs">No matching diseases found. Review your symptom checklist or verify the database seed state.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch flex-1">
            {/* Differential list */}
            <div className="md:col-span-5 border-r border-slate-100 pr-4 space-y-2 overflow-y-auto max-h-[450px]">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Differential Diagnoses</h4>
              {results.map((res, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedResult(res)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedResult?.disease?.name === res.disease?.name
                      ? 'bg-indigo-50/50 border-indigo-500 shadow-xs ring-1 ring-indigo-500'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-start gap-1 mb-1">
                    <span className="text-xs font-extrabold text-slate-900 line-clamp-2">{res.disease.name}</span>
                    <span className={`text-[10px] font-black shrink-0 px-1.5 py-0.5 rounded ${
                      res.confidence >= 70
                        ? 'bg-rose-100 text-rose-800'
                        : res.confidence >= 40
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {res.confidence}%
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500 uppercase font-semibold">{res.disease.specialty}</span>
                </div>
              ))}
            </div>

            {/* Explanatory Clinical report */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-4 h-full overflow-y-auto">
              {selectedResult ? (
                <div className="space-y-4 text-xs">
                  {/* Confidence block */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex justify-between items-center shadow-xs">
                    <div>
                      <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">Candidate Diagnosis</span>
                      <h4 className="text-base font-black text-slate-900 mt-1">{selectedResult.disease.name}</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block">Match Confidence</span>
                      <span className="text-2xl font-black text-indigo-600">{selectedResult.confidence}%</span>
                    </div>
                  </div>

                  {/* Red flags if active */}
                  {selectedResult.redFlags.length > 0 && (
                    <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl flex items-start gap-2 text-rose-950">
                      <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-extrabold block">RED FLAG WARNNG IN EFFECT:</span>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[11px] font-medium text-rose-800">
                          {selectedResult.redFlags.map((rf: string, idx: number) => (
                            <li key={idx}>{rf}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Match specifics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-emerald-50/40 border border-emerald-100 p-3 rounded-xl text-xs">
                      <span className="font-extrabold text-emerald-800 block mb-1">Matching Indicators</span>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {selectedResult.matchingFeatures.map((f: string, idx: number) => (
                          <span key={idx} className="bg-white border border-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded text-[10px] font-semibold">{f}</span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-250 p-3 rounded-xl text-xs">
                      <span className="font-semibold text-slate-500 block mb-1">Missing Indicators</span>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {selectedResult.missingFeatures.map((f: string, idx: number) => (
                          <span key={idx} className="bg-white border text-slate-500 px-1.5 py-0.5 rounded text-[10px]">{f}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Exclusion rule factors */}
                  {selectedResult.exclusionFactors.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-amber-950">
                      <span className="font-bold flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Rule Exclusions Active:
                      </span>
                      <p className="text-[11px] mt-1 text-slate-700 leading-relaxed font-medium">{selectedResult.exclusionFactors[0]}</p>
                    </div>
                  )}

                  {/* Explanation text */}
                  <div className="bg-slate-50 border p-4 rounded-xl space-y-2">
                    <span className="font-bold text-slate-900 block">Explainable Case Analysis:</span>
                    <p className="text-slate-600 leading-relaxed text-justify text-[11px]">{selectedResult.clinicalReasoning}</p>
                  </div>

                  {/* Actions (Create Prescription) */}
                  <div className="bg-indigo-50/50 p-4 border border-indigo-150/70 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <span className="font-bold text-indigo-950 block">Auto-fill Treatment Protocol</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">Instantly generate standard prescription drafts matching {selectedResult.disease.name}.</p>
                    </div>
                    <button
                      onClick={() => {
                        const pat = {
                          age: parseInt(age),
                          sex,
                          weight: parseFloat(weight),
                          height: parseFloat(height),
                          bmi: calculatedBmi,
                          chiefComplaints,
                          presentIllness,
                          pastHistory,
                          drugHistory,
                          allergyHistory,
                          familyHistory,
                          vitalSigns: { temp, bp, hr, rr, spo2 },
                          symptoms: checkedSymptoms,
                          signs: checkedSigns
                        };
                        onDraftPrescription(pat, selectedResult.disease.name, selectedResult.disease.treatmentPlans);
                      }}
                      className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-2 rounded-lg text-xs transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                      Draft Prescription Rx
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

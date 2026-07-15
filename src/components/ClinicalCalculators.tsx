/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Calculator, HelpCircle, RefreshCw } from 'lucide-react';

type CalculatorId =
  | 'bmi'
  | 'bsa'
  | 'crcl'
  | 'egfr'
  | 'curb65'
  | 'wells'
  | 'gcs'
  | 'apgar'
  | 'chads'
  | 'childpugh'
  | 'meld'
  | 'nihss'
  | 'aniongap'
  | 'corcalcium'
  | 'ivfluid'
  | 'pediatric';

export default function ClinicalCalculators() {
  const [activeTab, setActiveTab] = useState<CalculatorId>('bmi');

  // Calculator List
  const calculators = [
    { id: 'bmi', name: 'BMI & BSA', category: 'General' },
    { id: 'crcl', name: 'Creatinine Clearance (CrCl)', category: 'Renal' },
    { id: 'egfr', name: 'eGFR (CKD-EPI 2021)', category: 'Renal' },
    { id: 'curb65', name: 'CURB-65 Severity Score', category: 'Pulmonology' },
    { id: 'wells', name: 'Wells Score (DVT/PE)', category: 'Cardiology' },
    { id: 'gcs', name: 'Glasgow Coma Scale (GCS)', category: 'Neurology' },
    { id: 'apgar', name: 'APGAR Score', category: 'Pediatrics' },
    { id: 'chads', name: 'CHA₂DS₂-VASc Score', category: 'Cardiology' },
    { id: 'childpugh', name: 'Child-Pugh Classification', category: 'Hepatology' },
    { id: 'meld', name: 'MELD Score (Liver)', category: 'Hepatology' },
    { id: 'nihss', name: 'NIH Stroke Scale (NIHSS)', category: 'Neurology' },
    { id: 'aniongap', name: 'Anion Gap', category: 'Metabolic' },
    { id: 'corcalcium', name: 'Corrected Calcium', category: 'Metabolic' },
    { id: 'ivfluid', name: 'IV Fluid Maintenance Rate', category: 'General' },
    { id: 'pediatric', name: 'Pediatric Dose Calculator', category: 'Pediatrics' },
  ] as const;

  return (
    <div className="flex h-full flex-col md:flex-row bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden" id="clinical-calculators-root">
      {/* Sidebar navigation */}
      <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-4 overflow-y-auto shrink-0">
        <div className="flex items-center gap-2 mb-4 px-2">
          <Calculator className="w-5 h-5 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Clinical Calculators</h2>
        </div>
        <div className="space-y-1">
          {calculators.map((calc) => (
            <button
              key={calc.id}
              onClick={() => setActiveTab(calc.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeTab === calc.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <div className="flex justify-between items-center">
                <span>{calc.name}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                  activeTab === calc.id ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200 text-slate-500'
                }`}>
                  {calc.category}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main active calculator panel */}
      <div className="flex-1 p-6 overflow-y-auto">
        {activeTab === 'bmi' && <BMICalculator />}
        {activeTab === 'crcl' && <CrClCalculator />}
        {activeTab === 'egfr' && <EGFRCalculator />}
        {activeTab === 'curb65' && <Curb65Calculator />}
        {activeTab === 'wells' && <WellsCalculator />}
        {activeTab === 'gcs' && <GCSCalculator />}
        {activeTab === 'apgar' && <APGARCalculator />}
        {activeTab === 'chads' && <ChadsCalculator />}
        {activeTab === 'childpugh' && <ChildPughCalculator />}
        {activeTab === 'meld' && <MELDCalculator />}
        {activeTab === 'nihss' && <NIHSSCalculator />}
        {activeTab === 'aniongap' && <AnionGapCalculator />}
        {activeTab === 'corcalcium' && <CorrectedCalciumCalculator />}
        {activeTab === 'ivfluid' && <IVFluidCalculator />}
        {activeTab === 'pediatric' && <PediatricDoseCalculator />}
      </div>
    </div>
  );
}

// 1. BMI and BSA Calculator
function BMICalculator() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');

  const w = parseFloat(weight);
  const h = parseFloat(height);

  const bmi = w && h ? w / Math.pow(h / 100, 2) : null;
  const bsa = w && h ? Math.sqrt((w * h) / 3600) : null; // Mosteller

  let bmiClass = '';
  let bmiColor = 'text-slate-500';

  if (bmi) {
    if (bmi < 18.5) {
      bmiClass = 'Underweight';
      bmiColor = 'text-blue-600';
    } else if (bmi < 25) {
      bmiClass = 'Normal Weight';
      bmiColor = 'text-emerald-600';
    } else if (bmi < 30) {
      bmiClass = 'Overweight';
      bmiColor = 'text-amber-600';
    } else {
      bmiClass = 'Obese';
      bmiColor = 'text-rose-600';
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">BMI & BSA (Mosteller) Calculator</h3>
        <p className="text-xs text-slate-500">Calculate Body Mass Index and Body Surface Area.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (kg)</label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 70"
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Height (cm)</label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="e.g. 175"
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {bmi !== null && bsa !== null && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-[10px] text-indigo-600 uppercase font-semibold">Body Mass Index (BMI)</div>
              <div className="text-2xl font-bold text-slate-900">{bmi.toFixed(1)} <span className="text-xs font-normal text-slate-500">kg/m²</span></div>
              <div className={`text-xs font-semibold mt-1 ${bmiColor}`}>{bmiClass}</div>
            </div>
            <div>
              <div className="text-[10px] text-indigo-600 uppercase font-semibold">Body Surface Area (BSA)</div>
              <div className="text-2xl font-bold text-slate-900">{bsa.toFixed(2)} <span className="text-xs font-normal text-slate-500">m²</span></div>
              <div className="text-xs text-slate-500 mt-1">Mosteller formula</div>
            </div>
          </div>
        </div>
      )}

      <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg flex items-start gap-2">
        <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Formula Details:</p>
          <p>• BMI = Weight (kg) / Height² (m²)</p>
          <p>• BSA = √[ Weight (kg) × Height (cm) / 3600 ]</p>
        </div>
      </div>
    </div>
  );
}

// 2. Creatinine Clearance (Cockcroft-Gault)
function CrClCalculator() {
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [creatinine, setCreatinine] = useState('');
  const [sex, setSex] = useState<'Male' | 'Female'>('Male');

  const a = parseFloat(age);
  const w = parseFloat(weight);
  const cr = parseFloat(creatinine);

  let crcl: number | null = null;
  if (a && w && cr) {
    crcl = ((140 - a) * w) / (72 * cr);
    if (sex === 'Female') {
      crcl *= 0.85;
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Cockcroft-Gault Creatinine Clearance</h3>
        <p className="text-xs text-slate-500">Estimate renal clearance for drug dosage adjustments.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Age (years)</label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 65"
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (kg)</label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 72"
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Serum Creatinine (mg/dL)</label>
          <input
            type="number"
            step="0.01"
            value={creatinine}
            onChange={(e) => setCreatinine(e.target.value)}
            placeholder="e.g. 1.1"
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Biological Sex</label>
          <div className="flex gap-2 h-[38px]">
            <button
              onClick={() => setSex('Male')}
              className={`flex-1 rounded-lg text-xs font-semibold ${
                sex === 'Male' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              Male
            </button>
            <button
              onClick={() => setSex('Female')}
              className={`flex-1 rounded-lg text-xs font-semibold ${
                sex === 'Female' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              Female
            </button>
          </div>
        </div>
      </div>

      {crcl !== null && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
          <div className="text-[10px] text-indigo-600 uppercase font-semibold">Estimated Creatinine Clearance (CrCl)</div>
          <div className="text-2xl font-bold text-slate-900">{crcl.toFixed(1)} <span className="text-xs font-normal text-slate-500">mL/min</span></div>
          <p className="text-xs text-slate-500 mt-2">
            Use this clearance rate to guide dosing adjustments for antibiotics (such as Amoxicillin-Clavulanate) and antivirals.
          </p>
        </div>
      )}
    </div>
  );
}

// 3. eGFR (CKD-EPI 2021 Equation)
function EGFRCalculator() {
  const [age, setAge] = useState('');
  const [creatinine, setCreatinine] = useState('');
  const [sex, setSex] = useState<'Male' | 'Female'>('Male');

  const a = parseFloat(age);
  const scr = parseFloat(creatinine);

  let egfr: number | null = null;
  if (a && scr) {
    // CKD-EPI 2021 Creatinine Equation (race-free)
    const k = sex === 'Female' ? 0.7 : 0.9;
    const alpha = sex === 'Female' ? -0.241 : -0.302;
    const femaleMultiplier = sex === 'Female' ? 1.012 : 1.0;
    
    egfr = 142 * 
      Math.pow(Math.min(scr / k, 1), alpha) * 
      Math.pow(Math.max(scr / k, 1), -1.200) * 
      Math.pow(0.9938, a) * 
      femaleMultiplier;
  }

  let egfrStage = '';
  if (egfr !== null) {
    if (egfr >= 90) egfrStage = 'G1 - Normal or high kidney function';
    else if (egfr >= 60) egfrStage = 'G2 - Mildly decreased kidney function';
    else if (egfr >= 45) egfrStage = 'G3a - Mildly to moderately decreased';
    else if (egfr >= 30) egfrStage = 'G3b - Moderately to severely decreased';
    else if (egfr >= 15) egfrStage = 'G4 - Severely decreased kidney function';
    else egfrStage = 'G5 - Kidney failure (End-stage)';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">eGFR CKD-EPI 2021 Equation</h3>
        <p className="text-xs text-slate-500">The current standard, race-free equation for estimating glomerular filtration rate.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Age (years)</label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 52"
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Serum Creatinine</label>
          <input
            type="number"
            step="0.01"
            value={creatinine}
            onChange={(e) => setCreatinine(e.target.value)}
            placeholder="mg/dL"
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Sex</label>
          <div className="flex gap-1 h-[38px]">
            <button
              onClick={() => setSex('Male')}
              className={`flex-1 rounded-lg text-xs font-semibold ${
                sex === 'Male' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              M
            </button>
            <button
              onClick={() => setSex('Female')}
              className={`flex-1 rounded-lg text-xs font-semibold ${
                sex === 'Female' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              F
            </button>
          </div>
        </div>
      </div>

      {egfr !== null && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
          <div className="text-[10px] text-indigo-600 uppercase font-semibold">Estimated GFR</div>
          <div className="text-2xl font-bold text-slate-900">{egfr.toFixed(1)} <span className="text-xs font-normal text-slate-500">mL/min/1.73 m²</span></div>
          <div className="text-xs font-semibold text-slate-700 mt-2">{egfrStage}</div>
        </div>
      )}
    </div>
  );
}

// 4. CURB-65 Severity Score
function Curb65Calculator() {
  const [c, setC] = useState(false); // Confusion
  const [u, setU] = useState(false); // Urea > 19 mg/dL
  const [r, setR] = useState(false); // RR >= 30
  const [b, setB] = useState(false); // BP (SBP < 90 or DBP <= 60)
  const [a, setA] = useState(false); // Age >= 65

  const score = (c ? 1 : 0) + (u ? 1 : 0) + (r ? 1 : 0) + (b ? 1 : 0) + (a ? 1 : 0);

  let recommendation = '';
  let riskColor = 'text-emerald-600 bg-emerald-50';
  if (score <= 1) {
    recommendation = 'Low Risk (Mortality <3%). Suitable for outpatient care.';
    riskColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  } else if (score === 2) {
    recommendation = 'Moderate Risk (Mortality ~9%). Consider short-stay inpatient admission or close outpatient supervision.';
    riskColor = 'text-amber-700 bg-amber-50 border-amber-100';
  } else {
    recommendation = 'High Risk (Mortality 15-22%). Direct hospital admission; evaluate if ICU care is required (especially if score is 4 or 5).';
    riskColor = 'text-rose-700 bg-rose-50 border-rose-100';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">CURB-65 Pneumonia Severity Score</h3>
        <p className="text-xs text-slate-500">Risk stratification tool for Community-Acquired Pneumonia (CAP).</p>
      </div>

      <div className="space-y-3 bg-slate-50 p-4 rounded-xl">
        <label className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
          <input type="checkbox" checked={c} onChange={(e) => setC(e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
          <div className="text-xs">
            <span className="font-bold">C</span>onfusion <span className="text-slate-400 font-normal">(new disorientation to person, place, or time)</span>
          </div>
        </label>
        <label className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
          <input type="checkbox" checked={u} onChange={(e) => setU(e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
          <div className="text-xs">
            <span className="font-bold">U</span>rea &gt; 19 mg/dL <span className="text-slate-400 font-normal">(&gt; 7 mmol/L / BUN &gt; 19 mg/dL)</span>
          </div>
        </label>
        <label className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
          <input type="checkbox" checked={r} onChange={(e) => setR(e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
          <div className="text-xs">
            <span className="font-bold">R</span>espiratory Rate &ge; 30 bpm
          </div>
        </label>
        <label className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
          <input type="checkbox" checked={b} onChange={(e) => setB(e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
          <div className="text-xs">
            <span className="font-bold">B</span>lood Pressure <span className="text-slate-400 font-normal">(Systolic &lt; 90 mmHg or Diastolic &le; 60 mmHg)</span>
          </div>
        </label>
        <label className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
          <input type="checkbox" checked={a} onChange={(e) => setA(e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
          <div className="text-xs">
            <span className="font-bold">65</span> - Age &ge; 65 years
          </div>
        </label>
      </div>

      <div className={`p-4 rounded-xl border ${riskColor} space-y-1`}>
        <div className="text-[10px] uppercase font-bold tracking-wider">Total Score</div>
        <div className="text-3xl font-extrabold">{score} <span className="text-xs font-normal text-slate-500">/ 5 points</span></div>
        <p className="text-xs font-semibold mt-2">{recommendation}</p>
      </div>
    </div>
  );
}

// 5. Wells Score for DVT & PE
function WellsCalculator() {
  const [mode, setMode] = useState<'dvt' | 'pe'>('dvt');

  // Wells DVT State
  const [dvtActiveCancer, setDvtActiveCancer] = useState(false);
  const [dvtParalysis, setDvtParalysis] = useState(false);
  const [dvtBedridden, setDvtBedridden] = useState(false);
  const [dvtTenderness, setDvtTenderness] = useState(false);
  const [dvtLegSwelling, setDvtLegSwelling] = useState(false);
  const [dvtCalfSwelling, setDvtCalfSwelling] = useState(false);
  const [dvtPittingEdema, setDvtPittingEdema] = useState(false);
  const [dvtCollateralVeins, setDvtCollateralVeins] = useState(false);
  const [dvtAltDiagnosis, setDvtAltDiagnosis] = useState(false);

  // Wells PE State
  const [peSymptoms, setPeSymptoms] = useState(false);
  const [peAltDiagnosis, setPeAltDiagnosis] = useState(false);
  const [peHeartRate, setPeHeartRate] = useState(false);
  const [peImmobilization, setPeImmobilization] = useState(false);
  const [pePriorDvtPe, setPePriorDvtPe] = useState(false);
  const [peHemoptysis, setPeHemoptysis] = useState(false);
  const [peMalignancy, setPeMalignancy] = useState(false);

  // DVT calculations
  const dvtScore = 
    (dvtActiveCancer ? 1 : 0) +
    (dvtParalysis ? 1 : 0) +
    (dvtBedridden ? 1 : 0) +
    (dvtTenderness ? 1 : 0) +
    (dvtLegSwelling ? 1 : 0) +
    (dvtCalfSwelling ? 1 : 0) +
    (dvtPittingEdema ? 1 : 0) +
    (dvtCollateralVeins ? 1 : 0) +
    (dvtAltDiagnosis ? -2 : 0);

  let dvtRisk = '';
  let dvtColor = 'text-slate-700 bg-slate-50 border-slate-200';
  if (dvtScore <= 0) {
    dvtRisk = 'Low Probability (DVT risk ~5%)';
    dvtColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  } else if (dvtScore <= 2) {
    dvtRisk = 'Moderate Probability (DVT risk ~17%)';
    dvtColor = 'text-amber-700 bg-amber-50 border-amber-100';
  } else {
    dvtRisk = 'High Probability (DVT risk ~53-70%)';
    dvtColor = 'text-rose-700 bg-rose-50 border-rose-100';
  }

  // PE calculations
  const peScore =
    (peSymptoms ? 3.0 : 0) +
    (peAltDiagnosis ? 3.0 : 0) +
    (peHeartRate ? 1.5 : 0) +
    (peImmobilization ? 1.5 : 0) +
    (pePriorDvtPe ? 1.5 : 0) +
    (peHemoptysis ? 1.0 : 0) +
    (peMalignancy ? 1.0 : 0);

  let peRisk = '';
  let peColor = '';
  if (peScore < 2.0) {
    peRisk = 'Low Risk (PE probability ~1.3%)';
    peColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  } else if (peScore <= 6.0) {
    peRisk = 'Moderate Risk (PE probability ~16%)';
    peColor = 'text-amber-700 bg-amber-50 border-amber-100';
  } else {
    peRisk = 'High Risk (PE probability ~40%)';
    peColor = 'text-rose-700 bg-rose-50 border-rose-100';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Wells Criteria Suite</h3>
          <p className="text-xs text-slate-500">Calculate probability of Deep Vein Thrombosis or Pulmonary Embolism.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setMode('dvt')}
            className={`px-3 py-1 rounded-md text-xs font-semibold ${
              mode === 'dvt' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            DVT Criteria
          </button>
          <button
            onClick={() => setMode('pe')}
            className={`px-3 py-1 rounded-md text-xs font-semibold ${
              mode === 'pe' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            PE Criteria
          </button>
        </div>
      </div>

      {mode === 'dvt' ? (
        <div className="space-y-4">
          <div className="space-y-2 bg-slate-50 p-4 rounded-xl">
            <h4 className="text-xs font-bold text-slate-700 mb-2">Clinical Features of DVT</h4>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtActiveCancer} onChange={(e) => setDvtActiveCancer(e.target.checked)} className="rounded text-indigo-600" />
              <span>Active cancer (treatment ongoing, or within 6 months, or palliative) (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtParalysis} onChange={(e) => setDvtParalysis(e.target.checked)} className="rounded text-indigo-600" />
              <span>Paralysis, paresis or recent plaster immobilization of the lower extremities (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtBedridden} onChange={(e) => setDvtBedridden(e.target.checked)} className="rounded text-indigo-600" />
              <span>Recently bedridden for &ge;3 days or major surgery within 12 weeks (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtTenderness} onChange={(e) => setDvtTenderness(e.target.checked)} className="rounded text-indigo-600" />
              <span>Localized tenderness along the distribution of the deep venous system (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtLegSwelling} onChange={(e) => setDvtLegSwelling(e.target.checked)} className="rounded text-indigo-600" />
              <span>Entire leg swollen (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtCalfSwelling} onChange={(e) => setDvtCalfSwelling(e.target.checked)} className="rounded text-indigo-600" />
              <span>Calf swelling &ge;3 cm larger than asymptomatic side (measured 10cm below tibial tuberosity) (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtPittingEdema} onChange={(e) => setDvtPittingEdema(e.target.checked)} className="rounded text-indigo-600" />
              <span>Pitting edema confined to the symptomatic leg (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtCollateralVeins} onChange={(e) => setDvtCollateralVeins(e.target.checked)} className="rounded text-indigo-600" />
              <span>Collateral superficial veins (nonvaricose) (+1)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-rose-50 text-rose-900 rounded border border-rose-200 cursor-pointer text-xs">
              <input type="checkbox" checked={dvtAltDiagnosis} onChange={(e) => setDvtAltDiagnosis(e.target.checked)} className="rounded text-rose-600" />
              <span>Alternative diagnosis is at least as likely as DVT (-2)</span>
            </label>
          </div>

          <div className={`p-4 rounded-xl border ${dvtColor}`}>
            <div className="text-[10px] uppercase font-bold">DVT Score</div>
            <div className="text-2xl font-extrabold">{dvtScore} <span className="text-xs font-normal text-slate-500">points</span></div>
            <p className="text-xs font-semibold mt-1">{dvtRisk}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2 bg-slate-50 p-4 rounded-xl">
            <h4 className="text-xs font-bold text-slate-700 mb-2">Clinical Features of PE</h4>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={peSymptoms} onChange={(e) => setPeSymptoms(e.target.checked)} className="rounded text-indigo-600" />
              <span>Clinical signs and symptoms of DVT (objective swelling/pain) (+3.0)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={peAltDiagnosis} onChange={(e) => setPeAltDiagnosis(e.target.checked)} className="rounded text-indigo-600" />
              <span>PE is #1 diagnosis OR equally likely (+3.0)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={peHeartRate} onChange={(e) => setPeHeartRate(e.target.checked)} className="rounded text-indigo-600" />
              <span>Heart rate &gt; 100 bpm (+1.5)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={peImmobilization} onChange={(e) => setPeImmobilization(e.target.checked)} className="rounded text-indigo-600" />
              <span>Immobilization &ge;3 days OR surgery in previous 4 weeks (+1.5)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={pePriorDvtPe} onChange={(e) => setPePriorDvtPe(e.target.checked)} className="rounded text-indigo-600" />
              <span>Previous objectively diagnosed DVT or PE (+1.5)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={peHemoptysis} onChange={(e) => setPeHemoptysis(e.target.checked)} className="rounded text-indigo-600" />
              <span>Hemoptysis (+1.0)</span>
            </label>
            <label className="flex items-center gap-2 p-1.5 bg-white rounded border border-slate-200 cursor-pointer text-xs">
              <input type="checkbox" checked={peMalignancy} onChange={(e) => setPeMalignancy(e.target.checked)} className="rounded text-indigo-600" />
              <span>Malignancy (on treatment, within 6 months, or palliative) (+1.0)</span>
            </label>
          </div>

          <div className={`p-4 rounded-xl border ${peColor}`}>
            <div className="text-[10px] uppercase font-bold">PE Score</div>
            <div className="text-2xl font-extrabold">{peScore.toFixed(1)} <span className="text-xs font-normal text-slate-500">points</span></div>
            <p className="text-xs font-semibold mt-1">{peRisk}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// 6. Glasgow Coma Scale (GCS)
function GCSCalculator() {
  const [eye, setEye] = useState<4 | 3 | 2 | 1>(4);
  const [verbal, setVerbal] = useState<5 | 4 | 3 | 2 | 1>(5);
  const [motor, setMotor] = useState<6 | 5 | 4 | 3 | 2 | 1>(6);

  const total = eye + verbal + motor;

  let severity = '';
  let sevColor = '';
  if (total >= 13) {
    severity = 'Mild Brain Injury (GCS 13-15)';
    sevColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  } else if (total >= 9) {
    severity = 'Moderate Brain Injury (GCS 9-12)';
    sevColor = 'text-amber-700 bg-amber-50 border-amber-100';
  } else {
    severity = 'Severe Brain Injury (GCS 3-8). Coma. Secure airway/intubation indicated.';
    sevColor = 'text-rose-700 bg-rose-50 border-rose-100';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Glasgow Coma Scale (GCS)</h3>
        <p className="text-xs text-slate-500">Evaluate level of consciousness after acute traumatic brain injury.</p>
      </div>

      <div className="space-y-4 bg-slate-50 p-4 rounded-xl">
        {/* Eye Opening */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Eye Opening Response (E)</label>
          <select
            value={eye}
            onChange={(e) => setEye(parseInt(e.target.value) as any)}
            className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200"
          >
            <option value={4}>4 - Spontaneous opening</option>
            <option value={3}>3 - To speech/command</option>
            <option value={2}>2 - To pain stimulation</option>
            <option value={1}>1 - No response</option>
          </select>
        </div>

        {/* Verbal Response */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Best Verbal Response (V)</label>
          <select
            value={verbal}
            onChange={(e) => setVerbal(parseInt(e.target.value) as any)}
            className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200"
          >
            <option value={5}>5 - Oriented and converses normally</option>
            <option value={4}>4 - Confused, but coherent words</option>
            <option value={3}>3 - Inappropriate words/phrases</option>
            <option value={2}>2 - Incomprehensible sounds/moans</option>
            <option value={1}>1 - No verbal response</option>
          </select>
        </div>

        {/* Motor Response */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Best Motor Response (M)</label>
          <select
            value={motor}
            onChange={(e) => setMotor(parseInt(e.target.value) as any)}
            className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200"
          >
            <option value={6}>6 - Obeys commands fully</option>
            <option value={5}>5 - Localizes painful stimuli</option>
            <option value={4}>4 - Withdraws from painful stimuli</option>
            <option value={3}>3 - Abnormal flexion response (decorticate posture)</option>
            <option value={2}>2 - Abnormal extension response (decerebrate posture)</option>
            <option value={1}>1 - Flaccid, no motor response</option>
          </select>
        </div>
      </div>

      <div className={`p-4 rounded-xl border ${sevColor}`}>
        <div className="text-[10px] uppercase font-bold">GCS Score</div>
        <div className="text-3xl font-extrabold">{total} <span className="text-xs font-normal text-slate-500">/ 15 points</span></div>
        <p className="text-xs font-semibold mt-1">E{eye} V{verbal} M{motor}</p>
        <p className="text-xs font-medium mt-2">{severity}</p>
      </div>
    </div>
  );
}

// 7. APGAR Score
function APGARCalculator() {
  const [a1, setA1] = useState<2 | 1 | 0>(2); // Appearance (Color)
  const [p, setP] = useState<2 | 1 | 0>(2);   // Pulse (HR)
  const [g, setG] = useState<2 | 1 | 0>(2);   // Grimace (Reflex)
  const [a2, setA2] = useState<2 | 1 | 0>(2); // Activity (Tone)
  const [r, setR] = useState<2 | 1 | 0>(2);   // Respiration

  const total = a1 + p + g + a2 + r;

  let interpretation = '';
  let color = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  if (total >= 7) {
    interpretation = 'Normal clinical transition. Routine neonatal care and warming.';
  } else if (total >= 4) {
    interpretation = 'Moderately depressed. Requires clearing airway, stimulation, supplemental oxygen.';
    color = 'text-amber-700 bg-amber-50 border-amber-100';
  } else {
    interpretation = 'Severely depressed. Prompts immediate active resuscitation, ventilatory support or intubation.';
    color = 'text-rose-700 bg-rose-50 border-rose-100';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">APGAR Newborn Assessment Score</h3>
        <p className="text-xs text-slate-500">Evaluate a newborn at 1 and 5 minutes post-delivery.</p>
      </div>

      <div className="space-y-3 bg-slate-50 p-4 rounded-xl">
        {/* Appearance */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Appearance (Color)</label>
          <select value={a1} onChange={(e) => setA1(parseInt(e.target.value) as any)} className="w-full bg-white text-slate-900 text-xs px-2 py-1.5 rounded-lg border">
            <option value={2}>2 - Completely pink body and extremities</option>
            <option value={1}>1 - Pink body with blue extremities (Acrocyanosis)</option>
            <option value={0}>0 - Centrally blue or pale body</option>
          </select>
        </div>

        {/* Pulse */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Pulse (Heart Rate)</label>
          <select value={p} onChange={(e) => setP(parseInt(e.target.value) as any)} className="w-full bg-white text-slate-900 text-xs px-2 py-1.5 rounded-lg border">
            <option value={2}>2 - Heart rate &ge; 100 bpm</option>
            <option value={1}>1 - Heart rate &lt; 100 bpm</option>
            <option value={0}>0 - Absent pulse</option>
          </select>
        </div>

        {/* Grimace */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Grimace (Reflex Irritability)</label>
          <select value={g} onChange={(e) => setG(parseInt(e.target.value) as any)} className="w-full bg-white text-slate-900 text-xs px-2 py-1.5 rounded-lg border">
            <option value={2}>2 - Coughs, sneezes, or vigorous crying on suction stimulation</option>
            <option value={1}>1 - Grimace / weak motion on stimulation</option>
            <option value={0}>0 - Silent / no response</option>
          </select>
        </div>

        {/* Activity */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Activity (Muscle Tone)</label>
          <select value={a2} onChange={(e) => setA2(parseInt(e.target.value) as any)} className="w-full bg-white text-slate-900 text-xs px-2 py-1.5 rounded-lg border">
            <option value={2}>2 - Active spontaneous motion with flexed limbs</option>
            <option value={1}>1 - Some flexion of arms and legs, low tone</option>
            <option value={0}>0 - Flaccid, limp muscle tone</option>
          </select>
        </div>

        {/* Respiration */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Respiration (Effort)</label>
          <select value={r} onChange={(e) => setR(parseInt(e.target.value) as any)} className="w-full bg-white text-slate-900 text-xs px-2 py-1.5 rounded-lg border">
            <option value={2}>2 - Vigorous, strong crying, normal breathing</option>
            <option value={1}>1 - Slow, irregular, or shallow breathing</option>
            <option value={0}>0 - Absent breathing</option>
          </select>
        </div>
      </div>

      <div className={`p-4 rounded-xl border ${color}`}>
        <div className="text-[10px] uppercase font-bold">Total Score</div>
        <div className="text-3xl font-extrabold">{total} <span className="text-xs font-normal text-slate-500">/ 10 points</span></div>
        <p className="text-xs font-semibold mt-2">{interpretation}</p>
      </div>
    </div>
  );
}

// 8. CHA2DS2-VASc Score
function ChadsCalculator() {
  const [c, setC] = useState(false);  // CHF
  const [h, setH] = useState(false);  // HTN
  const [a1, setA1] = useState(false); // Age >= 75
  const [d, setD] = useState(false);  // Diabetes
  const [s, setS] = useState(false);  // Stroke
  const [v, setV] = useState(false);  // Vascular
  const [a2, setA2] = useState(false); // Age 65-74
  const [sx, setSx] = useState<'Male' | 'Female'>('Male'); // Sex

  const score =
    (c ? 1 : 0) +
    (h ? 1 : 0) +
    (a1 ? 2 : 0) +
    (d ? 1 : 0) +
    (s ? 2 : 0) +
    (v ? 1 : 0) +
    (a2 ? 1 : 0) +
    (sx === 'Female' ? 1 : 0);

  let risk = '';
  let rec = '';
  let colorClass = 'text-emerald-700 bg-emerald-50 border-emerald-100';

  if (score === 0) {
    risk = '0% annual stroke risk (Very Low)';
    rec = 'No antithrombotic therapy recommended.';
  } else if (score === 1) {
    risk = '1.3% annual stroke risk (Low-Moderate)';
    rec = 'Consider oral anticoagulation (DOAC) or antiplatelet (Aspirin) depending on clinician judgement (highly recommended if female).';
    colorClass = 'text-amber-700 bg-amber-50 border-amber-100';
  } else {
    risk = `${(score * 2.2).toFixed(1)}% annual stroke risk (Moderate-High)`;
    rec = 'Oral anticoagulation (e.g. Apixaban, Dabigatran, Warfarin) strongly recommended unless contraindicated.';
    colorClass = 'text-rose-700 bg-rose-50 border-rose-100';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">CHA₂DS₂-VASc Score</h3>
        <p className="text-xs text-slate-500">Assess stroke risk in patients with non-valvular atrial fibrillation.</p>
      </div>

      <div className="space-y-2 bg-slate-50 p-4 rounded-xl">
        <label className="flex items-center gap-2 p-1.5 bg-white rounded border cursor-pointer text-xs">
          <input type="checkbox" checked={c} onChange={(e) => setC(e.target.checked)} className="rounded text-indigo-600" />
          <span>Congestive heart failure (or left ventricular dysfunction) (+1)</span>
        </label>
        <label className="flex items-center gap-2 p-1.5 bg-white rounded border cursor-pointer text-xs">
          <input type="checkbox" checked={h} onChange={(e) => setH(e.target.checked)} className="rounded text-indigo-600" />
          <span>Hypertension history (+1)</span>
        </label>
        <label className="flex items-center gap-2 p-1.5 bg-white rounded border cursor-pointer text-xs">
          <input type="checkbox" checked={a1} onChange={(e) => {
            setA1(e.target.checked);
            if (e.target.checked) setA2(false);
          }} className="rounded text-indigo-600" />
          <span className="font-semibold text-rose-600">Age &ge; 75 years (+2)</span>
        </label>
        <label className="flex items-center gap-2 p-1.5 bg-white rounded border cursor-pointer text-xs">
          <input type="checkbox" checked={a2} onChange={(e) => {
            setA2(e.target.checked);
            if (e.target.checked) setA1(false);
          }} className="rounded text-indigo-600" />
          <span>Age 65-74 years (+1)</span>
        </label>
        <label className="flex items-center gap-2 p-1.5 bg-white rounded border cursor-pointer text-xs">
          <input type="checkbox" checked={d} onChange={(e) => setD(e.target.checked)} className="rounded text-indigo-600" />
          <span>Diabetes mellitus (+1)</span>
        </label>
        <label className="flex items-center gap-2 p-1.5 bg-white rounded border cursor-pointer text-xs">
          <input type="checkbox" checked={s} onChange={(e) => setS(e.target.checked)} className="rounded text-indigo-600" />
          <span className="font-semibold text-rose-600">Stroke, TIA, or thromboembolism history (+2)</span>
        </label>
        <label className="flex items-center gap-2 p-1.5 bg-white rounded border cursor-pointer text-xs">
          <input type="checkbox" checked={v} onChange={(e) => setV(e.target.checked)} className="rounded text-indigo-600" />
          <span>Vascular disease history (prior MI, PAD, or aortic plaque) (+1)</span>
        </label>
        <div className="flex gap-4 items-center p-1.5 bg-white rounded border text-xs">
          <span className="font-semibold">Biological Sex:</span>
          <label className="flex items-center gap-1 cursor-pointer">
            <input type="radio" checked={sx === 'Male'} onChange={() => setSx('Male')} className="text-indigo-600" />
            <span>Male (0)</span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer">
            <input type="radio" checked={sx === 'Female'} onChange={() => setSx('Female')} className="text-indigo-600" />
            <span>Female (+1)</span>
          </label>
        </div>
      </div>

      <div className={`p-4 rounded-xl border ${colorClass}`}>
        <div className="text-[10px] uppercase font-bold">CHA₂DS₂-VASc Score</div>
        <div className="text-2xl font-extrabold">{score} <span className="text-xs font-normal text-slate-500">points</span></div>
        <p className="text-xs font-bold mt-1">{risk}</p>
        <p className="text-xs mt-2">{rec}</p>
      </div>
    </div>
  );
}

// 9. Child-Pugh Score (Cirrhosis)
function ChildPughCalculator() {
  const [enc, setEnc] = useState<1 | 2 | 3>(1); // Encephalopathy
  const [asc, setAsc] = useState<1 | 2 | 3>(1); // Ascites
  const [bili, setBili] = useState<1 | 2 | 3>(1); // Bilirubin
  const [alb, setAlb] = useState<1 | 2 | 3>(1); // Albumin
  const [inr, setInr] = useState<1 | 2 | 3>(1); // INR

  const total = enc + asc + bili + alb + inr;

  let childClass = 'A';
  let mortality = '1-year survival: 100%, 2-year survival: 85%';
  let classColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';

  if (total >= 10) {
    childClass = 'C';
    mortality = '1-year survival: 45%, 2-year survival: 35% (Severe impairment)';
    classColor = 'text-rose-700 bg-rose-50 border-rose-100';
  } else if (total >= 7) {
    childClass = 'B';
    mortality = '1-year survival: 80%, 2-year survival: 60% (Moderate impairment)';
    classColor = 'text-amber-700 bg-amber-50 border-amber-100';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Child-Pugh Score for Cirrhosis Mortality</h3>
        <p className="text-xs text-slate-500">Gauge severity and prognosis of chronic liver disease.</p>
      </div>

      <div className="space-y-3 bg-slate-50 p-4 rounded-xl text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Hepatic Encephalopathy</label>
          <select value={enc} onChange={(e) => setEnc(parseInt(e.target.value) as any)} className="w-full bg-white px-2 py-1.5 rounded border">
            <option value={1}>1 - None</option>
            <option value={2}>2 - Grade 1-2 (mild confusion, slurred speech, asterixis)</option>
            <option value={3}>3 - Grade 3-4 (stupor, coma, rigid muscle tone)</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Ascites</label>
          <select value={asc} onChange={(e) => setAsc(parseInt(e.target.value) as any)} className="w-full bg-white px-2 py-1.5 rounded border">
            <option value={1}>1 - None</option>
            <option value={2}>2 - Mild / easily controlled with diuretics</option>
            <option value={3}>3 - Moderate to severe / refractory to diuretics</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Bilirubin (mg/dL)</label>
          <select value={bili} onChange={(e) => setBili(parseInt(e.target.value) as any)} className="w-full bg-white px-2 py-1.5 rounded border">
            <option value={1}>1 - &lt; 2.0 mg/dL</option>
            <option value={2}>2 - 2.0 to 3.0 mg/dL</option>
            <option value={3}>3 - &gt; 3.0 mg/dL</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Serum Albumin (g/dL)</label>
          <select value={alb} onChange={(e) => setAlb(parseInt(e.target.value) as any)} className="w-full bg-white px-2 py-1.5 rounded border">
            <option value={1}>1 - &gt; 3.5 g/dL</option>
            <option value={2}>2 - 2.8 to 3.5 g/dL</option>
            <option value={3}>3 - &lt; 2.8 g/dL</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Prothrombin Time (INR)</label>
          <select value={inr} onChange={(e) => setInr(parseInt(e.target.value) as any)} className="w-full bg-white px-2 py-1.5 rounded border">
            <option value={1}>1 - INR &lt; 1.7</option>
            <option value={2}>2 - INR 1.7 to 2.3</option>
            <option value={3}>3 - INR &gt; 2.3</option>
          </select>
        </div>
      </div>

      <div className={`p-4 rounded-xl border ${classColor}`}>
        <div className="text-[10px] uppercase font-bold">Child-Pugh Classification</div>
        <div className="text-3xl font-extrabold">Class {childClass} <span className="text-xs font-normal text-slate-500">({total} points)</span></div>
        <p className="text-xs font-bold mt-2">{mortality}</p>
      </div>
    </div>
  );
}

// 10. MELD Score (Model for End-Stage Liver Disease)
function MELDCalculator() {
  const [bili, setBili] = useState('');
  const [inr, setInr] = useState('');
  const [crea, setCrea] = useState('');
  const [na, setNa] = useState('');

  const b = parseFloat(bili);
  const i = parseFloat(inr);
  const c = parseFloat(crea);
  const n = parseFloat(na);

  let meld: number | null = null;
  if (b && i && c) {
    // Standard MELD (2016 modification with sodium)
    // Clamp individual inputs according to UNOS criteria
    const b_c = Math.max(1, b);
    const i_c = Math.max(1, i);
    const c_c = Math.max(1, Math.min(4, c)); // max 4.0 for creatinine

    const meld_i = (0.957 * Math.log(c_c) + 0.378 * Math.log(b_c) + 1.120 * Math.log(i_c) + 0.643) * 10;
    meld = Math.round(meld_i);

    if (n && n >= 125 && n <= 137) {
      const meld_na = meld + 1.32 * (137 - n) - 0.033 * meld * (137 - n);
      meld = Math.round(meld_na);
    }
  }

  let mortality = '';
  if (meld !== null) {
    if (meld >= 40) mortality = '71.3% estimated 3-month mortality';
    else if (meld >= 30) mortality = '52.6% estimated 3-month mortality';
    else if (meld >= 20) mortality = '19.6% estimated 3-month mortality';
    else if (meld >= 10) mortality = '6.0% estimated 3-month mortality';
    else mortality = '1.9% estimated 3-month mortality';
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">MELD Score (with Sodium adjustment)</h3>
        <p className="text-xs text-slate-500">Model for End-Stage Liver Disease scoring used for liver transplant priority.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Serum Bilirubin (mg/dL)</label>
          <input type="number" step="0.1" value={bili} onChange={(e) => setBili(e.target.value)} placeholder="e.g. 1.8" className="w-full bg-white p-2 rounded border" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">INR (Prothrombin ratio)</label>
          <input type="number" step="0.1" value={inr} onChange={(e) => setInr(e.target.value)} placeholder="e.g. 1.5" className="w-full bg-white p-2 rounded border" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Serum Creatinine (mg/dL)</label>
          <input type="number" step="0.1" value={crea} onChange={(e) => setCrea(e.target.value)} placeholder="e.g. 1.2" className="w-full bg-white p-2 rounded border" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Serum Sodium (mEq/L) - Optional</label>
          <input type="number" value={na} onChange={(e) => setNa(e.target.value)} placeholder="e.g. 135" className="w-full bg-white p-2 rounded border" />
        </div>
      </div>

      {meld !== null && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
          <div className="text-[10px] text-indigo-600 uppercase font-semibold">MELD Score</div>
          <div className="text-3xl font-bold text-slate-900">{meld} <span className="text-xs font-normal text-slate-500">points</span></div>
          <p className="text-xs font-semibold text-rose-600 mt-2">{mortality}</p>
        </div>
      )}
    </div>
  );
}

// 11. NIH Stroke Scale (NIHSS)
function NIHSSCalculator() {
  const [scores, setScores] = useState<Record<number, number>>({
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0
  });

  const total = (Object.values(scores) as number[]).reduce((sum, val) => sum + val, 0);

  const items = [
    {
      id: 1,
      name: '1a: Level of Consciousness',
      options: [
        { val: 0, text: '0 - Alert; keenly responsive' },
        { val: 1, text: '1 - Not alert; arousable by minor stimulation' },
        { val: 2, text: '2 - Not alert; requires repeated stimulation to attend' },
        { val: 3, text: '3 - Responds only with reflex motor or autonomic effects' }
      ]
    },
    {
      id: 2,
      name: '2: Best Gaze',
      options: [
        { val: 0, text: '0 - Normal' },
        { val: 1, text: '1 - Partial gaze palsy' },
        { val: 2, text: '2 - Forced deviation' }
      ]
    },
    {
      id: 3,
      name: '3: Visual Fields',
      options: [
        { val: 0, text: '0 - No visual loss' },
        { val: 1, text: '1 - Partial hemianopia' },
        { val: 2, text: '2 - Complete hemianopia' },
        { val: 3, text: '3 - Bilateral hemianopia' }
      ]
    },
    {
      id: 4,
      name: '4: Facial Palsy',
      options: [
        { val: 0, text: '0 - Normal symmetrical movements' },
        { val: 1, text: '1 - Minor paralysis (flattened nasolabial fold, asymmetry on smiling)' },
        { val: 2, text: '2 - Partial paralysis (total or near-total paralysis of lower face)' },
        { val: 3, text: '3 - Complete paralysis of one or both sides (upper and lower face)' }
      ]
    },
    {
      id: 5,
      name: '5: Motor Arm (Best response)',
      options: [
        { val: 0, text: '0 - No drift; limb holds 90 deg for 10 seconds' },
        { val: 1, text: '1 - Drift; limb holds but drifts down before 10 seconds' },
        { val: 2, text: '2 - Some effort against gravity; cannot sustain 90 deg' },
        { val: 3, text: '3 - No effort against gravity; limb falls immediately' },
        { val: 4, text: '4 - No movement at all' }
      ]
    },
    {
      id: 6,
      name: '6: Motor Leg (Best response)',
      options: [
        { val: 0, text: '0 - No drift; holds 30 deg for 5 seconds' },
        { val: 1, text: '1 - Drift; holds but drifts down before 5 seconds' },
        { val: 2, text: '2 - Some effort against gravity; limb falls to bed' },
        { val: 3, text: '3 - No effort against gravity; limb falls immediately' },
        { val: 4, text: '4 - No movement' }
      ]
    },
    {
      id: 7,
      name: '7: Limb Ataxia',
      options: [
        { val: 0, text: '0 - Absent (no ataxia)' },
        { val: 1, text: '1 - Present in one limb' },
        { val: 2, text: '2 - Present in two or more limbs' }
      ]
    },
    {
      id: 8,
      name: '8: Sensory',
      options: [
        { val: 0, text: '0 - Normal; no sensory loss' },
        { val: 1, text: '1 - Mild-to-moderate; feels pinprick as less sharp on one side' },
        { val: 2, text: '2 - Severe or total sensory loss' }
      ]
    },
    {
      id: 9,
      name: '9: Best Language (Aphasia)',
      options: [
        { val: 0, text: '0 - Normal; no aphasia' },
        { val: 1, text: '1 - Mild-to-moderate aphasia; some loss of fluency or comprehension' },
        { val: 2, text: '2 - Severe aphasia; communication is fragmented' },
        { val: 3, text: '3 - Mute, global aphasia; no usable speech or comprehension' }
      ]
    },
    {
      id: 10,
      name: '10: Dysarthria',
      options: [
        { val: 0, text: '0 - Normal speech' },
        { val: 1, text: '1 - Mild-to-moderate; slurs some words but can be understood' },
        { val: 2, text: '2 - Severe dysarthria; speech is unintelligible' }
      ]
    },
    {
      id: 11,
      name: '11: Extinction and Inattention (Neglect)',
      options: [
        { val: 0, text: '0 - No inattention / neglect' },
        { val: 1, text: '1 - Visual, tactile, auditory, or spatial inattention' },
        { val: 2, text: '2 - Profound hemi-inattention or extinction to more than one modality' }
      ]
    }
  ];

  let severity = 'No Stroke Symptoms';
  let color = 'text-emerald-700 bg-emerald-50 border-emerald-100';

  if (total >= 21) {
    severity = 'Severe Stroke (NIHSS >= 21)';
    color = 'text-rose-700 bg-rose-50 border-rose-100';
  } else if (total >= 16) {
    severity = 'Moderate-to-Severe Stroke (NIHSS 16-20)';
    color = 'text-rose-700 bg-rose-50 border-rose-100';
  } else if (total >= 5) {
    severity = 'Moderate Stroke (NIHSS 5-15)';
    color = 'text-amber-700 bg-amber-50 border-amber-100';
  } else if (total >= 1) {
    severity = 'Minor Stroke (NIHSS 1-4)';
    color = 'text-blue-700 bg-blue-50 border-blue-100';
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">NIH Stroke Scale (NIHSS)</h3>
        <p className="text-xs text-slate-500">Standardized 11-item evaluation to measure stroke severity in emergency settings.</p>
      </div>

      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 bg-slate-50 p-4 rounded-xl">
        {items.map((item) => (
          <div key={item.id} className="bg-white p-3 rounded-lg border border-slate-200">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">{item.name}</label>
            <select
              value={scores[item.id]}
              onChange={(e) => setScores({ ...scores, [item.id]: parseInt(e.target.value) })}
              className="w-full bg-slate-50 text-slate-900 text-xs px-2 py-1.5 rounded border"
            >
              {item.options.map((opt) => (
                <option key={opt.val} value={opt.val}>{opt.text}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className={`p-4 rounded-xl border ${color} flex justify-between items-center`}>
        <div>
          <div className="text-[10px] uppercase font-bold">NIHSS Score</div>
          <div className="text-3xl font-extrabold">{total} <span className="text-xs font-normal text-slate-500">/ 42 points</span></div>
        </div>
        <div className="text-right">
          <div className="text-xs font-bold">{severity}</div>
          <p className="text-[10px] text-slate-500 mt-1">Useful to guide tPA administration or mechanical thrombectomy decisions.</p>
        </div>
      </div>
    </div>
  );
}

// 12. Anion Gap
function AnionGapCalculator() {
  const [na, setNa] = useState('');
  const [cl, setCl] = useState('');
  const [hco3, setHco3] = useState('');

  const n = parseFloat(na);
  const c = parseFloat(cl);
  const h = parseFloat(hco3);

  const gap = n && c && h ? n - (c + h) : null;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Anion Gap Calculator</h3>
        <p className="text-xs text-slate-500">Evaluate metabolic acidosis etiology (High Anion Gap vs. Normal Anion Gap).</p>
      </div>

      <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Sodium (Na⁺)</label>
          <input type="number" value={na} onChange={(e) => setNa(e.target.value)} placeholder="mEq/L" className="w-full bg-white px-3 py-2 rounded-lg border text-sm text-slate-900 focus:outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Chloride (Cl⁻)</label>
          <input type="number" value={cl} onChange={(e) => setCl(e.target.value)} placeholder="mEq/L" className="w-full bg-white px-3 py-2 rounded-lg border text-sm text-slate-900 focus:outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Bicarbonate (HCO₃⁻)</label>
          <input type="number" value={hco3} onChange={(e) => setHco3(e.target.value)} placeholder="mEq/L" className="w-full bg-white px-3 py-2 rounded-lg border text-sm text-slate-900 focus:outline-none" />
        </div>
      </div>

      {gap !== null && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl space-y-2">
          <div className="text-[10px] text-indigo-600 uppercase font-semibold">Anion Gap</div>
          <div className="text-3xl font-bold text-slate-900">{gap.toFixed(1)} <span className="text-xs font-normal text-slate-500">mEq/L</span></div>
          <p className="text-xs text-slate-600 mt-2">
            Normal is typically <span className="font-semibold">8 to 12 mEq/L</span>.
          </p>
          {gap > 12 ? (
            <p className="text-xs text-rose-600 font-semibold">
              Elevated Anion Gap. Suggests MUDPILES etiologies: Methanol, Uremia, DKA, Propylene glycol, Isoniazid, Lactic acidosis, Ethylene glycol, Salicylates.
            </p>
          ) : (
            <p className="text-xs text-emerald-600 font-semibold">Normal Anion Gap. Suggests renal tubular acidosis or diarrhea.</p>
          )}
        </div>
      )}
    </div>
  );
}

// 13. Corrected Calcium
function CorrectedCalciumCalculator() {
  const [ca, setCa] = useState('');
  const [alb, setAlb] = useState('');

  const c = parseFloat(ca);
  const a = parseFloat(alb);

  const corCa = c && a ? c + 0.8 * (4.0 - a) : null;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Corrected Calcium for Hypoalbuminemia</h3>
        <p className="text-xs text-slate-500">Calculates corrected total serum calcium in patients with low albumin levels.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Measured Calcium (mg/dL)</label>
          <input type="number" step="0.1" value={ca} onChange={(e) => setCa(e.target.value)} placeholder="e.g. 7.8" className="w-full bg-white px-3 py-2 rounded-lg border text-sm text-slate-900 focus:outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Serum Albumin (g/dL)</label>
          <input type="number" step="0.1" value={alb} onChange={(e) => setAlb(e.target.value)} placeholder="e.g. 2.5" className="w-full bg-white px-3 py-2 rounded-lg border text-sm text-slate-900 focus:outline-none" />
        </div>
      </div>

      {corCa !== null && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
          <div className="text-[10px] text-indigo-600 uppercase font-semibold">Corrected Calcium</div>
          <div className="text-3xl font-bold text-slate-900">{corCa.toFixed(2)} <span className="text-xs font-normal text-slate-500">mg/dL</span></div>
          <p className="text-xs text-slate-500 mt-2">
            Normal range: 8.5 to 10.2 mg/dL. Corrects for reduced calcium binding in hypoalbuminemic states.
          </p>
        </div>
      )}
    </div>
  );
}

// 14. IV Fluid Maintenance Rate
function IVFluidCalculator() {
  const [weight, setWeight] = useState('');
  const [dehydration, setDehydration] = useState(''); // percent, optional

  const w = parseFloat(weight);
  const pct = parseFloat(dehydration) || 0;

  let maintenanceHourly = 0;
  if (w) {
    if (w <= 10) {
      maintenanceHourly = w * 4;
    } else if (w <= 20) {
      maintenanceHourly = 40 + (w - 10) * 2;
    } else {
      maintenanceHourly = 60 + (w - 20) * 1;
    }
  }

  const deficitVolume = w && pct ? pct * 10 * w : 0; // mL deficit

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">IV Fluid Calculator (Holiday-Segar 4-2-1 Rule)</h3>
        <p className="text-xs text-slate-500">Calculate pediatric and adult fluid maintenance rates and dehydration deficit.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Weight (kg)</label>
          <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 15" className="w-full bg-white px-3 py-2 rounded-lg border text-sm text-slate-900 focus:outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Dehydration (%) - Optional</label>
          <input type="number" value={dehydration} onChange={(e) => setDehydration(e.target.value)} placeholder="e.g. 5 for mild" className="w-full bg-white px-3 py-2 rounded-lg border text-sm text-slate-900 focus:outline-none" />
        </div>
      </div>

      {w > 0 && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl space-y-4">
          <div>
            <div className="text-[10px] text-indigo-600 uppercase font-semibold">Maintenance Infusion Rate</div>
            <div className="text-2xl font-bold text-slate-900">{maintenanceHourly} <span className="text-xs font-normal text-slate-500">mL/hour</span></div>
            <div className="text-xs text-slate-500 mt-1">Daily maintenance volume: {maintenanceHourly * 24} mL/day</div>
          </div>
          {deficitVolume > 0 && (
            <div>
              <div className="text-[10px] text-rose-600 uppercase font-semibold">Estimated Fluid Deficit</div>
              <div className="text-2xl font-bold text-slate-900">{deficitVolume.toFixed(0)} <span className="text-xs font-normal text-slate-500">mL total</span></div>
              <div className="text-xs text-slate-500 mt-1">Typically replaced over 24 hours (half given in first 8 hours).</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 15. Pediatric Dose Calculator
function PediatricDoseCalculator() {
  const [weight, setWeight] = useState('');
  const [targetDose, setTargetDose] = useState(''); // mg/kg/day
  const [frequency, setFrequency] = useState('3'); // divided BID, TID etc
  const [strengthMg, setStrengthMg] = useState('250');
  const [strengthMl, setStrengthMl] = useState('5');

  const w = parseFloat(weight);
  const td = parseFloat(targetDose);
  const freq = parseInt(frequency);
  const sMg = parseFloat(strengthMg);
  const sMl = parseFloat(strengthMl);

  let singleDoseMg = 0;
  let singleDoseMl = 0;

  if (w && td && freq && sMg && sMl) {
    const totalDailyMg = td * w;
    singleDoseMg = totalDailyMg / freq;
    singleDoseMl = (singleDoseMg * sMl) / sMg;
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Pediatric Weight-Based Dose Calculator</h3>
        <p className="text-xs text-slate-500">Calculate single doses in mg and mL for oral pediatric suspensions.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Child Weight (kg)</label>
          <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 12" className="w-full bg-white p-2 rounded border focus:outline-none" />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Target Dose (mg/kg/day)</label>
          <input type="number" value={targetDose} onChange={(e) => setTargetDose(e.target.value)} placeholder="e.g. 45 for amoxicillin" className="w-full bg-white p-2 rounded border focus:outline-none" />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Frequency (Doses per day)</label>
          <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="w-full bg-white p-2 rounded border">
            <option value="1">1 (Once daily - QD)</option>
            <option value="2">2 (Twice daily - BID)</option>
            <option value="3">3 (Three times daily - TID)</option>
            <option value="4">4 (Four times daily - QID)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Suspension Concentration</label>
          <div className="flex gap-2">
            <input type="number" value={strengthMg} onChange={(e) => setStrengthMg(e.target.value)} placeholder="mg" className="w-1/2 bg-white p-2 rounded border focus:outline-none" />
            <span className="self-center font-bold">in</span>
            <input type="number" value={strengthMl} onChange={(e) => setStrengthMl(e.target.value)} placeholder="mL" className="w-1/2 bg-white p-2 rounded border focus:outline-none" />
          </div>
        </div>
      </div>

      {singleDoseMg > 0 && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
          <div className="text-[10px] text-indigo-600 uppercase font-semibold">Calculated Single Dose</div>
          <div className="text-3xl font-extrabold text-slate-900">{singleDoseMl.toFixed(2)} <span className="text-xs font-normal text-slate-500">mL per dose</span></div>
          <div className="text-xs font-semibold text-slate-700 mt-2">Dose in milligrams: {singleDoseMg.toFixed(1)} mg per dose</div>
          <div className="text-xs text-slate-500 mt-1">Total Daily Dose: {(singleDoseMg * freq).toFixed(1)} mg/day</div>
        </div>
      )}
    </div>
  );
}

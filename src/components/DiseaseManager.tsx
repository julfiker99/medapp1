/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Heart, ShieldAlert, BookOpen, AlertCircle } from 'lucide-react';
import { getAll, addRecord, deleteRecord } from '../db';
import { Disease } from '../types';

interface DiseaseManagerProps {
  userRole: 'Administrator' | 'Doctor' | 'Student';
}

export default function DiseaseManager({ userRole }: DiseaseManagerProps) {
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);

  // Search filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');

  // Form builder state for creating diseases
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('');
  const [newPatho, setNewPatho] = useState('');
  const [newSymptoms, setNewSymptoms] = useState('');
  const [newSigns, setNewSigns] = useState('');
  const [newCriteria, setNewCriteria] = useState('');
  const [newInvestigation, setNewInvestigation] = useState('');
  const [newTreatment, setNewTreatment] = useState('');
  const [newRedFlags, setNewRedFlags] = useState('');
  const [newExclusions, setNewExclusions] = useState('');

  useEffect(() => {
    loadDiseases();
  }, []);

  const loadDiseases = async () => {
    const list = await getAll<Disease>('diseases');
    setDiseases(list);
    if (list.length > 0) {
      setSelectedDisease(list[0]);
    }
  };

  const handleAddDisease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newSpecialty) {
      alert('Name and Specialty are required.');
      return;
    }

    // Prepare default symptom weighting dictionary matching the checkable list
    const defaultWeights: Record<string, number> = {};
    const symsArray = newSymptoms.split(',').map(s => s.trim()).filter(Boolean);
    const signsArray = newSigns.split(',').map(s => s.trim()).filter(Boolean);

    symsArray.forEach(s => {
      defaultWeights[s] = 10; // default weight
    });
    signsArray.forEach(s => {
      defaultWeights[s] = 15; // physical signs weight
    });

    const d: Disease = {
      name: newName,
      specialty: newSpecialty,
      pathogenesis: newPatho || 'Description pending clinical literature review.',
      symptoms: symsArray,
      signs: signsArray,
      diagnosticCriteria: newCriteria || 'Standard bedside presentation rules apply.',
      investigations: newInvestigation.split('\n').map(i => i.trim()).filter(Boolean),
      treatmentPlans: newTreatment,
      redFlagSigns: newRedFlags.split(',').map(r => r.trim()).filter(Boolean),
      exclusionRules: newExclusions.split('\n').map(e => e.trim()).filter(Boolean),
      symptomWeights: defaultWeights,
      icd10: 'N/A',
      icd11: 'N/A',
      definition: 'Generic diagnostic template profile.',
      epidemiology: 'Information pending review.',
      etiology: 'Multifactorial sources.',
      riskFactors: [],
      classification: 'Mild to severe spectrum.',
      confirmatorySigns: [],
      differentialDiagnoses: [],
      complications: [],
      normalValues: 'Standard guidelines.',
      interpretationRules: 'Correlate with total symptom indices.',
      followUp: 'Standard guidelines.',
      prognosis: 'Favorable with proper intervention.',
      prevention: 'Routine hygienic precautions.',
      pearlsAndPitfalls: [],
      clinicalNotes: 'Monitor clinical parameters closely.',
      references: 'Primary medical literature.',
      guidelines: 'National guidelines guidelines.',
      images: [],
      imagingFindings: 'Normal or expected landmarks.',
      viewCount: 0
    };

    try {
      await addRecord<Disease>('diseases', d);
      setShowAddForm(false);
      // Reset form
      setNewName('');
      setNewSpecialty('');
      setNewPatho('');
      setNewSymptoms('');
      setNewSigns('');
      setNewCriteria('');
      setNewInvestigation('');
      setNewTreatment('');
      setNewRedFlags('');
      setNewExclusions('');

      await loadDiseases();
      alert('Disease monograph added successfully!');
    } catch (err) {
      console.error(err);
      alert('Error creating disease.');
    }
  };

  const handleDeleteDisease = async (id: number) => {
    if (!confirm('Are you sure you want to delete this disease monograph?')) return;
    try {
      await deleteRecord('diseases', id);
      await loadDiseases();
      alert('Disease deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  const filteredDiseases = diseases.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.pathogenesis.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty = specialtyFilter === '' || d.specialty === specialtyFilter;
    return matchesSearch && matchesSpecialty;
  });

  const specialties = Array.from(new Set(diseases.map((d) => d.specialty)));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden" id="disease-manager-root">
      
      {/* Disease monograph search sidebar list */}
      <div className="lg:col-span-4 bg-slate-50 border-r border-slate-100 p-4 flex flex-col h-full overflow-y-auto">
        <div className="flex gap-2 items-center justify-between mb-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search diseases or symptoms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-none"
            />
          </div>
          {userRole !== 'Student' && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1 bg-indigo-600 text-white hover:bg-indigo-700 px-2 py-2 rounded-lg text-xs font-bold transition-all shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          )}
        </div>

        {/* Add Form Overlay */}
        {showAddForm && (
          <form onSubmit={handleAddDisease} className="bg-white p-4 rounded-xl border border-slate-200 text-xs space-y-3 mb-4 shadow-sm max-h-[400px] overflow-y-auto">
            <h3 className="font-bold text-slate-800 border-b border-slate-150 pb-1 text-xs">New Disease Monograph</h3>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Disease Name *</label>
              <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="e.g. Acute Appendicitis" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Specialty / Category *</label>
              <input type="text" value={newSpecialty} onChange={(e) => setNewSpecialty(e.target.value)} required placeholder="e.g. General Surgery" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Pathophysiology</label>
              <textarea value={newPatho} onChange={(e) => setNewPatho(e.target.value)} placeholder="Description of disease process..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-16" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Symptoms (comma separated)</label>
              <input type="text" value={newSymptoms} onChange={(e) => setNewSymptoms(e.target.value)} placeholder="Fever, Anorexia, Nausea, Vomiting" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Physical Signs (comma separated)</label>
              <input type="text" value={newSigns} onChange={(e) => setNewSigns(e.target.value)} placeholder="Tachycardia, McBurney point tenderness, Rebound tenderness" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Diagnostic Criteria</label>
              <textarea value={newCriteria} onChange={(e) => setNewCriteria(e.target.value)} placeholder="Diagnostic requirements or criteria guidelines..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-14" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Investigations (one per line)</label>
              <textarea value={newInvestigation} onChange={(e) => setNewInvestigation(e.target.value)} placeholder="CBC showing leukocytosis&#10;Abdominal Ultrasound" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-14" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Treatment Protocols</label>
              <textarea value={newTreatment} onChange={(e) => setNewTreatment(e.target.value)} placeholder="Recommended medications and supportive therapies..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-16" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Red Flags (comma)</label>
                <input type="text" value={newRedFlags} onChange={(e) => setNewRedFlags(e.target.value)} placeholder="Sustained hypotension, SPO2 < 90%" className="w-full bg-slate-50 text-slate-900 p-1 rounded border" />
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Exclusion Rules (line)</label>
                <textarea value={newExclusions} onChange={(e) => setNewExclusions(e.target.value)} placeholder="e.g. wheeze absent" className="w-full bg-slate-50 text-slate-900 p-1 rounded border h-10" />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2 border-t">
              <button type="button" onClick={() => setShowAddForm(false)} className="px-2 py-1 bg-slate-150 text-slate-600 rounded">Cancel</button>
              <button type="submit" className="px-3 py-1 bg-indigo-600 text-white font-bold rounded">Save Monograph</button>
            </div>
          </form>
        )}

        <div className="mb-3">
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className="w-full bg-white text-slate-700 text-[11px] p-2 rounded-lg border border-slate-200"
          >
            <option value="">-- Filter by Specialty --</option>
            {specialties.map((spec, idx) => (
              <option key={idx} value={spec}>{spec}</option>
            ))}
          </select>
        </div>

        {/* Diseases interactive index */}
        <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
          {filteredDiseases.map((d) => (
            <div
              key={d.id}
              onClick={() => setSelectedDisease(d)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                selectedDisease?.id === d.id
                  ? 'bg-white border-indigo-500 shadow-sm ring-1 ring-indigo-500'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div>
                <span className="text-xs font-extrabold text-slate-950 block">{d.name}</span>
                <span className="text-[10px] text-slate-500">{d.specialty}</span>
              </div>
              {userRole === 'Administrator' && d.id !== undefined && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteDisease(d.id!);
                  }}
                  className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-500 opacity-60 hover:opacity-100 transition-all shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Monograph detailed page stage */}
      <div className="lg:col-span-8 p-6 flex flex-col h-full overflow-y-auto space-y-6 text-xs">
        {selectedDisease ? (
          <>
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-2 py-1 rounded-full uppercase">{selectedDisease.specialty}</span>
              <h3 className="text-xl font-black text-slate-950 mt-1">{selectedDisease.name}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pathophysiology & Presentation */}
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                  <h4 className="flex items-center gap-1.5 font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Pathophysiology
                  </h4>
                  <p className="text-slate-600 leading-relaxed text-justify">{selectedDisease.pathogenesis}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                  <h4 className="flex items-center gap-1.5 font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                    <AlertCircle className="w-4 h-4 text-indigo-600" />
                    Clinical Symptoms & Presentation
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedDisease.symptoms.map((sym, idx) => (
                      <span key={idx} className="bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium">{sym}</span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                  <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                    Physical Signs
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedDisease.signs.map((sign, idx) => (
                      <span key={idx} className="bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium">{sign}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Criteria, Investigations & Treatment */}
              <div className="space-y-4">
                {selectedDisease.redFlagSigns.length > 0 && (
                  <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-rose-950">
                    <span className="font-extrabold flex items-center gap-1">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      Symptomatic Red Flags:
                    </span>
                    <ul className="list-disc pl-4 mt-1.5 space-y-1 text-rose-800">
                      {selectedDisease.redFlagSigns.map((rf, idx) => (
                        <li key={idx} className="font-semibold">{rf}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                  <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                    Diagnostic Criteria
                  </h4>
                  <p className="text-slate-600 leading-relaxed text-justify">{selectedDisease.diagnosticCriteria}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                  <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                    Recommended First-line Investigations
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {selectedDisease.investigations.map((inv, idx) => (
                      <li key={idx}>{inv}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                  <h4 className="font-bold text-indigo-900 border-b border-indigo-200 pb-1 mb-2">
                    Recommended Treatment Protocols
                  </h4>
                  <p className="text-indigo-950 font-medium leading-relaxed text-justify">{selectedDisease.treatmentPlans}</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
            <Heart className="w-12 h-12 stroke-1 mb-2 text-slate-300" />
            <p className="text-xs">No disease monographs registered. Seed clinical parameters to start.</p>
          </div>
        )}
      </div>
    </div>
  );
}

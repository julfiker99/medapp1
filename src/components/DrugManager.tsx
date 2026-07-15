/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Pill, Search, ShieldAlert, BookOpen, AlertTriangle, Plus, Trash2, CheckCircle } from 'lucide-react';
import { getAll, addRecord, deleteRecord } from '../db';
import { Drug, DrugInteraction } from '../types';

interface DrugManagerProps {
  userRole: 'Administrator' | 'Doctor' | 'Student';
}

export default function DrugManager({ userRole }: DrugManagerProps) {
  const [activeTab, setActiveTab] = useState<'database' | 'checker'>('database');
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [interactions, setInteractions] = useState<DrugInteraction[]>([]);
  const [selectedDrug, setSelectedDrug] = useState<Drug | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('');

  // Drug Interaction Checker state
  const [checkerSelectedDrugs, setCheckerSelectedDrugs] = useState<string[]>([]);
  const [detectedInteractions, setDetectedInteractions] = useState<{
    severity: 'Major' | 'Moderate' | 'Minor';
    drugA: string;
    drugB: string;
    explanation: string;
    recommendedAction: string;
  }[]>([]);

  // Add drug form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGenericName, setNewGenericName] = useState('');
  const [newBrands, setNewBrands] = useState('');
  const [newClass, setNewClass] = useState('');
  const [newMoa, setNewMoa] = useState('');
  const [newIndications, setNewIndications] = useState('');
  const [newContraindications, setNewContraindications] = useState('');
  const [newPregnancy, setNewPregnancy] = useState<'A' | 'B' | 'C' | 'D' | 'X' | 'N/A'>('B');
  const [newLactation, setNewLactation] = useState('');
  const [newRenal, setNewRenal] = useState('');
  const [newHepatic, setNewHepatic] = useState('');
  const [newInteractionsText, setNewInteractionsText] = useState('');
  const [newSideEffects, setNewSideEffects] = useState('');
  const [newSeriousAdverse, setNewSeriousAdverse] = useState('');
  const [newDosageForms, setNewDosageForms] = useState('');
  const [newRoutes, setNewRoutes] = useState('');

  // Add interaction form state
  const [showAddIntForm, setShowAddIntForm] = useState(false);
  const [intDrugA, setIntDrugA] = useState('');
  const [intDrugB, setIntDrugB] = useState('');
  const [intSeverity, setIntSeverity] = useState<'Major' | 'Moderate' | 'Minor'>('Major');
  const [intExplanation, setIntExplanation] = useState('');
  const [intAction, setIntAction] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const list = await getAll<Drug>('drugs');
    setDrugs(list);
    if (list.length > 0) {
      setSelectedDrug(list[0]);
    }
    const intList = await getAll<DrugInteraction>('interactions');
    setInteractions(intList);
  };

  // Filtered drug list
  const filteredDrugs = drugs.filter((dr) => {
    const matchesQuery =
      dr.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dr.brandNames.some((b) => b.toLowerCase().includes(searchQuery.toLowerCase())) ||
      dr.drugClass.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesClass = classFilter === '' || dr.drugClass.includes(classFilter);
    return matchesQuery && matchesClass;
  });

  // Unique drug classes list for filter
  const drugClasses = Array.from(new Set(drugs.map((d) => d.drugClass.split(' - ')[0])));

  // Drug Interaction Checker Runner
  const handleRunInteractionCheck = () => {
    if (checkerSelectedDrugs.length < 2) {
      setDetectedInteractions([]);
      return;
    }

    const matches: any[] = [];
    // Compare selected drug pairs against clinical interaction dictionary
    for (let i = 0; i < checkerSelectedDrugs.length; i++) {
      for (let j = i + 1; j < checkerSelectedDrugs.length; j++) {
        const dA = checkerSelectedDrugs[i];
        const dB = checkerSelectedDrugs[j];

        // Search in interactions
        const match = interactions.find(
          (item) =>
            (item.drugA.toLowerCase() === dA.toLowerCase() && item.drugB.toLowerCase() === dB.toLowerCase()) ||
            (item.drugA.toLowerCase() === dB.toLowerCase() && item.drugB.toLowerCase() === dA.toLowerCase())
        );

        if (match) {
          matches.push(match);
        }
      }
    }
    setDetectedInteractions(matches);
  };

  const handleToggleDrugForChecker = (drugName: string) => {
    let list = [...checkerSelectedDrugs];
    if (list.includes(drugName)) {
      list = list.filter((name) => name !== drugName);
    } else {
      list.push(drugName);
    }
    setCheckerSelectedDrugs(list);
  };

  useEffect(() => {
    handleRunInteractionCheck();
  }, [checkerSelectedDrugs, interactions]);

  // Drug actions
  const handleAddDrug = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGenericName || !newClass) {
      alert('Generic Name and Drug Class are required.');
      return;
    }

    const d: Drug = {
      genericName: newGenericName,
      brandNames: newBrands.split(',').map((b) => b.trim()).filter(Boolean),
      drugClass: newClass,
      mechanismOfAction: newMoa || 'Information pending clinical validation.',
      indications: newIndications.split('\n').map((i) => i.trim()).filter(Boolean),
      contraindications: newContraindications.split('\n').map((c) => c.trim()).filter(Boolean),
      pregnancyCategory: newPregnancy,
      lactationSafety: newLactation || 'No safety constraints reported.',
      renalDoseAdjustment: newRenal || 'Standard dosing protocol.',
      hepaticDoseAdjustment: newHepatic || 'Standard dosing protocol.',
      interactionsText: newInteractionsText || 'No severe class interactions cataloged.',
      commonSideEffects: newSideEffects.split(',').map((s) => s.trim()).filter(Boolean),
      seriousAdverseEffects: newSeriousAdverse.split(',').map((s) => s.trim()).filter(Boolean),
      dosageForms: newDosageForms.split(',').map((f) => f.trim()).filter(Boolean),
      administrationRoutes: newRoutes.split(',').map((r) => r.trim()).filter(Boolean),
      viewCount: 0,
    };

    try {
      await addRecord<Drug>('drugs', d);
      setShowAddForm(false);
      // reset
      setNewGenericName('');
      setNewBrands('');
      setNewClass('');
      setNewMoa('');
      setNewIndications('');
      setNewContraindications('');
      setNewPregnancy('B');
      setNewLactation('');
      setNewRenal('');
      setNewHepatic('');
      setNewInteractionsText('');
      setNewSideEffects('');
      setNewSeriousAdverse('');
      setNewDosageForms('');
      setNewRoutes('');

      await loadData();
      alert('Drug monograph added successfully!');
    } catch (err) {
      console.error(err);
      alert('Error creating drug.');
    }
  };

  // Add custom interaction rule
  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!intDrugA || !intDrugB || !intExplanation || !intAction) {
      alert('All interaction fields are required.');
      return;
    }

    const inter: DrugInteraction = {
      drugA: intDrugA,
      drugB: intDrugB,
      severity: intSeverity,
      explanation: intExplanation,
      recommendedAction: intAction,
    };

    try {
      await addRecord<DrugInteraction>('interactions', inter);
      setShowAddIntForm(false);
      setIntDrugA('');
      setIntDrugB('');
      setIntExplanation('');
      setIntAction('');
      
      await loadData();
      alert('Drug interaction rule created successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDrug = async (id: number) => {
    if (!confirm('Are you sure you want to delete this drug monograph?')) return;
    try {
      await deleteRecord('drugs', id);
      await loadData();
      alert('Drug deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 h-full overflow-hidden" id="drug-manager-root">
      {/* Tab select header */}
      <div className="flex border-b border-slate-100 px-4 pt-3 shrink-0 bg-slate-50 justify-between items-center">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('database')}
            className={`pb-3 text-xs font-bold transition-colors border-b-2 px-1 ${
              activeTab === 'database' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Drug Monograph Database
          </button>
          <button
            onClick={() => setActiveTab('checker')}
            className={`pb-3 text-xs font-bold transition-colors border-b-2 px-1 ${
              activeTab === 'checker' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Drug Interaction Checker
          </button>
        </div>

        {userRole !== 'Student' && activeTab === 'checker' && (
          <button
            onClick={() => setShowAddIntForm(!showAddIntForm)}
            className="mb-2 bg-indigo-50 text-indigo-700 px-2 py-1 text-[11px] rounded font-bold hover:bg-indigo-100 transition-colors"
          >
            + Create Interaction Rule
          </button>
        )}
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'database' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
            {/* Monograph database sidebar search list */}
            <div className="lg:col-span-4 bg-slate-50 border-r border-slate-100 p-4 flex flex-col h-full overflow-y-auto">
              <div className="flex gap-2 items-center justify-between mb-3">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search generic, brand or class..."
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

              {/* Add form overlay */}
              {showAddForm && (
                <form onSubmit={handleAddDrug} className="bg-white p-4 rounded-xl border border-slate-200 text-xs space-y-3 mb-4 shadow-sm max-h-[400px] overflow-y-auto">
                  <h3 className="font-bold text-slate-800 border-b border-slate-150 pb-1 text-xs">New Drug Monograph</h3>
                  <div>
                    <label className="block text-slate-600 font-semibold">Generic Name *</label>
                    <input type="text" value={newGenericName} onChange={(e) => setNewGenericName(e.target.value)} required placeholder="e.g. Levofloxacin" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Brand Names (comma separated)</label>
                    <input type="text" value={newBrands} onChange={(e) => setNewBrands(e.target.value)} placeholder="e.g. Levaquin, Tavanic" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Drug Class *</label>
                    <input type="text" value={newClass} onChange={(e) => setNewClass(e.target.value)} required placeholder="Fluoroquinolone Antibiotic" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Mechanism of Action</label>
                    <textarea value={newMoa} onChange={(e) => setNewMoa(e.target.value)} placeholder="Inhibits DNA gyrase..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-16" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Indications (one per line)</label>
                    <textarea value={newIndications} onChange={(e) => setNewIndications(e.target.value)} placeholder="Pneumonia&#10;Pyelonephritis" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-16" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Contraindications (one per line)</label>
                    <textarea value={newContraindications} onChange={(e) => setNewContraindications(e.target.value)} placeholder="Tendon rupture history&#10;QT prolongation" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-16" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 font-semibold">Pregnancy Class</label>
                      <select value={newPregnancy} onChange={(e) => setNewPregnancy(e.target.value as any)} className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border">
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                        <option value="X">X</option>
                        <option value="N/A">N/A</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-600 font-semibold">Lactation Safety</label>
                      <input type="text" value={newLactation} onChange={(e) => setNewLactation(e.target.value)} placeholder="Safe with caution" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Renal Dose Adjustment</label>
                    <textarea value={newRenal} onChange={(e) => setNewRenal(e.target.value)} placeholder="Reduce dose if eGFR < 50 mL/min..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-12" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Hepatic Dose Adjustment</label>
                    <textarea value={newHepatic} onChange={(e) => setNewHepatic(e.target.value)} placeholder="Use cautiously in Child-Pugh class C..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-12" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Side Effects (comma separated)</label>
                    <input type="text" value={newSideEffects} onChange={(e) => setNewSideEffects(e.target.value)} placeholder="nausea, vomiting, diarrhea, rash" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold">Serious Adverse Effects (comma separated)</label>
                    <input type="text" value={newSeriousAdverse} onChange={(e) => setNewSeriousAdverse(e.target.value)} placeholder="Tendon rupture, QT prolongation, anaphylaxis" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 font-semibold">Dosages</label>
                      <input type="text" value={newDosageForms} onChange={(e) => setNewDosageForms(e.target.value)} placeholder="250mg, 500mg, 750mg" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                    </div>
                    <div>
                      <label className="block text-slate-600 font-semibold">Routes</label>
                      <input type="text" value={newRoutes} onChange={(e) => setNewRoutes(e.target.value)} placeholder="Oral, IV" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
                    <button type="button" onClick={() => setShowAddForm(false)} className="px-2 py-1 bg-slate-150 text-slate-600 rounded">Cancel</button>
                    <button type="submit" className="px-3 py-1 bg-indigo-600 text-white font-bold rounded">Save Monograph</button>
                  </div>
                </form>
              )}

              {/* Class Filter select */}
              <div className="mb-3">
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="w-full bg-white text-slate-700 text-[11px] p-2 rounded-lg border border-slate-200"
                >
                  <option value="">-- Filter by Drug Class --</option>
                  {drugClasses.map((cl, idx) => (
                    <option key={idx} value={cl}>{cl}</option>
                  ))}
                </select>
              </div>

              {/* Drug List */}
              <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
                {filteredDrugs.map((dr) => (
                  <div
                    key={dr.id}
                    onClick={() => setSelectedDrug(dr)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedDrug?.id === dr.id
                        ? 'bg-white border-indigo-500 shadow-sm ring-1 ring-indigo-500'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-extrabold text-slate-950 block">{dr.genericName}</span>
                      <span className="text-[10px] text-slate-500 block truncate max-w-[200px]">{dr.drugClass}</span>
                    </div>
                    {userRole === 'Administrator' && dr.id !== undefined && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDrug(dr.id!);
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

            {/* Drug Monograph Detailed Page */}
            <div className="lg:col-span-8 p-6 flex flex-col h-full overflow-y-auto space-y-6 text-xs">
              {selectedDrug ? (
                <>
                  <div className="border-b border-slate-100 pb-4">
                    <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-2 py-1 rounded-full uppercase">{selectedDrug.drugClass}</span>
                    <h3 className="text-xl font-black text-slate-950 mt-1">{selectedDrug.genericName}</h3>
                    {selectedDrug.brandNames.length > 0 && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        <span className="font-semibold text-slate-700">Common Brand Names:</span> {selectedDrug.brandNames.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      {/* Mechanism */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                        <h4 className="flex items-center gap-1.5 font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                          <BookOpen className="w-4 h-4 text-indigo-600" />
                          Mechanism of Action
                        </h4>
                        <p className="text-slate-600 leading-relaxed text-justify">{selectedDrug.mechanismOfAction}</p>
                      </div>

                      {/* Indications */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                        <h4 className="flex items-center gap-1.5 font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          Clinical Indications
                        </h4>
                        <ul className="list-disc pl-4 space-y-1 text-slate-600">
                          {selectedDrug.indications.map((ind, idx) => (
                            <li key={idx}>{ind}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Contraindications */}
                      <div className="bg-rose-50/40 p-4 rounded-xl border border-rose-100/60">
                        <h4 className="flex items-center gap-1.5 font-bold text-rose-900 border-b border-rose-200 pb-1 mb-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600" />
                          Contraindications
                        </h4>
                        <ul className="list-disc pl-4 space-y-1 text-rose-700">
                          {selectedDrug.contraindications.map((con, idx) => (
                            <li key={idx}>{con}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Safety & Adjustments */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                        <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1">
                          Pregnancy & Organ Safety Profile
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white p-2 rounded-lg border">
                            <span className="text-slate-500 block text-[10px]">Pregnancy Category</span>
                            <span className="text-base font-black text-rose-600">{selectedDrug.pregnancyCategory}</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg border">
                            <span className="text-slate-500 block text-[10px]">Lactation Safety</span>
                            <span className="font-bold text-slate-800">{selectedDrug.lactationSafety}</span>
                          </div>
                        </div>

                        <div>
                          <span className="font-semibold text-slate-700 block">Renal Adjustment:</span>
                          <p className="text-slate-600 mt-1 leading-relaxed">{selectedDrug.renalDoseAdjustment}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700 block">Hepatic Adjustment:</span>
                          <p className="text-slate-600 mt-1 leading-relaxed">{selectedDrug.hepaticDoseAdjustment}</p>
                        </div>
                      </div>

                      {/* Adverse Reactions */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-xs">
                        <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                          Adverse Reactions
                        </h4>
                        <div>
                          <span className="font-semibold text-slate-700 block">Common Side Effects:</span>
                          <p className="text-slate-600 mt-0.5">{selectedDrug.commonSideEffects.join(', ')}</p>
                        </div>
                        <div className="mt-2.5">
                          <span className="font-bold text-rose-700 block">Serious Adverse Events:</span>
                          <p className="text-rose-600 font-medium mt-0.5">{selectedDrug.seriousAdverseEffects.join(', ')}</p>
                        </div>
                      </div>

                      {/* Formulation */}
                      <div className="bg-indigo-50/30 p-4 rounded-xl border border-indigo-100/50">
                        <h4 className="font-bold text-indigo-900 border-b border-indigo-100 pb-1 mb-2">
                          Formulation & Routes
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="font-semibold text-indigo-800">Available Forms</span>
                            <p className="text-indigo-950 font-medium mt-0.5">{selectedDrug.dosageForms.join(', ')}</p>
                          </div>
                          <div>
                            <span className="font-semibold text-indigo-800">Routes</span>
                            <p className="text-indigo-950 font-medium mt-0.5">{selectedDrug.administrationRoutes.join(', ')}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                  <Pill className="w-12 h-12 stroke-1 mb-2 text-slate-300" />
                  <p className="text-xs">No monographs cataloged. Check your seed configurations.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* INTERACTIVE DRUG INTERACTION CHECKER VIEW */
          <div className="grid grid-cols-1 md:grid-cols-12 h-full overflow-hidden text-xs">
            {/* Checker sidebar list */}
            <div className="md:col-span-5 bg-slate-50 border-r border-slate-100 p-4 flex flex-col h-full overflow-y-auto">
              <h3 className="font-bold text-slate-800 px-1 mb-2">Select Drugs for Interactive Check</h3>
              <p className="text-[10px] text-slate-500 px-1 mb-4">Click multiple drugs to cross-analyze severe clinically declared interactions instantly.</p>

              {showAddIntForm && (
                <form onSubmit={handleAddInteraction} className="bg-white p-3 rounded-lg border border-slate-200 text-xs mb-4 shadow-sm space-y-2.5">
                  <h4 className="font-bold text-indigo-950 border-b pb-1 text-[11px]">Add Custom Interaction Rule</h4>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-0.5">Drug A (Generic) *</label>
                    <input type="text" value={intDrugA} onChange={(e) => setIntDrugA(e.target.value)} required placeholder="e.g. Aspirin" className="w-full bg-slate-50 p-1.5 rounded border" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-0.5">Drug B (Generic) *</label>
                    <input type="text" value={intDrugB} onChange={(e) => setIntDrugB(e.target.value)} required placeholder="e.g. Warfarin" className="w-full bg-slate-50 p-1.5 rounded border" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-0.5">Severity *</label>
                    <select value={intSeverity} onChange={(e) => setIntSeverity(e.target.value as any)} className="w-full bg-slate-50 p-1.5 rounded border">
                      <option value="Major">Major</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Minor">Minor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-0.5">Clinical Explanation *</label>
                    <textarea value={intExplanation} onChange={(e) => setIntExplanation(e.target.value)} required placeholder="Mechanism and symptoms of interaction..." className="w-full bg-slate-50 p-1.5 rounded border h-16" />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-0.5">Action Plan / Recommendation *</label>
                    <textarea value={intAction} onChange={(e) => setIntAction(e.target.value)} required placeholder="Avoid combination, monitor parameters, adjust dose..." className="w-full bg-slate-50 p-1.5 rounded border h-14" />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button type="button" onClick={() => setShowAddIntForm(false)} className="px-2 py-1 bg-slate-150 rounded">Cancel</button>
                    <button type="submit" className="px-3 py-1 bg-indigo-600 text-white font-bold rounded">Save Rule</button>
                  </div>
                </form>
              )}

              {/* Selection list checkboxes */}
              <div className="space-y-1 overflow-y-auto flex-1 pr-1 border border-slate-200/60 rounded-lg bg-white p-2">
                {drugs.map((dr) => {
                  const isChecked = checkerSelectedDrugs.includes(dr.genericName);
                  return (
                    <label
                      key={dr.id}
                      className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition-colors ${
                        isChecked ? 'bg-indigo-50 text-indigo-900 font-semibold' : 'hover:bg-slate-100 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleDrugForChecker(dr.genericName)}
                        className="rounded text-indigo-600 h-4 w-4"
                      />
                      <div>
                        <span>{dr.genericName}</span>
                        <span className="text-[9px] text-slate-400 ml-2">({dr.brandNames[0] || 'Generic'})</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Checker results stage */}
            <div className="md:col-span-7 p-6 flex flex-col h-full overflow-y-auto space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-slate-900">Interaction Analysis</h3>
                <p className="text-xs text-slate-500">Cross-checking {checkerSelectedDrugs.length} selected drugs against severe interaction metrics.</p>
              </div>

              {checkerSelectedDrugs.length < 2 ? (
                <div className="flex flex-col items-center justify-center flex-1 text-slate-400 py-12">
                  <ShieldAlert className="w-12 h-12 stroke-1 mb-2 text-slate-300 animate-bounce" />
                  <p className="text-xs">Select at least two drugs in the left sidebar to run the interaction rule matrices.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {detectedInteractions.length === 0 ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-emerald-900">No Interactions Detected</h4>
                        <p className="text-slate-600 mt-1">
                          No major, moderate or minor drug-drug interactions are registered for: <span className="font-semibold text-slate-800">{checkerSelectedDrugs.join(', ')}</span>.
                        </p>
                        <p className="text-[10px] text-slate-400 mt-2">Note: Always consult actual pharmacist reference guidelines; offline databases represent custom academic samples.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-[11px] font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100">
                        Warning: {detectedInteractions.length} interaction(s) found!
                      </div>

                      {detectedInteractions.map((item, idx) => (
                        <div
                          key={idx}
                          className={`p-4 rounded-xl border space-y-3 shadow-xs ${
                            item.severity === 'Major'
                              ? 'bg-rose-50/40 border-rose-200'
                              : item.severity === 'Moderate'
                                ? 'bg-amber-50/40 border-amber-200'
                                : 'bg-blue-50/40 border-blue-200'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-slate-900 text-sm">
                              {item.drugA} ⟷ {item.drugB}
                            </span>
                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase ${
                              item.severity === 'Major'
                                ? 'bg-rose-100 text-rose-800'
                                : item.severity === 'Moderate'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-800'
                            }`}>
                              {item.severity} Severity
                            </span>
                          </div>

                          <div className="text-xs">
                            <span className="font-bold text-slate-700 block">Explanation:</span>
                            <p className="text-slate-600 mt-1 leading-relaxed text-justify">{item.explanation}</p>
                          </div>

                          <div className="p-3 bg-white rounded-lg border text-xs">
                            <span className="font-bold text-indigo-900 block mb-1">Recommended Action:</span>
                            <p className="text-slate-700 leading-relaxed text-justify font-medium">{item.recommendedAction}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

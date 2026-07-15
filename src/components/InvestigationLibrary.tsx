/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Microscope, AlertTriangle, Check, BookOpen, ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import { getAll, addRecord, deleteRecord } from '../db';
import { InvestigationTest } from '../types';

interface InvestigationLibraryProps {
  userRole: 'Administrator' | 'Doctor' | 'Student';
}

export default function InvestigationLibrary({ userRole }: InvestigationLibraryProps) {
  const [tests, setTests] = useState<InvestigationTest[]>([]);
  const [selectedTest, setSelectedTest] = useState<InvestigationTest | null>(null);

  // Patient evaluation inputs
  const [patientValue, setPatientValue] = useState('');
  const [patientSex, setPatientSex] = useState<'Male' | 'Female'>('Male');
  const [evaluationResult, setEvaluationResult] = useState<{
    status: 'Low' | 'Normal' | 'High';
    explanation: string;
    normalRange: string;
  } | null>(null);

  // New Test Creator Form (Admin/Doctor)
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTestName, setNewTestName] = useState('');
  const [newNormalMale, setNewNormalMale] = useState('');
  const [newNormalFemale, setNewNormalFemale] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [newRuleLow, setNewRuleLow] = useState('');
  const [newRuleNormal, setNewRuleNormal] = useState('');
  const [newRuleHigh, setNewRuleHigh] = useState('');
  const [newSignificance, setNewSignificance] = useState('');

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    const list = await getAll<InvestigationTest>('tests');
    setTests(list);
    if (list.length > 0) {
      setSelectedTest(list[0]);
    }
  };

  // Evaluate the patient's test value
  const handleEvaluate = () => {
    if (!selectedTest || !patientValue) return;

    const val = parseFloat(patientValue);
    if (isNaN(val)) {
      alert('Please enter a valid numeric value.');
      return;
    }

    // Get range based on sex
    const rangeStr = patientSex === 'Male' ? selectedTest.normalRangeMale : selectedTest.normalRangeFemale;
    const parts = rangeStr.split('-').map(p => parseFloat(p.trim()));
    const lowLimit = parts[0];
    const highLimit = parts[1];

    let status: 'Low' | 'Normal' | 'High';
    let explanation = '';

    if (val < lowLimit) {
      status = 'Low';
      explanation = selectedTest.interpretationRules.low;
    } else if (val > highLimit) {
      status = 'High';
      explanation = selectedTest.interpretationRules.high;
    } else {
      status = 'Normal';
      explanation = selectedTest.interpretationRules.normal;
    }

    setEvaluationResult({
      status,
      explanation,
      normalRange: `${lowLimit} - ${highLimit} ${selectedTest.unit}`
    });
  };

  // Handle adding new custom lab test
  const handleAddTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestName || !newNormalMale || !newNormalFemale || !newUnit) {
      alert('Please fill out all required fields.');
      return;
    }

    const test: InvestigationTest = {
      testName: newTestName,
      normalRangeMale: newNormalMale,
      normalRangeFemale: newNormalFemale,
      unit: newUnit,
      interpretationRules: {
        low: newRuleLow || 'Value is below normal reference ranges.',
        normal: newRuleNormal || 'Value is within normal range limits.',
        high: newRuleHigh || 'Value exceeds normal reference ranges.'
      },
      clinicalSignificance: newSignificance || 'Commonly evaluated in standard clinical workups.'
    };

    try {
      await addRecord<InvestigationTest>('tests', test);
      setShowAddForm(false);
      // Reset inputs
      setNewTestName('');
      setNewNormalMale('');
      setNewNormalFemale('');
      setNewUnit('');
      setNewRuleLow('');
      setNewRuleNormal('');
      setNewRuleHigh('');
      setNewSignificance('');
      
      await loadTests();
      alert('Lab test added successfully!');
    } catch (err) {
      console.error(err);
      alert('Error adding lab test.');
    }
  };

  const handleDeleteTest = async (id: number) => {
    if (!confirm('Are you sure you want to delete this lab test?')) return;
    try {
      await deleteRecord('tests', id);
      await loadTests();
      alert('Test deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden" id="investigations-root">
      {/* Test Selection Panel */}
      <div className="lg:col-span-4 bg-slate-50 border-r border-slate-100 p-4 flex flex-col h-full overflow-y-auto">
        <div className="flex justify-between items-center mb-4 px-2">
          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Lab Reference</h2>
          </div>
          {userRole !== 'Student' && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-2 py-1 rounded text-xs font-bold transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Test
            </button>
          )}
        </div>

        {showAddForm ? (
          <form onSubmit={handleAddTest} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs mb-4">
            <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-1 mb-1 text-xs">New Custom Lab Test</h3>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Test Name *</label>
              <input type="text" value={newTestName} onChange={(e) => setNewTestName(e.target.value)} required placeholder="e.g. Calcium" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Normal Male *</label>
                <input type="text" value={newNormalMale} onChange={(e) => setNewNormalMale(e.target.value)} required placeholder="8.5-10.2" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-0.5">Normal Female *</label>
                <input type="text" value={newNormalFemale} onChange={(e) => setNewNormalFemale(e.target.value)} required placeholder="8.5-10.2" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
              </div>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Unit *</label>
              <input type="text" value={newUnit} onChange={(e) => setNewUnit(e.target.value)} required placeholder="mg/dL" className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">Low Interpretation Rule</label>
              <textarea value={newRuleLow} onChange={(e) => setNewRuleLow(e.target.value)} placeholder="Causes, significance if low..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-12" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">High Interpretation Rule</label>
              <textarea value={newRuleHigh} onChange={(e) => setNewRuleHigh(e.target.value)} placeholder="Causes, significance if high..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-12" />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">General Clinical Significance</label>
              <textarea value={newSignificance} onChange={(e) => setNewSignificance(e.target.value)} placeholder="Role of test in body..." className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border h-12" />
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button type="button" onClick={() => setShowAddForm(false)} className="px-2 py-1 bg-slate-150 text-slate-600 rounded">Cancel</button>
              <button type="submit" className="px-2.5 py-1 bg-indigo-600 text-white rounded font-semibold">Save Test</button>
            </div>
          </form>
        ) : null}

        <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
          {tests.map((test) => (
            <div
              key={test.id}
              onClick={() => {
                setSelectedTest(test);
                setEvaluationResult(null);
                setPatientValue('');
              }}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                selectedTest?.id === test.id
                  ? 'bg-white border-indigo-500 shadow-sm ring-1 ring-indigo-500'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-slate-900 block">{test.testName}</span>
                <span className="text-[10px] text-slate-500">
                  Ref range: {test.normalRangeMale} {test.unit} (M)
                </span>
              </div>
              {userRole === 'Administrator' && test.id !== undefined && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTest(test.id!);
                  }}
                  className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-500 opacity-60 hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main evaluation screen */}
      <div className="lg:col-span-8 p-6 flex flex-col h-full overflow-y-auto space-y-6">
        {selectedTest ? (
          <>
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-950">{selectedTest.testName} Reference</h3>
              <p className="text-xs text-slate-500 mt-0.5">Primary laboratory measurement, reference ranges, and diagnostic rules.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Reference Standard Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                <h4 className="flex items-center gap-1.5 font-bold text-slate-900 text-xs border-b border-slate-200 pb-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  Reference Ranges
                </h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">Normal Male Range</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedTest.normalRangeMale} <span className="text-xs font-normal text-slate-500">{selectedTest.unit}</span></span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Normal Female Range</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedTest.normalRangeFemale} <span className="text-xs font-normal text-slate-500">{selectedTest.unit}</span></span>
                  </div>
                </div>

                <div className="text-xs pt-1">
                  <span className="text-slate-500 block font-semibold">Clinical Significance:</span>
                  <p className="text-slate-600 mt-1 leading-relaxed text-justify">{selectedTest.clinicalSignificance}</p>
                </div>
              </div>

              {/* Patient Live Evaluator */}
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/80 space-y-3">
                <h4 className="flex items-center gap-1.5 font-bold text-indigo-900 text-xs border-b border-indigo-100 pb-1.5">
                  <Microscope className="w-4 h-4 text-indigo-600" />
                  Patient Interpretation Tool
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Measured Value ({selectedTest.unit})</label>
                    <input
                      type="number"
                      step="0.01"
                      value={patientValue}
                      onChange={(e) => setPatientValue(e.target.value)}
                      placeholder="e.g. 11.5"
                      className="w-full bg-white text-slate-900 px-3 py-1.5 rounded-lg border focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Biological Sex</label>
                    <div className="flex bg-white rounded-lg border p-0.5">
                      <button
                        onClick={() => setPatientSex('Male')}
                        className={`flex-1 py-1 rounded-md font-semibold ${
                          patientSex === 'Male' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                        }`}
                      >
                        Male
                      </button>
                      <button
                        onClick={() => setPatientSex('Female')}
                        className={`flex-1 py-1 rounded-md font-semibold ${
                          patientSex === 'Female' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                        }`}
                      >
                        Female
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleEvaluate}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 rounded-lg text-xs shadow-xs transition-colors"
                >
                  Interpret Lab Value
                </button>

                {evaluationResult && (
                  <div className={`p-3 rounded-lg border text-xs mt-3 ${
                    evaluationResult.status === 'Normal'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : evaluationResult.status === 'Low'
                        ? 'bg-blue-50 border-blue-200 text-blue-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-extrabold flex items-center gap-1">
                        {evaluationResult.status === 'Normal' ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                        Value is {evaluationResult.status}
                      </span>
                      <span className="text-[10px] bg-white/60 px-1.5 py-0.5 rounded font-bold">
                        Target: {evaluationResult.normalRange}
                      </span>
                    </div>
                    <p className="leading-relaxed text-[11px] font-medium mt-1.5 text-slate-700">{evaluationResult.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
            <Microscope className="w-12 h-12 stroke-1 mb-2 text-slate-300" />
            <p className="text-xs">Select a lab test from the sidebar index to view guidelines or evaluate patient parameters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

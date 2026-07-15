/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Image as ImageIcon, Eye, FileText, CheckCircle2 } from 'lucide-react';
import { getAll, getById } from '../db';
import { ClinicalImage } from '../types';

export default function ImagingLibrary() {
  const [images, setImages] = useState<ClinicalImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<ClinicalImage | null>(null);
  const [activeHighlight, setActiveHighlight] = useState(false);

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    const list = await getAll<ClinicalImage>('images');
    setImages(list);
    if (list.length > 0) {
      setSelectedImage(list[0]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden" id="imaging-library-root">
      {/* Visual index sidebar */}
      <div className="lg:col-span-4 bg-slate-50 border-r border-slate-100 p-4 flex flex-col h-full overflow-y-auto">
        <div className="flex items-center gap-2 mb-4 px-2">
          <ImageIcon className="w-5 h-5 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Imaging Reference Library</h2>
        </div>
        
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {images.map((img) => (
            <button
              key={img.id}
              onClick={() => {
                setSelectedImage(img);
                setActiveHighlight(false);
              }}
              className={`w-full text-left p-3 rounded-xl border transition-all ${
                selectedImage?.id === img.id
                  ? 'bg-white border-indigo-500 shadow-sm ring-1 ring-indigo-500'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="flex justify-between items-start gap-2 mb-1">
                <span className="text-xs font-bold text-slate-900 line-clamp-1">{img.title}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-150 text-slate-600 uppercase font-semibold shrink-0">
                  {img.category}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 line-clamp-2">{img.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main active image visual workspace */}
      <div className="lg:col-span-8 p-6 flex flex-col h-full overflow-y-auto space-y-4">
        {selectedImage ? (
          <>
            <div className="flex justify-between items-start border-b border-slate-100 pb-3 shrink-0">
              <div>
                <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider bg-indigo-50 px-2 py-1 rounded-full">{selectedImage.category} Reference</span>
                <h3 className="text-lg font-bold text-slate-950 mt-1">{selectedImage.title}</h3>
              </div>
              <button
                onClick={() => setActiveHighlight(!activeHighlight)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-colors ${
                  activeHighlight
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <Eye className="w-4 h-4" />
                {activeHighlight ? 'Hide Findings Overlay' : 'Highlight Key Findings'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1 items-stretch">
              {/* Interactive Vector SVG Stage */}
              <div className="md:col-span-7 flex flex-col justify-center items-center bg-slate-950 rounded-xl p-4 relative border border-slate-900 overflow-hidden">
                <div 
                  className="w-full h-full max-h-[350px] flex items-center justify-center transition-all duration-300"
                  dangerouslySetInnerHTML={{ __html: selectedImage.svgMarkup }}
                />
                
                {activeHighlight && (
                  <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none animate-pulse border-2 border-indigo-500 rounded-xl" />
                )}
              </div>

              {/* Analysis, Description and Findings */}
              <div className="md:col-span-5 flex flex-col justify-between bg-slate-50 border border-slate-200/60 p-5 rounded-xl text-xs space-y-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="flex items-center gap-1.5 font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      Clinical Description
                    </h4>
                    <p className="text-slate-600 leading-relaxed text-justify">{selectedImage.description}</p>
                  </div>

                  <div>
                    <h4 className="flex items-center gap-1.5 font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Radiological / Lab Findings
                    </h4>
                    <p className="text-slate-600 leading-relaxed text-justify">{selectedImage.findings}</p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-3 rounded-lg text-[11px] text-slate-500 leading-relaxed">
                  <span className="font-bold text-slate-700 block mb-1">Interactive Diagnostic Training Tip:</span>
                  Review the ST segments, boundaries, or densities highlighted. These offline vector templates act as high-accuracy digital simulation representations for clinical validation.
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
            <ImageIcon className="w-12 h-12 stroke-1 mb-2 text-slate-300" />
            <p className="text-xs">No clinical images loaded. Ensure the database was seeded.</p>
          </div>
        )}
      </div>
    </div>
  );
}

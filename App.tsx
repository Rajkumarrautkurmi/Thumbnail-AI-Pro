
import React, { useState, useRef } from 'react';
import { geminiService } from './services/geminiService';
import { THUMBNAIL_PRESETS, CONTENT_NICHES } from './constants';
import { GenerationState, Preset, ImageData, Niche } from './types';

const App: React.FC = () => {
  const [primaryImage, setPrimaryImage] = useState<ImageData | null>(null);
  const [referenceImage, setReferenceImage] = useState<ImageData | null>(null);
  const [selectedNiche, setSelectedNiche] = useState<Niche | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    resultImageUrl: null,
  });

  const primaryInputRef = useRef<HTMLInputElement>(null);
  const referenceInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'primary' | 'reference') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        const data = { base64, mimeType: file.type };
        if (type === 'primary') setPrimaryImage(data);
        else setReferenceImage(data);
      };
      reader.readAsDataURL(file);
    }
  };

  const constructPrompt = () => {
    let base = selectedPreset ? selectedPreset.prompt : customPrompt;
    if (selectedNiche) {
      base += ` Include theme elements for ${selectedNiche.label}: ${selectedNiche.keywords}. Add relevant icons like ${selectedNiche.icons.join(', ')}.`;
    }
    return base;
  };

  const handleGenerate = async (refining: boolean = false) => {
    const activeImage = refining && state.resultImageUrl ? 
      { base64: state.resultImageUrl.split(',')[1], mimeType: 'image/png' } : 
      primaryImage;

    if (!activeImage) {
      setState(prev => ({ ...prev, error: "Missing source image." }));
      return;
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      const result = await geminiService.generateThumbnail(
        activeImage,
        constructPrompt(),
        referenceImage,
        refining
      );
      setState(prev => ({ ...prev, resultImageUrl: result, isGenerating: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isGenerating: false }));
    }
  };

  const handleRefine = () => {
    if (!customPrompt) {
      setState(prev => ({ ...prev, error: "Enter a refinement instruction (e.g., 'Make the text bigger')." }));
      return;
    }
    handleGenerate(true);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-4 md:p-8 font-sans">
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter italic">THUMBNAIL <span className="text-blue-500">LABS</span></h1>
          <p className="text-slate-500 text-sm font-medium">Advanced AI Creative Studio</p>
        </div>
        <div className="flex gap-2">
           <div className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-widest">Model: Gemini 2.5 Flash</div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Controls */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Section 1: Uploads */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Assets</h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Primary */}
              <div 
                onClick={() => primaryInputRef.current?.click()}
                className={`relative aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${primaryImage ? 'border-blue-500/50' : 'border-slate-800 hover:border-slate-700'}`}
              >
                {primaryImage ? (
                  <img src={`data:${primaryImage.mimeType};base64,${primaryImage.base64}`} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <span className="text-[10px] font-bold text-slate-500">YOUR PHOTO</span>
                )}
                <input type="file" ref={primaryInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'primary')} />
              </div>

              {/* Reference */}
              <div 
                onClick={() => referenceInputRef.current?.click()}
                className={`relative aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${referenceImage ? 'border-purple-500/50 bg-purple-500/5' : 'border-slate-800 hover:border-slate-700'}`}
              >
                {referenceImage ? (
                  <img src={`data:${referenceImage.mimeType};base64,${referenceImage.base64}`} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <div className="text-center">
                    <span className="text-[10px] font-bold text-slate-500 block">STYLE REF</span>
                    <span className="text-[8px] text-slate-600">(OPTIONAL)</span>
                  </div>
                )}
                <input type="file" ref={referenceInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'reference')} />
              </div>
            </div>
          </div>

          {/* Section 2: Niche */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Content Niche</h3>
            <div className="flex flex-wrap gap-2">
              {CONTENT_NICHES.map(niche => (
                <button
                  key={niche.id}
                  onClick={() => setSelectedNiche(niche)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${selectedNiche?.id === niche.id ? 'bg-blue-600 border-blue-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                >
                  {niche.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 3: Styles & Custom */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Art Style</h3>
             <div className="grid grid-cols-2 gap-2 mb-4">
                {THUMBNAIL_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => { setSelectedPreset(preset); setCustomPrompt(''); }}
                    className={`p-3 rounded-xl border text-left transition-all ${selectedPreset?.id === preset.id ? 'border-blue-500 bg-blue-500/10' : 'border-slate-800 bg-slate-950/50'}`}
                  >
                    <div className="text-lg mb-1">{preset.icon}</div>
                    <div className="text-[10px] font-black uppercase">{preset.name}</div>
                  </button>
                ))}
             </div>
             <textarea 
               value={customPrompt}
               onChange={(e) => { setCustomPrompt(e.target.value); setSelectedPreset(null); }}
               placeholder="Instructions (e.g. 'Add a red outer glow around the subject')"
               className="w-full h-24 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-700"
             />
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => handleGenerate(false)}
              disabled={state.isGenerating || !primaryImage}
              className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 rounded-xl font-black uppercase text-sm tracking-widest shadow-lg shadow-blue-900/20 active:scale-95 transition-all"
            >
              {state.isGenerating ? 'Rendering...' : 'Magic Generate'}
            </button>
            {state.resultImageUrl && (
              <button 
                onClick={handleRefine}
                disabled={state.isGenerating || !customPrompt}
                className="px-6 py-4 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 rounded-xl font-black uppercase text-sm tracking-widest shadow-lg active:scale-95 transition-all"
              >
                Refine
              </button>
            )}
          </div>

          {state.error && <div className="p-3 bg-red-900/20 border border-red-500/50 rounded-xl text-red-400 text-[10px] font-bold">{state.error}</div>}
        </div>

        {/* Right: Preview */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-8 min-h-[500px] flex flex-col shadow-inner">
             <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live Canvas</span>
                </div>
                {state.resultImageUrl && (
                  <button onClick={() => {
                    const l = document.createElement('a');
                    l.href = state.resultImageUrl!;
                    l.download = 'thumb.png';
                    l.click();
                  }} className="text-[10px] font-bold px-4 py-2 bg-slate-800 rounded-full hover:bg-slate-700">DOWNLOAD 4K</button>
                )}
             </div>

             <div className="flex-1 bg-black rounded-3xl border border-slate-800 overflow-hidden relative flex items-center justify-center">
                {state.isGenerating && (
                  <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center">
                    <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                    <p className="text-[10px] font-bold tracking-widest text-blue-400 uppercase">Processing Multimodal Intent</p>
                  </div>
                )}
                {state.resultImageUrl ? (
                  <img src={state.resultImageUrl} className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center p-12">
                    <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-800">
                      <svg className="w-8 h-8 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </div>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Ready for Input</p>
                    <p className="text-slate-700 text-[10px] mt-2 max-w-xs mx-auto uppercase">Upload a photo and optional style reference to begin the AI composition.</p>
                  </div>
                )}
             </div>

             <div className="mt-8 grid grid-cols-4 gap-4">
                {['16:9 RAW', 'AI MASKS', 'Typography', 'Color Grade'].map(feat => (
                  <div key={feat} className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-center">
                    <div className="text-blue-500 font-bold text-[8px] uppercase mb-1">Active</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase">{feat}</div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;


import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../translations';

interface ManagementViewProps {
  lang: Language;
  gasUrl: string;
  setGasUrl: (url: string) => void;
  trainingDocUrl?: string;
  setTrainingDocUrl?: (url: string) => void;
  isSyncing?: boolean;
  onPublish: () => void;
  isAdmin?: boolean;
}

const ManagementView: React.FC<ManagementViewProps> = ({ 
  lang, gasUrl, setGasUrl, trainingDocUrl, setTrainingDocUrl, isSyncing, onPublish, isAdmin 
}) => {
  const t = translations[lang];
  const [apiStatus, setApiStatus] = useState<{
    gas: 'checking' | 'online' | 'error' | 'not_set';
    doc: 'checking' | 'online' | 'error' | 'not_set';
  }>({
    gas: gasUrl ? 'checking' : 'not_set',
    doc: trainingDocUrl ? 'checking' : 'not_set'
  });

  const checkConnectivity = async () => {
    // Check GAS
    if (!gasUrl) {
      setApiStatus(prev => ({ ...prev, gas: 'not_set' }));
    } else {
      try {
        setApiStatus(prev => ({ ...prev, gas: 'checking' }));
        const response = await fetch(gasUrl, { method: 'GET' });
        if (response.ok || response.status === 302) {
          setApiStatus(prev => ({ ...prev, gas: 'online' }));
        } else {
          setApiStatus(prev => ({ ...prev, gas: 'error' }));
        }
      } catch (e) {
        setApiStatus(prev => ({ ...prev, gas: 'error' }));
      }
    }

    // Check Google Doc (Simplified Validation)
    if (!trainingDocUrl) {
      setApiStatus(prev => ({ ...prev, doc: 'not_set' }));
    } else {
      const isGoogleDoc = trainingDocUrl.includes('docs.google.com/document');
      if (isGoogleDoc) {
        setApiStatus(prev => ({ ...prev, doc: 'online' }));
      } else {
        setApiStatus(prev => ({ ...prev, doc: 'error' }));
      }
    }
  };

  useEffect(() => {
    checkConnectivity();
  }, [gasUrl, trainingDocUrl]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-emerald-900 border-l-8 border-amber-400 pl-4 leading-tight tracking-tight">
            {lang === 'TH' ? 'ระบบบริหารจัดการฐานข้อมูล' : 'System Database Management'}
          </h2>
          <p className="text-sm text-slate-500 font-bold mt-1 pl-6 uppercase tracking-widest">
            {lang === 'TH' ? 'ตรวจสอบการเชื่อมต่อและ AI Knowledge Base' : 'Backend & AI Connectivity'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 rounded-[2.5rem] p-6 shadow-2xl border border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-50"></div>
            <h3 className="text-[10px] font-black text-amber-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3 relative z-10">
              <i className="fa-solid fa-signal"></i> Connectivity Monitor
            </h3>

            <div className="space-y-4 relative z-10">
              {/* GAS Status */}
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5 group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <i className="fa-solid fa-link text-sm"></i>
                    </div>
                    <div>
                      <span className="text-[9px] font-black text-slate-300 uppercase block tracking-widest">GAS Engine</span>
                      <span className={`text-[8px] font-black uppercase ${
                        apiStatus.gas === 'online' ? 'text-green-400' : 
                        apiStatus.gas === 'error' ? 'text-rose-400' : 
                        'text-slate-500'
                      }`}>
                        {apiStatus.gas}
                      </span>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${
                    apiStatus.gas === 'online' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,1)]' : 
                    apiStatus.gas === 'error' ? 'bg-rose-500' : 
                    'bg-slate-700'
                  }`}></div>
                </div>
              </div>

              {/* Doc Status */}
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5 group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <i className="fa-solid fa-brain text-sm"></i>
                    </div>
                    <div>
                      <span className="text-[9px] font-black text-slate-300 uppercase block tracking-widest">K-Base Link</span>
                      <span className={`text-[8px] font-black uppercase ${
                        apiStatus.doc === 'online' ? 'text-cyan-400' : 
                        apiStatus.doc === 'error' ? 'text-rose-400' : 
                        'text-slate-500'
                      }`}>
                        {apiStatus.doc}
                      </span>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${
                    apiStatus.doc === 'online' ? 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,1)]' : 
                    apiStatus.doc === 'error' ? 'bg-rose-500' : 
                    'bg-slate-700'
                  }`}></div>
                </div>
              </div>
              
              <button 
                onClick={checkConnectivity} 
                className="w-full py-3 bg-white/5 hover:bg-white/10 text-[9px] font-black text-white uppercase tracking-widest transition-all rounded-xl border border-white/5 mt-2"
              >
                <i className="fa-solid fa-arrows-rotate mr-2"></i> Run Connection Test
              </button>
            </div>
          </div>

          <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
            <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-2 flex items-center gap-2">
              <i className="fa-solid fa-circle-info"></i> Connection Guide
            </h4>
            <p className="text-[10px] text-amber-700 leading-relaxed font-medium">
              {lang === 'TH' 
                ? 'GAS URL ต้องเป็นแบบ Web App (Exec) และเปิดสิทธิ์การเข้าถึงเป็น Anyone เท่านั้น' 
                : 'GAS URL must be a deployed Web App (Exec) with access set to Anyone.'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-8 md:p-10 rounded-[2.5rem] border border-emerald-100 shadow-xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-[80px] -z-10 opacity-60"></div>
           
           <div className="flex items-center gap-6 mb-10">
             <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-xl border-2 border-white/20">
               <i className="fa-solid fa-sliders"></i>
             </div>
             <div>
               <h3 className="text-xl font-black text-slate-900 tracking-tight">System Infrastructure</h3>
               <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-[0.2em] mt-1">Configure your links below</p>
             </div>
           </div>
           
           <div className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest px-1 flex items-center gap-2">
                    <i className="fa-solid fa-server text-emerald-500"></i> {t.gasUrlLabel}
                </label>
                <input 
                  type="text" 
                  value={gasUrl} 
                  onChange={e => setGasUrl(e.target.value)}
                  placeholder={t.gasUrlPlaceholder}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-xs font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all text-slate-800 shadow-inner" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest px-1 flex items-center gap-2">
                    <i className="fa-solid fa-book-open text-cyan-500"></i> AI Knowledge Base Link (Google Doc)
                </label>
                <input 
                  type="text" 
                  value={trainingDocUrl || ''} 
                  onChange={e => setTrainingDocUrl && setTrainingDocUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-xs font-bold outline-none focus:border-cyan-500 focus:bg-white transition-all text-slate-800 shadow-inner" 
                />
              </div>

              <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-50">
                <div className="flex items-center gap-3 text-emerald-600">
                  <i className="fa-solid fa-shield-check"></i>
                  <p className="text-[10px] font-bold">
                    {lang === 'TH' ? 'ระบบจะใช้ข้อมูลจากลิงก์ด้านบนในการทำงานทั้งหมด' : 'System will sync based on these configurations.'}
                  </p>
                </div>
                
                <button 
                  onClick={onPublish}
                  disabled={isSyncing}
                  className={`min-w-[180px] bg-emerald-600 text-white px-8 py-4 rounded-xl font-black text-[10px] shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95 border-b-4 border-emerald-800 uppercase tracking-widest ${isSyncing ? 'opacity-70 cursor-wait' : 'hover:bg-emerald-700'}`}
                >
                  {isSyncing ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-save"></i>} 
                  {lang === 'TH' ? 'บันทึกการตั้งค่า' : 'Save Config'}
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ManagementView;

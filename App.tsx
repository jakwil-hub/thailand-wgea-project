
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomeView from './components/HomeView';
import FocusAreasView from './components/FocusAreasView';
import DocumentsView from './components/DocumentsView';
import CalendarView from './components/CalendarView';
import ManagementView from './components/ManagementView';
import ChatView from './components/ChatView';
import SiteSurveyView from './components/SiteSurveyView';
import { translations } from './translations';
import { Language, WGEARecord, HighlightItem, DocumentItem, CalendarEvent, FocusAreaItem, AiMode } from './types';

// Mock Data
const MOCK_RECORDS: WGEARecord[] = [
  { id: '1', date: '2023-10-01', department: 'Dept of Water', description: 'Wastewater Treatment Plant Audit', amount: 5000000, status: 'Approved', category: 'Water' },
  { id: '2', date: '2023-10-05', department: 'Dept of Forestry', description: 'Reforestation Project Inspection', amount: 2500000, status: 'Pending', category: 'Forestry' },
  { id: '3', date: '2023-10-10', department: 'City Municipality', description: 'Smart Grid Implementation', amount: 8000000, status: 'Approved', category: 'Energy' },
];

const MOCK_HIGHLIGHTS: HighlightItem[] = [
  { id: '1', title: 'Climate Action Summit 2023', description: 'Key takeaways from the international conference on climate change.', imageUrl: 'https://images.unsplash.com/photo-1621274790572-7c32596bc67f?q=80&w=800', details: 'Full report on carbon emission reduction targets...', docLink: 'https://drive.google.com' },
  { id: '2', title: 'Sustainable Urban Planning', description: 'New guidelines for green city development.', imageUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=800', details: 'Integration of parks and renewable energy in urban areas...', docLink: 'https://drive.google.com' },
];

const MOCK_DOCS: DocumentItem[] = [
  { id: 1, title: 'Environmental Audit Guidelines 2023', type: 'PDF', size: '2.4 MB', date: '2023-09-15', category: 'Standard' },
  { id: 2, title: 'Q3 Carbon Emission Report', type: 'XLSX', size: '1.1 MB', date: '2023-10-01', category: 'Report' },
];

const now = new Date();
const currentMonth = now.getMonth();
const currentYear = now.getFullYear();

const MOCK_EVENTS: CalendarEvent[] = [
  { id: '1', day: 5, month: currentMonth, year: currentYear, title: 'Audit Kickoff', location: 'Meeting Room A', time: '09:00 AM', type: 'start', featured: true },
  { id: '2', day: 12, month: currentMonth, year: currentYear, title: 'Site Visit: Power Plant', location: 'Rayong', time: '10:00 AM', type: 'visit', featured: false },
  { id: '3', day: 25, month: currentMonth, year: currentYear, title: 'Report Deadline', location: 'System', time: '11:59 PM', type: 'deadline', featured: true },
];

const INITIAL_FOCUS_AREAS: FocusAreaItem[] = [
    {
      id: 1,
      title: 'Chair of INTOSAI WGEA',
      desc: 'Vision and Strategic Plan of SAO Thailand as Chair and Secretariat of INTOSAI WGEA (Term 2025-2031).',
      icon: 'fa-earth-americas',
      color: 'from-emerald-700 to-teal-700',
      stats: '2025-2031',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800',
      link: '#',
      type: 'Infographic',
      imagePosition: 'top'
    }
];

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('TH');
  const t = translations[lang];

  const [activeTab, setActiveTab] = useState<'home' | 'focus-areas' | 'documents' | 'calendar' | 'data'>('home');
  const [isAdmin, setIsAdmin] = useState(false);
  
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // AI & Survey States
  const [showChat, setShowChat] = useState(false);
  const [chatMode, setChatMode] = useState<AiMode>('assistant');
  const [showSurvey, setShowSurvey] = useState(false);

  // Data States
  const [records, setRecords] = useState<WGEARecord[]>(MOCK_RECORDS);
  const [highlights, setHighlights] = useState<HighlightItem[]>(MOCK_HIGHLIGHTS);
  const [focusAreas, setFocusAreas] = useState<FocusAreaItem[]>(INITIAL_FOCUS_AREAS);
  const [documents, setDocuments] = useState<DocumentItem[]>(MOCK_DOCS);
  const [events, setEvents] = useState<CalendarEvent[]>(MOCK_EVENTS);
  const [gasUrl, setGasUrl] = useState(localStorage.getItem('wgea_gas_url') || '');
  const [trainingDocUrl, setTrainingDocUrl] = useState(localStorage.getItem('wgea_training_doc_url') || '');
  const [heroHighlightId, setHeroHighlightId] = useState(MOCK_HIGHLIGHTS[0].id);
  const [isSyncing, setIsSyncing] = useState(false);

  // Connectivity Status Global
  const [connectivity, setConnectivity] = useState<{
    gas: 'online' | 'error' | 'checking' | 'not_set';
    doc: 'online' | 'error' | 'checking' | 'not_set';
  }>({
    gas: 'checking',
    doc: 'checking'
  });

  useEffect(() => {
    const checkAll = async () => {
      // GAS check
      if (!gasUrl) setConnectivity(p => ({ ...p, gas: 'not_set' }));
      else {
        try {
          const res = await fetch(gasUrl, { method: 'GET' });
          setConnectivity(p => ({ ...p, gas: res.ok || res.status === 302 ? 'online' : 'error' }));
        } catch { setConnectivity(p => ({ ...p, gas: 'error' })); }
      }

      // Doc check
      if (!trainingDocUrl) setConnectivity(p => ({ ...p, doc: 'not_set' }));
      else {
        setConnectivity(p => ({ ...p, doc: trainingDocUrl.includes('docs.google.com') ? 'online' : 'error' }));
      }
    };
    checkAll();
  }, [gasUrl, trainingDocUrl]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '12qwaszx') {
      setIsAdmin(true);
      setShowLoginModal(false);
      setPassword('');
      setError('');
    } else {
      setError(lang === 'TH' ? 'รหัสผ่านไม่ถูกต้อง' : 'Invalid password');
    }
  };

  const handleAdminToggleRequest = () => {
    if (isAdmin) {
       setIsAdmin(false);
       if(activeTab === 'data') setActiveTab('home');
    } else {
       setShowLoginModal(true);
       setPassword('');
       setError('');
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    // Save to local storage
    localStorage.setItem('wgea_gas_url', gasUrl);
    localStorage.setItem('wgea_training_doc_url', trainingDocUrl);

    try {
      if (gasUrl) {
          const response = await fetch(gasUrl, {
            method: 'POST',
            body: JSON.stringify({
              records,
              highlights,
              focusAreas,
              documents,
              events,
              trainingDocUrl
            })
          });
          const result = await response.json();
          if (result.status === 'success') {
            alert(lang === 'TH' ? 'บันทึกข้อมูลสำเร็จ' : 'Data Synced Successfully');
          }
      } else {
          setTimeout(() => {
              setIsSyncing(false);
              alert(lang === 'TH' ? 'บันทึกเรียบร้อย (โหมดออฟไลน์)' : 'Saved (Offline Mode)');
          }, 1000);
      }
    } catch (error) {
      console.error(error);
      alert('Sync Error');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleOpenChat = (mode: AiMode) => {
    setChatMode(mode);
    setShowChat(true);
  };

  if (showSurvey) {
      return (
        <div className="h-screen bg-slate-900 p-4 md:p-8 overflow-hidden flex flex-col">
            <SiteSurveyView lang={lang} onBack={() => setShowSurvey(false)} />
        </div>
      );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans overflow-hidden">
        <Header 
          lang={lang} 
          title="INTOSAI WGEA" 
          subtitle="Electronic Government Auditing System"
          isAdmin={isAdmin}
          onSync={handleSync}
          isSyncing={isSyncing}
          connectivity={connectivity}
        />

        <Sidebar 
            activeTab={activeTab as any} 
            setActiveTab={setActiveTab as any} 
            lang={lang} 
            setLang={setLang}
            isAdmin={isAdmin}
            onAdminToggle={handleAdminToggleRequest}
            allData={{ records, highlights, documents, events, focusAreas }}
            onNavigate={setActiveTab as any}
        />
      
        <div className="flex-1 min-w-0 overflow-hidden relative">
            <main className="h-full overflow-y-auto p-4 md:p-8 custom-scrollbar">
                <>
                {activeTab === 'home' && (
                    <HomeView 
                    lang={lang} 
                    records={records}
                    highlights={highlights}
                    featuredEvents={events.filter(e => e.featured)}
                    onAddHighlight={(h) => setHighlights([...highlights, h])}
                    onUpdateHighlight={(h) => setHighlights(highlights.map(item => item.id === h.id ? h : item))}
                    onDeleteHighlight={(id) => setHighlights(highlights.filter(h => h.id !== id))}
                    onReorderHighlights={(items) => setHighlights(items)} 
                    isAdmin={isAdmin}
                    heroHighlightId={heroHighlightId}
                    onSetHero={setHeroHighlightId}
                    onPublish={handleSync}
                    isSyncing={isSyncing}
                    />
                )}
                {activeTab === 'focus-areas' && (
                    <FocusAreasView 
                        lang={lang} 
                        isAdmin={isAdmin} 
                        items={focusAreas}
                        onUpdateItems={setFocusAreas}
                    />
                )}
                {activeTab === 'documents' && (
                    <DocumentsView 
                    lang={lang} 
                    documents={documents} 
                    isAdmin={isAdmin}
                    onAdd={(d) => setDocuments([...documents, d])}
                    onDelete={(id) => setDocuments(documents.filter(d => d.id !== id))}
                    onReorderDocuments={(items) => setDocuments(items)} 
                    onPublish={handleSync}
                    isSyncing={isSyncing}
                    />
                )}
                {activeTab === 'calendar' && (
                    <CalendarView 
                        lang={lang} 
                        events={events} 
                        isAdmin={isAdmin}
                        onAddEvent={(e) => setEvents([...events, e])}
                        onDeleteEvent={(id) => setEvents(events.filter(e => e.id !== id))}
                    />
                )}
                {activeTab === 'data' && (
                    <ManagementView 
                    lang={lang}
                    gasUrl={gasUrl}
                    setGasUrl={setGasUrl}
                    trainingDocUrl={trainingDocUrl}
                    setTrainingDocUrl={setTrainingDocUrl}
                    isSyncing={isSyncing}
                    onPublish={handleSync}
                    isAdmin={isAdmin}
                    />
                )}
                </>
            </main>

            {/* AI Assistant FAB */}
            <button 
                onClick={() => handleOpenChat('assistant')}
                className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-2xl flex items-center justify-center text-2xl hover:scale-110 transition-all z-40 border-2 border-white/20"
                title="WGEA AI Assistant"
            >
                <i className="fa-solid fa-robot"></i>
            </button>
        </div>

      {showChat && (
        <ChatView 
          lang={lang} 
          mode={chatMode} 
          records={records} 
          trainingDocUrl={trainingDocUrl}
          onClose={() => setShowChat(false)} 
        />
      )}

      {showLoginModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/90 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-10 border border-amber-100 relative">
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 bg-emerald-50 text-emerald-800 rounded-3xl flex items-center justify-center text-3xl mb-6 shadow-inner ring-4 ring-emerald-100 border-2 border-amber-100">
                <i className="fa-solid fa-fingerprint text-emerald-600"></i>
              </div>
              <h3 className="text-2xl font-black text-emerald-900 tracking-tight">Royal Access</h3>
              <p className="text-[11px] text-amber-600 font-bold uppercase tracking-widest mt-1">{lang === 'TH' ? 'ระบบรักษาความปลอดภัย' : 'Security Clearance'}</p>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <input 
                autoFocus
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-5 outline-none focus:border-amber-400 focus:bg-white text-center text-2xl tracking-[0.5em] font-black transition-all shadow-inner text-emerald-800"
              />
              {error && <p className="text-rose-500 text-[10px] mt-2 text-center font-black uppercase tracking-widest">{error}</p>}
              <div className="flex gap-4">
                <button type="button" onClick={() => setShowLoginModal(false)} className="flex-1 py-4 text-emerald-600 font-black text-xs uppercase tracking-[0.2em]">{t.cancel}</button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl">Verify</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

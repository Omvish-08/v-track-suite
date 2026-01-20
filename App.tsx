
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Vehicle, 
  Alert, 
  ViewType, 
  Role,
  ReviewEntry
} from './types';
import Sidebar from './components/Sidebar';
import LeafletMap from './components/LeafletMap';
import { analyzeFleetStatus } from './services/geminiService';
import { dbService } from './services/dbService';
import { INITIAL_VEHICLES } from './constants';

const ROLE_METADATA: Record<Role, { title: string; desc: string; icon: string; color: string; bgColor: string; accent: string; node: string; token: string }> = {
  admin: { title: 'Admin', desc: 'Global infrastructure node management.', icon: '⚡', color: 'text-purple-400', bgColor: 'bg-purple-500/10', accent: 'border-purple-500/20', node: 'ADMIN-CORE-01', token: 'X-77-GHOST' },
  officer: { title: 'Officer', desc: 'Field response & live surveillance.', icon: '👮', color: 'text-blue-400', bgColor: 'bg-blue-500/10', accent: 'border-blue-500/20', node: 'FIELD-OPS-99', token: 'Y-12-DELTA' },
  analyst: { title: 'Analyst', desc: 'Neural pattern synthesis & threat modeling.', icon: '🧠', color: 'text-indigo-400', bgColor: 'bg-indigo-500/10', accent: 'border-indigo-500/20', node: 'NEURAL-HUB-04', token: 'Z-88-NEO' },
  owner: { title: 'Owner', desc: 'Personal asset telemetry management.', icon: '🏢', color: 'text-emerald-400', bgColor: 'bg-emerald-500/10', accent: 'border-emerald-500/20', node: 'PVT-ASSET-72', token: 'W-01-OWNER' }
};

const App: React.FC = () => {
  const [role, setRole] = useState<Role | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingRole, setPendingRole] = useState<Role | null>(null);
  const [personnelId, setPersonnelId] = useState('');
  
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [simRunning, setSimRunning] = useState(true);
  const [focusedVehicleId, setFocusedVehicleId] = useState<string | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [aiReport, setAiReport] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDbSyncing, setIsDbSyncing] = useState(false);

  // For Owner Hub specific state
  const [ownerTabView, setOwnerTabView] = useState<'map' | 'documents'>('documents');

  const [reviews] = useState<ReviewEntry[]>([
    { id: '1', officerName: 'Dir. J. Vardhan', rating: 5, comment: 'AI accurately identified orbital transit drift.', timestamp: Date.now() - 172800000 },
    { id: '2', officerName: 'Insp. Rao', rating: 4, comment: 'Sector nominal. All nodes reporting stable status.', timestamp: Date.now() - 86400000 }
  ]);

  // PHASE 1: INITIAL DATA HYDRATION FROM DATABASE
  useEffect(() => {
    const initData = async () => {
      setIsDbSyncing(true);
      try {
        const fetched = await dbService.fetchVehicles();
        if (fetched.length === 0) {
          // Fallback to initial constants if DB is empty for the first run
          setVehicles(INITIAL_VEHICLES.map((v, i) => ({
            ...v,
            id: `V-${100 + i}`,
            speed: 0,
            status: 'normal',
            history: [{ coords: v.coords, at: Date.now() }]
          } as Vehicle)));
        } else {
          setVehicles(fetched);
        }
      } catch (err) {
        console.error("Critical: DB_LINK_ERROR");
      } finally {
        setIsDbSyncing(false);
      }
    };
    initData();
  }, []);

  // PHASE 2: TELEMETRY SYNC ENGINE
  useEffect(() => {
    if (!simRunning || !isLoggedIn || vehicles.length === 0) return;
    
    const interval = setInterval(() => {
      setVehicles((prev) => prev.map(v => {
        const dLat = (Math.random() - 0.5) * 0.0006;
        const dLng = (Math.random() - 0.5) * 0.0006;
        const newCoords: [number, number] = [v.coords[0] + dLat, v.coords[1] + dLng];
        const newSpeed = Math.max(10, Math.min(180, v.speed + (Math.random() - 0.5) * 4));
        const newHistory = [...v.history, { coords: newCoords, at: Date.now() }].slice(-25);
        
        if (newSpeed > 150 && !alerts.some(a => a.vehicle === v.plate && a.type === 'SPEED' && (Date.now() - a.at < 20000))) {
          triggerAlert({ type: 'SPEED', text: `VIOLATION: ${v.plate} @ ${Math.round(newSpeed)} KPH`, level: 'High', vehicle: v.plate });
        }

        // Periodically sync back to the cloud database
        if (Math.random() > 0.95) {
          dbService.updateTelemetry(v.id, newCoords, Math.round(newSpeed));
        }

        return { ...v, coords: newCoords, speed: Math.round(newSpeed), history: newHistory };
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [simRunning, isLoggedIn, alerts, vehicles.length]);

  const triggerAlert = useCallback((data: Partial<Alert>) => {
    const newAlert: Alert = {
      id: `AL-${Date.now()}`,
      at: Date.now(),
      ts: new Date().toLocaleTimeString('en-GB'),
      type: data.type || 'SYS',
      text: data.text || 'Operational node alert.',
      level: data.level || 'Low',
      vehicle: data.vehicle,
      acknowledged: false
    };
    setAlerts(prev => [newAlert, ...prev].slice(0, 50));
  }, []);

  const initiateLogin = (selectedRole: Role) => {
    setPendingRole(selectedRole);
    setShowLoginModal(true);
  };

  const handleFinalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (personnelId.trim().length > 3) {
      setRole(pendingRole);
      setIsLoggedIn(true);
      setActiveView(pendingRole === 'analyst' ? 'ai-analyst' : 'dashboard');
      setShowLoginModal(false);
      setPersonnelId('');
    } else {
      alert("INVALID_PERSONNEL_ID: Verify credentials.");
    }
  };

  const handleAiAnalyze = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setAiReport('');
    try {
      const report = await analyzeFleetStatus(vehicles, alerts, reviews);
      setAiReport(report);
    } catch (error) {
      setAiReport("Neural link failure. Retry synthesis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => v.plate.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [vehicles, searchTerm]);

  const ownerVehicles = useMemo(() => {
    return vehicles.filter(v => v.owner === 'Rakesh Sharma');
  }, [vehicles]);

  const RCCard: React.FC<{ v: Vehicle }> = ({ v }) => (
    <div className="bg-gradient-to-br from-slate-900 to-[#0f172a] border border-emerald-500/20 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden group hover:border-emerald-500/50 transition-all duration-500">
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full -mr-24 -mt-24 blur-[80px]"></div>
      <div className="flex justify-between items-start mb-10 relative z-10">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-slate-950 flex items-center justify-center text-4xl border border-white/5 shadow-inner">🚗</div>
          <div>
            <span className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2 block italic border-l border-emerald-500/30 pl-3">REGISTRATION_CERTIFICATE</span>
            <h3 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">{v.plate}</h3>
          </div>
        </div>
        <div className="text-right">
           <div className="text-[8px] text-slate-600 font-black uppercase tracking-widest mb-1">ASSET_ID</div>
           <div className="text-[12px] font-mono font-bold text-white/50">{v.id}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-12 relative z-10 text-white">
        <div><div className="text-[8px] text-slate-500 uppercase font-black mb-1.5 tracking-wider">Model</div><div className="text-[14px] font-black uppercase">{v.model}</div></div>
        <div><div className="text-[8px] text-slate-500 uppercase font-black mb-1.5 tracking-wider">Fuel</div><div className="text-[14px] font-black uppercase">{v.fuelType}</div></div>
        <div><div className="text-[8px] text-slate-500 uppercase font-black mb-1.5 tracking-wider">RTO</div><div className="text-[14px] font-black uppercase truncate">{v.rtoLocation}</div></div>
      </div>
      <div className="mt-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[9px] font-black text-emerald-500/80 uppercase tracking-[0.2em] italic">TELEMETRY_LINK: SECURED</span>
        </div>
        <button onClick={() => { setOwnerTabView('map'); setFocusedVehicleId(v.id); }} className="px-6 py-3 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-500 hover:text-white rounded-xl text-[10px] font-black uppercase transition-all">Track_Live</button>
      </div>
    </div>
  );

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#020617] p-8 relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.05),transparent)] pointer-events-none"></div>
        <div className="text-center mb-[60px] relative">
          <div className="w-[85px] h-[85px] rounded-[1.75rem] bg-indigo-600 mx-auto flex items-center justify-center font-black text-white text-[38px] mb-[21px] italic shadow-[0_0_50px_rgba(79,70,229,0.4)] animate-pulse">V</div>
          <h1 className="text-[42px] font-black text-white tracking-tighter uppercase italic leading-none mb-2">V-TRACK COMMAND</h1>
          <p className="text-slate-500 text-[12px] font-black uppercase tracking-[0.5em] italic">Authorized Hub Authentication Gateway</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[32px] max-w-7xl w-full px-5">
          {(Object.keys(ROLE_METADATA) as Role[]).map((r) => (
            <div key={r} className="group relative flex flex-col items-center text-center p-12 rounded-[2.5rem] bg-slate-900/60 border border-white/5 transition-all duration-500 shadow-2xl overflow-hidden min-h-[380px] hover:-translate-y-2">
                <div className={`absolute inset-0 ${ROLE_METADATA[r].bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-700`}></div>
                <div className="relative z-10 w-[100px] h-[100px] rounded-[2rem] bg-slate-950 flex items-center justify-center text-[54px] mb-[32px]">{ROLE_METADATA[r].icon}</div>
                <h3 className="relative z-10 text-[26px] font-black italic uppercase mb-3 text-white">{ROLE_METADATA[r].title}</h3>
                <p className="relative z-10 text-slate-500 text-[14px] italic px-4">{ROLE_METADATA[r].desc}</p>
                <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center p-[40px] z-20">
                   <button onClick={() => initiateLogin(r)} className="w-full py-[18px] rounded-2xl bg-indigo-600 text-white font-black uppercase text-[12px] tracking-[0.4em] shadow-2xl hover:bg-indigo-500 transition-all">INIT_UPLINK</button>
                </div>
            </div>
          ))}
        </div>
        {showLoginModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-8 bg-slate-950/95 backdrop-blur-2xl animate-in fade-in zoom-in duration-300">
            <div className="w-full max-w-sm bg-slate-900 border border-indigo-500/40 rounded-[3rem] p-12 shadow-2xl relative">
               <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase mb-2">Secure Link Sync</h2>
               <form onSubmit={handleFinalLogin} className="space-y-[32px]">
                  <div>
                    <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-3 block italic">Personnel_ID_Keyphrase</label>
                    <input autoFocus type="password" placeholder="••••••••" value={personnelId} onChange={(e) => setPersonnelId(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 text-[18px] font-mono text-white text-center outline-none uppercase" />
                  </div>
                  <div className="flex gap-4">
                    <button type="button" onClick={() => setShowLoginModal(false)} className="flex-1 py-5 rounded-2xl border border-white/5 text-slate-500 font-black uppercase text-[11px] tracking-widest hover:bg-white/5">ABORT</button>
                    <button type="submit" className="flex-[2] py-5 rounded-2xl bg-indigo-600 text-white font-black uppercase text-[11px] tracking-widest hover:bg-indigo-500 shadow-2xl transition-all">AUTHENTICATE</button>
                  </div>
               </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#020617] text-white overflow-hidden font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} role={role!} onLogout={() => { setIsLoggedIn(false); setRole(null); }} connectedCount={vehicles.length} />
      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="flex flex-col bg-slate-900/60 backdrop-blur-xl border-b border-white/5 shadow-2xl relative z-[200]">
          <div className="flex items-center justify-between px-8 py-4">
            <div className="flex items-center gap-8">
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-indigo-400 uppercase tracking-[0.3em] italic">SECURE_OPERATIONAL_LINK</span>
                <span className="text-xl font-black tracking-tighter italic uppercase">{role?.replace('-', ' ')} HUB TERMINAL</span>
              </div>
              <div className="h-8 w-[1px] bg-white/10"></div>
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${isDbSyncing ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
                <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] italic">
                    {isDbSyncing ? 'DB_SYNC_IN_PROGRESS' : 'DB_STATUS: CONNECTED'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <input type="text" placeholder="QUERY REGISTRY..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-slate-950 border border-white/10 rounded-xl px-6 py-2.5 text-[11px] w-[260px] font-mono font-black uppercase outline-none" />
              <div className="text-right font-mono">
                <div className="text-[8px] text-slate-600 font-black uppercase tracking-tighter">UTC_SYNC</div>
                <div className="text-[14px] font-black text-white">{new Date().toLocaleTimeString('en-GB', { hour12: false })}</div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 px-8 py-2.5 bg-indigo-500/5 border-t border-white/5 overflow-x-auto no-scrollbar">
             <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] mr-2 italic">NODES:</span>
             <button onClick={() => setSimRunning(!simRunning)} className="px-4 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-[9px] font-black uppercase hover:bg-white/10">{simRunning ? 'Stop_Sim' : 'Start_Sim'}</button>
             <button onClick={() => setActiveView('ai-analyst')} className="px-4 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-[9px] font-black uppercase text-indigo-400">Neural_Intel</button>
          </div>
        </header>

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          {activeView === 'dashboard' && role !== 'owner' && (
            <div className="flex-1 flex gap-6 p-6 min-h-0 overflow-hidden">
              <div className="flex-[2.8] flex flex-col gap-6 min-h-0 overflow-hidden">
                <div className="flex-1 min-h-0 bg-slate-900/20 rounded-[2rem] border border-white/5 relative overflow-hidden shadow-2xl">
                  <LeafletMap vehicles={filteredVehicles} onVehicleClick={setFocusedVehicleId} focusedVehicleId={focusedVehicleId} />
                </div>
                <div className="grid grid-cols-4 gap-6 h-20 flex-shrink-0">
                  {[{ label: 'FLEET_SIZE', val: vehicles.length, color: 'text-indigo-400' }, { label: 'INCIDENTS', val: alerts.length, color: 'text-red-500' }, { label: 'DB_STATUS', val: isDbSyncing ? 'BUSY' : 'LIVE', color: 'text-emerald-500' }, { label: 'ZONE', val: 'C-01', color: 'text-white' }].map((s, i) => (
                    <div key={i} className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-center">
                      <span className="text-[8px] font-black text-slate-700 uppercase mb-1">{s.label}</span>
                      <span className={`text-2xl font-black ${s.color} italic tracking-tighter`}>{s.val}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-6 min-w-0 min-h-0 overflow-hidden">
                <div className="flex-1 bg-slate-900/40 border border-white/5 rounded-[2rem] p-6 flex flex-col min-h-0 overflow-hidden shadow-2xl">
                  <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] italic mb-5 border-b border-white/5 pb-4">Telemetric Logs</h3>
                  <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar min-h-0">
                    {filteredVehicles.map(v => (
                      <div key={v.id} onClick={() => setFocusedVehicleId(v.id)} className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${focusedVehicleId === v.id ? 'bg-indigo-600/10 border-indigo-600/30' : 'bg-slate-950/60 border-white/5 shadow-xl'}`}>
                        <div className="flex items-center justify-between relative z-10">
                          <div><div className="text-xl font-black text-white font-mono tracking-tighter italic leading-none">{v.plate}</div><div className="text-[10px] text-slate-500 font-bold mt-2 truncate max-w-[120px]">{v.owner}</div></div>
                          <div className={`text-xl font-black italic tabular-nums leading-none ${v.speed > 130 ? 'text-red-500 animate-pulse' : 'text-indigo-400'}`}>{v.speed} <span className="text-[10px]">KM/H</span></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeView === 'dashboard' && role === 'owner' && (
            <div className="flex-1 flex flex-col min-h-0 p-8 animate-in fade-in duration-500 gap-8">
               <div className="max-w-7xl mx-auto w-full flex flex-col gap-8 flex-1 min-h-0">
                  <div className="flex items-center justify-between">
                     <div><h1 className="text-5xl font-black text-white italic tracking-tighter uppercase mb-2">My Garage</h1><p className="text-slate-500 text-[12px] font-black uppercase tracking-[0.4em] italic border-l-2 border-emerald-500 pl-6">Cloud-linked telemetry & smart RC documents</p></div>
                     <div className="flex gap-4">
                        <button onClick={() => setOwnerTabView('documents')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${ownerTabView === 'documents' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-500'}`}>Documents</button>
                        <button onClick={() => setOwnerTabView('map')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${ownerTabView === 'map' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-500'}`}>Tracking</button>
                     </div>
                  </div>
                  {ownerTabView === 'documents' ? <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 overflow-y-auto custom-scrollbar flex-1">{ownerVehicles.map(v => <RCCard key={v.id} v={v} />)}</div> : <div className="flex-1 bg-slate-950 border border-emerald-500/20 rounded-[3rem] overflow-hidden relative shadow-2xl"><LeafletMap vehicles={ownerVehicles} onVehicleClick={setFocusedVehicleId} focusedVehicleId={focusedVehicleId} /></div>}
               </div>
            </div>
          )}
          {activeView === 'ai-analyst' && (
            <div className="flex-1 min-h-0 flex flex-col gap-6 p-10 overflow-hidden animate-in fade-in duration-500">
              <div className="bg-slate-900/40 border border-white/5 rounded-[2.5rem] p-12 shadow-2xl relative overflow-hidden flex flex-col flex-1 min-h-0">
                <div className="flex items-center justify-between mb-12 border-b border-white/5 pb-8">
                  <h1 className="text-[32px] font-black text-white italic tracking-tighter uppercase">Neural Intelligence Synthesis</h1>
                  <button onClick={handleAiAnalyze} disabled={isAnalyzing} className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[11px] tracking-[0.3em] shadow-2xl hover:bg-indigo-500 transition-all">
                    {isAnalyzing ? 'SYNTHESIZING_CORE...' : 'INIT_AI_SCAN'}
                  </button>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar bg-slate-950/70 border border-white/5 rounded-3xl p-12 shadow-inner">
                  {isAnalyzing ? <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-2xl z-[300]"><div className="w-[60px] h-[60px] border-[5px] border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div></div> : aiReport ? <div className="text-slate-100 leading-[2.4] font-medium whitespace-pre-line text-[20px] italic">{aiReport}</div> : <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] select-none"><span className="text-[12rem]">🧠</span></div>}
                </div>
              </div>
            </div>
          )}
        </div>
        <footer className="bg-slate-900/90 backdrop-blur-2xl border-t border-white/5 px-10 py-4 flex items-center justify-between relative z-[200]">
           <div className="flex items-center gap-6"><span className="text-[10px] font-black text-slate-700 uppercase italic">V-SYNC_GRID_V2</span><div className="h-4 w-[1px] bg-white/10"></div><span className="text-[9px] font-black text-indigo-500/30 uppercase italic">CLOUD_LINK_ACTIVE</span></div>
           <div className="flex items-center gap-[25px]"><div className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span><span className="text-[9px] font-black text-slate-600 uppercase tracking-widest italic">REALTIME_DB_SYNC</span></div><div className="h-4 w-[1px] bg-white/10"></div><span className="text-[10px] font-black text-slate-600 italic">© 2025 V-TRACK</span></div>
        </footer>
      </main>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99, 102, 241, 0.1); border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default App;


import React from 'react';
import { ViewType, Role } from '../types';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  role: Role;
  onLogout: () => void;
  connectedCount: number;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, role, onLogout, connectedCount }) => {
  const allNavItems: { id: ViewType; label: string; icon: string; roles: Role[] }[] = [
    { id: 'dashboard', label: 'Tactical Hub', icon: '📡', roles: ['admin', 'officer', 'analyst', 'owner'] },
    { id: 'vehicles', label: 'V-Registry', icon: '🚚', roles: ['admin', 'analyst', 'officer'] },
    { id: 'ai-analyst', label: 'Neural Intel', icon: '🧠', roles: ['analyst', 'admin'] },
    { id: 'cctv', label: 'Visual Matrix', icon: '📹', roles: ['officer', 'admin'] },
    { id: 'profile', label: 'Term Identity', icon: '👤', roles: ['admin', 'officer', 'analyst', 'owner'] },
  ];

  const visibleNavItems = allNavItems.filter(item => item.roles.includes(role));

  return (
    <aside className="w-[260px] bg-slate-900/95 backdrop-blur-3xl border-r border-white/5 p-8 flex flex-col h-full shadow-[30px_0_60px_rgba(0,0,0,0.5)] relative z-[500] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/[0.04] to-transparent pointer-events-none"></div>
      
      <div className="flex items-center gap-4 mb-12 relative flex-shrink-0">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-white text-2xl italic shadow-2xl ring-1 ring-white/10 transition-transform hover:rotate-3 hover:scale-110">V</div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tighter uppercase italic leading-none">V-TRACK</h1>
          <p className="text-[8px] font-black text-indigo-400 uppercase tracking-[0.4em] mt-2 italic">Secure_Link_77</p>
        </div>
      </div>

      <nav className="flex-1 space-y-3 relative overflow-y-auto pr-2 custom-sidebar-scroll min-h-0">
        <div className="text-[9px] font-black text-slate-700 uppercase tracking-[0.2em] mb-8 ml-2 italic border-l-2 border-slate-800 pl-4">COMMAND_MODULES</div>
        {visibleNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group relative ${
              activeView === item.id 
                ? 'bg-indigo-600 text-white shadow-[0_0_30px_rgba(79,70,229,0.3)] translate-x-2' 
                : 'text-slate-600 hover:bg-white/5 hover:text-slate-300'
            }`}
          >
            <span className={`text-2xl transition-transform duration-500 ${activeView === item.id ? 'scale-110 rotate-6' : 'group-hover:scale-105'}`}>{item.icon}</span>
            <span className="font-black text-[10px] uppercase tracking-[0.1em] italic">{item.label}</span>
          </button>
        ))}

        <div className="pt-6 border-t border-white/5 mt-10">
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-500/70 hover:bg-red-500/10 transition-all font-black text-[10px] uppercase tracking-[0.2em] italic"
            >
              <span className="text-xl">🚪</span>
              Term_Link_Exit
            </button>
        </div>
      </nav>

      <div className="mt-8 relative flex-shrink-0">
        <div className="p-6 rounded-2xl bg-slate-950/80 border border-white/5 shadow-2xl">
          <div className="text-[9px] text-indigo-500/70 uppercase font-black tracking-[0.1em] mb-4 italic">Node_Sync: {connectedCount} Assets</div>
          <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-tight">
            <span className="text-slate-700">Hub_Role:</span>
            <span className="text-white italic">{role}</span>
          </div>
        </div>
      </div>
      <style>{`
        .custom-sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .custom-sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(99, 102, 241, 0.08); border-radius: 10px; }
      `}</style>
    </aside>
  );
};

export default Sidebar;

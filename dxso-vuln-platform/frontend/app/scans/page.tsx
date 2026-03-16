"use client";

import { useEffect, useState } from "react";
import { fetchScans, createScan, fetchTargets, createTarget, fetchScanStatus } from "@/services/api";
import { Radar, Plus, Play } from "lucide-react";

export default function ScansPage() {
  const [scans, setScans] = useState<any[]>([]);
  const [targets, setTargets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showNewTarget, setShowNewTarget] = useState(false);
  const [newTargetIP, setNewTargetIP] = useState("");
  const [newTargetName, setNewTargetName] = useState("");
  const [selectedTarget, setSelectedTarget] = useState("");
  const [scanName, setScanName] = useState("");

  const loadData = async () => {
    try {
      const scansData = await fetchScans();
      // Optionally fetch status for active ones
      const updatedScans = await Promise.all(scansData.map(async (s:any) => {
          if(s.status !== "Done") {
              try {
                 const status = await fetchScanStatus(s.id);
                 return {...s, status: status.status, progress: status.progress};
              } catch(e) {}
          }
          return s;
      }));
      setScans(updatedScans);
      const targetsData = await fetchTargets();
      setTargets(targetsData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const handleCreateTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!newTargetIP || !newTargetName) return;
    try {
        const t = await createTarget(newTargetName, newTargetIP);
        setTargets([...targets, t]);
        setSelectedTarget(t.id);
        setShowNewTarget(false);
    } catch(e) {
        alert("Failed to create target");
    }
  };

  const handleLaunchScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!selectedTarget || !scanName) return;
    try {
        await createScan(scanName, selectedTarget);
        setScanName("");
        loadData();
    } catch(e) {
        alert("Failed to launch scan");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-slate-800 rounded-lg"><Radar className="text-dxsoaccent" size={24} /></div>
        <h1 className="text-3xl font-bold text-white">Vulnerability Scans</h1>
      </div>

      {/* Launch Scan Panel */}
      <div className="bg-dxsopanel border border-slate-700 rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-4">Launch New Scan</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form onSubmit={handleLaunchScan} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Scan Name</label>
                    <input type="text" value={scanName} onChange={(e)=>setScanName(e.target.value)} required
                           className="w-full bg-slate-800 border border-slate-600 rounded-md px-4 py-2 text-white focus:outline-none focus:border-dxsoaccent" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Select Target</label>
                    <select value={selectedTarget} onChange={(e)=>setSelectedTarget(e.target.value)} required
                            className="w-full bg-slate-800 border border-slate-600 rounded-md px-4 py-2 text-white focus:outline-none focus:border-dxsoaccent">
                        <option value="">-- Select or Create New --</option>
                        {targets.map((t) => (
                            <option key={t.id} value={t.id}>{t.name} ({t.hosts})</option>
                        ))}
                    </select>
                </div>
                <div className="flex gap-4 items-end">
                    <button type="button" onClick={()=>setShowNewTarget(!showNewTarget)} className="text-sm text-dxsoaccent hover:text-white transition-colors flex items-center">
                        <Plus size={16} className="mr-1"/> Create New Target
                    </button>
                    <button type="submit" className="ml-auto bg-dxsoaccent hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md transition-colors flex items-center shadow-lg shadow-blue-500/20">
                        <Play size={18} className="mr-2" /> Launch
                    </button>
                </div>
            </form>

            {showNewTarget && (
                <form onSubmit={handleCreateTarget} className="space-y-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                    <h3 className="text-sm font-semibold text-slate-300">New Target Configuration</h3>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Target Name</label>
                        <input type="text" value={newTargetName} onChange={(e)=>setNewTargetName(e.target.value)} required
                               className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-white text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">IP / CIDR / Hostname</label>
                        <input type="text" value={newTargetIP} onChange={(e)=>setNewTargetIP(e.target.value)} required placeholder="e.g. 192.168.1.100"
                               className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-white text-sm" />
                    </div>
                    <button type="submit" className="w-full bg-slate-700 hover:bg-slate-600 text-white text-sm py-2 rounded">Save Target</button>
                </form>
            )}
        </div>
      </div>

      {/* Scans List */}
      <div className="bg-dxsopanel border border-slate-700 rounded-xl overflow-hidden shadow-lg">
        {loading && scans.length === 0 ? (
           <div className="p-8 text-center text-slate-400">Loading scans...</div> 
        ) : (
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-800 text-slate-400 uppercase text-xs border-b border-slate-700">
            <tr>
              <th className="px-6 py-4 font-semibold">Scan Name</th>
              <th className="px-6 py-4 font-semibold">Target ID</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold w-1/4">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {scans.length > 0 ? scans.map((scan: any, idx) => (
              <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-6 py-4 font-medium text-white">{scan.name}</td>
                <td className="px-6 py-4 text-xs font-mono">{scan.target_id.slice(0,8)}...</td>
                <td className="px-6 py-4">
                     <span className={`px-2 py-1 rounded-full text-xs font-semibold
                        ${scan.status === 'Running' || scan.status === 'Requested' ? 'bg-blue-500/20 text-blue-400 animate-pulse' :
                          scan.status === 'Done' ? 'bg-green-500/20 text-green-400' :
                          'bg-slate-500/20 text-slate-400'}`}>
                        {scan.status}
                     </span>
                </td>
                <td className="px-6 py-4">
                    <div className="w-full bg-slate-700 rounded-full h-2.5">
                      <div className={`h-2.5 rounded-full ${scan.status === 'Done' ? 'bg-green-500' : 'bg-dxsoaccent'}`} style={{width: `${scan.progress || 0}%`}}></div>
                    </div>
                    <div className="text-xs text-right mt-1 font-mono text-slate-400">{scan.progress || 0}%</div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                  No scan history available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        )}
      </div>
    </div>
  );
}

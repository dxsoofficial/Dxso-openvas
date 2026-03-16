"use client";

import { useEffect, useState } from "react";
import { fetchVulnerabilities } from "@/services/api";
import { AlertTriangle, ChevronRight } from "lucide-react";

export default function VulnerabilitiesPage() {
  const [vulns, setVulns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [severityFilter, setSeverityFilter] = useState("All");
  
  useEffect(() => {
    fetchVulnerabilities(1, 100).then(setVulns).finally(() => setLoading(false));
  }, []);

  const filteredVulns = vulns.filter(v => severityFilter === "All" || v.severity === severityFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
            <div className="p-3 bg-slate-800 rounded-lg"><AlertTriangle className="text-dxsoaccent" size={24} /></div>
            <h1 className="text-3xl font-bold text-white">Vulnerabilities</h1>
        </div>
        <div className="bg-slate-800 p-1 rounded-lg border border-slate-700 flex gap-1">
            {["All", "Critical", "High", "Medium", "Low"].map((level) => (
                <button 
                  key={level}
                  onClick={() => setSeverityFilter(level)}
                  className={`px-4 py-1.5 text-sm font-medium flex-1 rounded-md transition-all ${severityFilter === level ? 'bg-dxsopanel text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                >
                  {level}
                </button>
            ))}
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
           <div className="p-8 text-center text-slate-400 bg-dxsopanel rounded-xl border border-slate-700">Loading vulnerabilities...</div>
        ) : filteredVulns.length > 0 ? (
            filteredVulns.map((v, i) => (
                <div key={i} className="bg-dxsopanel border border-slate-700 hover:border-slate-500 transition-colors rounded-xl p-5 shadow-lg flex flex-col md:flex-row gap-4 items-start md:items-center">
                    <div className="flex-shrink-0 w-24">
                        <span className={`px-3 py-1.5 text-center block rounded-md text-sm font-bold shadow-inner ${
                            v.severity === 'Critical' ? 'bg-red-500/20 text-red-500 border border-red-500/30' :
                            v.severity === 'High' ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30' :
                            v.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                            'bg-green-500/20 text-green-500 border border-green-500/30'
                        }`}>{v.severity}</span>
                        <div className="text-center mt-2 text-xs font-mono text-slate-400">CVSS: {v.cvss || "N/A"}</div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-bold text-white truncate" title={v.name}>{v.name}</h3>
                            <span className="text-xs bg-slate-800 border border-slate-600 px-2 py-0.5 rounded text-slate-300 font-mono flex-shrink-0">{v.cve || "No CVE"}</span>
                        </div>
                        <div className="text-sm text-slate-400 font-mono mb-2 flex flex-wrap gap-2">
                            <span>Host: <span className="text-emerald-400 font-semibold">{v.host}</span></span>
                            <span>Port: <span className="text-emerald-400 font-semibold">{v.port || "N/A"}</span></span>
                        </div>
                        <p className="text-sm text-slate-300 line-clamp-2 md:line-clamp-1 break-words">{v.description || "No description provided."}</p>
                    </div>

                    <button className="flex-shrink-0 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg transition-colors border border-slate-700">
                        <ChevronRight size={20} />
                    </button>
                </div>
            ))
        ) : (
            <div className="p-8 text-center text-slate-400 bg-dxsopanel rounded-xl border border-slate-700 flex flex-col items-center justify-center">
                <AlertTriangle size={48} className="text-slate-600 mb-4" />
                <p>No vulnerabilities match the current filter.</p>
            </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { fetchReports } from "@/services/api";
import { FileText, Download } from "lucide-react";

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports(1, 10).then(setReports).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-slate-800 rounded-lg"><FileText className="text-dxsoaccent" size={24} /></div>
        <h1 className="text-3xl font-bold text-white">Scan Reports</h1>
      </div>

      <div className="bg-dxsopanel border border-slate-700 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading reports...</div>
        ) : (
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-800 text-slate-400 uppercase text-xs border-b border-slate-700">
              <tr>
                <th className="px-6 py-4 font-semibold">Report ID</th>
                <th className="px-6 py-4 font-semibold">Timestamp</th>
                <th className="px-6 py-4 font-semibold">Total Findings</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {reports.length > 0 ? reports.map((report: any, idx) => (
                <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs max-w-[200px] truncate" title={report.id}>{report.id}</td>
                  <td className="px-6 py-4">{new Date(report.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4">
                     <span className="font-bold text-white bg-slate-700 px-3 py-1 rounded-full">{report.vulnerabilities?.length || 0}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                     <button className="inline-flex items-center px-3 py-1.5 bg-dxsoaccent/10 border border-dxsoaccent/30 text-dxsoaccent text-xs font-semibold rounded hover:bg-dxsoaccent hover:text-white transition-colors">
                         <Download size={14} className="mr-1" /> Export JSON
                     </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    No scan reports available.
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

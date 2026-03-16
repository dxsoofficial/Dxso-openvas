"use client";

import { useEffect, useState } from "react";
import { fetchMetrics, fetchVulnerabilities } from "@/services/api";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import { Server, Radar, ShieldAlert, Activity } from "lucide-react";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    total_assets: 0,
    total_scans: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  });
  const [latestVulns, setLatestVulns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
        try {
            const data = await fetchMetrics();
            setMetrics(data);
            const vulns = await fetchVulnerabilities(1, 5);
            setLatestVulns(vulns);
        } catch (error) {
            console.error("Error loading dashboard data:", error);
        } finally {
            setLoading(false);
        }
    }
    loadData();
    // Poll metrics every 15s for dynamic feel
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  const severityData = {
    labels: ["Critical", "High", "Medium", "Low"],
    datasets: [
      {
        data: [metrics.critical, metrics.high, metrics.medium, metrics.low],
        backgroundColor: ["#dc2626", "#ea580c", "#eab308", "#22c55e"],
        borderWidth: 0,
      },
    ],
  };

  const severityOptions = {
    plugins: {
      legend: { position: "right" as const, labels: { color: "#cbd5e1" } },
    },
    cutout: "70%",
    maintainAspectRatio: false,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-4 lg:mb-0">
          Security Overview
        </h1>
        {/* Placeholder for DXSO Logo - the user wanted branding */}
        <div className="flex items-center space-x-2 bg-slate-800 py-1 px-3 rounded-md border border-slate-700">
           {/* Replace this div with an actual img tag if images are available locally in public/ */}
           <span className="text-sm font-semibold tracking-wide bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
             DXSO Platform
           </span>
        </div>
      </div>
      
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Total Assets", value: metrics.total_assets, icon: <Server size={24} className="text-dxsoaccent" /> },
          { title: "Total Scans", value: metrics.total_scans, icon: <Radar size={24} className="text-dxsoaccent" /> },
          { title: "Critical Issues", value: metrics.critical, icon: <ShieldAlert size={24} className="text-dxsocritical" /> },
          { title: "High Issues", value: metrics.high, icon: <Activity size={24} className="text-dxsohigh" /> },
        ].map((card, idx) => (
          <div key={idx} className="bg-dxsopanel border border-slate-700 rounded-xl p-6 shadow-lg shadow-black/20 hover:border-slate-500 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 font-medium text-sm">{card.title}</h3>
              <div className="p-2 bg-slate-800 rounded-lg">{card.icon}</div>
            </div>
            <div className="text-3xl font-bold">
              {loading ? <span className="animate-pulse">...</span> : card.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-1 bg-dxsopanel border border-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 text-slate-200">Vulnerability Distribution</h3>
          <div className="h-64 relative flex items-center justify-center">
            {loading ? (
              <div className="animate-pulse flex items-center justify-center w-48 h-48 rounded-full bg-slate-800"></div>
            ) : (
              (metrics.critical + metrics.high + metrics.medium + metrics.low > 0) ? (
                  <Doughnut data={severityData} options={severityOptions} />
              ) : (
                  <div className="text-slate-500 font-medium">No vulnerabilities detected</div>
              )
            )}
          </div>
        </div>

        {/* Latest Vulns Table */}
        <div className="lg:col-span-2 bg-dxsopanel border border-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 text-slate-200">Latest Discoveries</h3>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 bg-slate-800 animate-pulse rounded-md" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-800 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Vulnerability</th>
                    <th className="px-4 py-3">Severity</th>
                    <th className="px-4 py-3">CVE</th>
                    <th className="px-4 py-3 rounded-tr-lg">Host</th>
                  </tr>
                </thead>
                <tbody>
                  {latestVulns.length > 0 ? latestVulns.map((vuln: any, idx) => (
                    <tr key={idx} className="border-b border-slate-700 hover:bg-slate-800 transition-colors">
                      <td className="px-4 py-3 font-medium truncate max-w-xs">{vuln.name}</td>
                      <td className="px-4 py-3">
                         <span className={`px-2 py-1 rounded-full text-xs font-semibold
                            ${vuln.severity === 'Critical' ? 'bg-red-500/20 text-red-400' :
                              vuln.severity === 'High' ? 'bg-orange-500/20 text-orange-400' :
                              vuln.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-green-500/20 text-green-400'}`}>
                            {vuln.severity}
                         </span>
                      </td>
                      <td className="px-4 py-3">{vuln.cve}</td>
                      <td className="px-4 py-3">{vuln.host}</td>
                    </tr>
                  )) : (
                     <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                          No vulnerabilities found in recent scans.
                        </td>
                     </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

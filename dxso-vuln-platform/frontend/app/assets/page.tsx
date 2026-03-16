"use client";

import { useEffect, useState } from "react";
import { fetchAssets } from "@/services/api";
import { Server } from "lucide-react";

export default function AssetsPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssets().then(setAssets).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-slate-800 rounded-lg"><Server className="text-dxsoaccent" size={24} /></div>
        <h1 className="text-3xl font-bold text-white">Asset Inventory</h1>
      </div>

      <div className="bg-dxsopanel border border-slate-700 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading assets...</div>
        ) : (
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-800 text-slate-400 uppercase text-xs border-b border-slate-700">
              <tr>
                <th className="px-6 py-4 font-semibold">IP Address</th>
                <th className="px-6 py-4 font-semibold">Hostname</th>
                <th className="px-6 py-4 font-semibold">OS Detection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {assets.length > 0 ? assets.map((asset: any, idx) => (
                <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-mono">{asset.ip}</td>
                  <td className="px-6 py-4">{asset.hostname || "Unknown"}</td>
                  <td className="px-6 py-4">{asset.os || "Unknown"}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                    No assets discovered yet. Create a target and launch a scan.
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

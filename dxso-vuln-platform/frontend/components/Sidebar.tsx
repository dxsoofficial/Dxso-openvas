import Link from "next/link";
import { Shield, LayoutDashboard, Server, Radar, AlertTriangle, FileText } from "lucide-react";

export default function Sidebar() {
  const navItems = [
    { name: "Dashboard", href: "/", icon: <LayoutDashboard size={20} /> },
    { name: "Assets", href: "/assets", icon: <Server size={20} /> },
    { name: "Scans", href: "/scans", icon: <Radar size={20} /> },
    { name: "Vulnerabilities", href: "/vulnerabilities", icon: <AlertTriangle size={20} /> },
    { name: "Reports", href: "/reports", icon: <FileText size={20} /> },
  ];

  return (
    <div className="w-64 bg-dxsopanel hidden md:flex flex-col border-r border-slate-700">
      <div className="flex flex-col flex-1 py-4">
        <nav className="flex-1 space-y-1 px-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-slate-300 hover:bg-slate-700 hover:text-white group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors"
            >
              <div className="mr-3 flex-shrink-0 text-dxsoaccent">{item.icon}</div>
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

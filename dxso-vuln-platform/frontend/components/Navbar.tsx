import { Shield } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="bg-dxsopanel border-b border-slate-700 h-16 flex items-center px-4 justify-between sticky top-0 z-10 w-full">
      <div className="flex items-center gap-2">
        {/* We can place the user's logo images here later, 
            but for now the text branding helps. */}
        <Shield className="text-dxsoaccent" size={28} />
        <span className="text-xl font-bold tracking-tight text-white hidden sm:block">
          DXSO Security Platform
        </span>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-sm text-slate-400">Admin User</div>
        <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center">
          <span className="font-semibold text-white cursor-pointer hover:text-dxsoaccent">A</span>
        </div>
      </div>
    </nav>
  );
}

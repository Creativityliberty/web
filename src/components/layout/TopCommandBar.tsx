"use client";
import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { DataModeBadge } from "@/components/common/DataModeBadge";
import { Search, Settings2, Menu } from "lucide-react";

export function TopCommandBar({ toggleSidebar, isSidebarOpen }: { toggleSidebar?: () => void; isSidebarOpen?: boolean }) {
  const [status, setStatus] = useState("loading");
  const [version, setVersion] = useState("3.5.3");
  
  useEffect(() => {
    durableflew.health().then((h) => { setStatus("live"); setVersion(String(h.durableflew_version || "3.5.3")); }).catch(() => setStatus("error"));
  }, []);
  
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white/80 px-4 backdrop-blur-xl lg:px-8">
      <div className="flex items-center gap-3">
        <button className="lg:hidden p-2 -ml-2 rounded-lg text-gray-600 hover:bg-gray-100" onClick={toggleSidebar}>
          <Menu size={20} />
        </button>
        <DataModeBadge mode={status} />
        <span className="hidden md:inline-block text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">v{version}</span>
      </div>
      
      <div className="hidden w-[30rem] rounded-full border border-gray-200 bg-gray-50/50 px-4 py-2 text-sm text-gray-400 md:flex items-center gap-2 transition-colors hover:bg-gray-100/80 cursor-text">
        <Search size={16} />
        <span>Search / Command… (⌘K)</span>
      </div>
      
      <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
        <div className="hidden sm:flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <span suppressHydrationWarning>API: <a href={process.env.NEXT_PUBLIC_DURABLEFLEW_API_URL || "http://localhost:8000"} className="hover:underline" suppressHydrationWarning>{process.env.NEXT_PUBLIC_DURABLEFLEW_API_URL || "http://localhost:8000"}</a></span>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-600" title="API Settings (Open)">
          <Settings2 size={18} />
        </button>
      </div>
    </header>
  );
}

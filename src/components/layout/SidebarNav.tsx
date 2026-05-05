"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "./navigation";
import { Menu } from "lucide-react";

export function SidebarNav({ isOpen, toggle }: { isOpen?: boolean; toggle?: () => void }) {
  const pathname = usePathname();
  
  return (
    <aside 
      className={`hidden h-screen shrink-0 border-r border-gray-200 bg-[#f9f9f9] flex-col lg:flex transition-all duration-300 ${
        isOpen ? "w-[260px]" : "w-[68px]"
      }`}
    >
      <div className="p-4 flex items-center gap-3">
        <button 
          onClick={toggle}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white hover:bg-gray-800 shrink-0"
        >
          <Menu size={16} />
        </button>
        {isOpen && (
          <div className="overflow-hidden whitespace-nowrap">
            <div className="text-sm font-semibold text-gray-900">DurableFlew</div>
            <div className="text-[10px] font-medium text-gray-500 uppercase">Console</div>
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6">
        {navigation.map((group) => (
          <div key={group.section}>
            {isOpen && <div className="mb-1 px-2 text-xs font-semibold text-gray-500 whitespace-nowrap overflow-hidden">{group.section}</div>}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    className={`flex items-center gap-3 rounded-lg py-2 text-sm transition-colors ${
                      isOpen ? "px-2" : "justify-center"
                    } ${
                      active 
                        ? "bg-gray-200 text-gray-900 font-medium" 
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    title={!isOpen ? item.label : undefined}
                  >
                    <Icon size={18} className={`shrink-0 ${active ? "text-gray-900" : "text-gray-500"}`} />
                    {isOpen && <span className="whitespace-nowrap overflow-hidden">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

"use client";
import { useState } from "react";
import { SidebarNav } from "./SidebarNav";
import { TopCommandBar } from "./TopCommandBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <SidebarNav isOpen={sidebarOpen} toggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TopCommandBar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} isSidebarOpen={sidebarOpen} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="mx-auto w-full max-w-7xl rounded-3xl bg-white shadow-sm ring-1 ring-gray-100 min-h-full p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

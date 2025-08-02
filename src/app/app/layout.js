'use client';

import Header from '@/app/app/Components/Header';
import Sidebar from '@/app/app/Components/Sidebar';
import { ThemeProvider } from '@/app/app/Components/contexts/ThemeContext';
import { useState } from 'react';

export default function AppLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen">
      <ThemeProvider>
        <Header
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
        />

        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            isMobileOpen={isSidebarOpen}
            setIsMobileOpen={setIsSidebarOpen}
          />
          <main className="flex-1 overflow-y-auto bg-gray-50">
            {children}
          </main>
        </div>
      </ThemeProvider>
    </div>
  );
}
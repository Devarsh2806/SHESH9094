import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import Sidebar from './Sidebar';
import Header from './Header';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { sidebarCollapsed, focusModeActive } = useSelector((s: RootState) => s.ui);

  return (
    <div className={`app-layout ${focusModeActive ? 'focus-mode-active' : ''}`}>
      <Sidebar />

      <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Header />

        <main className="p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

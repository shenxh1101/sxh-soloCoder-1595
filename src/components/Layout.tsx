import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import ReminderToast from './ReminderToast';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <main className="flex-1 ml-64">
        <div className="p-8">{children}</div>
      </main>
      <ReminderToast />
    </div>
  );
}

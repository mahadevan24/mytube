import { Suspense } from 'react';
import AppShell from '../components/AppShell';
import ThemeToggle from '../components/ThemeToggle';

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[var(--canvas)]" />}>
            <AppShell
                themeToggle={<ThemeToggle />}
                isEmpty={false}
            >
                {children}
            </AppShell>
        </Suspense>
    );
}

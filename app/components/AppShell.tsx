'use client';

import { useState, useEffect, useRef } from 'react';
import { Menu, X, PanelLeftClose, PanelLeftOpen, Layers, ArrowUp, Tv, ListVideo, Music, Rocket, LogOut } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { logout } from '../actions';
import BrandMark from './BrandMark';
import RoutePrefetcher from './RoutePrefetcher';

const InterestManager = dynamic(() => import('./InterestManager'), {
    ssr: false,
    loading: () => <div className="p-4 text-sm text-[var(--muted)]">Loading channels…</div>,
});

interface AppShellProps {
    children: React.ReactNode;
    themeToggle: React.ReactNode;
    isEmpty: boolean;
}

const NAV_ITEMS = [
    { href: '/feed?categoryId=all', match: '/feed', label: 'Feed', icon: Tv },
    { href: '/watchlist', match: '/watchlist', label: 'Watchlist', icon: ListVideo },
    { href: '/music', match: '/music', label: 'Music', icon: Music },
    { href: '/elon', match: '/elon', label: 'Elon', icon: Rocket },
];

export default function AppShell({ children, themeToggle, isEmpty }: AppShellProps) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(false);
    const [sidebarWidth, setSidebarWidth] = useState(320);
    const [isResizing, setIsResizing] = useState(false);
    const sidebarRef = useRef<HTMLElement>(null);
    const mainRef = useRef<HTMLElement>(null);
    const [showBackToTop, setShowBackToTop] = useState(false);
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setIsMobileMenuOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const animationFrame = requestAnimationFrame(() => setIsMobileMenuOpen(false));
        return () => cancelAnimationFrame(animationFrame);
    }, [pathname, searchParams]);

    useEffect(() => {
        const main = mainRef.current;
        if (!main) return;

        const handleScroll = () => {
            setShowBackToTop(main.scrollTop > 300);
        };

        main.addEventListener('scroll', handleScroll, { passive: true });
        return () => main.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const startResizing = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsResizing(true);
    };

    useEffect(() => {
        const resize = (e: MouseEvent) => {
            if (isResizing) {
                let newWidth = e.clientX;
                if (newWidth < 240) newWidth = 240;
                if (newWidth > 600) newWidth = 600;
                setSidebarWidth(newWidth);
            }
        };

        const stopResizing = () => {
            setIsResizing(false);
        };

        if (isResizing) {
            window.addEventListener('mousemove', resize);
            window.addEventListener('mouseup', stopResizing);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        } else {
            document.body.style.cursor = 'auto';
            document.body.style.userSelect = 'auto';
        }

        return () => {
            window.removeEventListener('mousemove', resize);
            window.removeEventListener('mouseup', stopResizing);
            document.body.style.cursor = 'auto';
            document.body.style.userSelect = 'auto';
        };
    }, [isResizing]);

    const navLinkClass = (match: string, compact = false) => {
        const isActive = pathname === match;
        if (compact) {
            return `rounded-xl p-2 transition-colors ${isActive ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'}`;
        }
        return `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
            isActive
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
        }`;
    };

    return (
        <div className="flex h-screen overflow-hidden bg-[var(--canvas)] font-sans text-[var(--ink)]">
            <RoutePrefetcher />

            <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-4 md:hidden">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="rounded-xl p-2 -ml-2 text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                    >
                        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                    <BrandMark />
                </div>
                <div className="flex items-center gap-1">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link key={item.href} href={item.href} prefetch className={navLinkClass(item.match, true)} title={item.label}>
                                <Icon size={18} />
                            </Link>
                        );
                    })}
                    {themeToggle}
                </div>
            </header>

            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
                    <div
                        className="absolute top-16 bottom-0 left-0 flex w-3/4 max-w-sm flex-col border-r border-[var(--line)] bg-[var(--surface)] p-3 shadow-2xl"
                        onClick={e => e.stopPropagation()}
                    >
                        <InterestManager />
                    </div>
                </div>
            )}

            <aside
                ref={sidebarRef}
                style={{ width: isDesktopSidebarOpen ? sidebarWidth : 0 }}
                className={`relative hidden flex-col border-r border-[var(--line)] bg-[var(--surface)] transition-[width] duration-200 ease-out md:flex
                 ${isDesktopSidebarOpen ? 'translate-x-0 opacity-100' : 'overflow-hidden border-none opacity-0'}`}
            >
                <div className="flex flex-shrink-0 items-center justify-between border-b border-[var(--line)] px-4 py-3">
                    <BrandMark />
                    <button
                        onClick={() => setIsDesktopSidebarOpen(false)}
                        className="rounded-lg p-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                        title="Collapse Sidebar"
                    >
                        <PanelLeftClose size={18} />
                    </button>
                </div>
                <div className="flex-1 overflow-hidden">
                    {isDesktopSidebarOpen && <InterestManager />}
                </div>

                {isDesktopSidebarOpen && (
                    <div
                        className={`absolute top-0 right-0 bottom-0 z-10 w-1 cursor-col-resize transition-colors hover:bg-[var(--accent)] ${isResizing ? 'bg-[var(--accent)]' : ''}`}
                        onMouseDown={startResizing}
                    />
                )}
            </aside>

            <main ref={mainRef} className="relative w-full flex-1 overflow-y-auto pt-16 md:pt-0">
                <header className="sticky top-0 z-30 hidden h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-6 md:flex">
                    <div className="flex items-center gap-4">
                        {!isDesktopSidebarOpen && (
                            <button
                                onClick={() => setIsDesktopSidebarOpen(true)}
                                className="group -ml-2 flex items-center gap-2 rounded-xl p-2 text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                                title="Open Sidebar"
                            >
                                <PanelLeftOpen size={20} />
                                <BrandMark />
                            </button>
                        )}

                        <nav className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--canvas)] p-1">
                            {NAV_ITEMS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link key={item.href} href={item.href} prefetch className={navLinkClass(item.match)}>
                                        <Icon size={14} />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                    <div className="flex items-center gap-2">
                        {themeToggle}
                        <button
                            onClick={() => logout()}
                            className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--accent)]"
                            title="Log Out"
                        >
                            <LogOut size={15} />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </header>

                <button
                    onClick={scrollToTop}
                    className={`fixed right-8 bottom-8 z-50 rounded-full bg-[var(--accent)] p-3 text-[var(--accent-fg)] shadow-xl transition-all duration-200 hover:bg-[var(--accent-hover)] ${showBackToTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-10 opacity-0'}`}
                    title="Back to Top"
                >
                    <ArrowUp size={22} />
                </button>

                <div className="relative z-10 mx-auto min-h-full max-w-7xl p-4 md:p-8">
                    {isEmpty ? (
                        <div className="flex h-[70vh] flex-col items-center justify-center space-y-6 text-center">
                            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]">
                                <Layers size={48} className="text-[var(--ink)]" />
                            </div>
                            <div className="max-w-md space-y-2 px-4">
                                <h2 className="font-display text-3xl font-semibold text-[var(--ink)]">Your Personal Dashboard</h2>
                                <p className="leading-relaxed text-[var(--muted)]">
                                    This dashboard is empty because you haven&apos;t added any interests yet.
                                    {isDesktopSidebarOpen
                                        ? " Use the sidebar to add your favorite YouTube channels."
                                        : " Open the sidebar to add your favorite YouTube channels."}
                                    <span className="mt-2 block text-sm text-[var(--muted)] md:hidden">Tap the menu icon to get started.</span>
                                </p>
                            </div>
                        </div>
                    ) : (
                        children
                    )}
                </div>
            </main>
        </div>
    );
}

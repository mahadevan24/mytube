'use client';

import { registerUser } from '../actions';
import { useFormStatus } from 'react-dom';
import { useState } from 'react';
import Link from 'next/link';
import { Key, User, Lock, HelpCircle, ArrowRight, CheckCircle2, Youtube, ShieldCheck } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import BrandMark from '../components/BrandMark';

function SubmitButton() {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={pending}
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-semibold text-[var(--accent-fg)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--accent)] transition-all ${
                pending ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.01]'
            }`}
        >
            {pending ? (
                <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Creating Your Account...
                </>
            ) : (
                <>
                    Create Account & Get Started
                    <ArrowRight className="w-4 h-4" />
                </>
            )}
        </button>
    );
}

export default function OnboardPage() {
    const [errorMessage, setErrorMessage] = useState<string>('');
    const [showGuide, setShowGuide] = useState<boolean>(false);

    async function clientAction(formData: FormData) {
        setErrorMessage('');
        const result = await registerUser(formData);
        if (result?.error) {
            setErrorMessage(result.error);
        }
    }

    return (
        <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative transition-colors duration-300">
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center">
                <div className="mb-5 flex justify-center">
                    <BrandMark />
                </div>
                <h1 className="font-display text-4xl font-semibold tracking-tight text-[var(--ink)]">
                    Welcome to MyTube
                </h1>
                <p className="mt-2 text-base text-[var(--muted)] max-w-md mx-auto">
                    Set up your multi-user account to enjoy your personal YouTube dashboard without algorithms or clutter.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
                <div className="bg-[var(--surface)] py-8 px-6 sm:px-10 shadow-xl dark:shadow-2xl rounded-2xl border border-[var(--line)] space-y-6">
                    
                    {/* Setup Information Banner */}
                    <div className="bg-[var(--canvas)] border border-[var(--line)] rounded-xl p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                            <ShieldCheck className="w-6 h-6 text-[var(--accent)] shrink-0 mt-0.5" />
                            <div className="text-sm">
                                <h3 className="font-semibold text-[var(--ink)]">Why set up a personal account?</h3>
                                <p className="text-[var(--muted)] mt-1">
                                    Each account stores its own channels, categories, watchlist, and custom YouTube API key so you get dedicated API limits and a private feed.
                                </p>
                            </div>
                        </div>
                    </div>

                    <form action={clientAction} className="space-y-5">
                        {errorMessage && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm" role="alert">
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        {/* Username Input */}
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-[var(--ink)]">
                                Username <span className="text-[var(--accent)]">*</span>
                            </label>
                            <div className="mt-1.5 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                                    <User className="h-4 w-4" />
                                </div>
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    required
                                    placeholder="choose a username"
                                    className="block w-full pl-10 px-3 py-2.5 bg-[var(--canvas)] border border-[var(--line)] rounded-lg text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent text-sm transition-colors"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-[var(--ink)]">
                                    Password <span className="text-[var(--accent)]">*</span>
                                </label>
                                <div className="mt-1.5 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                                        <Lock className="h-4 w-4" />
                                    </div>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                        placeholder="at least 6 characters"
                                        className="block w-full pl-10 px-3 py-2.5 bg-[var(--canvas)] border border-[var(--line)] rounded-lg text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent text-sm transition-colors"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block text-sm font-medium text-[var(--ink)]">
                                    Confirm Password <span className="text-[var(--accent)]">*</span>
                                </label>
                                <div className="mt-1.5 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                                        <Lock className="h-4 w-4" />
                                    </div>
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        required
                                        placeholder="re-enter password"
                                        className="block w-full pl-10 px-3 py-2.5 bg-[var(--canvas)] border border-[var(--line)] rounded-lg text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent text-sm transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* YouTube API Key Section */}
                        <div className="pt-2">
                            <div className="flex items-center justify-between">
                                <label htmlFor="youtubeApiKey" className="block text-sm font-medium text-[var(--ink)]">
                                    YouTube Data API Key <span className="text-neutral-500 dark:text-neutral-400 font-normal">(Optional)</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowGuide(!showGuide)}
                                    className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
                                >
                                    <HelpCircle className="w-3.5 h-3.5" />
                                    {showGuide ? 'Hide guide' : 'How to get a key?'}
                                </button>
                            </div>
                            <div className="mt-1.5 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                                    <Key className="h-4 w-4" />
                                </div>
                                <input
                                    id="youtubeApiKey"
                                    name="youtubeApiKey"
                                    type="text"
                                    placeholder="AIzaSy..."
                                    className="block w-full pl-10 px-3 py-2.5 bg-[var(--canvas)] border border-[var(--line)] rounded-lg text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent text-sm font-mono transition-colors"
                                />
                            </div>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Providing your own key guarantees dedicated daily quota. If left blank, system default key will be used.
                            </p>
                        </div>

                        {/* Expandable YouTube API Key Guide */}
                        {showGuide && (
                            <div className="bg-[var(--canvas)] border border-neutral-300 dark:border-neutral-700 rounded-xl p-4 text-xs space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                                <h4 className="font-semibold text-[var(--ink)] text-sm flex items-center gap-2">
                                    <Youtube className="w-4 h-4 text-[var(--accent)]" />
                                    How to obtain your free YouTube Data API Key
                                </h4>
                                <ol className="list-decimal list-inside space-y-1.5 text-[var(--ink)]">
                                    <li>Go to the <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] underline hover:text-[var(--accent-hover)]">Google Cloud Console</a>.</li>
                                    <li>Create a new project (e.g. <em>&quot;MyTube Dashboard&quot;</em>).</li>
                                    <li>Navigate to <strong>APIs & Services</strong> &gt; <strong>Library</strong>.</li>
                                    <li>Search for <strong>YouTube Data API v3</strong> and click <strong>Enable</strong>.</li>
                                    <li>Go to <strong>Credentials</strong> &gt; <strong>Create Credentials</strong> &gt; <strong>API Key</strong>.</li>
                                    <li>Copy the generated key (starts with <code className="bg-neutral-200 dark:bg-neutral-900 px-1 py-0.5 rounded text-[var(--ink)]">AIza...</code>) and paste it into the field above.</li>
                                </ol>
                                <div className="flex items-center gap-1.5 text-[var(--accent)] pt-1">
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    <span>Google gives 10,000 free quota units daily for personal use!</span>
                                </div>
                            </div>
                        )}

                        <div className="pt-2">
                            <SubmitButton />
                        </div>
                    </form>

                    {/* Footer link to login */}
                    <div className="pt-4 border-t border-[var(--line)] text-center text-sm text-[var(--muted)]">
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4 transition-colors">
                            Log in with Username & Password
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

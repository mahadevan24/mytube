'use client';

import { login } from '../actions';
import { useFormStatus } from 'react-dom';
import { useState } from 'react';
import Link from 'next/link';
import ThemeToggle from '../components/ThemeToggle';
import BrandMark from '../components/BrandMark';

function SubmitButton() {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={pending}
            className={`flex w-full justify-center rounded-xl border border-transparent bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 ${
                pending ? 'cursor-not-allowed opacity-50' : ''
            }`}
        >
            {pending ? 'Signing in...' : 'Sign in'}
        </button>
    );
}

export default function LoginPage() {
    const [errorMessage, setErrorMessage] = useState<string>('');

    async function clientAction(formData: FormData) {
        setErrorMessage('');
        const result = await login(formData);
        if (result?.error) {
            setErrorMessage(result.error);
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
        }
    };

    return (
        <div className="relative flex min-h-screen flex-col justify-center bg-[var(--canvas)] px-4 py-12 text-[var(--ink)] sm:px-6 lg:px-8">
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>

            <div className="text-center sm:mx-auto sm:w-full sm:max-w-md">
                <div className="mb-5 flex justify-center">
                    <BrandMark />
                </div>
                <h2 className="font-display text-4xl font-semibold tracking-tight text-[var(--ink)]">
                    Your private feed
                </h2>
                <p className="mt-2 text-sm text-[var(--muted)]">
                    Log in with your username and password
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="space-y-6 rounded-3xl border border-[var(--line)] bg-[var(--surface)] px-6 py-8 shadow-[var(--shadow)] sm:px-10">
                    <form action={clientAction} className="space-y-5">
                        {errorMessage && (
                            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400" role="alert">
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-[var(--ink)]">
                                Username
                            </label>
                            <div className="mt-1.5">
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    autoComplete="username"
                                    autoFocus
                                    required
                                    onKeyDown={handleKeyDown}
                                    placeholder="Enter your username"
                                    className="block w-full rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-transparent focus:ring-2 focus:ring-[var(--accent)] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-[var(--ink)]">
                                Password
                            </label>
                            <div className="mt-1.5">
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    onKeyDown={handleKeyDown}
                                    placeholder="Enter your password"
                                    className="block w-full rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-transparent focus:ring-2 focus:ring-[var(--accent)] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <SubmitButton />
                        </div>
                    </form>

                    <div className="border-t border-[var(--line)] pt-4 text-center text-sm text-[var(--muted)]">
                        New user?{' '}
                        <Link href="/onboard" className="font-semibold text-[var(--accent)] underline underline-offset-4 transition-colors hover:text-[var(--accent-hover)]">
                            Set up your account
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

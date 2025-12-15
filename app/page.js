"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Image from "next/image";
import { Shield } from "lucide-react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { login, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            router.push("/dashboard");
        }
    }, [user, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const result = await login(email, password);
            if (result.success) {
                toast.success("Welcome back!");
            } else {
                toast.error(result.message || "Invalid credentials");
            }
        } catch (error) {
            toast.error("An error occurred during login");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
            {/* Left Panel - Blue Background */}
            <div className="relative hidden lg:flex flex-col justify-center items-center p-12 overflow-hidden bg-blue-900">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <Image
                        src="/login-left-bg.png"
                        alt="Abstract Background"
                        fill
                        className="object-cover opacity-80 mix-blend-overlay"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/90 to-indigo-900/90 mix-blend-multiply" />
                </div>

                {/* Content */}
                <div className="relative z-10 w-full max-w-lg text-white">
                    <div className="mb-12">
                        <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-8">
                            <Image src="/logo.png" alt="Cyethack Logo" width={80} height={80} className="object-contain" />
                        </div>
                        <h1 className="text-5xl font-bold mb-6 leading-tight">
                            Hello From<br />
                            Cyethack! <span className="inline-block animate-wave origin-bottom-right">👋</span>
                        </h1>
                        <p className="text-blue-100 text-lg leading-relaxed opacity-90">
                            Skip repetitive and manual administrative tasks.
                            Get highly productive through automation and save tons of time!
                        </p>
                    </div>

                    <div className="absolute bottom-[-100px] left-0 text-sm text-blue-200/60">
                        © {new Date().getFullYear()} Cyethack. All rights reserved.
                    </div>
                </div>
            </div>

            {/* Right Panel - White Background */}
            <div className="flex flex-col justify-center items-center p-8 bg-white">
                <div className="w-full max-w-md space-y-8">
                    {/* Mobile Logo (visible only on small screens) */}
                    <div className="lg:hidden flex items-center gap-2 mb-8">
                        <div className="w-12 h-12 relative">
                            <Image src="/logo.png" alt="Cyethack Logo" fill className="object-contain" />
                        </div>
                        <span className="text-xl font-bold text-gray-900">Cyethack</span>
                    </div>

                    {/* Desktop Branding */}
                    <div className="hidden lg:block mb-12">
                        <h2 className="text-2xl font-bold text-gray-900">Cyethack Admin</h2>
                    </div>

                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h2>
                        <p className="text-gray-500 text-sm">
                            Don't have an account? <span className="text-gray-400 cursor-not-allowed underline">Contact Super Admin</span>
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 mt-8">
                        <div className="space-y-5">
                            <div>
                                <label className="sr-only">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full px-0 py-3 bg-transparent border-0 border-b-2 border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0 focus:border-black transition-colors"
                                    placeholder="admin@cyethack.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="sr-only">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full px-0 py-3 bg-transparent border-0 border-b-2 border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0 focus:border-black transition-colors"
                                    placeholder="Password"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-4 pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? "Logging in..." : "Login Now"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Add custom animation for the wave emoji */}
            <style jsx global>{`
                @keyframes wave {
                    0% { transform: rotate(0deg); }
                    10% { transform: rotate(14deg); }
                    20% { transform: rotate(-8deg); }
                    30% { transform: rotate(14deg); }
                    40% { transform: rotate(-4deg); }
                    50% { transform: rotate(10deg); }
                    60% { transform: rotate(0deg); }
                    100% { transform: rotate(0deg); }
                }
                .animate-wave {
                    animation: wave 2.5s infinite;
                    transform-origin: 70% 70%;
                }
            `}</style>
        </div>
    );
}

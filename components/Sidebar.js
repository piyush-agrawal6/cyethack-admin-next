"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
    LayoutDashboard,
    Users,
    Briefcase,
    Star,
    CreditCard,
    Newspaper,
    Zap,
    HelpCircle,
    BarChart2,
    LogOut,
    FileText,
    Activity,
    User,
} from "lucide-react";

export default function Sidebar() {
    const pathname = usePathname();
    const { logout } = useAuth();

    const menuItems = [
        { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { name: "Traffic", icon: BarChart2, href: "/dashboard/traffic" },
        { name: "Job Applications", icon: FileText, href: "/dashboard/applications" },
        { name: "Contacts", icon: Users, href: "/dashboard/contacts" },
        { name: "Jobs", icon: Briefcase, href: "/dashboard/jobs" },
        { name: "Reviews", icon: Star, href: "/dashboard/reviews" },
        { name: "Pricing", icon: CreditCard, href: "/dashboard/pricing" },
        { name: "News", icon: Newspaper, href: "/dashboard/news" },
        { name: "Updates", icon: Zap, href: "/dashboard/updates" },
        { name: "FAQs", icon: HelpCircle, href: "/dashboard/faqs" },
        { name: "System Users", icon: Users, href: "/dashboard/users" },
        { name: "Audit Logs", icon: Activity, href: "/dashboard/logs" },
    ];

    return (
        <div className="w-64 bg-gray-900 text-white min-h-screen flex flex-col shadow-xl">
            <div className="p-6 border-b border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8">
                        <img src="/logo.png" alt="Cyethack Logo" className="object-contain" />
                    </div>
                    <h1 className="text-xl font-bold">
                        Cyethack
                    </h1>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-2">
                    Overview
                </p>
                {menuItems.slice(0, 3).map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${isActive
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/50"
                                : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                }`}
                        >
                            <item.icon className={`w-5 h-5 mr-3 ${isActive ? "text-white" : "text-gray-500"}`} />
                            {item.name}
                        </Link>
                    );
                })}

                <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-6">
                    Content Management
                </p>
                {menuItems.slice(3).map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${isActive
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/50"
                                : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                }`}
                        >
                            <item.icon className={`w-5 h-5 mr-3 ${isActive ? "text-white" : "text-gray-500"}`} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <button
                    onClick={logout}
                    className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-400 rounded-lg hover:bg-red-900/20 hover:text-red-300 transition-colors"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    Sign Out
                </button>
            </div>
        </div>
    );
}

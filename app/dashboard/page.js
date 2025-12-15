"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Users, Eye, Briefcase, FileText, Activity, ArrowUp, ArrowRight, Clock, Shield } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Link from "next/link";

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalVisits: 0,
        totalUsers: 0,
        activeJobs: 0,
        activeJobs: 0,
        applications: 0,
        contacts: 0,
    });
    const [trafficData, setTrafficData] = useState([]);
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [trafficRes, usersRes, jobsRes, contactRes, logsRes] = await Promise.all([
                    axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/traffic`),
                    axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/users`, { headers: { Authorization: `Bearer ${user?.token}` } }),
                    axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/jobs`),
                    axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/contact`, { headers: { Authorization: `Bearer ${user?.token}` } }),
                    axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/logs`, { headers: { Authorization: `Bearer ${user?.token}` } })
                ]);

                // Process Traffic Data for Chart
                // Group visits by date (last 7 days)
                const visits = trafficRes.data.recentVisits || [];
                const last7Days = [...Array(7)].map((_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - i);
                    return d.toISOString().split('T')[0];
                }).reverse();

                const chartData = last7Days.map(date => {
                    return {
                        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                        visits: visits.filter(v => v.timestamp.startsWith(date)).length
                    };
                });

                setTrafficData(chartData);

                setStats({
                    totalVisits: trafficRes.data.totalVisits || 0,
                    totalUsers: usersRes.data.length || 0,
                    activeJobs: jobsRes.data.length || 0,
                    applications: contactRes.data.filter(c => c.interestedIn === 'Job Application' || c.jobTitle).length || 0,
                    contacts: contactRes.data.length || 0,
                });

                setRecentActivity(logsRes.data.logs?.slice(0, 5) || []);

            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        if (user?.token) {
            fetchData();
        }
    }, [user]);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const StatCard = ({ title, value, icon: Icon, color, link }) => (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
                </div>
                <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
            </div>
            {link && (
                <Link href={link} className="mt-4 flex items-center text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                    View details <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
            )}
        </div>
    );

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Visits"
                    value={stats.totalVisits}
                    icon={Eye}
                    color="bg-blue-500"
                    link="/dashboard/traffic"
                />
                <StatCard
                    title="Total Users"
                    value={stats.totalUsers}
                    icon={Users}
                    color="bg-purple-500"
                    link="/dashboard/users"
                />
                <StatCard
                    title="Active Jobs"
                    value={stats.activeJobs}
                    icon={Briefcase}
                    color="bg-indigo-500"
                    link="/dashboard/jobs"
                />
                <StatCard
                    title="Applications"
                    value={stats.applications}
                    icon={Briefcase}
                    color="bg-pink-500"
                // link="/dashboard/applications"
                />
                <StatCard
                    title="Total Contacts"
                    value={stats.contacts}
                    icon={FileText}
                    color="bg-green-500"
                // link="/dashboard/contacts"
                />
            </div>

            {/* Charts & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Traffic Chart */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-900">Traffic Overview</h3>
                        <select className="text-sm border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                            <option>Last 7 Days</option>
                        </select>
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trafficData}>
                                <defs>
                                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af' }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Area type="monotone" dataKey="visits" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorVisits)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Recent System Activity</h3>
                    <div className="space-y-6">
                        {recentActivity.map((log, idx) => (
                            <div key={idx} className="flex items-start">
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${log.action === 'CREATE' ? 'bg-green-100 text-green-600' :
                                    log.action === 'DELETE' ? 'bg-red-100 text-red-600' :
                                        log.action === 'UPDATE' ? 'bg-blue-100 text-blue-600' :
                                            'bg-gray-100 text-gray-600'
                                    }`}>
                                    <Activity className="w-4 h-4" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-900">
                                        {log.performedBy?.name || 'System'} <span className="text-gray-500 font-normal">performed</span> {log.action}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        on {log.targetModel} • {new Date(log.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {recentActivity.length === 0 && (
                            <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
                        )}
                    </div>
                    <div className="mt-6 pt-6 border-t border-gray-100">
                        <Link href="/dashboard/logs" className="block text-center text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                            View All Activity
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

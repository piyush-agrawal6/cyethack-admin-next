"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { BarChart2, Globe, Clock, Search, Users, Eye, MousePointer, ArrowUp, Monitor, Smartphone, Activity } from "lucide-react";
import { toast } from "sonner";
import AnalyticsCharts from "@/components/AnalyticsCharts";
import DataTable from "@/components/DataTable";

// ... (imports remain same)

export default function TrafficPage() {
    const [stats, setStats] = useState({
        totalVisits: 0,
        uniqueVisitors: 0,
        visitsByPath: [],
        visitsByDevice: [],
        visitsByCountry: [],
        recentVisits: []
    });
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const fetchTrafficStats = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/traffic`);
            setStats(data);
        } catch (error) {
            console.error("Failed to fetch traffic stats", error);
            toast.error("Failed to fetch traffic stats");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrafficStats();
        // Refresh every 30 seconds
        const interval = setInterval(fetchTrafficStats, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "Page Path",
            accessor: "path",
            sortable: true,
            render: (log) => (
                <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center mr-3">
                        <Globe className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-gray-900">{log.path}</div>
                        <div className="text-xs text-gray-500">{log.method}</div>
                    </div>
                </div>
            )
        },
        {
            header: "Visitor Context",
            accessor: "context",
            sortable: false,
            render: (log) => (
                <div>
                    <div className="text-sm text-gray-900 flex items-center gap-1">
                        {log.geo?.country && <span className="font-medium">{log.geo.country}</span>}
                        {log.geo?.city && <span className="text-gray-500">({log.geo.city})</span>}
                    </div>
                    <div className="text-xs text-gray-500">{log.ip}</div>
                </div>
            )
        },
        {
            header: "Device / Browser",
            accessor: "userAgent",
            sortable: true,
            render: (log) => (
                <div>
                    <div className="text-sm text-gray-900">
                        {log.browser?.name} {log.browser?.version}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Smartphone className="w-3 h-3" />
                        {log.os?.name} • {log.device?.deviceType}
                    </div>
                </div>
            )
        },
        {
            header: "Engagement",
            accessor: "engagement",
            sortable: false,
            render: (log) => (
                <div>
                    <div className="text-sm text-gray-900">
                        {log.timeOnPage ? `${(log.timeOnPage / 1000).toFixed(1)}s` : '-'}
                    </div>
                    <div className="text-xs text-gray-500">
                        Scroll: {log.scrollDepth || 0}%
                    </div>
                </div>
            )
        },
        {
            header: "Time",
            accessor: "timestamp",
            sortable: true,
            render: (log) => (
                <div className="text-sm text-gray-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(log.timestamp).toLocaleString()}
                </div>
            )
        }
    ];

    const filters = [
        {
            key: "path",
            label: "Page",
            options: stats.visitsByPath.map(p => ({ label: p._id, value: p._id }))
        }
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Traffic Analytics</h1>
                <p className="text-sm text-gray-500 mt-1">Monitor website visitors and engagement</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Page Views</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-2">{stats.totalVisits}</h3>
                            <p className="text-xs text-gray-500 mt-1">All time page views</p>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-lg">
                            <Eye className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Unique Visitors</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-2">{stats.uniqueVisitors}</h3>
                            <p className="text-xs text-gray-500 mt-1">Distinct sessions</p>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-lg">
                            <Users className="w-6 h-6 text-purple-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Top Page</p>
                            <h3 className="text-xl font-bold text-gray-900 mt-2 truncate max-w-[150px]" title={stats.visitsByPath[0]?._id}>
                                {stats.visitsByPath[0]?._id || 'N/A'}
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">Most visited URL</p>
                        </div>
                        <div className="p-3 bg-indigo-50 rounded-lg">
                            <Globe className="w-6 h-6 text-indigo-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Top Country</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-2">
                                {stats.visitsByCountry[0]?._id || 'N/A'}
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">Most visitors from</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg">
                            <Activity className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Analytics Charts */}
            <AnalyticsCharts data={stats} />

            {/* Recent Activity Log */}
            <DataTable
                title="Detailed Traffic Log"
                description="Real-time log of visitor activity"
                data={stats.recentVisits}
                columns={columns}
                searchKeys={["path", "ip", "userAgent", "geo.country", "geo.city"]}
                filters={filters}
                pageSize={15}
            />
        </div>
    );
}

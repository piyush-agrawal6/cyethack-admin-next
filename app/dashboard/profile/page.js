"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { User, Lock, Smartphone, Trash2, Key, Shield, LogOut } from "lucide-react";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";

export default function ProfilePage() {
    const { user: currentUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [activeTab, setActiveTab] = useState('info'); // 'info', 'password', 'sessions'

    const [infoData, setInfoData] = useState({
        name: "",
        email: "",
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
    });

    const [passwordErrors, setPasswordErrors] = useState([]);

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteAction, setDeleteAction] = useState(null); // { type: 'single' | 'all', tokenHash: string | null }

    const fetchProfile = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/profile`, config);
            setProfile(data);
            setSessions(data.sessions || []);
            setInfoData({
                name: data.name,
                email: data.email,
            });
        } catch (error) {
            console.error("Failed to fetch profile", error);
            toast.error("Failed to fetch profile");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const validatePassword = (password) => {
        const errors = [];
        if (password.length < 8) errors.push("At least 8 characters");
        if (!/[A-Z]/.test(password)) errors.push("At least one uppercase letter");
        if (!/[a-z]/.test(password)) errors.push("At least one lowercase letter");
        if (!/\d/.test(password)) errors.push("At least one number");
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push("At least one special character");
        return errors;
    };

    useEffect(() => {
        if (passwordData.newPassword) {
            setPasswordErrors(validatePassword(passwordData.newPassword));
        } else {
            setPasswordErrors([]);
        }
    }, [passwordData.newPassword]);

    const handleInfoUpdate = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };

            const { data } = await axios.put(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/profile`, infoData, config);

            setProfile(data);
            toast.success("Profile updated successfully");
        } catch (error) {
            console.error("Failed to update profile", error);
            toast.error(error.response?.data?.message || "Failed to update profile");
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();

        const errors = validatePassword(passwordData.newPassword);
        if (errors.length > 0) {
            toast.error("New password does not meet requirements");
            return;
        }

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };

            const updateData = {
                password: passwordData.newPassword,
                currentPassword: passwordData.currentPassword
            };

            await axios.put(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/profile`, updateData, config);

            setPasswordData({ currentPassword: "", newPassword: "" });
            toast.success("Password changed successfully");
        } catch (error) {
            console.error("Failed to change password", error);
            toast.error(error.response?.data?.message || "Failed to change password");
        }
    };

    const handleRevokeSessionClick = (tokenHash) => {
        setDeleteAction({ type: 'single', tokenHash });
        setDeleteModalOpen(true);
    };

    const handleRevokeAllClick = () => {
        setDeleteAction({ type: 'all' });
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!deleteAction) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };

            if (deleteAction.type === 'single') {
                const { data } = await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/profile/sessions/${deleteAction.tokenHash}`, config);
                setSessions(data.sessions);
                toast.success("Session revoked");
            } else if (deleteAction.type === 'all') {
                const { data } = await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/profile/sessions`, config);
                setSessions(data.sessions);
                toast.success("All other sessions revoked");
            }
        } catch (error) {
            console.error("Failed to revoke session(s)", error);
            toast.error("Failed to revoke session(s)");
        } finally {
            setDeleteModalOpen(false);
            setDeleteAction(null);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
                <p className="text-sm text-gray-500 mt-1">Manage your account settings and sessions</p>
            </div>

            <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('info')}
                        className={`flex-1 py-4 px-6 text-sm font-medium text-center transition-colors ${activeTab === 'info'
                            ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                    >
                        <div className="flex items-center justify-center">
                            <User className="w-4 h-4 mr-2" />
                            Personal Info
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('password')}
                        className={`flex-1 py-4 px-6 text-sm font-medium text-center transition-colors ${activeTab === 'password'
                            ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                    >
                        <div className="flex items-center justify-center">
                            <Lock className="w-4 h-4 mr-2" />
                            Security
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('sessions')}
                        className={`flex-1 py-4 px-6 text-sm font-medium text-center transition-colors ${activeTab === 'sessions'
                            ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                    >
                        <div className="flex items-center justify-center">
                            <Shield className="w-4 h-4 mr-2" />
                            Sessions
                        </div>
                    </button>
                </div>

                <div className="p-6">
                    {/* Info Tab */}
                    {activeTab === 'info' && (
                        <form onSubmit={handleInfoUpdate} className="space-y-4 max-w-md mx-auto">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Name</label>
                                <input
                                    type="text"
                                    value={infoData.name}
                                    onChange={(e) => setInfoData({ ...infoData, name: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email</label>
                                <input
                                    type="email"
                                    value={infoData.email}
                                    onChange={(e) => setInfoData({ ...infoData, email: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                                    required
                                />
                            </div>
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Password Tab */}
                    {activeTab === 'password' && (
                        <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md mx-auto">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Current Password</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                                        required
                                    />
                                    <Key className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                                </div>
                            </div>

                            <div className="border-t border-gray-100 my-4"></div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">New Password</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                                        required
                                    />
                                    <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                                </div>
                                {passwordData.newPassword && (
                                    <div className="mt-2 text-xs bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <p className="font-medium text-gray-700 mb-2">Password Requirements:</p>
                                        <ul className="space-y-1">
                                            <li className={passwordData.newPassword.length >= 8 ? "text-green-600 flex items-center" : "text-red-500 flex items-center"}>
                                                <span className="mr-1.5">{passwordData.newPassword.length >= 8 ? "✓" : "•"}</span> At least 8 characters
                                            </li>
                                            <li className={/[A-Z]/.test(passwordData.newPassword) ? "text-green-600 flex items-center" : "text-red-500 flex items-center"}>
                                                <span className="mr-1.5">{/[A-Z]/.test(passwordData.newPassword) ? "✓" : "•"}</span> At least one uppercase letter
                                            </li>
                                            <li className={/[a-z]/.test(passwordData.newPassword) ? "text-green-600 flex items-center" : "text-red-500 flex items-center"}>
                                                <span className="mr-1.5">{/[a-z]/.test(passwordData.newPassword) ? "✓" : "•"}</span> At least one lowercase letter
                                            </li>
                                            <li className={/\d/.test(passwordData.newPassword) ? "text-green-600 flex items-center" : "text-red-500 flex items-center"}>
                                                <span className="mr-1.5">{/\d/.test(passwordData.newPassword) ? "✓" : "•"}</span> At least one number
                                            </li>
                                            <li className={/[!@#$%^&*(),.?":{}|<>]/.test(passwordData.newPassword) ? "text-green-600 flex items-center" : "text-red-500 flex items-center"}>
                                                <span className="mr-1.5">{/[!@#$%^&*(),.?":{}|<>]/.test(passwordData.newPassword) ? "✓" : "•"}</span> At least one special character
                                            </li>
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Update Password
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Sessions Tab */}
                    {activeTab === 'sessions' && (
                        <div className="space-y-6 max-w-2xl mx-auto">
                            <div className="space-y-4">
                                {sessions.length > 0 ? (
                                    sessions.map((session, index) => (
                                        <div key={index} className="flex items-start justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                            <div className="flex items-start space-x-4">
                                                <div className="mt-1 p-2 bg-white rounded-lg shadow-sm">
                                                    <Smartphone className="w-5 h-5 text-gray-400" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        {session.device}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                        IP: {session.ip}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        Last active: {new Date(session.lastActive).toLocaleString()}
                                                    </p>
                                                    {session.tokenHash === currentUser.token && (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 mt-2">
                                                            Current Session
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            {session.tokenHash !== currentUser.token && (
                                                <button
                                                    onClick={() => handleRevokeSessionClick(session.tokenHash)}
                                                    className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Revoke Session"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500 text-center py-8">No active sessions found.</p>
                                )}
                            </div>

                            {sessions.length > 1 && (
                                <button
                                    onClick={handleRevokeAllClick}
                                    className="w-full flex items-center justify-center px-4 py-3 border border-red-200 shadow-sm text-sm font-medium rounded-xl text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Log Out All Other Devices
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title={deleteAction?.type === 'all' ? "Log Out All Devices" : "Revoke Session"}
                message={deleteAction?.type === 'all'
                    ? "Are you sure you want to log out from all other devices? This will require you to log in again on those devices."
                    : "Are you sure you want to revoke this session? The user on that device will be logged out."}
            />
        </div>
    );
}

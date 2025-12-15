"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Search, Filter, Eye, Download, Briefcase, User, Mail, Phone, Calendar } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";

export default function ApplicationsPage() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedApp, setSelectedApp] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/contact`);
                // Filter for job applications
                const jobApps = data.filter(item => item.interestedIn === "Job Application");
                setApplications(jobApps);
            } catch (error) {
                console.error("Failed to fetch applications", error);
                toast.error("Failed to fetch applications");
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, []);

    const filteredApps = applications.filter(app =>
        app.fname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.lname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (app.jobTitle && app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const openModal = (app) => {
        setSelectedApp(app);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedApp(null);
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Job Applications</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage and review candidate applications</p>
                </div>
                <div className="relative w-full sm:w-64">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        placeholder="Search applicants..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-200">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied For</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredApps.length > 0 ? (
                                filteredApps.map((app) => (
                                    <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                                    {app.fname.charAt(0)}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{app.fname} {app.lname}</div>
                                                    <div className="text-xs text-gray-500">{app.currentCompany || 'No Company'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center text-sm text-gray-900">
                                                <Briefcase className="w-4 h-4 mr-2 text-gray-400" />
                                                {app.jobTitle || 'General Application'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500 flex flex-col gap-1">
                                                <div className="flex items-center">
                                                    <Mail className="w-3 h-3 mr-1" /> {app.email}
                                                </div>
                                                <div className="flex items-center">
                                                    <Phone className="w-3 h-3 mr-1" /> {app.phoneNumber}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                {new Date(app.createdAt).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => openModal(app)}
                                                className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded-md transition-colors"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-10 text-center text-gray-500">
                                        No applications found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title="Application Details"
            >
                {selectedApp && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{selectedApp.fname} {selectedApp.lname}</h3>
                                <p className="text-indigo-600 font-medium">{selectedApp.jobTitle}</p>
                            </div>
                            <div className="text-right text-sm text-gray-500">
                                Applied on {new Date(selectedApp.createdAt).toLocaleDateString()}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h4 className="font-semibold text-gray-900 border-b pb-2">Contact Info</h4>
                                <div className="space-y-2 text-sm">
                                    <p><span className="text-gray-500 w-24 inline-block">Email:</span> {selectedApp.email}</p>
                                    <p><span className="text-gray-500 w-24 inline-block">Phone:</span> {selectedApp.phoneNumber}</p>
                                    <p><span className="text-gray-500 w-24 inline-block">LinkedIn:</span>
                                        {selectedApp.linkedin ? (
                                            <a href={selectedApp.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View Profile</a>
                                        ) : 'N/A'}
                                    </p>
                                    <p><span className="text-gray-500 w-24 inline-block">Portfolio:</span>
                                        {selectedApp.portfolio ? (
                                            <a href={selectedApp.portfolio} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View Portfolio</a>
                                        ) : 'N/A'}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="font-semibold text-gray-900 border-b pb-2">Professional Info</h4>
                                <div className="space-y-2 text-sm">
                                    <p><span className="text-gray-500 w-32 inline-block">Current Company:</span> {selectedApp.currentCompany || 'N/A'}</p>
                                    <p><span className="text-gray-500 w-32 inline-block">Notice Period:</span> {selectedApp.noticePeriod || 'N/A'}</p>
                                    <p><span className="text-gray-500 w-32 inline-block">Resume:</span>
                                        {selectedApp.resume ? (
                                            <span className="text-gray-700 font-mono bg-gray-100 px-2 py-1 rounded">{selectedApp.resume}</span>
                                        ) : 'Not Uploaded'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h4 className="font-semibold text-gray-900 border-b pb-2">Cover Letter</h4>
                            <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
                                {selectedApp.message || "No cover letter provided."}
                            </p>
                        </div>

                        <div className="flex justify-end pt-4 border-t">
                            <button
                                onClick={closeModal}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}

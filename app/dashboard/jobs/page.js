"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Plus, Trash2, Edit, Briefcase, MapPin, Users } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import DataTable from "@/components/DataTable";

export default function JobsPage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentJob, setCurrentJob] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        team: "",
        type: "Full-time",
        location: "",
        description: "",
    });

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [jobToDelete, setJobToDelete] = useState(null);

    const fetchJobs = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/jobs`);
            setJobs(data);
        } catch (error) {
            console.error("Failed to fetch jobs", error);
            toast.error("Failed to fetch jobs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const openModal = (job = null) => {
        if (job) {
            setCurrentJob(job);
            setFormData({
                title: job.title,
                team: job.team,
                type: job.type,
                location: job.location,
                description: job.description,
            });
        } else {
            setCurrentJob(null);
            setFormData({
                title: "",
                team: "",
                type: "Full-time",
                location: "",
                description: "",
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentJob(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const config = {
            headers: {
                Authorization: `Bearer ${user.token}`,
            },
        };

        try {
            if (currentJob) {
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/jobs/${currentJob._id}`,
                    formData,
                    config
                );
                toast.success("Job updated successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/jobs`,
                    formData,
                    config
                );
                toast.success("Job created successfully");
            }
            fetchJobs();
            closeModal();
        } catch (error) {
            console.error("Failed to save job", error);
            toast.error(error.response?.data?.message || "Failed to save job");
        }
    };

    const handleDeleteClick = (job) => {
        setJobToDelete(job);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!jobToDelete) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/jobs/${jobToDelete._id}`, config);
            setJobs(jobs.filter((j) => j._id !== jobToDelete._id));
            toast.success("Job deleted successfully");
            setDeleteModalOpen(false);
            setJobToDelete(null);
        } catch (error) {
            console.error("Failed to delete job", error);
            toast.error("Failed to delete job");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "Position",
            accessor: "title",
            sortable: true,
            render: (job) => (
                <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                        <Briefcase className="w-5 h-5" />
                    </div>
                    <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{job.title}</div>
                    </div>
                </div>
            )
        },
        {
            header: "Team",
            accessor: "team",
            sortable: true,
            render: (job) => (
                <div className="flex items-center text-sm text-gray-500">
                    <Users className="w-4 h-4 mr-2 text-gray-400" />
                    {job.team}
                </div>
            )
        },
        {
            header: "Type",
            accessor: "type",
            sortable: true,
            render: (job) => (
                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {job.type}
                </span>
            )
        },
        {
            header: "Location",
            accessor: "location",
            sortable: true,
            render: (job) => (
                <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    {job.location}
                </div>
            )
        }
    ];

    const filters = [
        {
            key: "type",
            label: "Type",
            options: [
                { label: "Full-time", value: "Full-time" },
                { label: "Part-time", value: "Part-time" },
                { label: "Contract", value: "Contract" },
                { label: "Internship", value: "Internship" }
            ]
        }
    ];

    return (
        <div>
            <DataTable
                title="Career Positions"
                description="Manage open job listings"
                data={jobs}
                columns={columns}
                searchKeys={["title", "team", "location"]}
                filters={filters}
                primaryAction={{
                    label: "Add Job",
                    icon: Plus,
                    onClick: () => openModal()
                }}
                actions={(job) => (
                    <>
                        <button
                            onClick={() => openModal(job)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4 p-1 hover:bg-indigo-50 rounded"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(job)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Delete Job"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </>
                )}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={currentJob ? "Edit Job" : "Add Job"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Team</label>
                        <input
                            type="text"
                            name="team"
                            value={formData.team}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        >
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Contract">Contract</option>
                            <option value="Internship">Internship</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Location</label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="4"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        ></textarea>
                    </div>
                    <div className="flex justify-end pt-4">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="mr-3 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            {currentJob ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </Modal>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Job"
                message={`Are you sure you want to delete "${jobToDelete?.title}"? This action cannot be undone.`}
            />
        </div>
    );
}

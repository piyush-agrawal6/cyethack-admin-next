"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Plus, Edit, Trash2 } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import DataTable from "@/components/DataTable";

export default function UpdatesPage() {
    const [updates, setUpdates] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUpdate, setCurrentUpdate] = useState(null);
    const [formData, setFormData] = useState({
        version: "",
        title: "",
        type: "Major",
        description: "",
        features: "",
        date: "",
        color: "bg-orange-500",
        iconType: "Shield",
    });

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [updateToDelete, setUpdateToDelete] = useState(null);

    const fetchUpdates = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/updates`);
            setUpdates(data);
        } catch (error) {
            console.error("Failed to fetch updates", error);
            toast.error("Failed to fetch updates");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUpdates();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const openModal = (update = null) => {
        if (update) {
            setCurrentUpdate(update);
            setFormData({
                version: update.version,
                title: update.title,
                type: update.type,
                description: update.description,
                features: update.features.join("\n"),
                date: update.date,
                color: update.color || "bg-orange-500",
                iconType: update.iconType || "Shield",
            });
        } else {
            setCurrentUpdate(null);
            setFormData({
                version: "",
                title: "",
                type: "Major",
                description: "",
                features: "",
                date: new Date().toISOString().split('T')[0],
                color: "bg-orange-500",
                iconType: "Shield",
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentUpdate(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const config = {
            headers: {
                Authorization: `Bearer ${user.token}`,
            },
        };

        const apiData = {
            ...formData,
            features: formData.features.split("\n").filter((f) => f.trim() !== ""),
        };

        try {
            if (currentUpdate) {
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/updates/${currentUpdate._id}`,
                    apiData,
                    config
                );
                toast.success("Update saved successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/updates`,
                    apiData,
                    config
                );
                toast.success("Update created successfully");
            }
            fetchUpdates();
            closeModal();
        } catch (error) {
            console.error("Failed to save update", error);
            toast.error(error.response?.data?.message || "Failed to save update");
        }
    };

    const handleDeleteClick = (update) => {
        setUpdateToDelete(update);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!updateToDelete) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/updates/${updateToDelete._id}`, config);
            setUpdates(updates.filter((u) => u._id !== updateToDelete._id));
            toast.success("Update deleted successfully");
            setDeleteModalOpen(false);
            setUpdateToDelete(null);
        } catch (error) {
            console.error("Failed to delete update", error);
            toast.error("Failed to delete update");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "Version",
            accessor: "version",
            sortable: true,
            render: (update) => (
                <span className="font-mono text-sm font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                    {update.version}
                </span>
            )
        },
        {
            header: "Title",
            accessor: "title",
            sortable: true,
            render: (update) => (
                <div>
                    <div className="text-sm font-medium text-gray-900">{update.title}</div>
                    <div className="text-xs text-gray-500 truncate max-w-xs">{update.description}</div>
                </div>
            )
        },
        {
            header: "Type",
            accessor: "type",
            sortable: true,
            render: (update) => (
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${update.type === 'Major' ? 'bg-orange-100 text-orange-800' :
                    update.type === 'Minor' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                    {update.type}
                </span>
            )
        },
        {
            header: "Date",
            accessor: "date",
            sortable: true,
            render: (update) => (
                <span className="text-sm text-gray-500">
                    {update.date}
                </span>
            )
        }
    ];

    const filters = [
        {
            key: "type",
            label: "Type",
            options: [
                { label: "Major", value: "Major" },
                { label: "Minor", value: "Minor" },
                { label: "Patch", value: "Patch" },
            ]
        }
    ];

    return (
        <div>
            <DataTable
                title="Product Updates"
                description="Manage changelog and release notes"
                data={updates}
                columns={columns}
                searchKeys={["title", "version", "description"]}
                filters={filters}
                primaryAction={{
                    label: "Add Update",
                    icon: Plus,
                    onClick: () => openModal()
                }}
                actions={(update) => (
                    <>
                        <button
                            onClick={() => openModal(update)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4 p-1 hover:bg-indigo-50 rounded"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(update)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Delete Update"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </>
                )}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={currentUpdate ? "Edit Update" : "Add Update"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Version</label>
                        <input
                            type="text"
                            name="version"
                            value={formData.version}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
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
                        <label className="block text-sm font-medium text-gray-700">Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        >
                            <option value="Major">Major</option>
                            <option value="Minor">Minor</option>
                            <option value="Patch">Patch</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Date</label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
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
                            rows="3"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Features (One per line)</label>
                        <textarea
                            name="features"
                            value={formData.features}
                            onChange={handleInputChange}
                            rows="4"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Icon Type</label>
                        <select
                            name="iconType"
                            value={formData.iconType}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        >
                            <option value="Shield">Shield</option>
                            <option value="Tag">Tag</option>
                            <option value="CheckCircle">CheckCircle</option>
                        </select>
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
                            {currentUpdate ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </Modal>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Update"
                message={`Are you sure you want to delete "${updateToDelete?.title}"? This action cannot be undone.`}
            />
        </div>
    );
}

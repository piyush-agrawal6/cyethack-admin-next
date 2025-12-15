"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Plus, Trash2, Edit2, Calendar, Newspaper, Tag } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import DataTable from "@/components/DataTable";

export default function NewsPage() {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentNews, setCurrentNews] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        date: "",
        type: "Company",
        description: "",
        tags: "",
        color: "bg-blue-500",
        iconType: "Megaphone",
    });

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [newsToDelete, setNewsToDelete] = useState(null);

    const fetchNews = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/news`);
            setNews(data);
        } catch (error) {
            console.error("Failed to fetch news", error);
            toast.error("Failed to fetch news");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNews();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const openModal = (item = null) => {
        if (item) {
            setCurrentNews(item);
            setFormData({
                title: item.title,
                date: item.date,
                type: item.type,
                description: item.description,
                tags: item.tags.join(", "),
                color: item.color || "bg-blue-500",
                iconType: item.iconType || "Megaphone",
            });
        } else {
            setCurrentNews(null);
            setFormData({
                title: "",
                date: new Date().toISOString().split('T')[0],
                type: "Company",
                description: "",
                tags: "",
                color: "bg-blue-500",
                iconType: "Megaphone",
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentNews(null);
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
            tags: formData.tags.split(",").map((t) => t.trim()).filter((t) => t !== ""),
        };

        try {
            if (currentNews) {
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/news/${currentNews._id}`,
                    apiData,
                    config
                );
                toast.success("News updated successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/news`,
                    apiData,
                    config
                );
                toast.success("News created successfully");
            }
            fetchNews();
            closeModal();
        } catch (error) {
            console.error("Failed to save news", error);
            toast.error(error.response?.data?.message || "Failed to save news");
        }
    };

    const handleDeleteClick = (item) => {
        setNewsToDelete(item);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!newsToDelete) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/news/${newsToDelete._id}`, config);
            setNews(news.filter((n) => n._id !== newsToDelete._id));
            toast.success("News item deleted successfully");
            setDeleteModalOpen(false);
            setNewsToDelete(null);
        } catch (error) {
            console.error("Failed to delete news item", error);
            toast.error("Failed to delete news item");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "Date",
            accessor: "date",
            sortable: true,
            render: (item) => (
                <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-2" />
                    {item.date}
                </div>
            )
        },
        {
            header: "Title",
            accessor: "title",
            sortable: true,
            render: (item) => (
                <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${item.color || 'bg-blue-100'} mr-3`}>
                        <Newspaper className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-gray-900">{item.title}</div>
                        <div className="text-xs text-gray-500 truncate max-w-xs">{item.description}</div>
                    </div>
                </div>
            )
        },
        {
            header: "Type",
            accessor: "type",
            sortable: true,
            render: (item) => (
                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                    {item.type}
                </span>
            )
        },
        {
            header: "Tags",
            accessor: "tags",
            sortable: false,
            render: (item) => (
                <div className="flex gap-1 flex-wrap">
                    {item.tags.map((tag, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600 border border-gray-200 flex items-center">
                            <Tag className="w-3 h-3 mr-1" />
                            {tag}
                        </span>
                    ))}
                </div>
            )
        }
    ];

    const filters = [
        {
            key: "type",
            label: "Type",
            options: [
                { label: "Company", value: "Company" },
                { label: "Product", value: "Product" },
                { label: "Industry", value: "Industry" },
            ]
        }
    ];

    return (
        <div>
            <DataTable
                title="Company News"
                description="Manage announcements and press releases"
                data={news}
                columns={columns}
                searchKeys={["title", "description"]}
                filters={filters}
                primaryAction={{
                    label: "Add News",
                    icon: Plus,
                    onClick: () => openModal()
                }}
                actions={(item) => (
                    <>
                        <button
                            onClick={() => openModal(item)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4 p-1 hover:bg-indigo-50 rounded"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(item)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Delete News"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </>
                )}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={currentNews ? "Edit News" : "Add News"}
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
                        <label className="block text-sm font-medium text-gray-700">Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        >
                            <option value="Company">Company</option>
                            <option value="Product">Product</option>
                            <option value="Industry">Industry</option>
                        </select>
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
                        <label className="block text-sm font-medium text-gray-700">Tags (Comma separated)</label>
                        <input
                            type="text"
                            name="tags"
                            value={formData.tags}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Icon Type</label>
                        <select
                            name="iconType"
                            value={formData.iconType}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        >
                            <option value="Megaphone">Megaphone</option>
                            <option value="TrendingUp">TrendingUp</option>
                            <option value="Award">Award</option>
                            <option value="Globe">Globe</option>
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
                            {currentNews ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </Modal>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete News Item"
                message={`Are you sure you want to delete "${newsToDelete?.title}"? This action cannot be undone.`}
            />
        </div>
    );
}

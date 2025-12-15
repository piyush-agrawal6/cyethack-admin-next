"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Plus, Trash2, Edit, Star, Quote } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import DataTable from "@/components/DataTable";

export default function ReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentReview, setCurrentReview] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        title: "",
        stars: 5,
        quote: "",
        companyLogo: "",
    });

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [reviewToDelete, setReviewToDelete] = useState(null);

    const fetchReviews = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/reviews`);
            setReviews(data);
        } catch (error) {
            console.error("Failed to fetch reviews", error);
            toast.error("Failed to fetch reviews");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const openModal = (review = null) => {
        if (review) {
            setCurrentReview(review);
            setFormData({
                name: review.name,
                title: review.title,
                stars: review.stars,
                quote: review.quote,
                companyLogo: review.companyLogo || "",
            });
        } else {
            setCurrentReview(null);
            setFormData({
                name: "",
                title: "",
                stars: 5,
                quote: "",
                companyLogo: "",
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentReview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const config = {
            headers: {
                Authorization: `Bearer ${user.token}`,
            },
        };

        try {
            if (currentReview) {
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/reviews/${currentReview._id}`,
                    formData,
                    config
                );
                toast.success("Review updated successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/reviews`,
                    formData,
                    config
                );
                toast.success("Review created successfully");
            }
            fetchReviews();
            closeModal();
        } catch (error) {
            console.error("Failed to save review", error);
            toast.error(error.response?.data?.message || "Failed to save review");
        }
    };

    const handleDeleteClick = (review) => {
        setReviewToDelete(review);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!reviewToDelete) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/reviews/${reviewToDelete._id}`, config);
            toast.success("Review deleted successfully");
            fetchReviews(); // Re-fetch reviews to update the list
            setDeleteModalOpen(false);
            setReviewToDelete(null);
        } catch (error) {
            console.error("Failed to delete review", error);
            toast.error("Failed to delete review");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "Customer",
            accessor: "name",
            sortable: true,
            render: (review) => (
                <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                        {review.name.charAt(0)}
                    </div>
                    <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{review.name}</div>
                        <div className="text-xs text-gray-500">{review.title}</div>
                    </div>
                </div>
            )
        },
        {
            header: "Rating",
            accessor: "stars",
            sortable: true,
            render: (review) => (
                <div className="flex items-center">
                    <span className="text-sm font-bold text-gray-900 mr-2">{review.stars}</span>
                    <div className="flex">
                        {[...Array(5)].map((_, i) => (
                            <Star
                                key={i}
                                className={`w-4 h-4 ${i < review.stars ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                            />
                        ))}
                    </div>
                </div>
            )
        },
        {
            header: "Quote",
            accessor: "quote",
            sortable: true,
            render: (review) => (
                <div className="flex items-start">
                    <Quote className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0 mt-1" />
                    <p className="text-sm text-gray-500 line-clamp-2 italic">"{review.quote}"</p>
                </div>
            )
        }
    ];

    const filters = [
        {
            key: "stars",
            label: "Rating",
            options: [
                { label: "5 Stars", value: "5" },
                { label: "4 Stars", value: "4" },
                { label: "3 Stars", value: "3" },
                { label: "2 Stars", value: "2" },
                { label: "1 Star", value: "1" },
            ]
        }
    ];

    return (
        <div>
            <DataTable
                title="Customer Reviews"
                description="Manage testimonials and feedback"
                data={reviews}
                columns={columns}
                searchKeys={["name", "title", "quote"]}
                filters={filters}
                primaryAction={{
                    label: "Add Review",
                    icon: Plus,
                    onClick: () => openModal()
                }}
                actions={(review) => (
                    <>
                        <button
                            onClick={() => openModal(review)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4 p-1 hover:bg-indigo-50 rounded"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(review)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Delete Review"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </>
                )}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={currentReview ? "Edit Review" : "Add Review"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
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
                        <label className="block text-sm font-medium text-gray-700">Stars (1-5)</label>
                        <input
                            type="number"
                            name="stars"
                            min="1"
                            max="5"
                            value={formData.stars}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Quote</label>
                        <textarea
                            name="quote"
                            value={formData.quote}
                            onChange={handleInputChange}
                            rows="4"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Company Logo URL (Optional)</label>
                        <input
                            type="text"
                            name="companyLogo"
                            value={formData.companyLogo}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        />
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
                            {currentReview ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </Modal>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Review"
                message={`Are you sure you want to delete the review by "${reviewToDelete?.name}"? This action cannot be undone.`}
            />
        </div>
    );
}

"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Plus, Edit, Trash2, HelpCircle } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import DataTable from "@/components/DataTable";

export default function FAQsPage() {
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentFaq, setCurrentFaq] = useState(null);
    const [formData, setFormData] = useState({
        question: "",
        answer: "",
    });

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [faqToDelete, setFaqToDelete] = useState(null);

    const fetchFaqs = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/faqs`);
            setFaqs(data);
        } catch (error) {
            console.error("Failed to fetch FAQs", error);
            toast.error("Failed to fetch FAQs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFaqs();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const openModal = (faq = null) => {
        if (faq) {
            setCurrentFaq(faq);
            setFormData({
                question: faq.question,
                answer: faq.answer,
            });
        } else {
            setCurrentFaq(null);
            setFormData({
                question: "",
                answer: "",
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentFaq(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const config = {
            headers: {
                Authorization: `Bearer ${user.token}`,
            },
        };

        try {
            if (currentFaq) {
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/faqs/${currentFaq._id}`,
                    formData,
                    config
                );
                toast.success("FAQ updated successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/faqs`,
                    formData,
                    config
                );
                toast.success("FAQ created successfully");
            }
            fetchFaqs();
            closeModal();
        } catch (error) {
            console.error("Failed to save FAQ", error);
            toast.error(error.response?.data?.message || "Failed to save FAQ");
        }
    };

    const handleDeleteClick = (faq) => {
        setFaqToDelete(faq);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!faqToDelete) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/faqs/${faqToDelete._id}`, config);
            setFaqs(faqs.filter((f) => f._id !== faqToDelete._id));
            toast.success("FAQ deleted successfully");
            setDeleteModalOpen(false);
            setFaqToDelete(null);
        } catch (error) {
            console.error("Failed to delete FAQ", error);
            toast.error("Failed to delete FAQ");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "Question",
            accessor: "question",
            sortable: true,
            render: (faq) => (
                <div className="flex items-start">
                    <HelpCircle className="w-5 h-5 text-indigo-500 mr-3 flex-shrink-0 mt-0.5" />
                    <div className="text-sm font-medium text-gray-900">{faq.question}</div>
                </div>
            )
        },
        {
            header: "Answer",
            accessor: "answer",
            sortable: true,
            render: (faq) => (
                <div className="text-sm text-gray-500 line-clamp-2">{faq.answer}</div>
            )
        }
    ];

    return (
        <div>
            <DataTable
                title="Frequently Asked Questions"
                description="Manage FAQs for the support page"
                data={faqs}
                columns={columns}
                searchKeys={["question", "answer"]}
                primaryAction={{
                    label: "Add FAQ",
                    icon: Plus,
                    onClick: () => openModal()
                }}
                actions={(faq) => (
                    <>
                        <button
                            onClick={() => openModal(faq)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4 p-1 hover:bg-indigo-50 rounded"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(faq)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Delete FAQ"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </>
                )}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={currentFaq ? "Edit FAQ" : "Add FAQ"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Question</label>
                        <input
                            type="text"
                            name="question"
                            value={formData.question}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Answer</label>
                        <textarea
                            name="answer"
                            value={formData.answer}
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
                            {currentFaq ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </Modal>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete FAQ"
                message="Are you sure you want to delete this FAQ? This action cannot be undone."
            />
        </div>
    );
}

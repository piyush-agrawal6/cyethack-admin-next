"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Plus, Edit, Trash2, Check, Star } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import DataTable from "@/components/DataTable";

export default function PricingPage() {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPlan, setCurrentPlan] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        price: "",
        features: "",
        isPopular: false,
        buttonText: "Get Started",
        description: "",
        planType: "Services", // "Services" or "CyeNet"
    });

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [planToDelete, setPlanToDelete] = useState(null);

    const fetchPlans = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/pricing`);
            setPlans(data);
        } catch (error) {
            console.error("Failed to fetch pricing plans", error);
            toast.error("Failed to fetch pricing plans");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const openModal = (plan = null) => {
        if (plan) {
            setCurrentPlan(plan);
            setFormData({
                title: plan.title,
                price: plan.price,
                features: plan.features.join("\n"),
                isPopular: plan.isPopular,
                buttonText: plan.buttonText || "Get Started",
                description: plan.description || "",
                planType: plan.planType || "Services",
            });
        } else {
            setCurrentPlan(null);
            setFormData({
                title: "",
                price: "",
                features: "",
                isPopular: false,
                buttonText: "Get Started",
                description: "",
                planType: "Services",
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentPlan(null);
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
            if (currentPlan) {
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/pricing/${currentPlan._id}`,
                    apiData,
                    config
                );
                toast.success("Plan updated successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/pricing`,
                    apiData,
                    config
                );
                toast.success("Plan created successfully");
            }
            fetchPlans();
            closeModal();
        } catch (error) {
            console.error("Failed to save plan", error);
            toast.error(error.response?.data?.message || "Failed to save plan");
        }
    };

    const handleDeleteClick = (plan) => {
        setPlanToDelete(plan);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!planToDelete) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/pricing/${planToDelete._id}`, config);
            setPlans(plans.filter((p) => p._id !== planToDelete._id));
            toast.success("Plan deleted successfully");
            setDeleteModalOpen(false);
            setPlanToDelete(null);
        } catch (error) {
            console.error("Failed to delete plan", error);
            toast.error("Failed to delete plan");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "Plan Details",
            accessor: "title",
            sortable: true,
            render: (plan) => (
                <div>
                    <div className="text-sm font-medium text-gray-900">{plan.title}</div>
                    <div className="text-xs text-gray-500">{plan.description}</div>
                </div>
            )
        },
        {
            header: "Price",
            accessor: "price",
            sortable: true,
            render: (plan) => (
                <div className="text-sm font-bold text-gray-900">{plan.price}</div>
            )
        },
        {
            header: "Type",
            accessor: "planType",
            sortable: true,
            render: (plan) => (
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${plan.planType === 'CyeNet' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                    {plan.planType || 'Services'}
                </span>
            )
        },
        {
            header: "Features",
            accessor: "features",
            sortable: false,
            render: (plan) => (
                <div className="text-sm text-gray-500">
                    {plan.features.length} features included
                </div>
            )
        },
        {
            header: "Popular",
            accessor: "isPopular",
            sortable: true,
            render: (plan) => (
                plan.isPopular ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                        <Star className="w-3 h-3 mr-1 fill-current" />
                        Popular
                    </span>
                ) : (
                    <span className="text-xs text-gray-400">-</span>
                )
            )
        }
    ];

    const filters = [
        {
            key: "planType",
            label: "Type",
            options: [
                { label: "Services", value: "Services" },
                { label: "CyeNet", value: "CyeNet" },
            ]
        },
        {
            key: "isPopular",
            label: "Popular",
            options: [
                { label: "Yes", value: "true" },
                { label: "No", value: "false" },
            ]
        }
    ];

    return (
        <div>
            <DataTable
                title="Pricing Plans"
                description="Manage subscription packages and pricing"
                data={plans}
                columns={columns}
                searchKeys={["title", "description", "price"]}
                filters={filters}
                primaryAction={{
                    label: "Add Plan",
                    icon: Plus,
                    onClick: () => openModal()
                }}
                actions={(plan) => (
                    <>
                        <button
                            onClick={() => openModal(plan)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4 p-1 hover:bg-indigo-50 rounded"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(plan)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Delete Plan"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </>
                )}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={currentPlan ? "Edit Plan" : "Add Plan"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Plan Title</label>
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
                        <label className="block text-sm font-medium text-gray-700">Price (e.g., $29/mo)</label>
                        <input
                            type="text"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Plan Type</label>
                        <select
                            name="planType"
                            value={formData.planType}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        >
                            <option value="Services">Services</option>
                            <option value="CyeNet">CyeNet</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="2"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Features (One per line)</label>
                        <textarea
                            name="features"
                            value={formData.features}
                            onChange={handleInputChange}
                            rows="5"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Button Text</label>
                        <input
                            type="text"
                            name="buttonText"
                            value={formData.buttonText}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        />
                    </div>
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            name="isPopular"
                            checked={formData.isPopular}
                            onChange={handleInputChange}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <label className="ml-2 block text-sm text-gray-900">Mark as Popular</label>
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
                            {currentPlan ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </Modal>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Plan"
                message={`Are you sure you want to delete the "${planToDelete?.title}" plan? This action cannot be undone.`}
            />
        </div>
    );
}

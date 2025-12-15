
"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Plus, Edit2, Trash2, Key } from "lucide-react";
import Modal from "@/components/Modal";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import DataTable from "@/components/DataTable";

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user: currentUser } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        isAdmin: false,
    });

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [passwordErrors, setPasswordErrors] = useState([]);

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
        if (formData.password) {
            setPasswordErrors(validatePassword(formData.password));
        } else {
            setPasswordErrors([]);
        }
    }, [formData.password]);

    const fetchUsers = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token} `,
                },
            };
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/users`, config);
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users", error);
            toast.error("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const openModal = (userToEdit = null) => {
        if (userToEdit) {
            setEditingUser(userToEdit);
            setFormData({
                name: userToEdit.name,
                email: userToEdit.email,
                password: "", // Don't show existing password
                isAdmin: userToEdit.isAdmin,
            });
        } else {
            setEditingUser(null);
            setFormData({
                name: "",
                email: "",
                password: "",
                isAdmin: false,
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
        setPasswordErrors([]); // Clear password errors on close
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if ((!editingUser && formData.password) || (editingUser && formData.password)) {
            const errors = validatePassword(formData.password);
            if (errors.length > 0) {
                toast.error("Password does not meet requirements");
                return;
            }
        }

        const config = {
            headers: {
                Authorization: `Bearer ${currentUser.token}`,
            },
        };

        try {
            if (editingUser) {
                // Only send password if it's being changed
                const updateData = { ...formData };
                if (!updateData.password) delete updateData.password;

                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/users/${editingUser._id}`,
                    updateData,
                    config
                );
                toast.success("User updated successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_ENDPOINT}/users`,
                    formData,
                    config
                );
                toast.success("User created successfully");
            }
            fetchUsers();
            closeModal();
        } catch (error) {
            console.error("Failed to save user", error);
            toast.error(error.response?.data?.message || "Failed to save user");
        }
    };

    const handleDeleteClick = (user) => {
        if (user._id === currentUser._id) {
            toast.error("You cannot delete your own account");
            return;
        }
        setUserToDelete(user);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!userToDelete) return;

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.delete(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/users/${userToDelete._id}`, config);
            setUsers(users.filter((u) => u._id !== userToDelete._id));
            toast.success("User deleted successfully");
            setDeleteModalOpen(false);
            setUserToDelete(null);
        } catch (error) {
            console.error("Failed to delete user", error);
            toast.error("Failed to delete user");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    const columns = [
        {
            header: "User",
            accessor: "name",
            sortable: true,
            render: (user) => (
                <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                    </div>
                </div>
            )
        },
        {
            header: "Role",
            accessor: "isAdmin",
            sortable: true,
            render: (user) => (
                user.isAdmin ? (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Admin
                    </span>
                ) : (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                        User
                    </span>
                )
            )
        },
        {
            header: "Email",
            accessor: "email",
            sortable: true,
        }
    ];

    const filters = [
        {
            key: "isAdmin",
            label: "Role",
            options: [
                { label: "Admin", value: "true" },
                { label: "User", value: "false" }
            ]
        }
    ];

    return (
        <div>
            <DataTable
                title="System Users"
                description="Manage admin access and permissions"
                data={users}
                columns={columns}
                searchKeys={["name", "email"]}
                filters={filters}
                primaryAction={{
                    label: "Add User",
                    icon: Plus,
                    onClick: () => openModal()
                }}
                actions={(user) => (
                    <>
                        <button
                            onClick={() => openModal(user)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4 p-1 hover:bg-indigo-50 rounded"
                            title="Edit User"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(user)}
                            className={`p-1 rounded ${user._id === currentUser._id
                                ? "text-gray-400 cursor-not-allowed"
                                : "text-red-600 hover:text-red-900 hover:bg-red-50"
                                }`}
                            disabled={user._id === currentUser._id}
                            title={user._id === currentUser._id ? "Cannot delete yourself" : "Delete User"}
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </>
                )}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={editingUser ? "Edit User" : "Add New User"}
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
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            {editingUser ? "New Password (leave blank to keep current)" : "Password"}
                        </label>
                        <div className="relative">
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                                required={!editingUser}
                                minLength={6}
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <Key className="h-4 w-4 text-gray-400" />
                            </div>
                        </div>
                    </div>
                    {formData.password && (
                        <div className="mt-2 text-xs">
                            <p className="font-medium text-gray-700 mb-1">Password Requirements:</p>
                            <ul className="space-y-1">
                                <li className={formData.password.length >= 8 ? "text-green-600" : "text-red-500"}>
                                    • At least 8 characters
                                </li>
                                <li className={/[A-Z]/.test(formData.password) ? "text-green-600" : "text-red-500"}>
                                    • At least one uppercase letter
                                </li>
                                <li className={/[a-z]/.test(formData.password) ? "text-green-600" : "text-red-500"}>
                                    • At least one lowercase letter
                                </li>
                                <li className={/\d/.test(formData.password) ? "text-green-600" : "text-red-500"}>
                                    • At least one number
                                </li>
                                <li className={/[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? "text-green-600" : "text-red-500"}>
                                    • At least one special character
                                </li>
                            </ul>
                        </div>
                    )}

                    <div className="flex items-center">
                        <input
                            id="isAdmin"
                            name="isAdmin"
                            type="checkbox"
                            checked={formData.isAdmin}
                            onChange={handleInputChange}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <label htmlFor="isAdmin" className="ml-2 block text-sm text-gray-900">
                            Is Admin?
                        </label>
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
                            {editingUser ? "Update User" : "Create User"}
                        </button>
                    </div>
                </form>
            </Modal>
            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete User"
                message={`Are you sure you want to delete "${userToDelete?.name}"? This action cannot be undone.`}
            />
        </div>
    );
}


import { Auth } from "@/lib/auth";


const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const Api = {
    // Register new user
    register: async (userData) => {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed");
        }

        return data;
    },

    // Login existing user
    login: async (loginData) => {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(loginData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        return data;
    },



    createLostItem: async (formData) => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/items/lost`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to submit lost item");
        }

        return data;
    },


    createFoundItem: async (formData) => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/items/found`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to submit found item"
            );
        }

        return data;
    },


    getMyDashboard: async () => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/items/dashboard`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load dashboard");
        }

        return data;
    },

    async markItemRecovered(itemId) {
        const token = Auth.getToken();

        const response = await fetch(
            `${API_URL}/api/items/${itemId}/recovered`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update item");
        }

        return data;
    },

    // Get individual item details
    getItemById: async (itemId) => {
        const token = Auth.getToken();

        const response = await fetch(
            `${API_URL}/api/items/${itemId}`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load item details");
        }

        return data;
    },

    // Submit a claim for an item
    createClaim: async (itemId, description) => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/claims/${itemId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ description }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to submit claim");
        }

        return data;
    },

    // Get claims received on my reported items
    getReceivedClaims: async () => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/claims/received`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load received claims");
        }

        return data;
    },

    // Approve or reject a claim
    updateClaimStatus: async (claimId, status) => {
        const token = Auth.getToken();

        const response = await fetch(
            `${API_URL}/api/claims/${claimId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update claim");
        }

        return data;
    },


    // Get all items reported by the logged-in user
    getMyItems: async () => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/items/my-items`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load your items");
        }

        return data;
    },

    updateItem: async (itemId, formData) => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/items/${itemId}`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update item");
        }

        return data;
    },

    deleteItem: async (itemId) => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/items/${itemId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete item");
        }

        return data;
    },

    getMyClaims: async () => {
        const token = Auth.getToken();

        const response = await fetch(`${API_URL}/api/claims/my-claims`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load your claims");
        }

        return data;
    },

    getBrowseItems: async (filters = {}) => {
        const params = new URLSearchParams();

        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                params.append(key, value);
            }
        });

        const response = await fetch(
            `${API_URL}/api/items/browse?${params.toString()}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load items");
        }

        return data;
    },

    getPotentialMatches: async (itemId) => {
        const token = Auth.getToken();

        const response = await fetch(
            `${API_URL}/api/items/${itemId}/matches`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to find matching items"
            );
        }

        return data;
    },


    createFoundNotification: async (itemId, message) => {
        const token = Auth.getToken();

        const response = await fetch(
            `${API_URL}/api/found-notifications/${itemId}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ message }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to notify the owner");
        }

        return data;
    },

    getReceivedFoundNotifications: async () => {
        const token = Auth.getToken();

        const response = await fetch(
            `${API_URL}/api/found-notifications/received`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load found notifications");
        }

        return data;
    },

    updateFoundNotificationStatus: async (notificationId, status) => {
        const token = Auth.getToken();

        const response = await fetch(
            `${API_URL}/api/found-notifications/${notificationId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update notification");
        }

        return data;
    },


};
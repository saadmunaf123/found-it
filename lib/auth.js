export const Auth = {
    setSession: (token, user) => {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        window.dispatchEvent(new Event("authChanged"));
    },

    getToken: () => {
        if (typeof window === "undefined") return null;
        return localStorage.getItem("token");
    },

    getUser: () => {
        if (typeof window === "undefined") return null;

        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    },

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.dispatchEvent(new Event("authChanged"));
    },
};
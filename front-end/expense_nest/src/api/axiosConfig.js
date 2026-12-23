import axios from "axios";

// Your Spring Boot backend's base URL. Update the port if different.
const BASE_URL = "http://localhost:8080";

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});


//  Attach JWT token automatically to every request, if present.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("expense_nest_token");
    if(token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if(error.response && error.response.status === 401) {
            localStorage.removeItem("expense_nest_token");
            localStorage.removeItem("expense_nest_customer");
            window.location.reload();
        }
        return Promise.reject(error);
    }
);

export default api;

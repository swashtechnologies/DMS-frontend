import axios from "axios";
import { BASE_API_URL } from "./AppConfig";

const baseURL = BASE_API_URL || "http://localhost:3000/api/v1"; // Fallback for BASE_URL

const axiosAPI = axios.create({ baseURL });

// Automatically add the token to headers if available
axiosAPI.interceptors.request.use(
    (config) => {
        if (typeof window !== "undefined") { // Prevents errors in SSR environments
            const token = localStorage.getItem("token");
            if (token) {
                config.headers["Authorization"] = `Bearer ${token}`; // Use Bearer prefix
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

const apiRequest = async (method, url, requestData = {}, headers = {}) => {
    try {
        const response = await axiosAPI({
            method,
            url,
            ...(method.toLowerCase() === "get" ? { params: requestData } : { data: requestData }), // Use params for GET
            headers,
        });

        return response.data; // Directly return the data
    } catch (error) {
        console.error("API Error:", {
            method,
            url,
            requestData,
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
        });

        const errorMessage = error.response?.data?.message || error.message || "An error occurred";
        return Promise.reject(new Error(errorMessage));
    }
};

// API Methods
const get = (url, requestData = {}, headers = {}) => apiRequest("get", url, requestData, headers);
const post = (url, requestData = {}, headers = {}) => apiRequest("post", url, requestData, headers);
const put = (url, requestData = {}, headers = {}) => apiRequest("put", url, requestData, headers);
const del = (url, requestData = {}, headers = {}) => apiRequest("delete", url, requestData, headers);
const patch = (url, requestData = {}, headers = {}) => apiRequest("patch", url, requestData, headers);

const API = { get, post, put, delete: del, patch };

export default API;

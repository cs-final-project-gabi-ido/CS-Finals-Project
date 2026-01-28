import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''


export const fetchAllTaggers = async () => {
    try {
        const { data } = await axios.get(`${API_BASE}/taggers/`);
        return data;
    } catch (error) {
        console.error("Error fetching taggers:", error);
        throw error;
    }
};

export const fetchAllTags = async () => {
    try {
        const { data } = await axios.get(`${API_BASE}/tags/`);
        return data;
    } catch (error) {
        console.error("Error fetching tags:", error);
        throw error;
    }
};

export const fetchTagsLogs = async () => {
    try {
        const { data } = await axios.get(`${API_BASE}/logs/tagsLogs`);
        return data;
    } catch (error) {
        console.error("Error fetching tag logs:", error);
        throw error;
    }
}

export const createTagLog = async (tagData) => {
    try {
        const { data } = await axios.post(`${API_BASE}/logs/tagsLogs`, tagData);
        return data;
    } catch (error) {
        console.error("Error creating tag log:", error);
        throw error;
    }
}

export const createExpertReviewLogs = async (reviewData) => {
    try {
        const { data } = await axios.post(`${API_BASE}/logs/expertReviews`, reviewData);
        return data;
    } catch (error) {
        console.error("Error creating expert review log:", error);
        throw error;
    }
}
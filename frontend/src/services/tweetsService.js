import axios from 'axios';
const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export const fetchAllTweets = async () => {
    try {
        const {data } = await axios.get(`${API_BASE}/tweets/`);
        return data;
    } catch (error) {
        console.error("Error fetching tweets:", error);
        throw error;
    }
};

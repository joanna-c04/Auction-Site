// Uses environment variable if available, otherwise defaults to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default API_BASE_URL;

console.log("Loaded API Base URL:", import.meta.env.VITE_API_BASE_URL);


import axios from 'axios';
import { attachAxiosSecurityInterceptors } from './utils/security';

const axiosInstance = axios.create({
    baseURL: process.env.REACT_APP_BASE_URL,  // Using the environment variable here
    headers: {
      "Content-Type": "application/json",
    },
  });

attachAxiosSecurityInterceptors(axiosInstance);
  
  // Example function for API request (like login)
  const login = async (credentials) => {
    try {
      const response = await axiosInstance.post("/login", credentials);
      console.log("Login response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };
  export default axiosInstance;
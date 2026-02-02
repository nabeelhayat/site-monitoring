import axios from "axios";
import type {
  Site,
  LoadCurrentDataPoint,
  PowerSourceDataPoint,
  ApiResponse,
} from "../types";

const API_BASE_URL = process.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  },
);

export const apiService = {
  // Site endpoints
  async getSites(): Promise<Site[]> {
    const response = await api.get<ApiResponse<Site[]>>("/sites");
    return response.data.data;
  },

  async getSiteById(siteId: string): Promise<Site> {
    const response = await api.get<ApiResponse<Site>>(`/sites/${siteId}`);
    return response.data.data;
  },

  // Power data endpoints
  async getLoadCurrent(
    siteId: string,
    startDate: string,
    endDate: string,
    detectAnomalies: boolean = true,
  ): Promise<ApiResponse<LoadCurrentDataPoint[]>> {
    const response = await api.get<ApiResponse<LoadCurrentDataPoint[]>>(
      `/sites/${siteId}/load-current`,
      {
        params: {
          start_date: startDate,
          end_date: endDate,
          detect_anomalies: detectAnomalies,
        },
      },
    );
    return response.data;
  },

  async getPowerSources(
    siteId: string,
    startDate: string,
    endDate: string,
  ): Promise<PowerSourceDataPoint[]> {
    const response = await api.get<ApiResponse<PowerSourceDataPoint[]>>(
      `/sites/${siteId}/power-sources`,
      {
        params: {
          start_date: startDate,
          end_date: endDate,
        },
      },
    );
    return response.data.data;
  },

  // Export endpoints
  async exportLoadCurrent(
    siteId: string,
    startDate: string,
    endDate: string,
  ): Promise<Blob> {
    const response = await api.get("/export/load-current", {
      params: {
        site_id: siteId,
        start_date: startDate,
        end_date: endDate,
      },
      responseType: "blob",
    });
    return response.data;
  },

  async exportPowerSources(
    siteId: string,
    startDate: string,
    endDate: string,
  ): Promise<Blob> {
    const response = await api.get("/export/power-sources", {
      params: {
        site_id: siteId,
        start_date: startDate,
        end_date: endDate,
      },
      responseType: "blob",
    });
    return response.data;
  },
};

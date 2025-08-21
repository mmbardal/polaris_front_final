// src/services/api.ts
import axios from 'axios';
// Use `import type` for types to satisfy the 'verbatimModuleSyntax' rule.
import type { AxiosResponse } from 'axios';
import type {
  GetDashboardStatsPayload,
  GetMapDataPayload,
  GetLogsPayload,
  CreateTestConfigPayload,
  UpdateTestConfigPayload,
  DeleteTestConfigPayload,
  ApiResponse,
  DashboardStatsData,
  MapData,
  LogsData,
  CreateTestConfigData,
  TestConfig
} from '../types';

const apiClient = axios.create({
  baseURL: '/api/v1/panel', // Your backend server address
  headers: {
    'Content-Type': 'application/json',
  },
});

// Define the expected response structure for registration
interface RegisterResponse {
  code: number;
  desc: string;
  data: {
    result: {
      userId: string;
      message: string;
    }
  }
}
// Use a response interceptor to handle the new API structure globally.
// This will automatically extract the nested 'data' object from successful responses.
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<any>>) => {
    // Check if the response is successful (code: 0) and has the expected wrapper
    if (response.data && response.data.code === 0 && 'data' in response.data) {
      // Modify the response object to replace its data with the nested 'data' property
      response.data = response.data.data;
      return response;
    }
    // If the structure is different, or code is not 0, pass it along.
    // You could add more robust error handling here.
    return response;
  },
  (error) => {
    // Handle network errors or other issues
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);


// --- API Functions ---
// Note: The function signatures now return the unwrapped data types.
// The components will receive this unwrapped data directly.

export const getDashboardStats = (payload: GetDashboardStatsPayload) => {
  return apiClient.post<DashboardStatsData>('/dashboardStats', payload);
};

export const getMapData = (payload: GetMapDataPayload) => {
  return apiClient.post<MapData>('/mapData', payload);
};

export const getLogsTable = (payload: GetLogsPayload) => {
  return apiClient.post<LogsData>('/logsTable', payload);
};

export const createTestConfig = (payload: CreateTestConfigPayload) => {
  return apiClient.post<CreateTestConfigData>('/createTestConfig', payload);
};

export const updateTestConfig = (payload: UpdateTestConfigPayload) => {
  return apiClient.post('/updateTestConfig', payload);
};

export const deleteTestConfig = (payload: DeleteTestConfigPayload) => {
  return apiClient.post('/deleteTestConfig', payload);
};
// Function to handle login
interface LoginResponse {
  token: string;
  accessLevel: 'admin' | 'viewer';
}

// Update the login function to expect the new response structure
export const login = (credentials: { username: string; password: string }): Promise<{ data: LoginResponse }> => {
  return apiClient.post('/auth/login', credentials);
};

// ADD THIS FUNCTION to handle registration
export const register = (credentials: { username: string; password: string , accessLevel: 'admin' | 'viewer'; }): Promise<{ data: RegisterResponse }> => {
  return apiClient.post('/auth/register', credentials);
};

export const getTestConfigs = () => {
  // Add the new endpoint to fetch all configs
  return apiClient.post<{ data: { result: TestConfig[] } }>('/getTestConfigs', {});
};



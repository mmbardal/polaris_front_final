// src/types.ts

/**
 * A generic wrapper for all successful API responses.
 */
export interface ApiResponse<T> {
  code: number;
  desc: string;
  data: T;
}

/**
 * Updated NetworkLog structure to match the new response format.
 * Note: `id` is now a string, and new fields have been added.
 */
export interface NetworkLog {
  id: number; // Changed from string to number to match DB
  device_id: number;
  timestamp: string; // Keep as string, will be parsed from JSON
  latitude: number | null;
  longitude: number | null;
  network_type: 'LTE' | 'WCDMA' | 'GSM' | null;
  plmn_id: string | null;
  tac: number | null;
  cell_id: number | null;
  
  // LTE specific
  rsrp: number | null;
  rsrq: number | null;

  // 3G specific
  rscp: number | null;
  ecno: number | null;

  // 2G specific
  rxlev: number | null;

  // All types
  arfcn: number | null;
  band: string | null;
}

export interface TestConfig {
  id: number;
  test_type: 'PING' | 'HTTP_DOWNLOAD' | 'HTTP_UPLOAD' | 'DNS' | 'SMS';
  target: string;
  interval_seconds: number;
  is_enabled: 0 | 1;
}


// --- Request Payloads (These remain the same) ---

export interface DateFilterPayload {
  startDate?: number;
  endDate?: number;
}

export type GetDashboardStatsPayload = DateFilterPayload;

export interface GetMapDataPayload extends DateFilterPayload {
  networkType?: 'LTE' | 'WCDMA' | 'GSM';
}

export interface GetLogsPayload extends DateFilterPayload {
  offset: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateTestConfigPayload {
  testType: 'PING' | 'HTTP_DOWNLOAD' | 'HTTP_UPLOAD' | 'DNS' | 'SMS';
  target: string;
  intervalSeconds: number;
  isEnabled?: boolean;
}

export interface UpdateTestConfigPayload {
  configId: number;
  testType?: 'PING' | 'HTTP_DOWNLOAD' | 'HTTP_UPLOAD' | 'DNS' | 'SMS';
  target?: string;
  intervalSeconds?: number;
  isEnabled?: boolean;
}

export interface DeleteTestConfigPayload {
  configId: number;
}


// --- API Response Data Payloads (The actual data inside the `data` property) ---

export interface DashboardStatsData {
  totalLogs: number;
  averageRsrp: number;
  averageRsrq: number;
}

export type MapData = NetworkLog[];

export interface LogsData {
  totalItems: number;
  result: NetworkLog[];
}

export interface CreateTestConfigData {
  id: number;
}


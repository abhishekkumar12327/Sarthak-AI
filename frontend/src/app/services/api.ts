import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

// ──── Response Types ────

export interface Office {
  lat: number;
  lng: number;
  name: string;
  type: string;
  address?: string;
  osmUrl?: string;
}

export interface DocGuidanceEntry {
  raw_info: string;
  message: string;
  apply_online?: {
    website: string;
    steps: string[];
  };
  apply_offline?: {
    go_to: string;
    office_type: string;
    carry_documents: string[];
    fees: string;
    time_taken: string;
  };
  needed_for_schemes?: string[];
  helpline?: string;
}

export interface SchemeInfo {
  name: string;
  reason: string;
  required_docs: string[];
  missing_docs: string[];
  apply_online?: string;
  apply_offline?: string;
  apply_steps?: {
    online: string[];
    offline: string[];
  };
}

export interface QueryResponse {
  eligible_schemes: SchemeInfo[];
  doc_guidance: Record<string, DocGuidanceEntry>;
  final_response: string;
  language: string;
}

export interface QueryParams {
  message: string;
  language: string;
  farmer_docs_available: string[];
  signal?: AbortSignal;
}

// ──── Endpoint 1: POST /query ────
// Farmer gives statement → full LangGraph pipeline → 3-section result

export const sendQuery = async (params: QueryParams): Promise<QueryResponse> => {
  try {
    const response = await axios.post<QueryResponse>(`${API_BASE_URL}/query`, {
      message: params.message,
      language: params.language,
      farmer_docs_available: params.farmer_docs_available,
    }, {
      signal: params.signal
    });
    return response.data;
  } catch (error) {
    console.error('Error in sendQuery API:', error);
    throw error;
  }
};

// ──── Endpoint 2: GET /documents ────
// Returns FULL document data for the Documents Guide page

export interface DocumentFullInfo {
  name: string;
  needed_for_schemes: string[];
  apply_online?: {
    website: string;
    steps: string[];
  };
  apply_offline?: {
    go_to: string;
    office_type: string;
    carry_documents: string[];
    fees: string;
    time_taken: string;
  };
  helpline: string;
}

export const getAllDocuments = async (): Promise<{documents: DocumentFullInfo[], total_documents: number}> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/documents`);
    return response.data;
  } catch (error) {
    console.error('Error in getAllDocuments API:', error);
    return { documents: [], total_documents: 0 };
  }
};

// ──── Endpoint 3: GET /health ────

export const healthCheck = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    return response.data;
  } catch (error) {
    console.error('Error in healthCheck API:', error);
    return { status: 'error', message: 'Backend unreachable' };
  }
};

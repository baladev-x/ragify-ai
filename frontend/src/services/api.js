
import axios from "axios";

const TOKEN_KEY = "ragify_access_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://ragify-ai-backend-cwb7.onrender.com",
  timeout: 120000,
});

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Authentication APIs
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await api.post("/auth/login", userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// Document APIs
export const uploadPDF = async (formData, onUploadProgress) => {
  const response = await api.post("/upload", formData, {
    onUploadProgress,
  });

  return response.data;
};

export const getDocuments = async () => {
  const response = await api.get("/documents");
  return response.data;
};

export const deleteDocument = async (documentId) => {
  const response = await api.delete(`/documents/${documentId}`);
  return response.data;
};

// Chat API
export const sendMessage = async (
  question,
  signal,
  documentIds = undefined
) => {
  const payload = { question };

  if (documentIds !== undefined) {
    payload.document_ids = documentIds;
  }

  const response = await api.post("/chat", payload, {
    signal,
  });

  return response.data;
};

// Evaluation APIs
export const getEvaluationSummary = async () => {
  const response = await api.get("/evaluation/summary");
  return response.data;
};

export const getEvaluationHistory = async () => {
  const response = await api.get("/evaluation/history");
  return response.data;
};

export const getQuestionEvaluation = async () => {
  const response = await api.get("/evaluation/questions");
  return response.data;
};

export default api;

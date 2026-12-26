
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8001",
  timeout: 120000,
});

// Upload PDF
export const uploadPDF = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/upload", formData);
  return response.data;
};

// Send chat message with cancellation support
export const sendMessage = async (question, signal) => {
  const response = await api.post(
    "/chat",
    { question },
    { signal }
  );

  return response.data;
};

// Latest evaluation summary
export const getEvaluationSummary = async () => {
  const response = await api.get("/evaluation/summary");
  return response.data;
};

// Evaluation history
export const getEvaluationHistory = async () => {
  const response = await api.get("/evaluation/history");
  return response.data;
};

// Question-wise evaluation
export const getQuestionEvaluation = async () => {
  const response = await api.get("/evaluation/questions");
  return response.data;
};

export default api;

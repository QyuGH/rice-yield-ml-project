import { API_BASE_URL } from "@/config/env";

export class ApiError extends Error {
  constructor(message, status = 500, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const apiRequest = async (path, options = {}) => {
  const url = `${API_BASE_URL}${path}`;
  let response;

  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new ApiError("Could not reach the server.", 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errorBody = data?.error || {};
    const message =
      errorBody.message || "Something went wrong on our end. Please try again.";
    const details = Array.isArray(errorBody.details) ? errorBody.details : [];
    throw new ApiError(message, response.status, details);
  }

  return data;
};

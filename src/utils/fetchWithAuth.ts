export function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("authToken");

  if (token) {
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  }

  return {
    "Content-Type": "application/json",
  };
}

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  // Don't add Content-Type header if body is FormData (browser will set it with boundary)
  const isFormData = options.body instanceof FormData;

  const headers: HeadersInit = isFormData
    ? {
        // Only add Authorization header for FormData, let browser handle Content-Type
        ...(localStorage.getItem("authToken") ? { "Authorization": `Bearer ${localStorage.getItem("authToken")}` } : {}),
        ...options.headers,
      }
    : {
        ...getAuthHeaders(),
        ...options.headers,
      };

  return fetch(url, {
    ...options,
    headers,
  });
}

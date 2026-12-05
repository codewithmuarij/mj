export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    let message = "The server could not complete the request.";
    if (contentType.includes("application/json")) {
      const body = await response.json();
      message = body.detail || body.message || message;
    }
    throw new Error(Array.isArray(message) ? message[0]?.msg || "Invalid request." : message);
  }

  if (contentType.includes("application/json")) return response.json();
  return response;
}

export function downloadText(filename, text, mimeType = "text/plain") {
  const blob = new Blob([text], { type: mimeType });
  downloadBlob(filename, blob);
}

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

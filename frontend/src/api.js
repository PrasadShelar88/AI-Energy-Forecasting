const API_BASE = "http://127.0.0.1:8000";

async function handleResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object"
        ? data.detail || data.message || JSON.stringify(data)
        : data;
    throw new Error(message || "Request failed");
  }

  return data;
}

export async function getHealth() {
  const response = await fetch(`${API_BASE}/health`);
  return handleResponse(response);
}

export async function trainModel() {
  const response = await fetch(`${API_BASE}/model/train`, {
    method: "POST"
  });
  return handleResponse(response);
}

export async function getModelInfo() {
  const response = await fetch(`${API_BASE}/model/info`);
  return handleResponse(response);
}

export async function predictSingle(payload) {
  const response = await fetch(`${API_BASE}/predict/single`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  return handleResponse(response);
}

export async function forecastFuture(payload) {
  const response = await fetch(`${API_BASE}/predict/forecast`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  return handleResponse(response);
}

import { NAME } from './sections.js';

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const OFFLINE = `Could not reach ${NAME}. Check your internet and try again`;

export async function api(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError(OFFLINE, 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new ApiError(data?.message ?? OFFLINE, response.status, data?.fields);
  return data;
}

/** Sends a form with a file. fetch cannot report upload progress, so this uses XMLHttpRequest. */
export function sendForm(path, form, onProgress, method = 'POST') {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open(method, `/api${path}`);
    request.responseType = 'json';
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onerror = () => reject(new ApiError(OFFLINE, 0));
    request.onload = () => {
      const data = request.response;
      if (request.status >= 200 && request.status < 300) resolve(data);
      else reject(new ApiError(data?.message ?? OFFLINE, request.status, data?.fields));
    };
    request.send(form);
  });
}

export function query(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const text = search.toString();
  return text ? `?${text}` : '';
}

const defaultApiUrl = import.meta.env.DEV ? "http://localhost:5000" : "";

const apiBaseUrl = (import.meta.env.VITE_API_URL || defaultApiUrl).replace(
  /\/+$/,
  ""
);

export const apiUrl = (path) =>
  `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;

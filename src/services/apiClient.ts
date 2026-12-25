import { ApiAnyListResponse, ApiItemResponse, ApiListResponse, ListQuery } from "@mod20/types";

/**
 * The one way the client talks to the API: its address (VITE_API_URL), the
 * login token, error messages, and the response shape every endpoint
 * shares ({ status, data } for one record, { status, results, data } for a
 * list, 204 for a delete).
 */

const API_URL: string | undefined = import.meta.env.VITE_API_URL;

const apiBase = (): string => {
  if (!API_URL) throw new Error("VITE_API_URL is not set: copy .env.example to .env.development (or .env.production)");
  return API_URL.replace(/\/$/, "");
};

/** The address of an API path, e.g. apiUrl("/systems") */
export const apiUrl = (path: string): string => `${apiBase()}${path}`;

/** The address of a file the API server serves from its public folder, e.g. "img/media/a.png" */
export const publicFileUrl = (path: string): string => `${new URL(apiBase()).origin}/public/${path}`;

// The token saved at log in (AuthContext)
const authHeader = (): Record<string, string> => {
  const token = localStorage.getItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/** The API's error message from a failed response, or the fallback with the status */
export const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/**
 * Sends a request (JSON, or FormData for uploads) with the login token, and
 * throws the API's message when it fails
 */
const request = async (method: Method, path: string, body: unknown, fallback: string): Promise<Response> => {
  const isForm = body instanceof FormData;
  const res = await fetch(apiUrl(path), {
    method,
    headers: { ...authHeader(), ...(body !== undefined && !isForm && { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await errorMessage(res, fallback));
  return res;
};

/** GET one record */
export const getItem = async <T>(path: string, fallback: string): Promise<T> =>
  ((await (await request("GET", path, undefined, fallback)).json()) as ApiItemResponse<T>).data;

/** GET a list */
export const getList = async <T>(path: string, fallback: string): Promise<T[]> =>
  ((await (await request("GET", path, undefined, fallback)).json()) as ApiListResponse<T>).data;

/** GET a whole list response: the records, page fields and anything included */
export const getListResponse = async <TResponse extends ApiAnyListResponse<unknown>>(path: string, fallback: string): Promise<TResponse> =>
  (await (await request("GET", path, undefined, fallback)).json()) as TResponse;

/**
 * What the client asks a list for: a search, a sort and the list's own
 * filters. Every record comes back (no limit), as pickers need; React Query
 * keys include it, so each search has its own cache entry.
 */
export type ListFilters<TSortField extends string, TFilters = object> = Omit<ListQuery<TSortField>, "limit" | "page"> & TFilters;

/**
 * A list path with its query (ListQuery and the list's own filters):
 * withQuery("/powers", { search: "fire", sort: ["-tier"], tier: 3 }) is
 * "/powers?search=fire&sort=-tier&tier=3". Empty values are left out.
 */
export const withQuery = (path: string, query: ListFilters<string> = {}): string => {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query as Record<string, string | number | boolean | string[] | undefined>)) {
    const text = Array.isArray(value) ? value.join(",") : value === undefined ? "" : String(value).trim();
    if (text) params.set(name, text);
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
};

/** POST, PATCH or PUT, answered with one record */
export const saveItem = async <T>(method: "POST" | "PATCH" | "PUT", path: string, body: unknown, fallback: string): Promise<T> =>
  ((await (await request(method, path, body, fallback)).json()) as ApiItemResponse<T>).data;

/** POST, PATCH or PUT, answered with a list (a whole list saved, features reordered) */
export const saveList = async <T>(method: "POST" | "PATCH" | "PUT", path: string, body: unknown, fallback: string): Promise<T[]> =>
  ((await (await request(method, path, body, fallback)).json()) as ApiListResponse<T>).data;

/** DELETE (204, no body) */
export const deleteItem = async (path: string, fallback: string): Promise<void> => {
  await request("DELETE", path, undefined, fallback);
};

/** POST answered with a login token beside the record (log in, sign up) */
export const saveWithToken = async <T>(path: string, body: unknown, fallback: string): Promise<{ token: string; data: T }> => {
  const { token, data } = await (await request("POST", path, body, fallback)).json();
  return { token, data };
};

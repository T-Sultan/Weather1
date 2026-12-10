export class ApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * fetch wrapper that throws a typed ApiError for network failures and non-2xx
 * responses, and passes the AbortSignal through so TanStack Query can cancel
 * stale requests (e.g. while the user is still typing).
 */
export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Couldn't reach the weather service. Check your connection.");
  }

  if (!response.ok) {
    let reason = response.statusText;
    try {
      const body = (await response.json()) as { reason?: string };
      if (body.reason) reason = body.reason;
    } catch {
      // body wasn't JSON; keep statusText
    }
    throw new ApiError(`Weather service error (${response.status}): ${reason}`, response.status);
  }

  return (await response.json()) as T;
}

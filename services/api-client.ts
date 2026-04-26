type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | null;
  jwt?: string | null;
  json?: unknown;
};

export async function apiFetch<T>(input: string, options: ApiFetchOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.jwt) {
    headers.set("Authorization", `Bearer ${options.jwt}`);
  }

  let body = options.body;

  if (options.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.json);
  }

  const response = await fetch(input, {
    ...options,
    headers,
    body
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}.`);
  }

  return (await response.json()) as T;
}

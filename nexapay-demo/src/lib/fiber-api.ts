type FetchFunction = typeof fetch;

const BACKEND_URL =
  process.env.NEXAPAY_API_URL ?? 'http://127.0.0.1:3000';

export async function forwardFiberRequest(
  path: string,
  init: RequestInit = {},
  fetcher: FetchFunction = fetch,
): Promise<Response> {
  try {
    const url = new URL(path, BACKEND_URL);

    const upstream = await fetcher(url, {
      ...init,
      cache: 'no-store',
    });

    const body = await upstream.text();

    return new Response(body, {
      status: upstream.status,
      headers: {
        'Content-Type':
          upstream.headers.get('content-type') ?? 'application/json',
      },
    });
  } catch {
    return Response.json(
      { error: 'Unable to connect to Nexapay payment backend' },
      { status: 502 },
    );
  }
}

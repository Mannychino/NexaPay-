import { forwardFiberRequest } from '../../../../lib/fiber-api';

const AMOUNT_PATTERN = /^[1-9][0-9]*$/;

export async function POST(request: Request): Promise<Response> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: 'Request body must be valid JSON' },
      { status: 400 },
    );
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    Array.isArray(body)
  ) {
    return Response.json(
      { error: 'Request body must be an object' },
      { status: 400 },
    );
  }

  const payload = body as Record<string, unknown>;
  const allowedKeys = ['amountShannons', 'description'];

  if (Object.keys(payload).some((key) => !allowedKeys.includes(key))) {
    return Response.json(
      { error: 'Request contains unsupported fields' },
      { status: 400 },
    );
  }

  if (
    typeof payload.amountShannons !== 'string' ||
    payload.amountShannons.length > 39 ||
    !AMOUNT_PATTERN.test(payload.amountShannons)
  ) {
    return Response.json(
      { error: 'amountShannons must be a positive integer string' },
      { status: 400 },
    );
  }

  if (
    payload.description !== undefined &&
    (typeof payload.description !== 'string' ||
      payload.description.length < 1 ||
      payload.description.length > 500)
  ) {
    return Response.json(
      { error: 'description must contain between 1 and 500 characters' },
      { status: 400 },
    );
  }

  return forwardFiberRequest('/api/payments/invoices', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}

import { forwardFiberRequest } from '../../../../../lib/fiber-api';

const PAYMENT_HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;

type RouteContext = {
  params: Promise<{
    paymentHash: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  const { paymentHash } = await context.params;

  if (!PAYMENT_HASH_PATTERN.test(paymentHash)) {
    return Response.json(
      { error: 'Invalid payment hash' },
      { status: 400 },
    );
  }

  return forwardFiberRequest(
    `/api/payments/invoices/${encodeURIComponent(paymentHash)}`,
    { method: 'GET' },
  );
}

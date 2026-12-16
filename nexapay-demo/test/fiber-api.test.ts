import { afterEach, describe, expect, it, vi } from 'vitest';

import { POST } from '../src/app/api/payments/invoices/route';
import { GET } from '../src/app/api/payments/invoices/[paymentHash]/route';

const PAYMENT_HASH = `0x${'a'.repeat(64)}`;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('POST /api/payments/invoices', () => {
  it('forwards a valid invoice request and preserves HTTP 201', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json(
        {
          invoice_address: 'fiber-invoice-address',
          invoice: {
            data: { payment_hash: PAYMENT_HASH },
          },
        },
        { status: 201 },
      ),
    );

    vi.stubGlobal('fetch', fetchMock);

    const request = new Request(
      'http://localhost:3001/api/payments/invoices',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountShannons: '100000000',
          description: 'POS payment',
        }),
      },
    );

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.invoice_address).toBe('fiber-invoice-address');

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(url.toString()).toBe(
      'http://127.0.0.1:3000/api/payments/invoices',
    );
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({
      amountShannons: '100000000',
      description: 'POS payment',
    });
  });

  it('rejects invalid JSON', async () => {
    const request = new Request(
      'http://localhost:3001/api/payments/invoices',
      {
        method: 'POST',
        body: '{invalid-json',
      },
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('rejects zero amounts', async () => {
    const request = new Request(
      'http://localhost:3001/api/payments/invoices',
      {
        method: 'POST',
        body: JSON.stringify({ amountShannons: '0' }),
      },
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('rejects unsupported fields', async () => {
    const request = new Request(
      'http://localhost:3001/api/payments/invoices',
      {
        method: 'POST',
        body: JSON.stringify({
          amountShannons: '100000000',
          currency: 'Fibb',
        }),
      },
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('preserves backend errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json(
          { error: 'Fiber node request timed out' },
          { status: 504 },
        ),
      ),
    );

    const request = new Request(
      'http://localhost:3001/api/payments/invoices',
      {
        method: 'POST',
        body: JSON.stringify({ amountShannons: '100000000' }),
      },
    );

    const response = await POST(request);

    expect(response.status).toBe(504);
  });
});

describe('GET /api/payments/invoices/:paymentHash', () => {
  it('forwards a valid payment hash', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        status: 'Open',
        invoice_address: 'fiber-invoice-address',
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const response = await GET(
      new Request('http://localhost:3001'),
      { params: Promise.resolve({ paymentHash: PAYMENT_HASH }) },
    );

    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe('Open');

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(url.toString()).toBe(
      `http://127.0.0.1:3000/api/payments/invoices/${PAYMENT_HASH}`,
    );
    expect(options.method).toBe('GET');
  });

  it('rejects an invalid payment hash without contacting backend', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const response = await GET(
      new Request('http://localhost:3001'),
      { params: Promise.resolve({ paymentHash: 'invalid-hash' }) },
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 502 when the backend is unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Connection refused')),
    );

    const response = await GET(
      new Request('http://localhost:3001'),
      { params: Promise.resolve({ paymentHash: PAYMENT_HASH }) },
    );

    expect(response.status).toBe(502);
  });
});

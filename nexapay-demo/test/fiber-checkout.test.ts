import { describe, expect, it, vi } from "vitest";
import {
  createCheckoutInvoice,
  createInvoiceQrDataUrl,
  getCheckoutInvoice,
  isPaymentSettled,
  shouldContinuePolling,
} from "../src/lib/fiber-checkout";

const invoice = {
  invoice_address: "fiber-test-invoice-address",
  invoice: {
    currency: "Fibt",
    amount: "0x5f5e100",
    signature: null,
    data: {
      timestamp: "2026-12-16T00:00:00Z",
      payment_hash: `0x${"a".repeat(64)}`,
      attrs: [],
    },
  },
};

describe("Fiber checkout", () => {
  it("creates an invoice through the same-origin API", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json(invoice, { status: 201 }),
    );

    const result = await createCheckoutInvoice("100000000", "Test sale", fetcher);

    expect(result.invoice_address).toBe(invoice.invoice_address);
    expect(fetcher).toHaveBeenCalledWith(
      "/api/payments/invoices",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          amountShannons: "100000000",
          description: "Test sale",
        }),
      }),
    );
  });

  it("retrieves the invoice status using its payment hash", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({ ...invoice, status: "Open" }),
    );

    const result = await getCheckoutInvoice(
      invoice.invoice.data.payment_hash,
      fetcher,
    );

    expect(result.status).toBe("Open");
    expect(fetcher).toHaveBeenCalledWith(
      `/api/payments/invoices/${invoice.invoice.data.payment_hash}`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("rejects unsuccessful backend responses", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({ error: "Fiber node unavailable" }, { status: 502 }),
    );

    await expect(
      createCheckoutInvoice("100000000", undefined, fetcher),
    ).rejects.toThrow("Fiber node unavailable");
  });

  it("rejects malformed invoice responses", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({ invoice_address: "missing-invoice-data" }),
    );

    await expect(
      createCheckoutInvoice("100000000", undefined, fetcher),
    ).rejects.toThrow("invalid invoice");
  });

  it("considers only Paid to be settled", () => {
    expect(isPaymentSettled("Paid")).toBe(true);
    expect(isPaymentSettled("Received")).toBe(false);
    expect(isPaymentSettled("Open")).toBe(false);
    expect(isPaymentSettled("Cancelled")).toBe(false);
    expect(isPaymentSettled("Expired")).toBe(false);
  });

  it("continues polling only Open and Received invoices", () => {
    expect(shouldContinuePolling("Open")).toBe(true);
    expect(shouldContinuePolling("Received")).toBe(true);
    expect(shouldContinuePolling("Paid")).toBe(false);
    expect(shouldContinuePolling("Cancelled")).toBe(false);
    expect(shouldContinuePolling("Expired")).toBe(false);
  });

  it("generates a QR image containing the invoice address", async () => {
    const result = await createInvoiceQrDataUrl(invoice.invoice_address);

    expect(result).toMatch(/^data:image\/png;base64,/);
  });

  it("rejects an empty invoice address for QR generation", async () => {
    await expect(createInvoiceQrDataUrl("")).rejects.toThrow(
      "invoice address is required",
    );
  });
});

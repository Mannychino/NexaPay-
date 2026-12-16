import QRCode from "qrcode";

export type FiberInvoiceStatus =
  | "Open"
  | "Cancelled"
  | "Expired"
  | "Received"
  | "Paid";

export interface FiberInvoice {
  invoice_address: string;
  invoice: {
    currency: "Fibb" | "Fibt" | "Fibd";
    amount: string | null;
    signature: string | null;
    data: {
      timestamp: string;
      payment_hash: string;
      attrs: unknown[];
    };
  };
}

export interface FiberInvoiceResult {
  invoice_address: string;
  invoice: FiberInvoice["invoice"];
  status?: FiberInvoiceStatus;
}

function isInvoiceResult(value: unknown): value is FiberInvoiceResult {
  if (!value || typeof value !== "object") return false;

  const result = value as Record<string, unknown>;
  const invoice = result.invoice;

  if (typeof result.invoice_address !== "string" || !result.invoice_address) {
    return false;
  }

  if (!invoice || typeof invoice !== "object") return false;

  const data = (invoice as Record<string, unknown>).data;
  if (!data || typeof data !== "object") return false;

  return typeof (data as Record<string, unknown>).payment_hash === "string";
}

async function readResponse(response: Response): Promise<unknown> {
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      body && typeof body === "object" &&
      "error" in body && typeof body.error === "string"
        ? body.error
        : `Payment request failed (${response.status})`;

    throw new Error(message);
  }

  if (!isInvoiceResult(body)) {
    throw new Error("The payment backend returned an invalid invoice");
  }

  return body;
}

export async function createCheckoutInvoice(
  amountShannons: string,
  description?: string,
  fetcher: typeof fetch = fetch,
): Promise<FiberInvoiceResult> {
  const response = await fetcher("/api/payments/invoices", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amountShannons,
      ...(description ? { description } : {}),
    }),
    cache: "no-store",
  });

  return (await readResponse(response)) as FiberInvoiceResult;
}

export async function getCheckoutInvoice(
  paymentHash: string,
  fetcher: typeof fetch = fetch,
): Promise<FiberInvoiceResult & { status: FiberInvoiceStatus }> {
  const response = await fetcher(
    `/api/payments/invoices/${encodeURIComponent(paymentHash)}`,
    { method: "GET", cache: "no-store" },
  );

  const result = (await readResponse(response)) as FiberInvoiceResult;

  const statuses: FiberInvoiceStatus[] = [
    "Open",
    "Cancelled",
    "Expired",
    "Received",
    "Paid",
  ];

  if (!statuses.includes((result as { status?: FiberInvoiceStatus }).status as FiberInvoiceStatus)) {
    throw new Error("The payment backend returned an invalid invoice status");
  }

  return result as FiberInvoiceResult & { status: FiberInvoiceStatus };
}

export function isPaymentSettled(status: FiberInvoiceStatus): boolean {
  return status === "Paid";
}

export function shouldContinuePolling(status: FiberInvoiceStatus): boolean {
  return status === "Open" || status === "Received";
}

export async function createInvoiceQrDataUrl(
  invoiceAddress: string,
): Promise<string> {
  if (!invoiceAddress.trim()) {
    throw new Error("A Fiber invoice address is required to generate the QR code");
  }

  return QRCode.toDataURL(invoiceAddress, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 280,
  });
}

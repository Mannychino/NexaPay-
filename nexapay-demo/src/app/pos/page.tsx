"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Copy,
  LoaderCircle,
  RefreshCw,
  Wallet,
  XCircle,
} from "lucide-react";
import { ckbToShannons } from "@/lib/ckb-amount";
import {
  createCheckoutInvoice,
  createInvoiceQrDataUrl,
  getCheckoutInvoice,
  shouldContinuePolling,
  type FiberInvoiceResult,
  type FiberInvoiceStatus,
} from "@/lib/fiber-checkout";

const POLL_INTERVAL_MS = 3000;

const statusCopy: Record<
  FiberInvoiceStatus,
  { title: string; description: string }
> = {
  Open: {
    title: "Waiting for payment",
    description: "The invoice is ready. Waiting for the customer to pay.",
  },
  Received: {
    title: "Payment received",
    description: "Payment has been detected but is not yet settled.",
  },
  Paid: {
    title: "Payment successful",
    description: "Fiber has confirmed that this invoice is paid.",
  },
  Cancelled: {
    title: "Invoice cancelled",
    description: "This invoice can no longer receive payment.",
  },
  Expired: {
    title: "Invoice expired",
    description: "This invoice has expired and can no longer be paid.",
  },
};

export default function PosPage() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [invoice, setInvoice] = useState<FiberInvoiceResult | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [status, setStatus] = useState<FiberInvoiceStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const pollingRef = useRef(false);

  const paymentHash = invoice?.invoice.data.payment_hash ?? null;

  const resetCheckout = useCallback(() => {
    setInvoice(null);
    setQrCode(null);
    setStatus(null);
    setError(null);
    setPollError(null);
    setCopied(false);
    setAmount("");
    setDescription("");
  }, []);

  async function handleCreateInvoice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPollError(null);

    let amountShannons: string;

    try {
      amountShannons = ckbToShannons(amount);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Enter a valid CKB amount",
      );
      return;
    }

    setLoading(true);

    try {
      const result = await createCheckoutInvoice(
        amountShannons,
        description.trim() || undefined,
      );

      setInvoice(result);
      setStatus("Open");
      setAmount("");
      setDescription("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to create the payment invoice",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!invoice?.invoice_address) {
      setQrCode(null);
      return;
    }

    let cancelled = false;

    createInvoiceQrDataUrl(invoice.invoice_address)
      .then((dataUrl) => {
        if (!cancelled) setQrCode(dataUrl);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to generate the payment QR code",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [invoice?.invoice_address]);

  useEffect(() => {
    if (!paymentHash) return;

    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;

    async function pollInvoice() {
      try {
        const latest = await getCheckoutInvoice(paymentHash);

        if (cancelled) return;

        setStatus(latest.status);
        setPollError(null);

        if (shouldContinuePolling(latest.status)) {
          timeout = setTimeout(pollInvoice, POLL_INTERVAL_MS);
        }
      } catch (cause) {
        if (cancelled) return;

        setPollError(
          cause instanceof Error
            ? cause.message
            : "Unable to refresh payment status",
        );

        timeout = setTimeout(pollInvoice, POLL_INTERVAL_MS);
      }
    }

    timeout = setTimeout(pollInvoice, 0);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [paymentHash]);

  async function copyInvoiceAddress() {
    if (!invoice?.invoice_address) return;

    try {
      await navigator.clipboard.writeText(invoice.invoice_address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the invoice address");
    }
  }

  const isTerminal =
    status === "Paid" || status === "Cancelled" || status === "Expired";

  return (
    <main className="min-h-screen bg-[#F7F8F5] text-[#17251D]">
      <header className="flex h-[76px] items-center justify-between border-b border-[#E8ECE7] bg-white px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-[#647168] transition hover:text-[#174B35]"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#174B35] text-sm font-bold text-white">
            N
          </div>
          <span className="font-bold tracking-tight">nexapay</span>
        </div>
      </header>

      <div className="mx-auto max-w-[1100px] px-5 py-9 sm:px-8">
        <div className="mb-8">
          <p className="mb-2 text-xs font-medium text-[#929D95]">
            MERCHANT WORKSPACE / POINT OF SALE
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
            Create a payment
          </h1>
          <p className="mt-2 text-sm text-[#849087]">
            Generate a Fiber invoice and let your customer pay from a
            compatible Fiber wallet.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_0.9fr]">
          <section className="rounded-2xl border border-[#E8ECE7] bg-white p-5 sm:p-7">
            {!invoice ? (
              <>
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EC] text-[#174B35]">
                    <Wallet size={19} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold">Payment details</h2>
                    <p className="mt-1 text-xs text-[#929D95]">
                      Enter the amount you want to collect.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleCreateInvoice} className="space-y-5">
                  <div>
                    <label
                      htmlFor="amount"
                      className="mb-2 block text-xs font-semibold text-[#526056]"
                    >
                      Amount
                    </label>
                    <div className="flex items-center rounded-xl border border-[#DDE5DD] bg-[#FAFBF9] px-4 transition focus-within:border-[#377C55] focus-within:ring-2 focus-within:ring-[#377C55]/10">
                      <input
                        id="amount"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0.00"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent py-4 text-2xl font-bold outline-none placeholder:text-[#C4CCC5]"
                        aria-describedby="amount-help"
                      />
                      <span className="rounded-lg bg-[#EAF2EC] px-3 py-2 text-xs font-bold text-[#174B35]">
                        CKB
                      </span>
                    </div>
                    <p id="amount-help" className="mt-2 text-[11px] text-[#929D95]">
                      Enter an amount with up to 8 decimal places.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="description"
                      className="mb-2 block text-xs font-semibold text-[#526056]"
                    >
                      Description <span className="font-normal text-[#A0AAA2]">(optional)</span>
                    </label>
                    <input
                      id="description"
                      type="text"
                      maxLength={500}
                      placeholder="e.g. Wireless headphones"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      className="w-full rounded-xl border border-[#DDE5DD] bg-[#FAFBF9] px-4 py-3 text-sm outline-none transition placeholder:text-[#B0BAB2] focus:border-[#377C55] focus:ring-2 focus:ring-[#377C55]/10"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#F1D8D8] bg-[#FDF3F3] px-4 py-3 text-xs text-[#B54F4F]"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174B35] px-5 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103D2A] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Creating invoice...
                      </>
                    ) : (
                      "Generate payment QR"
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#929D95]">
                      PAYMENT INVOICE
                    </p>
                    <h2 className="mt-1 text-sm font-bold">Customer checkout</h2>
                  </div>
                  <button
                    onClick={resetCheckout}
                    disabled={!isTerminal}
                    className="rounded-lg border border-[#E8ECE7] px-3 py-2 text-xs font-semibold text-[#647168] transition hover:bg-[#F5F7F4] disabled:cursor-not-allowed disabled:opacity-40"
                    title={!isTerminal ? "Wait for the invoice to finish" : "Create another payment"}
                  >
                    New payment
                  </button>
                </div>

                <div className="rounded-2xl bg-[#F7F9F6] p-5 text-center">
                  <p className="text-xs text-[#849087]">Amount due</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight">
                    {invoice.invoice.amount
                      ? `${(Number(BigInt(invoice.invoice.amount)) / 100_000_000).toLocaleString()}`
                      : "Amount not specified"}
                    {invoice.invoice.amount && (
                      <span className="ml-2 text-sm font-semibold text-[#849087]">
                        CKB
                      </span>
                    )}
                  </p>

                  {qrCode ? (
                    <div className="mx-auto mt-5 inline-flex rounded-2xl border border-[#E8ECE7] bg-white p-3">
                      {/* QR is generated locally from the Fiber invoice address. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={qrCode}
                        alt="QR code containing the Fiber payment invoice address"
                        width={240}
                        height={240}
                      />
                    </div>
                  ) : (
                    <div className="mx-auto mt-5 flex h-[264px] w-[264px] items-center justify-center rounded-2xl bg-white">
                      <LoaderCircle className="animate-spin text-[#377C55]" size={28} />
                    </div>
                  )}

                  <p className="mt-4 text-xs font-semibold text-[#174B35]">
                    Scan with a compatible Fiber wallet
                  </p>
                  <p className="mt-1 text-[11px] text-[#929D95]">
                    A normal camera can read the address, but payment requires
                    a compatible wallet.
                  </p>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#526056]">
                      Fiber invoice address
                    </label>
                    <button
                      onClick={copyInvoiceAddress}
                      className="flex items-center gap-1 text-xs font-semibold text-[#28704A] hover:text-[#174B35]"
                    >
                      <Copy size={13} />
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p className="break-all rounded-xl border border-[#E8ECE7] bg-[#FAFBF9] p-3 font-mono text-[10px] leading-5 text-[#647168]">
                    {invoice.invoice_address}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-[#526056]">
                    Payment hash
                  </p>
                  <p className="break-all rounded-xl border border-[#E8ECE7] bg-[#FAFBF9] p-3 font-mono text-[10px] leading-5 text-[#929D95]">
                    {paymentHash}
                  </p>
                </div>

                {error && (
                  <div role="alert" className="mt-4 rounded-xl bg-[#FDF3F3] p-3 text-xs text-[#B54F4F]">
                    {error}
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#E8ECE7] bg-white p-5 sm:p-7">
            <h2 className="text-sm font-bold">Payment status</h2>
            <p className="mt-1 text-xs text-[#929D95]">
              Live status from your Nexapay payment backend.
            </p>

            {!invoice ? (
              <div className="mt-6 rounded-xl bg-[#F7F9F6] px-4 py-8 text-center">
                <CircleDashed className="mx-auto text-[#A0AAA2]" size={28} />
                <p className="mt-3 text-xs font-semibold text-[#647168]">
                  No active payment
                </p>
                <p className="mt-1 text-[11px] text-[#929D95]">
                  Create an invoice to start monitoring a payment.
                </p>
              </div>
            ) : (
              <>
                <div
                  className={`mt-6 rounded-xl border p-4 ${
                    status === "Paid"
                      ? "border-[#D7EBDD] bg-[#F0F7F1]"
                      : status === "Cancelled" || status === "Expired"
                        ? "border-[#F1D8D8] bg-[#FDF3F3]"
                        : "border-[#F0E5D1] bg-[#FFFAF1]"
                  }`}
                  aria-live="polite"
                >
                  <div className="flex items-start gap-3">
                    {status === "Paid" ? (
                      <CheckCircle2 className="mt-0.5 text-[#318252]" size={22} />
                    ) : status === "Cancelled" || status === "Expired" ? (
                      <XCircle className="mt-0.5 text-[#C05B5B]" size={22} />
                    ) : status === "Received" ? (
                      <Clock3 className="mt-0.5 text-[#B47A32]" size={22} />
                    ) : (
                      <CircleDashed className="mt-0.5 animate-pulse text-[#B47A32]" size={22} />
                    )}
                    <div>
                      <p className="text-sm font-bold">
                        {status ? statusCopy[status].title : "Preparing invoice"}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#758078]">
                        {status ? statusCopy[status].description : "Waiting for invoice status."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#929D95]">Invoice status</span>
                    <span className="font-semibold">{status ?? "Loading"}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#929D95]">Settlement</span>
                    <span className={`font-semibold ${status === "Paid" ? "text-[#318252]" : "text-[#B47A32]"}`}>
                      {status === "Paid" ? "Confirmed" : "Not confirmed"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#929D95]">Status refresh</span>
                    <span className="flex items-center gap-1.5 font-medium text-[#647168]">
                      {!isTerminal && <RefreshCw size={12} className="animate-spin" />}
                      {isTerminal ? "Stopped" : "Every 3 seconds"}
                    </span>
                  </div>
                </div>

                {pollError && (
                  <div role="status" className="mt-5 rounded-xl border border-[#F0E5D1] bg-[#FFFAF1] p-3 text-xs text-[#946B32]">
                    {pollError}. Retrying automatically.
                  </div>
                )}

                {status === "Received" && (
                  <p className="mt-5 text-[11px] leading-5 text-[#946B32]">
                    Payment has been detected. Do not release goods or mark
                    this sale complete until Fiber reports Paid.
                  </p>
                )}

                {status === "Paid" && (
                  <div className="mt-5 rounded-xl bg-[#F0F7F1] p-4 text-xs leading-5 text-[#318252]">
                    <strong>Settlement confirmed.</strong> Fiber reports this
                    invoice as Paid. This confirms the Fiber invoice status;
                    merchant ledger crediting is not yet implemented.
                  </div>
                )}
              </>
            )}

            <div className="mt-7 border-t border-[#EDF0EC] pt-5">
              <div className="flex items-start gap-2">
                <Clock3 size={15} className="mt-0.5 shrink-0 text-[#929D95]" />
                <p className="text-[11px] leading-5 text-[#929D95]">
                  Invoice creation does not mean payment has been received.
                  Nexapay checks the Fiber node for the final invoice status.
                </p>
              </div>
            </div>
          </section>
        </div>

        <p className="mt-7 text-center text-[10px] text-[#A0AAA2]">
          Nexapay POS · Fiber invoice checkout · Testnet environment
        </p>
      </div>
    </main>
  );
}

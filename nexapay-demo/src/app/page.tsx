"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  ArrowLeftRight,
  Wallet,
  Settings,
  HelpCircle,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  Clock3,
  CheckCircle2,
  CircleDashed,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

const transactions = [
  { id: "NP-0081", customer: "Daniel Okafor", item: "Wireless Headphones", amount: "125.00", currency: "CKB", date: "Today, 14:32", status: "Completed" },
  { id: "NP-0080", customer: "Sarah Johnson", item: "Smart Watch", amount: "85.00", currency: "CKB", date: "Today, 13:18", status: "Completed" },
  { id: "NP-0079", customer: "Michael Ade", item: "USB-C Charger", amount: "12.50", currency: "RUSD", date: "Today, 12:45", status: "Pending" },
  { id: "NP-0078", customer: "Grace Williams", item: "Bluetooth Speaker", amount: "64.00", currency: "CKB", date: "Today, 11:20", status: "Completed" },
  { id: "NP-0077", customer: "David James", item: "Phone Case", amount: "8.00", currency: "RUSD", date: "Today, 10:05", status: "Failed" },
];

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Point of Sale", icon: ShoppingCart },
  { label: "Transactions", icon: ArrowLeftRight },
  { label: "Wallet", icon: Wallet },
];

export default function Home() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#17251D]">
      {mobileMenu && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col border-r border-[#E8ECE7] bg-white px-5 py-7 transition-transform lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-12 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174B35] text-white">
              <span className="text-lg font-bold">N</span>
            </div>
            <span className="text-xl font-bold tracking-tight">nexapay</span>
          </div>
          <button onClick={() => setMobileMenu(false)} className="lg:hidden" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9AA69D]">
          Workspace
        </p>

        <nav className="space-y-1">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => {
                setMobileMenu(false);
                if (label === "Point of Sale") {
                  router.push("/pos");
                  return;
                }
                setActiveNav(label);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                activeNav === label
                  ? "bg-[#EAF2EC] text-[#174B35]"
                  : "text-[#758078] hover:bg-[#F5F7F4] hover:text-[#17251D]"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />
              {label}
              {label === "Point of Sale" && (
                <span className="ml-auto rounded-md bg-[#EAF2EC] px-2 py-0.5 text-[10px] text-[#174B35]">
                  POS
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-10">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9AA69D]">
            Preferences
          </p>
          <button
            onClick={() => setActiveNav("Settings")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
              activeNav === "Settings" ? "bg-[#EAF2EC] text-[#174B35]" : "text-[#758078] hover:bg-[#F5F7F4]"
            }`}
          >
            <Settings size={18} strokeWidth={1.8} />
            Settings
          </button>
          <button
            onClick={() => setActiveNav("Help & Support")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
              activeNav === "Help & Support" ? "bg-[#EAF2EC] text-[#174B35]" : "text-[#758078] hover:bg-[#F5F7F4]"
            }`}
          >
            <HelpCircle size={18} strokeWidth={1.8} />
            Help & Support
          </button>
        </div>

        <div className="mt-auto rounded-2xl bg-[#F2F5F1] p-4">
          <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#174B35]">
            <Wallet size={16} />
          </div>
          <p className="text-sm font-semibold">Need a hand?</p>
          <p className="mt-1 text-xs leading-5 text-[#7C8980]">
            Learn how to accept digital payments with Nexapay.
          </p>
          <button className="mt-3 text-xs font-semibold text-[#174B35]">
            Visit help centre →
          </button>
        </div>

        <div className="mt-5 flex items-center gap-3 border-t border-[#E8ECE7] pt-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCE9DF] text-xs font-bold text-[#174B35]">
            AO
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">Alex Okoro</p>
            <p className="text-xs text-[#929D95]">Store administrator</p>
          </div>
          <MoreHorizontal size={18} className="text-[#929D95]" />
        </div>
      </aside>

      <main className="min-h-screen lg:ml-[250px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#E8ECE7] bg-white/90 px-5 backdrop-blur-md sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden" aria-label="Open menu">
              <Menu size={22} />
            </button>
            <div>
              <p className="text-sm font-semibold">Good afternoon, Alex</p>
              <p className="hidden text-xs text-[#929D95] sm:block">Here&apos;s what&apos;s happening with your store today.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-2 rounded-xl border border-[#E8ECE7] bg-[#FAFBF9] px-3 py-2 text-xs text-[#758078] md:flex">
              <Search size={15} />
              Search anything...
              <span className="ml-5 rounded border border-[#E4E8E3] px-1.5 py-0.5 text-[10px]">⌘ K</span>
            </div>
            <button aria-label="Notifications" className="relative rounded-xl p-2 text-[#758078] hover:bg-[#F5F7F4]">
              <Bell size={19} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-[#D68B45]" />
            </button>
            <div className="hidden items-center gap-2 text-xs font-medium sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#3E9B66]" />
              Demo store
              <ChevronDown size={14} className="text-[#929D95]" />
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs font-medium text-[#929D95]">Tuesday, December 15, 2026</p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">Store overview</h1>
              <p className="mt-1 text-sm text-[#849087]">Monitor your sales and payment activity.</p>
            </div>
            <button
              onClick={() => router.push("/pos")}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#174B35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103D2A]"
            >
              <Plus size={17} />
              New payment
            </button>
          </div>

          <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Total sales" value="1,284.50" unit="CKB" change="+12.8%" positive icon={<Wallet size={18} />} />
            <MetricCard title="Transactions" value="48" change="+8.2%" positive icon={<ArrowLeftRight size={18} />} />
            <MetricCard title="Successful payments" value="42" change="+5.4%" positive icon={<CheckCircle2 size={18} />} />
            <MetricCard title="Pending payments" value="3" change="Needs attention" positive={false} icon={<Clock3 size={18} />} />
          </div>

          <div className="mb-7 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
            <section className="rounded-2xl border border-[#E8ECE7] bg-white p-5 sm:p-6">
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Sales activity</h2>
                  <p className="mt-1 text-xs text-[#929D95]">Your payment volume over the last 7 days</p>
                </div>
                <button className="rounded-lg border border-[#E8ECE7] px-3 py-2 text-xs font-medium text-[#657168]">
                  This week <ChevronDown size={13} className="ml-2 inline" />
                </button>
              </div>

              <div className="mb-5 flex items-end gap-2">
                <span className="text-3xl font-bold tracking-tight">1,284.50</span>
                <span className="mb-1 text-xs text-[#929D95]">CKB</span>
                <span className="mb-1 ml-2 flex items-center gap-1 text-xs font-semibold text-[#31925C]">
                  <ArrowUpRight size={14} /> 12.8%
                </span>
              </div>

              <div className="flex h-[170px] items-end justify-between gap-3 border-b border-[#EDF0EC] pb-2">
                {[42, 65, 50, 83, 58, 94, 72].map((height, index) => (
                  <div key={index} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <div className="relative w-full max-w-[42px] rounded-t-md bg-[#EAF2EC] transition hover:bg-[#C9DFCE]" style={{ height: `${height}%` }}>
                      <div className="absolute inset-x-0 bottom-0 rounded-t-md bg-[#377C55]" style={{ height: `${height * 0.7}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between text-[10px] font-medium text-[#A0AAA2]">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}
              </div>
            </section>

            <section className="rounded-2xl bg-[#174B35] p-6 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white/65">Merchant wallet</span>
                <Wallet size={19} className="text-white/70" />
              </div>
              <p className="mt-8 text-xs text-white/65">Available balance</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight">2,450.80</span>
                <span className="text-sm text-white/65">CKB</span>
              </div>
              <div className="my-6 border-t border-white/15" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/65">Received this month</span>
                <span className="font-semibold">8,920.50 CKB</span>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-white/65">Total payments</span>
                <span className="font-semibold">126</span>
              </div>
              <p className="mt-7 rounded-lg bg-white/10 px-3 py-2 text-[10px] leading-4 text-white/70">
                Demo balance — no real funds are held or transferred.
              </p>
            </section>
          </div>

          <section id="transactions" className="overflow-hidden rounded-2xl border border-[#E8ECE7] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#EDF0EC] p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <h2 className="text-sm font-bold">Recent transactions</h2>
                <p className="mt-1 text-xs text-[#929D95]">A summary of your latest customer payments.</p>
              </div>
              <button
                onClick={() => setActiveNav("Transactions")}
                className="self-start text-xs font-semibold text-[#28704A] hover:text-[#174B35] sm:self-auto"
              >
                View all transactions →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="bg-[#FAFBF9] text-[10px] font-semibold uppercase tracking-wider text-[#9AA69D]">
                    <th className="px-6 py-4">Transaction</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-t border-[#F0F2EF] text-xs transition hover:bg-[#FCFDFC]">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#26382D]">{transaction.item}</p>
                        <p className="mt-1 text-[10px] text-[#A0AAA2]">{transaction.id}</p>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#647168]">{transaction.customer}</td>
                      <td className="px-6 py-4 font-semibold text-[#26382D]">{transaction.amount} <span className="text-[10px] text-[#929D95]">{transaction.currency}</span></td>
                      <td className="px-6 py-4 text-[#849087]">{transaction.date}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={transaction.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button aria-label={`More options for ${transaction.id}`} className="rounded-lg p-1.5 text-[#929D95] hover:bg-[#F1F4F0]">
                          <MoreHorizontal size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-[#EDF0EC] px-6 py-4 text-center text-[10px] text-[#A0AAA2]">
              Showing 5 of 48 demo transactions
            </div>
          </section>

          <p className="mt-6 text-center text-[10px] text-[#A0AAA2]">
            Nexapay POS · Interactive product demonstration · All balances and transactions are simulated
          </p>
        </div>
      </main>
    </div>
  );
}

function MetricCard({
  title,
  value,
  unit,
  change,
  positive,
  icon,
}: {
  title: string;
  value: string;
  unit?: string;
  change: string;
  positive: boolean;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E8ECE7] bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-xs font-medium text-[#849087]">{title}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F5F0] text-[#377C55]">{icon}</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[26px] font-bold tracking-tight">{value}</span>
        {unit && <span className="text-xs text-[#929D95]">{unit}</span>}
      </div>
      <div className={`mt-3 flex items-center gap-1 text-[10px] font-semibold ${positive ? "text-[#31925C]" : "text-[#C28A43]"}`}>
        {positive ? <ArrowUpRight size={13} /> : <Clock3 size={12} />}
        {change}
        <span className="ml-1 font-normal text-[#A0AAA2]">vs last week</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Completed: "bg-[#EAF5ED] text-[#318252]",
    Pending: "bg-[#FFF5E8] text-[#B47A32]",
    Failed: "bg-[#FCEEEE] text-[#C05B5B]",
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status === "Completed" ? <CheckCircle2 size={11} /> : status === "Pending" ? <CircleDashed size={11} /> : <X size={11} />}
      {status}
    </span>
  );
}

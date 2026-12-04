"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import InvoiceEditor from "./invoice-editor";

export interface ClientRecord {
  _id: string;
  clientName: string;
  businessName: string;
  domainName: string;
  domainPurchasedDate: string;
  domainRenewalDate: string;
  phone: string;
  email: string;
  password: string;
  completedDate: string;
  createdAt?: string;
}

interface FormState {
  clientName: string;
  businessName: string;
  domainName: string;
  domainPurchasedDate: string;
  domainRenewalDate: string;
  phone: string;
  email: string;
  password: string;
  completedDate: string;
}

type ActiveSection = "dashboard" | "clients" | "invoice";
type RenewalFilter = "all" | "active" | "expiring" | "expired" | "nodomain";
type SortOption = "newest" | "renewal" | "completed" | "name";

const EMPTY_FORM: FormState = {
  clientName: "",
  businessName: "",
  domainName: "",
  domainPurchasedDate: "",
  domainRenewalDate: "",
  phone: "",
  email: "",
  password: "",
  completedDate: "",
};

type RenewalStatus = "active" | "expiring" | "expired" | "none";

function getRenewalMeta(dateStr: string): {
  status: RenewalStatus;
  label: string;
  daysLeft: number | null;
  badgeClass: string;
} {
  if (!dateStr) {
    return {
      status: "none",
      label: "Not set",
      daysLeft: null,
      badgeClass: "bg-neutral-100 text-neutral-500 border-neutral-200",
    };
  }

  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return {
      status: "none",
      label: "Invalid",
      daysLeft: null,
      badgeClass: "bg-neutral-100 text-neutral-500 border-neutral-200",
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return {
      status: "expired",
      label: `Expired (${Math.abs(diffDays)}d ago)`,
      daysLeft: diffDays,
      badgeClass: "bg-red-50 text-red-700 border-red-200",
    };
  }
  if (diffDays <= 30) {
    return {
      status: "expiring",
      label: diffDays === 0 ? "Due Today" : `Due in ${diffDays}d`,
      daysLeft: diffDays,
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  return {
    status: "active",
    label: "Active",
    daysLeft: diffDays,
    badgeClass: "bg-emerald-50 text-[#059669] border-emerald-200",
  };
}

export default function DashboardClient({
  initialClients,
  initialDbError,
  username,
}: {
  initialClients: ClientRecord[];
  initialDbError: string | null;
  username: string;
}) {
  const router = useRouter();
  const [activeSection, setActiveSection] =
    useState<ActiveSection>("dashboard");
  const [clients, setClients] = useState<ClientRecord[]>(initialClients);
  const [dbError, setDbError] = useState<string | null>(initialDbError);

  // Add / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Filter & sort state for Clients section
  const [search, setSearch] = useState("");
  const [renewalFilter, setRenewalFilter] = useState<RenewalFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewingClient, setViewingClient] = useState<ClientRecord | null>(null);
  const [showModalPassword, setShowModalPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!viewingClient) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewingClient(null);
        setShowModalPassword(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewingClient]);

  // Dashboard metrics
  const stats = useMemo(() => {
    let active = 0;
    let expiring = 0;
    let expired = 0;
    let nodomain = 0;

    clients.forEach((client) => {
      const meta = getRenewalMeta(client.domainRenewalDate);
      if (meta.status === "active") active++;
      else if (meta.status === "expiring") expiring++;
      else if (meta.status === "expired") expired++;
      else if (!client.domainName) nodomain++;
    });

    return {
      total: clients.length,
      active,
      expiring,
      expired,
      nodomain,
    };
  }, [clients]);

  const upcomingRenewals = useMemo(() => {
    return clients
      .filter((c) => c.domainRenewalDate)
      .map((c) => ({ client: c, meta: getRenewalMeta(c.domainRenewalDate) }))
      .filter(
        ({ meta }) =>
          meta.status === "expired" ||
          meta.status === "expiring" ||
          (meta.daysLeft !== null && meta.daysLeft <= 60)
      )
      .sort((a, b) => (a.meta.daysLeft ?? 9999) - (b.meta.daysLeft ?? 9999))
      .slice(0, 6);
  }, [clients]);

  const recentClients = useMemo(() => clients.slice(0, 5), [clients]);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = clients.filter((c) => {
      const meta = getRenewalMeta(c.domainRenewalDate);

      if (renewalFilter === "active" && meta.status !== "active") return false;
      if (renewalFilter === "expiring" && meta.status !== "expiring")
        return false;
      if (renewalFilter === "expired" && meta.status !== "expired")
        return false;
      if (renewalFilter === "nodomain" && c.domainName.trim() !== "")
        return false;

      if (!q) return true;
      return [
        c.clientName,
        c.businessName,
        c.domainName,
        c.phone,
        c.email,
        c.completedDate,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    const sorted = [...list];
    if (sortBy === "name") {
      sorted.sort((a, b) => a.clientName.localeCompare(b.clientName));
    } else if (sortBy === "renewal") {
      sorted.sort((a, b) => {
        if (!a.domainRenewalDate) return 1;
        if (!b.domainRenewalDate) return -1;
        return a.domainRenewalDate.localeCompare(b.domainRenewalDate);
      });
    } else if (sortBy === "completed") {
      sorted.sort((a, b) => {
        if (!a.completedDate) return 1;
        if (!b.completedDate) return -1;
        return b.completedDate.localeCompare(a.completedDate);
      });
    }
    return sorted;
  }, [clients, search, renewalFilter, sortBy]);

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const openAddForm = () => {
    setActiveSection("clients");
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowFormPassword(false);
    setStatusMessage(null);
    setFormOpen(true);
  };

  const openEditForm = (client: ClientRecord) => {
    setActiveSection("clients");
    setEditingId(client._id);
    setForm({
      clientName: client.clientName || "",
      businessName: client.businessName || "",
      domainName: client.domainName || "",
      domainPurchasedDate: client.domainPurchasedDate || "",
      domainRenewalDate: client.domainRenewalDate || "",
      phone: client.phone || "",
      email: client.email || "",
      password: client.password || "",
      completedDate: client.completedDate || "",
    });
    setShowFormPassword(false);
    setStatusMessage(null);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowFormPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    try {
      const url = editingId ? `/api/clients/${editingId}` : "/api/clients";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await res.json()) as {
        client?: ClientRecord;
        error?: string;
      };

      if (!res.ok || !data.client) {
        setStatusMessage({
          type: "error",
          text: data.error || "Failed to save client.",
        });
        setSaving(false);
        return;
      }

      const savedClient = data.client;
      setDbError(null);

      if (editingId) {
        setClients((prev) =>
          prev.map((item) => (item._id === editingId ? savedClient : item))
        );
        setStatusMessage({
          type: "success",
          text: `Updated "${savedClient.clientName}" successfully.`,
        });
      } else {
        setClients((prev) => [savedClient, ...prev]);
        setStatusMessage({
          type: "success",
          text: `Added "${savedClient.clientName}" to MongoDB.`,
        });
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while saving client.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCopyPassword = async (id: string, password: string) => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleCopyField = async (fieldKey: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const openViewModal = (client: ClientRecord) => {
    setShowModalPassword(false);
    setCopiedField(null);
    setViewingClient(client);
  };

  const closeViewModal = () => {
    setViewingClient(null);
    setShowModalPassword(false);
    setCopiedField(null);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/whoami");
    router.refresh();
  };

  const jumpToFilteredClients = (filter: RenewalFilter) => {
    setRenewalFilter(filter);
    setActiveSection("clients");
  };

  const inputClass =
    "w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#059669]";
  const labelClass =
    "block text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-1";

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 pb-16 print:min-h-0 print:bg-white print:pb-0">
      {/* Top Navigation & Filter Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Brand */}
          <div className="flex items-center gap-3">
            <img
              src="/logo/logoblack.png"
              alt="ZYWEBS"
              className="h-5 w-auto object-contain"
            />
            <span className="hidden sm:inline-flex items-center rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
              @{username}
            </span>
          </div>

          {/* Center: Top Section Filter Bar */}
          <nav
            aria-label="Workspace sections"
            className="order-3 sm:order-2 w-full sm:w-auto flex items-center rounded-xl border border-neutral-200 bg-neutral-100/80 p-1 gap-1"
          >
            {(
              [
                { id: "dashboard", label: "Dashboard" },
                { id: "clients", label: `Clients (${clients.length})` },
                { id: "invoice", label: "Invoice" },
              ] as const
            ).map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`flex-1 sm:flex-initial rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-white text-neutral-900 shadow-sm"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="order-2 sm:order-3 flex items-center gap-2">
            <button
              type="button"
              onClick={openAddForm}
              className="rounded-lg bg-[#059669] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#047857] transition-colors cursor-pointer"
            >
              + Add Client
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6 print:p-0 print:max-w-full print:space-y-0">
        {dbError && (
          <div className="no-print rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            <strong>Database not connected yet:</strong> {dbError}
          </div>
        )}

        {/* ============================================================ */}
        {/* SECTION 1: DASHBOARD OVERVIEW                                */}
        {/* ============================================================ */}
        {activeSection === "dashboard" && (
          <div className="space-y-6">
            {/* Overview Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
                  Studio Overview
                </h1>
                <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
                  Monitor client records, upcoming domain renewals, and generate
                  invoices.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={openAddForm}
                  className="rounded-lg bg-[#059669] px-4 py-2 text-xs font-medium text-white hover:bg-[#047857] transition-colors cursor-pointer"
                >
                  + New Client
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("invoice")}
                  className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
                >
                  Open Invoice
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => jumpToFilteredClients("all")}
                className="text-left rounded-xl border border-neutral-200/80 bg-white p-5 shadow-sm hover:border-neutral-300 transition-colors cursor-pointer"
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Total Clients
                </span>
                <p className="mt-2 text-2xl sm:text-3xl font-semibold text-neutral-900 font-mono">
                  {stats.total}
                </p>
                <span className="mt-1 inline-block text-[11px] text-neutral-400">
                  View all records →
                </span>
              </button>

              <button
                type="button"
                onClick={() => jumpToFilteredClients("active")}
                className="text-left rounded-xl border border-neutral-200/80 bg-white p-5 shadow-sm hover:border-[#059669]/40 transition-colors cursor-pointer"
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Active Domains
                </span>
                <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#059669] font-mono">
                  {stats.active}
                </p>
                <span className="mt-1 inline-block text-[11px] text-neutral-400">
                  More than 30 days left
                </span>
              </button>

              <button
                type="button"
                onClick={() => jumpToFilteredClients("expiring")}
                className="text-left rounded-xl border border-neutral-200/80 bg-white p-5 shadow-sm hover:border-amber-300 transition-colors cursor-pointer"
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Expiring (30d)
                </span>
                <p className="mt-2 text-2xl sm:text-3xl font-semibold text-amber-600 font-mono">
                  {stats.expiring}
                </p>
                <span className="mt-1 inline-block text-[11px] text-neutral-400">
                  Needs renewal soon
                </span>
              </button>

              <button
                type="button"
                onClick={() => jumpToFilteredClients("expired")}
                className="text-left rounded-xl border border-neutral-200/80 bg-white p-5 shadow-sm hover:border-red-300 transition-colors cursor-pointer"
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Expired Domains
                </span>
                <p className="mt-2 text-2xl sm:text-3xl font-semibold text-red-600 font-mono">
                  {stats.expired}
                </p>
                <span className="mt-1 inline-block text-[11px] text-neutral-400">
                  Past renewal date
                </span>
              </button>
            </div>

            {/* 2-Column Activity Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Domain Renewal Watchlist */}
              <div className="rounded-xl border border-neutral-200/80 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Renewal Watchlist
                  </h2>
                  <button
                    type="button"
                    onClick={() => jumpToFilteredClients("expiring")}
                    className="text-xs font-medium text-[#059669] hover:underline cursor-pointer"
                  >
                    Filter Clients
                  </button>
                </div>

                {upcomingRenewals.length === 0 ? (
                  <p className="py-8 text-center text-xs text-neutral-400">
                    No expired or upcoming renewals within 60 days.
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-100">
                    {upcomingRenewals.map(({ client, meta }) => (
                      <div
                        key={client._id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-neutral-900 truncate">
                            {client.domainName || client.businessName}
                          </p>
                          <p className="text-[11px] text-neutral-500 truncate">
                            {client.clientName} · {client.domainRenewalDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => openViewModal(client)}
                            className="text-[11px] font-medium text-[#059669] hover:underline cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(client)}
                            className="text-[11px] font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Clients */}
              <div className="rounded-xl border border-neutral-200/80 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Recent Clients
                  </h2>
                  <button
                    type="button"
                    onClick={() => jumpToFilteredClients("all")}
                    className="text-xs font-medium text-[#059669] hover:underline cursor-pointer"
                  >
                    All Clients →
                  </button>
                </div>

                {recentClients.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-xs text-neutral-400 mb-3">
                      No clients recorded yet.
                    </p>
                    <button
                      type="button"
                      onClick={openAddForm}
                      className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-black cursor-pointer"
                    >
                      Add First Client
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-neutral-100">
                    {recentClients.map((client) => (
                      <div
                        key={client._id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-neutral-900 truncate">
                            {client.clientName} ·{" "}
                            <span className="text-neutral-500 font-normal">
                              {client.businessName}
                            </span>
                          </p>
                          <p className="text-[11px] text-neutral-500 font-mono truncate">
                            {client.domainName || "No domain"} · {client.phone}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openViewModal(client)}
                            className="rounded-md border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-[#059669] hover:bg-emerald-50 cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(client)}
                            className="rounded-md border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SECTION 2: CLIENTS MANAGEMENT (ADD + FULL EDIT, NO DELETE)   */}
        {/* ============================================================ */}
        {activeSection === "clients" && (
          <div className="space-y-5">
            {/* Status Banner */}
            {statusMessage && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between ${
                  statusMessage.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                    : "border-red-200 bg-red-50 text-red-600"
                }`}
              >
                <span>{statusMessage.text}</span>
                <button
                  type="button"
                  onClick={() => setStatusMessage(null)}
                  className="text-xs font-medium opacity-70 hover:opacity-100 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Add / Edit Client Form Panel */}
            {formOpen && (
              <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-neutral-100">
                  <div>
                    <h2 className="text-base font-semibold text-neutral-900">
                      {editingId
                        ? `Edit Client — ${form.clientName || "Record"}`
                        : "Add New Client"}
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {editingId
                        ? "Update any existing fields below. Records are preserved safely."
                        : "Save new client, domain, renewal, and credential details."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelClass}>Client Name *</label>
                      <input
                        type="text"
                        required
                        value={form.clientName}
                        onChange={(e) =>
                          updateField("clientName", e.target.value)
                        }
                        placeholder="John Doe"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Business Name *</label>
                      <input
                        type="text"
                        required
                        value={form.businessName}
                        onChange={(e) =>
                          updateField("businessName", e.target.value)
                        }
                        placeholder="Acme Traders"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        placeholder="+91 98765 43210"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Email ID</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="client@example.com"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Password</label>
                      <div className="relative">
                        <input
                          type={showFormPassword ? "text" : "password"}
                          value={form.password}
                          onChange={(e) =>
                            updateField("password", e.target.value)
                          }
                          placeholder="Account / Domain password"
                          className={`${inputClass} pr-14`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowFormPassword((p) => !p)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-neutral-500 hover:text-neutral-800 cursor-pointer"
                        >
                          {showFormPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Domain Name</label>
                      <input
                        type="text"
                        value={form.domainName}
                        onChange={(e) =>
                          updateField("domainName", e.target.value)
                        }
                        placeholder="example.com"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Domain Purchased Date
                      </label>
                      <input
                        type="date"
                        value={form.domainPurchasedDate}
                        onChange={(e) =>
                          updateField("domainPurchasedDate", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Domain Renewal Date</label>
                      <input
                        type="date"
                        value={form.domainRenewalDate}
                        onChange={(e) =>
                          updateField("domainRenewalDate", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Completed Date</label>
                      <input
                        type="date"
                        value={form.completedDate}
                        onChange={(e) =>
                          updateField("completedDate", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-lg bg-[#059669] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#047857] disabled:opacity-50 cursor-pointer"
                    >
                      {saving
                        ? "Saving..."
                        : editingId
                        ? "Save Changes"
                        : "Save Client"}
                    </button>
                    <button
                      type="button"
                      onClick={closeForm}
                      className="rounded-lg border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* Clients Filter Bar */}
            <section className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-sm space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                {/* Search */}
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by client name, business, domain, phone, email..."
                  className="w-full lg:w-80 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:bg-white focus:outline-none"
                />

                {/* Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: `All (${stats.total})` },
                      { id: "active", label: `Active (${stats.active})` },
                      {
                        id: "expiring",
                        label: `Expiring (${stats.expiring})`,
                      },
                      { id: "expired", label: `Expired (${stats.expired})` },
                      {
                        id: "nodomain",
                        label: `No Domain (${stats.nodomain})`,
                      },
                    ] as const
                  ).map((pill) => {
                    const active = renewalFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setRenewalFilter(pill.id)}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? "border-[#059669] bg-[#059669]/10 text-[#059669]"
                            : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100"
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>

                {/* Sort & Add */}
                <div className="flex items-center gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort clients"
                    className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-700 focus:border-[#059669] focus:bg-white focus:outline-none cursor-pointer"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="renewal">Sort: Renewal Soonest</option>
                    <option value="completed">Sort: Completed Latest</option>
                    <option value="name">Sort: Name A–Z</option>
                  </select>

                  {!formOpen && (
                    <button
                      type="button"
                      onClick={openAddForm}
                      className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-black transition-colors cursor-pointer whitespace-nowrap"
                    >
                      + Add Client
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Clients List Table (Edit Only — No Delete) */}
            <section className="rounded-xl border border-neutral-200/80 bg-white shadow-sm overflow-hidden">
              {filteredClients.length === 0 ? (
                <div className="py-12 px-4 text-center">
                  <p className="text-xs text-neutral-500">
                    {clients.length === 0
                      ? "No clients saved yet."
                      : "No clients match the current filter."}
                  </p>
                  {clients.length === 0 && !formOpen && (
                    <button
                      type="button"
                      onClick={openAddForm}
                      className="mt-3 rounded-lg bg-[#059669] px-4 py-2 text-xs font-medium text-white hover:bg-[#047857] cursor-pointer"
                    >
                      + Add First Client
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50/70 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                        <th className="py-3 pl-5 pr-4">Client / Business</th>
                        <th className="py-3 pr-4">Domain &amp; Renewal</th>
                        <th className="py-3 pr-4">Contact</th>
                        <th className="py-3 pr-4">Password</th>
                        <th className="py-3 pr-4">Completed</th>
                        <th className="py-3 pl-2 pr-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredClients.map((client) => {
                        const meta = getRenewalMeta(client.domainRenewalDate);
                        const isRevealed = !!revealedIds[client._id];

                        return (
                          <tr
                            key={client._id}
                            className="align-top hover:bg-neutral-50/60 transition-colors"
                          >
                            <td className="py-3.5 pl-5 pr-4">
                              <div className="font-semibold text-neutral-900">
                                {client.clientName}
                              </div>
                              <div className="text-neutral-500 mt-0.5">
                                {client.businessName}
                              </div>
                            </td>

                            <td className="py-3.5 pr-4 space-y-1">
                              <div className="font-mono text-neutral-900 font-medium">
                                {client.domainName || "—"}
                              </div>
                              {client.domainPurchasedDate && (
                                <div className="text-[11px] text-neutral-500">
                                  Bought: {client.domainPurchasedDate}
                                </div>
                              )}
                              {client.domainRenewalDate && (
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-600">
                                  <span>Renew: {client.domainRenewalDate}</span>
                                  <span
                                    className={`rounded border px-1.5 py-0.2 text-[10px] font-medium ${meta.badgeClass}`}
                                  >
                                    {meta.label}
                                  </span>
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 pr-4 space-y-0.5">
                              <div className="font-mono text-neutral-800">
                                {client.phone}
                              </div>
                              <div className="text-neutral-500">
                                {client.email || "—"}
                              </div>
                            </td>

                            <td className="py-3.5 pr-4">
                              {client.password ? (
                                <div className="flex items-center gap-2 font-mono">
                                  <span className="text-neutral-800">
                                    {isRevealed ? client.password : "••••••••"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedIds((prev) => ({
                                        ...prev,
                                        [client._id]: !prev[client._id],
                                      }))
                                    }
                                    className="text-[11px] text-[#059669] hover:underline cursor-pointer"
                                  >
                                    {isRevealed ? "Hide" : "Show"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyPassword(
                                        client._id,
                                        client.password
                                      )
                                    }
                                    className="text-[11px] text-neutral-500 hover:text-neutral-900 cursor-pointer"
                                  >
                                    {copiedId === client._id ? "Copied" : "Copy"}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-neutral-400">—</span>
                              )}
                            </td>

                            <td className="py-3.5 pr-4 font-mono text-neutral-600">
                              {client.completedDate || "—"}
                            </td>

                            <td className="py-3.5 pl-2 pr-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openViewModal(client)}
                                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-400 hover:text-neutral-900 transition-colors cursor-pointer"
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditForm(client)}
                                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:border-[#059669] hover:text-[#059669] transition-colors cursor-pointer"
                                >
                                  Edit
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ============================================================ */}
        {/* SECTION 3: INVOICE GENERATOR (FRONTEND-ONLY, FULLY EDITABLE) */}
        {/* ============================================================ */}
        {activeSection === "invoice" && (
          <section>
            <InvoiceEditor clients={clients} />
          </section>
        )}
      </div>

      {/* ============================================================ */}
      {/* CLIENT DETAILS VIEW MODAL                                    */}
      {/* ============================================================ */}
      {viewingClient && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-client-title"
          onClick={closeViewModal}
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-neutral-200 bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-neutral-200 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    id="view-client-title"
                    className="text-lg sm:text-xl font-semibold text-neutral-900 tracking-tight truncate"
                  >
                    {viewingClient.clientName}
                  </h2>
                  {viewingClient.domainRenewalDate && (
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        getRenewalMeta(viewingClient.domainRenewalDate)
                          .badgeClass
                      }`}
                    >
                      {getRenewalMeta(viewingClient.domainRenewalDate).label}
                    </span>
                  )}
                </div>
                <p className="text-sm text-neutral-500 mt-0.5">
                  {viewingClient.businessName}
                </p>
              </div>

              <button
                type="button"
                onClick={closeViewModal}
                aria-label="Close client details"
                className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer text-base"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Client Name
                  </span>
                  <p className="mt-1 text-sm sm:text-base font-medium text-neutral-900">
                    {viewingClient.clientName}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Business Name
                  </span>
                  <p className="mt-1 text-sm sm:text-base font-medium text-neutral-900">
                    {viewingClient.businessName}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Phone Number
                    </span>
                    <p className="mt-1 text-sm sm:text-base font-mono text-neutral-900 break-all">
                      {viewingClient.phone}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyField("phone", viewingClient.phone)
                    }
                    className="shrink-0 text-[11px] font-medium text-[#059669] hover:underline cursor-pointer"
                  >
                    {copiedField === "phone" ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Email ID
                    </span>
                    <p className="mt-1 text-sm sm:text-base text-neutral-900 break-all">
                      {viewingClient.email || "—"}
                    </p>
                  </div>
                  {viewingClient.email && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyField("email", viewingClient.email)
                      }
                      className="shrink-0 text-[11px] font-medium text-[#059669] hover:underline cursor-pointer"
                    >
                      {copiedField === "email" ? "Copied" : "Copy"}
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Domain Name
                    </span>
                    <p className="mt-1 text-sm sm:text-base font-mono text-neutral-900 break-all">
                      {viewingClient.domainName || "—"}
                    </p>
                  </div>
                  {viewingClient.domainName && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyField("domain", viewingClient.domainName)
                      }
                      className="shrink-0 text-[11px] font-medium text-[#059669] hover:underline cursor-pointer"
                    >
                      {copiedField === "domain" ? "Copied" : "Copy"}
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Completed Date
                  </span>
                  <p className="mt-1 text-sm sm:text-base font-mono text-neutral-900">
                    {viewingClient.completedDate || "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Domain Purchased Date
                  </span>
                  <p className="mt-1 text-sm sm:text-base font-mono text-neutral-900">
                    {viewingClient.domainPurchasedDate || "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Domain Renewal Date
                  </span>
                  <p className="mt-1 text-sm sm:text-base font-mono text-neutral-900">
                    {viewingClient.domainRenewalDate || "—"}
                  </p>
                </div>
              </div>

              {/* Password Box */}
              <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Saved Account / Domain Password
                  </span>
                  <p className="mt-1 text-sm sm:text-base font-mono text-neutral-900 break-all">
                    {viewingClient.password
                      ? showModalPassword
                        ? viewingClient.password
                        : "••••••••••••"
                      : "—"}
                  </p>
                </div>
                {viewingClient.password && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowModalPassword((p) => !p)}
                      className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                    >
                      {showModalPassword ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyField("password", viewingClient.password)
                      }
                      className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-[#059669] hover:bg-emerald-50 cursor-pointer"
                    >
                      {copiedField === "password" ? "Copied" : "Copy"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50/60 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = viewingClient;
                  closeViewModal();
                  openEditForm(target);
                }}
                className="rounded-lg bg-[#059669] px-4 py-2 text-xs font-medium text-white hover:bg-[#047857] transition-colors cursor-pointer"
              >
                Edit Client
              </button>
              <button
                type="button"
                onClick={closeViewModal}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

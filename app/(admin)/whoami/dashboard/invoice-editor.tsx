"use client";

import React, { useEffect, useRef, useState } from "react";

export interface InvoiceClientOption {
  _id: string;
  clientName: string;
  businessName: string;
  domainName: string;
}

interface InvoiceItemRow {
  id: number;
  defaultTitle: string;
  defaultAmount: string;
}

const INITIAL_ROWS: InvoiceItemRow[] = [
  { id: 1, defaultTitle: "Web Development (Advance 50%)", defaultAmount: "10000" },
  { id: 2, defaultTitle: "UI/UX Interface Design", defaultAmount: "5000" },
];

export default function InvoiceEditor({
  clients = [],
}: {
  clients?: InvoiceClientOption[];
}) {
  const sheetRef = useRef<HTMLElement | null>(null);
  const advanceRef = useRef<HTMLSpanElement | null>(null);
  const dateRef = useRef<HTMLSpanElement | null>(null);
  const billedToNameRef = useRef<HTMLParagraphElement | null>(null);
  const billedToProjectRef = useRef<HTMLParagraphElement | null>(null);
  const nextIdRef = useRef(3);

  const [resetKey, setResetKey] = useState(0);
  const [rows, setRows] = useState<InvoiceItemRow[]>(INITIAL_ROWS);
  const [subTotal, setSubTotal] = useState(15000);
  const [balanceDue, setBalanceDue] = useState(7500);
  const [selectedClientId, setSelectedClientId] = useState("");

  const calculateTotal = () => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const prices = sheet.querySelectorAll<HTMLElement>(".item-price");
    let subtotal = 0;

    prices.forEach((el) => {
      const val = parseFloat(el.innerText.replace(/[^0-9.]/g, "")) || 0;
      subtotal += val;
    });

    const advText = advanceRef.current?.innerText ?? "0";
    const adv = parseFloat(advText.replace(/[^0-9.]/g, "")) || 0;
    const balance = Math.max(0, subtotal - adv);

    setSubTotal(subtotal);
    setBalanceDue(balance);
  };

  useEffect(() => {
    if (dateRef.current) {
      dateRef.current.innerText = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }, [resetKey]);

  useEffect(() => {
    calculateTotal();
  }, [rows, resetKey]);

  const addRow = () => {
    const id = nextIdRef.current++;
    setRows((prev) => [
      ...prev,
      { id, defaultTitle: "New Service Item", defaultAmount: "0" },
    ]);
  };

  const deleteRow = (id: number) => {
    setRows((prev) =>
      prev.length > 1 ? prev.filter((row) => row.id !== id) : prev
    );
  };

  const handlePrefillClient = (clientId: string) => {
    setSelectedClientId(clientId);
    const found = clients.find((c) => c._id === clientId);
    if (!found) return;

    if (billedToNameRef.current) {
      billedToNameRef.current.innerText = found.businessName
        ? `${found.clientName} — ${found.businessName}`
        : found.clientName;
    }
    if (billedToProjectRef.current) {
      billedToProjectRef.current.innerText = found.domainName
        ? `Project: Website Design & Development (${found.domainName})`
        : "Project: Website Design & Development";
    }
  };

  const handleReset = () => {
    setSelectedClientId("");
    setRows(INITIAL_ROWS);
    nextIdRef.current = 3;
    setResetKey((k) => k + 1);
  };

  return (
    <div className="py-2 sm:py-4 print:py-0">
      {/* Toolbar */}
      <div className="no-print max-w-2xl mx-auto mb-4 rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="text-neutral-500">
            Click any text on the invoice to edit
          </span>
          {clients.length > 0 && (
            <select
              value={selectedClientId}
              onChange={(e) => handlePrefillClient(e.target.value)}
              aria-label="Prefill billed client"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-700 focus:border-[#059669] focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="">Fill from saved client...</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.clientName} ({c.businessName})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-600 hover:bg-neutral-50 transition-colors cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-1.5 rounded-lg bg-neutral-900 text-xs font-medium text-white hover:bg-black transition-colors cursor-pointer"
          >
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Fully Editable A4 Invoice Sheet */}
      <main
        key={resetKey}
        ref={sheetRef}
        className="sheet invoice-sheet max-w-2xl mx-auto bg-white rounded-xl border border-neutral-200/80 p-8 sm:p-12 shadow-sm text-xs sm:text-sm"
      >
        <div className="flex justify-between items-start gap-4 pb-8 border-b border-neutral-200">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <img
                src="/logo/logoblack.png"
                alt="ZYWEBS"
                className="h-6 w-auto object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <div className="text-neutral-500 space-y-0.5 font-mono text-[11px]">
              <p contentEditable suppressContentEditableWarning>
                zywebsstudio@gmail.com
              </p>
              <p contentEditable suppressContentEditableWarning>
                +91 94955 47850
              </p>
              <p contentEditable suppressContentEditableWarning>
                zywebs.online
              </p>
            </div>
          </div>

          <div className="text-right">
            <h2
              contentEditable
              suppressContentEditableWarning
              className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-1"
            >
              INVOICE
            </h2>
            <div className="text-neutral-500 space-y-0.5 font-mono text-[11px]">
              <p>
                <span contentEditable suppressContentEditableWarning>
                  No:
                </span>{" "}
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="text-neutral-900 font-semibold"
                >
                  #ZY-01
                </span>
              </p>
              <p>
                <span contentEditable suppressContentEditableWarning>
                  Date:
                </span>{" "}
                <span
                  ref={dateRef}
                  contentEditable
                  suppressContentEditableWarning
                  className="text-neutral-900 font-semibold"
                >
                  18 Oct 2026
                </span>
              </p>
              <p>
                <span contentEditable suppressContentEditableWarning>
                  Due:
                </span>{" "}
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="text-neutral-900 font-semibold"
                >
                  On Receipt
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="py-6 border-b border-neutral-200">
          <span
            contentEditable
            suppressContentEditableWarning
            className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 inline-block mb-1"
          >
            Billed To
          </span>
          <p
            ref={billedToNameRef}
            contentEditable
            suppressContentEditableWarning
            className="font-semibold text-neutral-900 text-sm"
          >
            Client Name / Business
          </p>
          <p
            ref={billedToProjectRef}
            contentEditable
            suppressContentEditableWarning
            className="text-neutral-500 text-xs mt-0.5"
          >
            Project: Website Design &amp; Development
          </p>
        </div>

        <div className="py-6">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-neutral-200 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                <th className="pb-2">
                  <span contentEditable suppressContentEditableWarning>
                    Description
                  </span>
                </th>
                <th className="pb-2 text-right">
                  <span contentEditable suppressContentEditableWarning>
                    Amount (₹)
                  </span>
                </th>
                <th className="pb-2 w-6 text-right no-print"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm">
              {rows.map((row) => (
                <tr key={row.id} className="item-row">
                  <td className="py-3 pr-2">
                    <span
                      contentEditable
                      suppressContentEditableWarning
                      className="font-medium text-neutral-900 block"
                    >
                      {row.defaultTitle}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono font-medium">
                    <span
                      contentEditable
                      suppressContentEditableWarning
                      onInput={calculateTotal}
                      className="item-price"
                    >
                      {row.defaultAmount}
                    </span>
                  </td>
                  <td className="py-3 text-right no-print">
                    <button
                      type="button"
                      onClick={() => deleteRow(row.id)}
                      className="text-neutral-300 hover:text-red-500 text-base leading-none px-1 cursor-pointer"
                      title="Delete row"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="no-print pt-3">
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 text-xs text-[#059669] hover:text-[#047857] font-semibold cursor-pointer"
            >
              + Add Item
            </button>
          </div>
        </div>

        <div className="border-t border-neutral-200 pt-6 flex flex-col sm:flex-row justify-between gap-6">
          <div className="space-y-3">
            <div>
              <span
                contentEditable
                suppressContentEditableWarning
                className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 inline-block mb-1"
              >
                Payment UPI / Bank
              </span>
              <p className="font-mono text-xs text-neutral-800">
                <span contentEditable suppressContentEditableWarning>
                  UPI:
                </span>{" "}
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="font-semibold text-neutral-900"
                >
                  9495547850@upi
                </span>
              </p>
              <p className="font-mono text-xs text-neutral-800">
                <span contentEditable suppressContentEditableWarning>
                  GPay / PhonePe:
                </span>{" "}
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="font-semibold text-neutral-900"
                >
                  9495547850
                </span>
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                <span contentEditable suppressContentEditableWarning>
                  A/C:
                </span>{" "}
                <span contentEditable suppressContentEditableWarning>
                  ZYWEBS / Jeevan Thomas
                </span>
              </p>
            </div>

            <div>
              <span
                contentEditable
                suppressContentEditableWarning
                className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 inline-block mb-0.5"
              >
                Notes
              </span>
              <p
                contentEditable
                suppressContentEditableWarning
                className="text-xs text-neutral-500"
              >
                Payment receipt for web design and development milestone.
              </p>
            </div>
          </div>

          <div className="sm:w-64 space-y-2 font-mono text-xs text-neutral-600 sm:text-right">
            <div className="flex justify-between sm:justify-end sm:gap-6">
              <span contentEditable suppressContentEditableWarning>
                Subtotal:
              </span>
              <span className="text-neutral-900 font-semibold">
                <span contentEditable suppressContentEditableWarning>
                  ₹
                </span>
                <span>{subTotal.toLocaleString("en-IN")}</span>
              </span>
            </div>
            <div className="flex justify-between sm:justify-end sm:gap-6 text-[#059669]">
              <span contentEditable suppressContentEditableWarning>
                Advance Paid:
              </span>
              <span>
                <span contentEditable suppressContentEditableWarning>
                  ₹
                </span>
                <span
                  ref={advanceRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={calculateTotal}
                >
                  7500
                </span>
              </span>
            </div>
            <div className="pt-2 border-t border-neutral-200 flex justify-between sm:justify-end sm:gap-6 text-sm font-bold text-neutral-900">
              <span contentEditable suppressContentEditableWarning>
                Balance Due:
              </span>
              <span className="text-base text-neutral-900">
                <span contentEditable suppressContentEditableWarning>
                  ₹
                </span>
                <span>{balanceDue.toLocaleString("en-IN")}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-4 border-t border-neutral-100 flex justify-between items-center text-[10px] text-neutral-400 font-mono">
          <span contentEditable suppressContentEditableWarning>
            ZYWEBS STUDIO
          </span>
          <span contentEditable suppressContentEditableWarning>
            Authorized Receipt
          </span>
        </div>
      </main>
    </div>
  );
}

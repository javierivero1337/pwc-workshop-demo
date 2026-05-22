"use client";

import { useRef, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { todayISO } from "@/lib/format";
import {
  ACCEPTED_RECEIPT_TYPES,
  MAX_RECEIPT_SIZE_BYTES,
  type ExtractedReceipt,
} from "@/lib/receipt-extraction";
import type { NewExpense } from "@/lib/types";

type ExpenseFormProps = {
  onAdd: (expense: NewExpense) => void;
};

const inputClass =
  "w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:bg-zinc-900";

function isAcceptedReceipt(file: File): boolean {
  return ACCEPTED_RECEIPT_TYPES.has(file.type);
}

export function ExpenseForm({ onAdd }: ExpenseFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(
    null,
  );
  const [isScanning, setIsScanning] = useState(false);
  const [aiSuggested, setAiSuggested] = useState(false);
  const [scanMessage, setScanMessage] = useState("");

  function clearReceiptPreview() {
    if (receiptPreviewUrl) {
      URL.revokeObjectURL(receiptPreviewUrl);
    }
    setReceiptPreviewUrl(null);
    setReceiptFile(null);
  }

  function resetForm() {
    setDescription("");
    setAmount("");
    setCategoryId(CATEGORIES[0].id);
    setDate(todayISO());
    setAiSuggested(false);
    setScanMessage("");
    clearReceiptPreview();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function applyExtractedReceipt(extracted: ExtractedReceipt) {
    setDescription(extracted.description);
    setAmount(extracted.amount.toFixed(2));
    setCategoryId(extracted.categoryId);
    setDate(extracted.date);
    setAiSuggested(true);
    setScanMessage("Receipt scanned. Review the details below, then add the expense.");
    setError("");
  }

  async function extractFromReceipt(file: File) {
    if (!isAcceptedReceipt(file)) {
      setError("Upload a JPEG, PNG, WebP, or GIF receipt image.");
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE_BYTES) {
      setError("Receipt image must be 10 MB or smaller.");
      return;
    }

    setIsScanning(true);
    setError("");
    setScanMessage("");

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch("/api/extract-receipt", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as ExtractedReceipt & {
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Failed to scan receipt.");
        return;
      }

      applyExtractedReceipt(data);
    } catch {
      setError("Failed to scan receipt. Please try again.");
    } finally {
      setIsScanning(false);
    }
  }

  function handleReceiptSelect(file: File | null) {
    clearReceiptPreview();
    setError("");
    setScanMessage("");
    setAiSuggested(false);

    if (!file) {
      return;
    }

    if (!isAcceptedReceipt(file)) {
      setError("Upload a JPEG, PNG, WebP, or GIF receipt image.");
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE_BYTES) {
      setError("Receipt image must be 10 MB or smaller.");
      return;
    }

    setReceiptFile(file);
    setReceiptPreviewUrl(URL.createObjectURL(file));
    void extractFromReceipt(file);
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    handleReceiptSelect(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0] ?? null;
    handleReceiptSelect(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const trimmed = description.trim();
    if (!trimmed) {
      setError("Description is required.");
      return;
    }

    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    onAdd({
      description: trimmed,
      amount: parsed,
      categoryId,
      date,
    });

    resetForm();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Receipt upload
          </label>
          {aiSuggested && (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              AI categorized
            </span>
          )}
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 p-4 transition-colors dark:border-zinc-700 dark:bg-zinc-800/50"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {receiptPreviewUrl ? (
            <div className="flex flex-col gap-3">
              <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={receiptPreviewUrl}
                  alt="Receipt preview"
                  className="max-h-40 w-full object-contain bg-white dark:bg-zinc-900"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isScanning || !receiptFile}
                  onClick={() => receiptFile && void extractFromReceipt(receiptFile)}
                  className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {isScanning ? "Scanning..." : "Scan again"}
                </button>
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Replace image
                </button>
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={resetForm}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Drop a receipt image here, or choose a file to scan with AI.
              </p>
              <button
                type="button"
                disabled={isScanning}
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Upload receipt
              </button>
            </div>
          )}

          {isScanning && (
            <div className="mt-3 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-50" />
              Extracting amount, details, and category...
            </div>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Description
        </label>
        <input
          id="description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Coffee, groceries, rent..."
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="amount"
            className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-400">
              $
            </span>
            <input
              id="amount"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={`${inputClass} pl-7`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="date"
            className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Date
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="category"
          className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Category
        </label>
        <select
          id="category"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setAiSuggested(false);
          }}
          className={inputClass}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {scanMessage && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">
          {scanMessage}
        </p>
      )}

      {error && (
        <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={isScanning}
        className="mt-1 w-full rounded-xl bg-zinc-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Add Expense
      </button>
    </form>
  );
}

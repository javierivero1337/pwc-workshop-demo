import { CATEGORIES } from "./categories";

export type ExtractedReceipt = {
  description: string;
  amount: number;
  date: string;
  categoryId: string;
};

export const VALID_CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

export const ACCEPTED_RECEIPT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const MAX_RECEIPT_SIZE_BYTES = 10 * 1024 * 1024;

export function normalizeCategoryId(categoryId: string): string {
  return VALID_CATEGORY_IDS.has(categoryId) ? categoryId : "other";
}

export function buildReceiptExtractionPrompt(today: string): string {
  const categoryList = CATEGORIES.map((c) => `- ${c.id}: ${c.name}`).join(
    "\n",
  );

  return `You are an expense tracking assistant. Analyze this receipt image and extract the expense details.

Return the total amount paid (not subtotals before tax unless that is the only total shown).
Use the merchant name and a short purchase summary for the description.
If the receipt date is visible, use it in YYYY-MM-DD format. Otherwise use ${today}.

Choose the best matching category from this list:
${categoryList}

Use only one of the category IDs listed above.`;
}

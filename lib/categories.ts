export type Category = {
  id: string;
  name: string;
  color: string;
};

export const CATEGORIES: Category[] = [
  { id: "food", name: "Food & Dining", color: "#f59e0b" },
  { id: "transport", name: "Transportation", color: "#3b82f6" },
  { id: "housing", name: "Housing", color: "#8b5cf6" },
  { id: "entertainment", name: "Entertainment", color: "#ec4899" },
  { id: "shopping", name: "Shopping", color: "#10b981" },
  { id: "utilities", name: "Utilities", color: "#06b6d4" },
  { id: "health", name: "Health", color: "#ef4444" },
  { id: "other", name: "Other", color: "#71717a" },
];

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

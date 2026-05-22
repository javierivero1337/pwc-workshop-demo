import { formatCurrency } from "@/lib/format";
import type { Expense } from "@/lib/types";

type SummaryCardsProps = {
  expenses: Expense[];
};

export function SummaryCards({ expenses }: SummaryCardsProps) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const count = expenses.length;

  return (
    <div className="flex gap-3 sm:gap-4">
      <div className="flex-1 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5 sm:py-4">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Total Spent
        </p>
        <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50 sm:text-2xl">
          {formatCurrency(total)}
        </p>
      </div>
      <div className="flex-1 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5 sm:py-4">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Expenses
        </p>
        <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50 sm:text-2xl">
          {count}
        </p>
      </div>
    </div>
  );
}

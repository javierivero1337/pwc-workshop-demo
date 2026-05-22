"use client";

import { useState } from "react";
import { CategoryChart } from "@/components/CategoryChart";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseList } from "@/components/ExpenseList";
import { LoginForm } from "@/components/login-form";
import { SummaryCards } from "@/components/SummaryCards";
import { Button } from "@/components/ui/button";
import { useExpenses } from "@/hooks/useExpenses";

export function Dashboard() {
  const [showLogin, setShowLogin] = useState(false);
  const { expenses, addExpense, deleteExpense, hydrated } = useExpenses();

  if (!hydrated) {
    return (
      <div className="flex min-h-full items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-50" />
      </div>
    );
  }

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              Finance Dashboard
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Track and categorize your expenses
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowLogin(true)}>
            Login
          </Button>
        </header>

        {showLogin && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowLogin(false)}
          >
            <div
              className="relative w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowLogin(false)}
                className="absolute -top-2 -right-2 z-10 flex size-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground"
                aria-label="Close login"
              >
                ×
              </button>
              <LoginForm />
            </div>
          </div>
        )}

        <div className="mb-6">
          <SummaryCards expenses={expenses} />
        </div>

        <div className="mb-6 grid gap-4 lg:grid-cols-2 lg:gap-6">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <h2 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Spending by Category
            </h2>
            <CategoryChart expenses={expenses} />
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <h2 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Add Expense
            </h2>
            <ExpenseForm onAdd={addExpense} />
          </section>
        </div>

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <h2 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Recent Expenses
          </h2>
          <ExpenseList expenses={expenses} onDelete={deleteExpense} />
        </section>
      </div>
    </div>
  );
}

export type Expense = {
  id: string;
  description: string;
  amount: number;
  categoryId: string;
  date: string;
  createdAt: string;
};

export type NewExpense = Omit<Expense, "id" | "createdAt">;

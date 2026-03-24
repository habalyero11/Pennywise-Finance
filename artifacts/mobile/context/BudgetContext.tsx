import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Expense {
  id: string;
  date: string;
  timestamp: number;
  category: string;
  item: string;
  amount: number;
}

export interface Income {
  id: string;
  date: string;
  timestamp: number;
  source: string;
  note: string;
  amount: number;
}

interface BudgetContextType {
  expenses: Expense[];
  income: Income[];
  addExpense: (e: Omit<Expense, "id" | "timestamp">) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addIncome: (i: Omit<Income, "id" | "timestamp">) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;
  totalExpenses: number;
  totalIncome: number;
  balance: number;
  todayExpenses: number;
  todayIncome: number;
}

const BudgetContext = createContext<BudgetContextType | null>(null);

const EXPENSES_KEY = "budget_expenses";
const INCOME_KEY = "budget_income";

function makeId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 9);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);

  useEffect(() => {
    (async () => {
      const [expRaw, incRaw] = await Promise.all([
        AsyncStorage.getItem(EXPENSES_KEY),
        AsyncStorage.getItem(INCOME_KEY),
      ]);
      if (expRaw) setExpenses(JSON.parse(expRaw));
      if (incRaw) setIncome(JSON.parse(incRaw));
    })();
  }, []);

  const addExpense = useCallback(
    async (e: Omit<Expense, "id" | "timestamp">) => {
      const entry: Expense = {
        ...e,
        id: makeId(),
        timestamp: Date.now(),
      };
      const updated = [entry, ...expenses];
      setExpenses(updated);
      await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    },
    [expenses]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      const updated = expenses.filter((e) => e.id !== id);
      setExpenses(updated);
      await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    },
    [expenses]
  );

  const addIncome = useCallback(
    async (i: Omit<Income, "id" | "timestamp">) => {
      const entry: Income = {
        ...i,
        id: makeId(),
        timestamp: Date.now(),
      };
      const updated = [entry, ...income];
      setIncome(updated);
      await AsyncStorage.setItem(INCOME_KEY, JSON.stringify(updated));
    },
    [income]
  );

  const deleteIncome = useCallback(
    async (id: string) => {
      const updated = income.filter((i) => i.id !== id);
      setIncome(updated);
      await AsyncStorage.setItem(INCOME_KEY, JSON.stringify(updated));
    },
    [income]
  );

  const today = todayStr();
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const totalIncome = income.reduce((s, i) => s + i.amount, 0);
  const balance = totalIncome - totalExpenses;
  const todayExpenses = expenses
    .filter((e) => e.date === today)
    .reduce((s, e) => s + e.amount, 0);
  const todayIncome = income
    .filter((i) => i.date === today)
    .reduce((s, i) => s + i.amount, 0);

  return (
    <BudgetContext.Provider
      value={{
        expenses,
        income,
        addExpense,
        deleteExpense,
        addIncome,
        deleteIncome,
        totalExpenses,
        totalIncome,
        balance,
        todayExpenses,
        todayIncome,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error("useBudget must be used within BudgetProvider");
  return ctx;
}

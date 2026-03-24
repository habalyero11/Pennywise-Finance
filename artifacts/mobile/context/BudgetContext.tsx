import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  cancelDailyReminder,
  requestNotificationPermission,
  scheduleDailyReminder,
} from "@/utils/notifications";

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
  monthExpenses: number;
  monthIncome: number;
  notificationsEnabled: boolean;
  toggleNotifications: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const BudgetContext = createContext<BudgetContextType | null>(null);

const EXPENSES_KEY = "budget_expenses";
const INCOME_KEY = "budget_income";
const NOTIFICATIONS_KEY = "budget_notifications_enabled";

function makeId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 9);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function thisMonthPrefix() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    (async () => {
      const [expRaw, incRaw, notifRaw] = await Promise.all([
        AsyncStorage.getItem(EXPENSES_KEY),
        AsyncStorage.getItem(INCOME_KEY),
        AsyncStorage.getItem(NOTIFICATIONS_KEY),
      ]);
      if (expRaw) setExpenses(JSON.parse(expRaw));
      if (incRaw) setIncome(JSON.parse(incRaw));
      if (notifRaw !== null) {
        const enabled = JSON.parse(notifRaw);
        setNotificationsEnabled(enabled);
        if (enabled) scheduleDailyReminder();
      }
    })();
  }, []);

  const addExpense = useCallback(
    async (e: Omit<Expense, "id" | "timestamp">) => {
      const entry: Expense = { ...e, id: makeId(), timestamp: Date.now() };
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
      const entry: Income = { ...i, id: makeId(), timestamp: Date.now() };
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

  const toggleNotifications = useCallback(async () => {
    if (!notificationsEnabled) {
      const granted = await requestNotificationPermission();
      if (granted) {
        await scheduleDailyReminder();
        setNotificationsEnabled(true);
        await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(true));
      }
    } else {
      await cancelDailyReminder();
      setNotificationsEnabled(false);
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(false));
    }
  }, [notificationsEnabled]);

  const clearAllData = useCallback(async () => {
    setExpenses([]);
    setIncome([]);
    await AsyncStorage.multiRemove([EXPENSES_KEY, INCOME_KEY]);
  }, []);

  const today = todayStr();
  const monthPrefix = thisMonthPrefix();
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const totalIncome = income.reduce((s, i) => s + i.amount, 0);
  const balance = totalIncome - totalExpenses;
  const todayExpenses = expenses
    .filter((e) => e.date === today)
    .reduce((s, e) => s + e.amount, 0);
  const todayIncome = income
    .filter((i) => i.date === today)
    .reduce((s, i) => s + i.amount, 0);
  const monthExpenses = expenses
    .filter((e) => e.date.startsWith(monthPrefix))
    .reduce((s, e) => s + e.amount, 0);
  const monthIncome = income
    .filter((i) => i.date.startsWith(monthPrefix))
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
        monthExpenses,
        monthIncome,
        notificationsEnabled,
        toggleNotifications,
        clearAllData,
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

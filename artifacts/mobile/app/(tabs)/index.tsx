import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { Expense, Income, useBudget } from "@/context/BudgetContext";

function fmt(n: number) {
  return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type TxItem =
  | { kind: "expense"; data: Expense }
  | { kind: "income"; data: Income };

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const {
    expenses,
    income,
    totalExpenses,
    totalIncome,
    balance,
    todayExpenses,
    todayIncome,
    monthExpenses,
    monthIncome,
  } = useBudget();

  const combined: TxItem[] = useMemo(
    () =>
      [
        ...expenses.map((e) => ({ kind: "expense" as const, data: e })),
        ...income.map((i) => ({ kind: "income" as const, data: i })),
      ]
        .sort((a, b) => b.data.timestamp - a.data.timestamp)
        .slice(0, 10),
    [expenses, income]
  );

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of expenses) {
      map[e.category] = (map[e.category] ?? 0) + e.amount;
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [expenses]);

  const maxCat = categoryBreakdown.length > 0 ? categoryBreakdown[0][1] : 1;

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={["#6C63FF", "#9C8FFF"]}
          style={[styles.header, { paddingTop: topPad + 16 }]}
        >
          <Text style={styles.headerTitle}>Budget Tracker</Text>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text
            style={[
              styles.balanceAmount,
              { color: balance >= 0 ? "#fff" : "#FFB3B3" },
            ]}
          >
            {balance >= 0 ? "" : "-"}${fmt(Math.abs(balance))}
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={styles.statIconRow}>
                <Feather name="arrow-up-circle" size={16} color={Colors.success} />
                <Text style={styles.statCardLabel}>Total Income</Text>
              </View>
              <Text style={styles.statCardAmount}>${fmt(totalIncome)}</Text>
            </View>
            <View style={[styles.statCard, { marginLeft: 12 }]}>
              <View style={styles.statIconRow}>
                <Feather name="arrow-down-circle" size={16} color={Colors.danger} />
                <Text style={styles.statCardLabel}>Total Spent</Text>
              </View>
              <Text style={styles.statCardAmount}>${fmt(totalExpenses)}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.todayRow}>
          <View style={styles.todayCard}>
            <View style={styles.todayIconRow}>
              <Feather name="sun" size={14} color={Colors.light.subtext} />
              <Text style={styles.todayLabel}>Today Spent</Text>
            </View>
            <Text style={[styles.todayValue, { color: Colors.danger }]}>
              -${fmt(todayExpenses)}
            </Text>
          </View>
          <View style={[styles.todayCard, { marginLeft: 10 }]}>
            <View style={styles.todayIconRow}>
              <Feather name="sun" size={14} color={Colors.light.subtext} />
              <Text style={styles.todayLabel}>Today Income</Text>
            </View>
            <Text style={[styles.todayValue, { color: Colors.success }]}>
              +${fmt(todayIncome)}
            </Text>
          </View>
        </View>

        <View style={styles.monthRow}>
          <View style={styles.monthCard}>
            <View style={styles.todayIconRow}>
              <Feather name="calendar" size={14} color={Colors.light.subtext} />
              <Text style={styles.todayLabel}>This Month Spent</Text>
            </View>
            <Text style={[styles.todayValue, { color: Colors.danger }]}>
              -${fmt(monthExpenses)}
            </Text>
          </View>
          <View style={[styles.monthCard, { marginLeft: 10 }]}>
            <View style={styles.todayIconRow}>
              <Feather name="calendar" size={14} color={Colors.light.subtext} />
              <Text style={styles.todayLabel}>This Month Income</Text>
            </View>
            <Text style={[styles.todayValue, { color: Colors.success }]}>
              +${fmt(monthIncome)}
            </Text>
          </View>
        </View>

        {categoryBreakdown.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Spending by Category</Text>
            <View style={styles.card}>
              {categoryBreakdown.map(([cat, amt]) => {
                const color =
                  Colors.categories[cat] ?? Colors.categories.Other;
                const pct = amt / maxCat;
                const pctOfTotal = totalExpenses > 0 ? amt / totalExpenses : 0;
                return (
                  <View key={cat} style={styles.catRow}>
                    <View style={styles.catHeader}>
                      <View style={styles.catLabel}>
                        <View
                          style={[styles.catDot, { backgroundColor: color }]}
                        />
                        <Text style={styles.catName}>{cat}</Text>
                      </View>
                      <View style={styles.catAmts}>
                        <Text style={styles.catAmt}>${fmt(amt)}</Text>
                        <Text style={styles.catPct}>
                          {Math.round(pctOfTotal * 100)}%
                        </Text>
                      </View>
                    </View>
                    <View style={styles.barBg}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${Math.round(pct * 100)}%`, backgroundColor: color },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {combined.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="inbox" size={40} color="#CBD5E1" />
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubText}>
                Add expenses or income to get started
              </Text>
            </View>
          ) : (
            combined.map((item) => {
              if (item.kind === "expense") {
                const e = item.data as Expense;
                const catColor =
                  Colors.categories[e.category] ?? Colors.categories.Other;
                return (
                  <View key={e.id} style={styles.txRow}>
                    <View
                      style={[styles.txIcon, { backgroundColor: catColor + "20" }]}
                    >
                      <View
                        style={[styles.txDot, { backgroundColor: catColor }]}
                      />
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={styles.txLabel}>{e.item || e.category}</Text>
                      <Text style={styles.txSub}>
                        {e.category} · {formatDate(e.date)}
                      </Text>
                    </View>
                    <Text style={[styles.txAmount, { color: Colors.danger }]}>
                      -${fmt(e.amount)}
                    </Text>
                  </View>
                );
              } else {
                const i = item.data as Income;
                return (
                  <View key={i.id} style={styles.txRow}>
                    <View
                      style={[
                        styles.txIcon,
                        { backgroundColor: Colors.success + "20" },
                      ]}
                    >
                      <View
                        style={[
                          styles.txDot,
                          { backgroundColor: Colors.success },
                        ]}
                      />
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={styles.txLabel}>{i.source || "Income"}</Text>
                      <Text style={styles.txSub}>{formatDate(i.date)}</Text>
                    </View>
                    <Text style={[styles.txAmount, { color: Colors.success }]}>
                      +${fmt(i.amount)}
                    </Text>
                  </View>
                );
              }
            })
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  headerTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 12,
  },
  balanceLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
  },
  balanceAmount: {
    fontFamily: "Inter_700Bold",
    fontSize: 40,
    color: "#fff",
    marginBottom: 20,
  },
  statsRow: { flexDirection: "row" },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 14,
    padding: 14,
  },
  statIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  statCardLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
  },
  statCardAmount: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#fff",
  },
  todayRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
  },
  todayCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  todayIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  todayLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.light.subtext,
  },
  todayValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  monthRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 10,
  },
  monthCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.light.text,
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  catRow: { marginBottom: 14 },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  catLabel: { flexDirection: "row", alignItems: "center", gap: 8 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  catName: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.light.text,
  },
  catAmts: { flexDirection: "row", alignItems: "center", gap: 8 },
  catAmt: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.light.text,
  },
  catPct: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.light.subtext,
    minWidth: 32,
    textAlign: "right",
  },
  barBg: {
    height: 6,
    backgroundColor: "#F1F5F9",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  txDot: { width: 10, height: 10, borderRadius: 5 },
  txInfo: { flex: 1 },
  txLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.light.text,
  },
  txSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.light.subtext,
    marginTop: 2,
  },
  txAmount: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  empty: { alignItems: "center", paddingTop: 40, gap: 8 },
  emptyText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#94A3B8",
  },
  emptySubText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "#CBD5E1",
    textAlign: "center",
  },
});

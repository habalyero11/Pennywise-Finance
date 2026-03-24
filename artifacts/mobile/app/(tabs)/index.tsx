import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  FlatList,
  Platform,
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
  const bottomPad = isWeb ? 34 : 0;

  const {
    expenses,
    income,
    totalExpenses,
    totalIncome,
    balance,
    todayExpenses,
    todayIncome,
  } = useBudget();

  const combined: TxItem[] = [
    ...expenses.map((e) => ({ kind: "expense" as const, data: e })),
    ...income.map((i) => ({ kind: "income" as const, data: i })),
  ]
    .sort((a, b) => b.data.timestamp - a.data.timestamp)
    .slice(0, 20);

  const renderItem = ({ item }: { item: TxItem }) => {
    if (item.kind === "expense") {
      const e = item.data as Expense;
      const catColor = Colors.categories[e.category] ?? Colors.categories.Other;
      return (
        <View style={styles.txRow}>
          <View style={[styles.txDot, { backgroundColor: catColor }]} />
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
        <View style={styles.txRow}>
          <View style={[styles.txDot, { backgroundColor: Colors.success }]} />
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
  };

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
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
              <Text style={styles.statCardLabel}>Income</Text>
            </View>
            <Text style={styles.statCardAmount}>${fmt(totalIncome)}</Text>
          </View>
          <View style={[styles.statCard, { marginLeft: 12 }]}>
            <View style={styles.statIconRow}>
              <Feather name="arrow-down-circle" size={16} color={Colors.danger} />
              <Text style={styles.statCardLabel}>Expenses</Text>
            </View>
            <Text style={styles.statCardAmount}>${fmt(totalExpenses)}</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.todayRow}>
        <View style={styles.todayCard}>
          <Text style={styles.todayLabel}>Today's Spending</Text>
          <Text style={[styles.todayValue, { color: Colors.danger }]}>
            -${fmt(todayExpenses)}
          </Text>
        </View>
        <View style={[styles.todayCard, { marginLeft: 12 }]}>
          <Text style={styles.todayLabel}>Today's Income</Text>
          <Text style={[styles.todayValue, { color: Colors.success }]}>
            +${fmt(todayIncome)}
          </Text>
        </View>
      </View>

      <View style={styles.recentHeader}>
        <Text style={styles.recentTitle}>Recent Transactions</Text>
      </View>

      <FlatList
        data={combined}
        keyExtractor={(item) => item.data.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          isWeb && { paddingBottom: 34 },
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color="#CBD5E1" />
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubText}>
              Add expenses or income to get started
            </Text>
          </View>
        }
      />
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
  todayLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  todayValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  recentHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  recentTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.light.text,
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 120 },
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
  txDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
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
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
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

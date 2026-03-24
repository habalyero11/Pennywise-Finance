import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { Expense, useBudget } from "@/context/BudgetContext";

const CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Health",
  "Entertainment",
  "Other",
];

function fmt(n: number) {
  return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ExpensesScreen() {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { expenses, addExpense, deleteExpense } = useBudget();

  const [category, setCategory] = useState("Food");
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      Alert.alert("Enter a valid amount");
      return;
    }
    setSaving(true);
    await addExpense({
      date: todayStr(),
      category,
      item: item.trim(),
      amount: parsed,
    });
    setItem("");
    setAmount("");
    setSaving(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete expense?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteExpense(id),
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingBottom: bottomPad }]}>
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.headerTitle}>Add Expense</Text>
          <Text style={styles.headerSub}>Tap Save to record instantly</Text>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            <Text style={styles.label}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                const catColor =
                  Colors.categories[cat] ?? Colors.categories.Other;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.catChip,
                      active && {
                        backgroundColor: catColor,
                        borderColor: catColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        active && {
                          color: "#fff",
                          fontFamily: "Inter_600SemiBold",
                        },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.label}>What did you buy?</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Coffee, Uber ride, Groceries..."
              placeholderTextColor="#9CA3AF"
              value={item}
              onChangeText={setItem}
              returnKeyType="next"
            />

            <Text style={styles.label}>Amount ($)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor="#9CA3AF"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              returnKeyType="done"
            />

            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.8}
            >
              <Feather name="check-circle" size={20} color="#fff" />
              <Text style={styles.saveBtnText}>Save Expense</Text>
            </TouchableOpacity>

            <View style={styles.dateHint}>
              <Feather name="clock" size={13} color="#9CA3AF" />
              <Text style={styles.dateHintText}>
                Date and time saved automatically
              </Text>
            </View>
          </View>

          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>History</Text>
            {expenses.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="inbox" size={36} color="#CBD5E1" />
                <Text style={styles.emptyText}>No expenses yet</Text>
              </View>
            ) : (
              expenses.map((e: Expense) => {
                const catColor =
                  Colors.categories[e.category] ?? Colors.categories.Other;
                return (
                  <View key={e.id} style={styles.txRow}>
                    <View
                      style={[styles.catDot, { backgroundColor: catColor }]}
                    />
                    <View style={styles.txInfo}>
                      <Text style={styles.txLabel}>
                        {e.item || e.category}
                      </Text>
                      <Text style={styles.txSub}>
                        {e.category} · {formatDate(e.date)}{" "}
                        {formatTime(e.timestamp)}
                      </Text>
                    </View>
                    <Text style={[styles.txAmount, { color: Colors.danger }]}>
                      -${fmt(e.amount)}
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleDelete(e.id)}
                      style={styles.deleteBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Feather name="trash-2" size={16} color="#CBD5E1" />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: {
    backgroundColor: Colors.danger,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: "#fff",
    marginBottom: 2,
  },
  headerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
  form: {
    margin: 16,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.light.text,
    marginBottom: 8,
    marginTop: 4,
  },
  categoryScroll: { marginBottom: 14 },
  catChip: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 8,
    backgroundColor: "#F9FAFB",
  },
  catChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.light.subtext,
  },
  input: {
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.light.text,
    backgroundColor: "#FAFAFA",
    marginBottom: 14,
  },
  saveBtn: {
    backgroundColor: Colors.danger,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  saveBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#fff",
  },
  dateHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    justifyContent: "center",
  },
  dateHintText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "#9CA3AF",
  },
  historySection: { paddingHorizontal: 16 },
  historyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.light.text,
    marginBottom: 10,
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
  catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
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
  txAmount: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    marginRight: 8,
  },
  deleteBtn: { padding: 4 },
  empty: { alignItems: "center", paddingTop: 40, gap: 8 },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "#CBD5E1",
  },
});

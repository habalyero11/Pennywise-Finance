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
import { Income, useBudget } from "@/context/BudgetContext";

function fmt(n: number) {
  return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(dateStr: string) {
  const today = todayStr();
  const d = new Date(dateStr + "T00:00:00");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dateStr === today) return "Today";
  if (dateStr === tomorrow.toISOString().slice(0, 10)) return "Tomorrow";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isValidDate(str: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(str) && !isNaN(new Date(str).getTime());
}

const DATE_SHORTCUTS = [
  { label: "Yesterday", days: -1 },
  { label: "Today", days: 0 },
  { label: "Tomorrow", days: 1 },
  { label: "+1 Week", days: 7 },
  { label: "+1 Month", days: 30 },
];

function offsetDate(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function IncomeScreen() {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { income, addIncome, deleteIncome } = useBudget();

  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      Alert.alert("Enter a valid amount");
      return;
    }
    if (!isValidDate(date)) {
      Alert.alert("Enter a valid date", "Format: YYYY-MM-DD");
      return;
    }
    setSaving(true);
    await addIncome({
      date,
      source: source.trim() || "Income",
      note: note.trim(),
      amount: parsed,
    });
    setSource("");
    setAmount("");
    setDate(todayStr());
    setNote("");
    setSaving(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete income?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteIncome(id),
      },
    ]);
  };

  const upcoming = income.filter((i) => i.date > todayStr());
  const pastAndToday = income.filter((i) => i.date <= todayStr());

  const renderIncome = (i: Income) => (
    <View key={i.id} style={styles.txRow}>
      <View style={[styles.incDot, { backgroundColor: Colors.success }]} />
      <View style={styles.txInfo}>
        <Text style={styles.txLabel}>{i.source}</Text>
        <Text style={styles.txSub}>
          {formatDate(i.date)}
          {i.note ? ` · ${i.note}` : ""}
        </Text>
      </View>
      <Text style={[styles.txAmount, { color: Colors.success }]}>
        +${fmt(i.amount)}
      </Text>
      <TouchableOpacity
        onPress={() => handleDelete(i.id)}
        style={styles.deleteBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Feather name="trash-2" size={16} color="#CBD5E1" />
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingBottom: bottomPad }]}>
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.headerTitle}>Add Income</Text>
          <Text style={styles.headerSub}>
            Log today's, past, or future income
          </Text>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            <Text style={styles.label}>Source</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Salary, Freelance, Bonus..."
              placeholderTextColor="#9CA3AF"
              value={source}
              onChangeText={setSource}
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
              returnKeyType="next"
            />

            <Text style={styles.label}>Date</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.shortcutScroll}
            >
              {DATE_SHORTCUTS.map((s) => {
                const d = offsetDate(s.days);
                const active = date === d;
                return (
                  <TouchableOpacity
                    key={s.label}
                    onPress={() => setDate(d)}
                    style={[
                      styles.shortcutChip,
                      active && styles.shortcutActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.shortcutText,
                        active && styles.shortcutActiveText,
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9CA3AF"
              value={date}
              onChangeText={setDate}
              returnKeyType="next"
            />

            <Text style={styles.label}>Note (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Any details..."
              placeholderTextColor="#9CA3AF"
              value={note}
              onChangeText={setNote}
              returnKeyType="done"
            />

            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.8}
            >
              <Feather name="check-circle" size={20} color="#fff" />
              <Text style={styles.saveBtnText}>Save Income</Text>
            </TouchableOpacity>
          </View>

          {upcoming.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Feather name="calendar" size={15} color={Colors.primary} />
                <Text style={styles.sectionTitle}>Upcoming</Text>
              </View>
              {upcoming
                .sort((a, b) => a.date.localeCompare(b.date))
                .map(renderIncome)}
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="clock" size={15} color={Colors.light.subtext} />
              <Text style={styles.sectionTitle}>History</Text>
            </View>
            {pastAndToday.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="inbox" size={36} color="#CBD5E1" />
                <Text style={styles.emptyText}>No income recorded yet</Text>
              </View>
            ) : (
              pastAndToday
                .sort((a, b) => b.timestamp - a.timestamp)
                .map(renderIncome)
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
    backgroundColor: Colors.success,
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
  shortcutScroll: { marginBottom: 10 },
  shortcutChip: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 8,
    backgroundColor: "#F9FAFB",
  },
  shortcutActive: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  shortcutText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.light.subtext,
  },
  shortcutActiveText: { color: "#fff", fontFamily: "Inter_600SemiBold" },
  saveBtn: {
    backgroundColor: Colors.success,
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
  section: { paddingHorizontal: 16, marginBottom: 8 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.light.text,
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
  incDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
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

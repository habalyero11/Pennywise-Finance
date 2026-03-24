import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useBudget } from "@/context/BudgetContext";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const {
    notificationsEnabled,
    toggleNotifications,
    clearAllData,
    totalExpenses,
    totalIncome,
    expenses,
    income,
  } = useBudget();

  const [toggling, setToggling] = useState(false);

  const handleToggleNotifications = async () => {
    setToggling(true);
    await toggleNotifications();
    setToggling(false);
    if (!notificationsEnabled) {
      Alert.alert(
        "Reminders On",
        "You'll get a daily reminder at a random time between 9 AM and 8 PM to track your spending.",
        [{ text: "Got it" }]
      );
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your expenses and income records. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearAllData();
            Alert.alert("Done", "All data has been cleared.");
          },
        },
      ]
    );
  };

  function fmt(n: number) {
    return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSub}>Customize your experience</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Notifications</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: notificationsEnabled
                        ? Colors.primary + "20"
                        : "#F3F4F6",
                    },
                  ]}
                >
                  <Feather
                    name="bell"
                    size={18}
                    color={
                      notificationsEnabled ? Colors.primary : Colors.light.subtext
                    }
                  />
                </View>
                <View>
                  <Text style={styles.rowTitle}>Daily Reminder</Text>
                  <Text style={styles.rowSub}>
                    {notificationsEnabled
                      ? "Reminder scheduled at a random time daily"
                      : "Get reminded to track your spending"}
                  </Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                disabled={toggling}
                trackColor={{
                  false: "#E5E7EB",
                  true: Colors.primary,
                }}
                thumbColor="#fff"
                ios_backgroundColor="#E5E7EB"
              />
            </View>

            {notificationsEnabled && (
              <View style={styles.notifNote}>
                <Feather name="info" size={13} color={Colors.primary} />
                <Text style={styles.notifNoteText}>
                  Reminder fires once daily at a randomly chosen time between 9
                  AM and 8 PM. Reschedules a new random time each app launch.
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Your Data</Text>
          <View style={styles.card}>
            <View style={styles.statRow}>
              <View style={styles.statItem}>
                <Feather name="file-text" size={20} color={Colors.light.subtext} />
                <Text style={styles.statNum}>{expenses.length}</Text>
                <Text style={styles.statLbl}>Expenses</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Feather name="dollar-sign" size={20} color={Colors.light.subtext} />
                <Text style={styles.statNum}>{income.length}</Text>
                <Text style={styles.statLbl}>Income Records</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Feather
                  name="trending-up"
                  size={20}
                  color={
                    totalIncome - totalExpenses >= 0
                      ? Colors.success
                      : Colors.danger
                  }
                />
                <Text
                  style={[
                    styles.statNum,
                    {
                      color:
                        totalIncome - totalExpenses >= 0
                          ? Colors.success
                          : Colors.danger,
                      fontSize: 14,
                    },
                  ]}
                >
                  ${fmt(Math.abs(totalIncome - totalExpenses))}
                </Text>
                <Text style={styles.statLbl}>Net Balance</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Danger Zone</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.dangerRow}
              onPress={handleClearData}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBox, { backgroundColor: Colors.danger + "15" }]}>
                <Feather name="trash-2" size={18} color={Colors.danger} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: Colors.danger }]}>
                  Clear All Data
                </Text>
                <Text style={styles.rowSub}>
                  Permanently delete all expenses and income
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#CBD5E1" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>About</Text>
          <View style={styles.card}>
            <View style={styles.aboutRow}>
              <View
                style={[styles.iconBox, { backgroundColor: Colors.primary + "20" }]}
              >
                <Feather name="shield" size={18} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>100% Offline & Private</Text>
                <Text style={styles.rowSub}>
                  All data is stored locally on your device. Nothing is sent to
                  any server.
                </Text>
              </View>
            </View>
            <View style={styles.cardDivider} />
            <View style={styles.aboutRow}>
              <View
                style={[styles.iconBox, { backgroundColor: Colors.success + "20" }]}
              >
                <Feather name="smartphone" size={18} color={Colors.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Budget Tracker</Text>
                <Text style={styles.rowSub}>Version 1.0.0</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: {
    backgroundColor: Colors.primary,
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
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: Colors.light.subtext,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 2,
  },
  rowSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.light.subtext,
    maxWidth: 220,
  },
  notifNote: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    padding: 10,
    backgroundColor: Colors.primary + "10",
    borderRadius: 10,
    alignItems: "flex-start",
  },
  notifNoteText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.primary,
    flex: 1,
    lineHeight: 17,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.light.text,
  },
  statLbl: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.light.subtext,
    textAlign: "center",
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#E5E7EB",
  },
  dangerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  aboutRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 14,
  },
});

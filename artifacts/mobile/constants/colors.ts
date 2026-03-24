const primary = "#6C63FF";
const success = "#22C55E";
const danger = "#EF4444";

export default {
  primary,
  success,
  danger,
  warning: "#F59E0B",
  light: {
    text: "#1A1A2E",
    subtext: "#6B7280",
    background: "#F4F5FF",
    card: "#FFFFFF",
    border: "#E5E7EB",
    tint: primary,
    tabIconDefault: "#9CA3AF",
    tabIconSelected: primary,
  },
  categories: {
    Food: "#FF6B6B",
    Transport: "#4ECDC4",
    Bills: "#45B7D1",
    Shopping: "#96CEB4",
    Health: "#F9A8D4",
    Entertainment: "#C4B5FD",
    Other: "#CBD5E1",
  } as Record<string, string>,
};

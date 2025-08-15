// styles/buttonStyles.ts (or wherever you define your styles)
import { Platform, StyleSheet } from "react-native";

export const buttonStyles = StyleSheet.create({
  button: {
    backgroundColor: "#006400",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    color: "white",
    fontFamily: Platform.select({
      ios: "Ayurvedic-Heading",
      android: "serif",
    }),
  },
});

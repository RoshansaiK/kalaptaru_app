import {
  View,
  ImageBackground,
  StyleSheet,
  Image,
  SafeAreaView,
  Dimensions,
  Platform,
} from "react-native";
import React from "react";

const { height } = Dimensions.get("window");

interface SharedAuthLayoutProps {
  children: React.ReactNode;
}

export default function SharedAuthLayout({ children }: SharedAuthLayoutProps) {
  return (
    <ImageBackground
      source={require("../assets/images/back.png")}
      style={styles.background}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.logoContainer}></View>
        <View style={styles.contentWrapper}>{children}</View>
      </SafeAreaView>
    </ImageBackground>
  );
}

// ✅ Official Button Style
export const buttonStyles = StyleSheet.create({
  button: {
    backgroundColor: "#208A4E",
    paddingVertical: 14,
    borderRadius: 6,
    width: "95%",
    alignItems: "center",
    marginTop: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 1,
    textTransform: "uppercase",
    fontFamily: Platform.select({
      ios: "System", // Changed to a system default font
      android: "sans-serif-medium",
    }),
  },
});

// ✅ Medical-Themed Text Styles
export const textStyles = StyleSheet.create({
  baseText: {
    fontFamily: Platform.select({
      ios: "System", // Changed to a system default font
      android: "sans-serif",
    }),
    fontSize: 14,
    color: "#4A4A4A",
    lineHeight: 20,
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#208A4E",
    fontFamily: Platform.select({
      ios: "System", // Changed to a system default font
      android: "sans-serif",
    }),
  },
  subheading: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
    color: "#777777",
    fontFamily: Platform.select({
      ios: "System", // Changed to a system default font
      android: "sans-serif",
    }),
  },
});

// ✅ Main Layout Styles
const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: "cover",
  },
  safeArea: {
    flex: 1,
  },
  logoContainer: {
    position: "absolute",
    top: 50,
    left: 20,
  },
  logoBackground: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 5,
    padding: 6,
  },
  logo: {
    width: 170,
    height: 55,
    resizeMode: "contain",
  },
  contentWrapper: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    paddingVertical: 35,
    paddingHorizontal: 20,
    alignItems: "center",
  },
});

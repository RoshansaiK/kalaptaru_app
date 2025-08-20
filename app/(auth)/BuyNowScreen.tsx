import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  StatusBar,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const colors = {
  green: "#1E7145",
  darkGreen: "#155734",
  white: "#FFFFFF",
  gray: "#777777",
  black: "#000000",
  lightGray: "#F0F0F0",
  lightGreen: "#D1E7DD",
};

export default function BuyNowScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { orderSummary, totalPrice } = params;

  // Use useEffect to check for required parameters on component load
  useEffect(() => {
    if (!orderSummary || !totalPrice) {
      Alert.alert(
        "Error",
        "Order details not found. Please try placing your order again."
      );
      // Navigate back to a safe place if no data is found
      router.replace("/");
    }
  }, [orderSummary, totalPrice, router]);

  const handleGoHome = () => {
    // Navigate back to the root of your app using replace to prevent going back to this screen
    router.replace("/");
  };

  if (!orderSummary || !totalPrice) {
    // Render a fallback or loading state if data is missing
    return (
      <SafeAreaView style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading order details...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Ionicons
          name="checkmark-circle-outline"
          size={120}
          color={colors.green}
        />
        <Text style={styles.title}>Order Placed!</Text>
        <Text style={styles.message}>
          Your order for the following items has been successfully processed.
        </Text>
        <Text style={styles.itemSummary}>{orderSummary}</Text>
        <Text style={styles.totalPrice}>
          ₹{parseFloat(totalPrice as string).toFixed(2)}
        </Text>
        <TouchableOpacity style={styles.goHomeButton} onPress={handleGoHome}>
          <Text style={styles.goHomeButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
    backgroundColor: colors.white,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: colors.gray,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.green,
    marginTop: 20,
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: colors.gray,
    textAlign: "center",
    marginBottom: 10,
  },
  itemSummary: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.black,
    textAlign: "center",
    marginBottom: 20,
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.darkGreen,
    marginTop: 10,
    marginBottom: 30,
  },
  goHomeButton: {
    backgroundColor: colors.green,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  goHomeButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});

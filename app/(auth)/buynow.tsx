import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  StatusBar,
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
  const { medicineName, quantity, totalPrice } = params;

  const handleGoHome = () => {
    router.push("/");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Ionicons
          name="checkmark-circle-outline"
          size={120}
          color={colors.green}
        />
        <Text style={styles.title}>Purchase Successful!</Text>
        <Text style={styles.message}>
          Your order for {quantity} x {medicineName} has been placed.
        </Text>
        <Text style={styles.totalPrice}>Total Paid: ₹{totalPrice}</Text>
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

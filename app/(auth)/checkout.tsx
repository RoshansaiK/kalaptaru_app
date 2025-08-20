import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Platform,
  StatusBar,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../context/AuthContext";
import { Ionicons, FontAwesome } from "@expo/vector-icons";

// Define a consistent color palette
const colors = {
  green: "#1E7145",
  darkGreen: "#155734",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#F0F0F0",
  black: "#000000",
  red: "#DC3545",
  yellow: "#FFD700",
  lightGreen: "#D1E7DD",
  cardBackground: "#FAFAFA",
  shadowColor: "rgba(0, 0, 0, 0.1)",
};

export default function CheckoutScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams();
  const { medicineName, quantity, totalPrice, medicineId } = params;

  // State variables for delivery details
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [loading, setLoading] = useState(false);

  // UseEffect to fetch user details and pre-fill form
  useEffect(() => {
    const fetchUserDetails = async () => {
      if (!session?.user) return;

      const { data, error } = await supabase
        .from("users")
        .select("location, mobile_number")
        .eq("id", session.user.id)
        .single();

      if (error && error.message.includes("rows")) {
        console.warn("No user profile found. Proceeding with empty form.");
      } else if (error) {
        console.error("Error fetching user details:", error);
      } else if (data) {
        const locationParts = data.location
          ? data.location.split(", ")
          : ["", ""];
        setCity(locationParts[0] || "");
        setCountry(locationParts[1] || "");
        setPhoneNumber(data.mobile_number || "");
      }
    };
    fetchUserDetails();
  }, [session]);

  const handlePlaceOrder = async () => {
    if (!session?.user) {
      Alert.alert("Error", "You must be logged in to place an order.");
      return;
    }

    if (!city || !phoneNumber || !country) {
      Alert.alert("Error", "Please fill in all address details.");
      return;
    }

    if (!selectedPayment) {
      Alert.alert("Error", "Please select a payment method.");
      return;
    }
    // Ensure that key order details are present
    if (!medicineId || !medicineName || !quantity || !totalPrice) {
      Alert.alert("Error", "Missing order details. Please try again.");
      return;
    }

    setLoading(true);

    try {
      // Step 1: Create the item_details object
      const orderItem = {
        medicine_id: medicineId,
        medicine_name: medicineName,
        quantity: quantity,
      };

      // Step 2: Insert the order into the 'orders' table
      const { error: orderError } = await supabase.from("orders").insert({
        user_id: session.user.id,
        total_price: parseFloat(totalPrice as string),
        status: "Processing",
        delivery_city: city,
        delivery_country: country,
        delivery_phone_number: phoneNumber,
        payment_method: selectedPayment,
        item_details: orderItem, // Store the JSON object here
      });

      if (orderError) {
        throw orderError;
      }

      // Step 3: Update the user's details in the 'users' table
      const { error: userUpdateError } = await supabase.from("users").upsert(
        {
          id: session.user.id,
          location: `${city}, ${country}`,
          mobile_number: phoneNumber,
        },
        { onConflict: "id" }
      );

      if (userUpdateError) {
        console.error("Failed to update user profile:", userUpdateError);
        // Don't throw an error here, the order was already placed.
      }

      // Step 4: Navigate to a confirmation screen
      Alert.alert("Success", "Your order has been placed successfully!");
      router.replace({
        pathname: "/buynow", // Or a dedicated order confirmation screen
        params: {
          medicineName: medicineName,
          quantity: quantity,
          totalPrice: totalPrice,
        },
      });
    } catch (e: any) {
      console.error("Order placement error:", e);
      Alert.alert("Checkout Error", `Failed to place order: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <FontAwesome name="arrow-left" size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Item:</Text>
            <Text style={styles.summaryText}>{medicineName}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Quantity:</Text>
            <Text style={styles.summaryText}>{quantity}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Price:</Text>
            <Text style={styles.summaryPrice}>₹{totalPrice}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Shipping Information</Text>
          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor={colors.gray}
            value={city}
            onChangeText={setCity}
            autoCapitalize="words"
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor={colors.gray}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Country"
            placeholderTextColor={colors.gray}
            value={country}
            onChangeText={setCountry}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentOptions}>
            <TouchableOpacity
              style={[
                styles.paymentButton,
                selectedPayment === "gpay" && styles.selectedPayment,
              ]}
              onPress={() => setSelectedPayment("gpay")}
            >
              <Ionicons
                name="logo-google"
                size={24}
                color={selectedPayment === "gpay" ? colors.green : colors.gray}
              />
              <Text style={styles.paymentButtonText}>GPay</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.paymentButton,
                selectedPayment === "phonepe" && styles.selectedPayment,
              ]}
              onPress={() => setSelectedPayment("phonepe")}
            >
              <Ionicons
                name="phone-portrait-outline"
                size={24}
                color={
                  selectedPayment === "phonepe" ? colors.green : colors.gray
                }
              />
              <Text style={styles.paymentButtonText}>PhonePe</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.paymentButton,
                selectedPayment === "card" && styles.selectedPayment,
              ]}
              onPress={() => setSelectedPayment("card")}
            >
              <Ionicons
                name="card-outline"
                size={24}
                color={selectedPayment === "card" ? colors.green : colors.gray}
              />
              <Text style={styles.paymentButtonText}>Card</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerPrice}>Total: ₹{totalPrice}</Text>
        <TouchableOpacity
          style={styles.placeOrderButton}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          <Text style={styles.placeOrderButtonText}>
            {loading ? "Placing Order..." : "Place Order"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lightGray,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: colors.green,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 8,
    zIndex: 1,
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.white,
  },
  scrollViewContent: {
    padding: 20,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.darkGreen,
    marginBottom: 15,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: colors.gray,
  },
  summaryText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
  },
  summaryPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  input: {
    backgroundColor: colors.lightGray,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  paymentOptions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
  },
  paymentButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.lightGray,
    borderRadius: 10,
    padding: 15,
    flex: 1,
    marginHorizontal: 5,
  },
  selectedPayment: {
    borderColor: colors.green,
  },
  paymentButtonText: {
    marginLeft: 10,
    fontSize: 14,
    fontWeight: "bold",
    color: colors.black,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  footerPrice: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  placeOrderButton: {
    backgroundColor: colors.green,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: "center",
  },
  placeOrderButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});

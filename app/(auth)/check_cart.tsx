import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  StatusBar,
  Alert,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../context/AuthContext";

// Define a type for the cart item, for better type-safety
interface CartItem {
  id: string; // The cart item's UUID
  medicine_id: number;
  name: string;
  image_url: string;
  price: number;
  quantity: number;
}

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

export default function CheckCartScreen() {
  const router = useRouter();
  const { session, mobileNumber } = useAuth();

  const params = useLocalSearchParams();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [phoneNumber, setPhoneNumber] = useState(mobileNumber || "");
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState("PhonePe");
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  const { cartItems: cartItemsParam, totalPrice: totalPriceParam } = params;

  useEffect(() => {
    if (cartItemsParam && totalPriceParam) {
      try {
        const parsedCart = JSON.parse(cartItemsParam as string);
        setCartItems(parsedCart);
        setTotalPrice(parseFloat(totalPriceParam as string));
      } catch (e) {
        console.error("Failed to parse cart items:", e);
        Alert.alert("Error", "Failed to load cart data. Please try again.");
        router.back();
      }
    } else {
      Alert.alert(
        "Cart Empty",
        "Your cart is empty or could not be loaded. Please go back and add items."
      );
    }
  }, [cartItemsParam, totalPriceParam, router]);

  useEffect(() => {
    const fetchUserDetails = async () => {
      if (!session?.user) {
        setIsLoadingUser(false);
        return;
      }

      const { data, error } = await supabase
        .from("users")
        .select("location, mobile_number")
        .eq("id", session.user.id)
        .single();

      if (error && error.message.includes("rows")) {
        console.warn(
          "No user record found, proceeding without pre-filled data."
        );
      } else if (error) {
        console.error("Error fetching user details:", error);
        Alert.alert("Error", "Failed to fetch user details. Please try again.");
      } else if (data) {
        const locationParts = data.location
          ? data.location.split(", ")
          : ["", ""];
        setCity(locationParts[0] || "");
        setCountry(locationParts[1] || "");
        setPhoneNumber(data.mobile_number || mobileNumber || "");
      }
      setIsLoadingUser(false);
    };

    fetchUserDetails();
  }, [session, mobileNumber]);

  const handlePlaceOrder = async () => {
    if (!session?.user || isProcessing) return;

    if (cartItems.length === 0) {
      Alert.alert(
        "Empty Cart",
        "Your cart is empty. Add items before checking out."
      );
      router.back();
      return;
    }

    if (!city || !country || !phoneNumber) {
      Alert.alert("Missing Details", "Please fill in all delivery details.");
      return;
    }

    setIsProcessing(true);

    try {
      // Step 1: Prepare the items_details array for the jsonb column
      const itemsDetails = cartItems.map((item) => ({
        medicine_id: item.medicine_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));

      // Step 2: Insert order into the 'orders' table
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: session.user.id,
          total_price: totalPrice,
          status: "Processing",
          delivery_city: city,
          delivery_country: country,
          delivery_phone_number: phoneNumber,
          payment_method: selectedPayment,
          item_details: itemsDetails, // Correctly use the jsonb column name
        })
        .select();

      if (orderError) throw orderError;
      if (!orderData || orderData.length === 0)
        throw new Error("Order not created.");

      // Step 3: Clear the user's cart
      const { error: cartError } = await supabase
        .from("carts")
        .delete()
        .eq("user_id", session.user.id);

      if (cartError) {
        console.error("Failed to clear cart:", cartError);
      }

      // Step 4: Update the user's details with the latest delivery details
      const { error: userUpdateError } = await supabase.from("users").upsert(
        {
          id: session.user.id,
          location: `${city}, ${country}`,
          mobile_number: phoneNumber,
        },
        { onConflict: "id" }
      );

      if (userUpdateError) {
        console.error("Failed to update user details:", userUpdateError);
      }

      // Step 5: Navigate to the confirmation page
      const orderSummary = cartItems
        .map((item) => `${item.quantity} x ${item.name}`)
        .join(", ");

      router.push({
        pathname: "/BuyNowScreen",
        params: {
          orderSummary: orderSummary,
          totalPrice: totalPrice.toFixed(2),
        },
      });
    } catch (error: any) {
      console.error("Checkout failed:", error);
      Alert.alert("Checkout Error", `Failed to place order: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoadingUser) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.green} />
        <Text style={styles.loadingText}>Loading user details...</Text>
      </View>
    );
  }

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

      <ScrollView style={styles.scrollView}>
        {/* Order Summary Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {cartItems.length > 0 ? (
            cartItems.map((item) => (
              <View key={item.id} style={styles.orderItem}>
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.itemImage}
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>₹{item.price.toFixed(2)}</Text>
                </View>
                <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyCartText}>
              No items in cart to display.
            </Text>
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>Total Price:</Text>
            <Text style={styles.totalPrice}>₹{totalPrice.toFixed(2)}</Text>
          </View>
        </View>

        {/* Delivery Details Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Delivery Details</Text>
          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor={colors.gray}
            value={city}
            onChangeText={setCity}
          />
          <TextInput
            style={styles.input}
            placeholder="Country"
            placeholderTextColor={colors.gray}
            value={country}
            onChangeText={setCountry}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor={colors.gray}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
        </View>

        {/* Payment Method Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <TouchableOpacity
            style={[
              styles.paymentOption,
              selectedPayment === "PhonePe" && styles.paymentOptionSelected,
            ]}
            onPress={() => setSelectedPayment("PhonePe")}
          >
            <Ionicons
              name="phone-portrait-outline"
              size={24}
              color={colors.darkGreen}
            />
            <Text style={styles.paymentText}>Pay with PhonePe</Text>
            {selectedPayment === "PhonePe" && (
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={colors.green}
              />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.paymentOption,
              selectedPayment === "Cash on Delivery" &&
                styles.paymentOptionSelected,
            ]}
            onPress={() => setSelectedPayment("Cash on Delivery")}
          >
            <Ionicons
              name="wallet-outline"
              size={24}
              color={colors.darkGreen}
            />
            <Text style={styles.paymentText}>Cash on Delivery</Text>
            {selectedPayment === "Cash on Delivery" && (
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={colors.green}
              />
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            isProcessing && styles.checkoutButtonDisabled,
          ]}
          onPress={handlePlaceOrder}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.checkoutButtonText}>
              Place Order: ₹{totalPrice.toFixed(2)}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lightGray,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.lightGray,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: colors.gray,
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
  scrollView: {
    flex: 1,
    padding: 20,
  },
  sectionCard: {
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
    color: colors.black,
    marginBottom: 15,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    paddingBottom: 15,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 15,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
  },
  itemPrice: {
    fontSize: 14,
    color: colors.darkGreen,
    marginTop: 5,
  },
  itemQuantity: {
    fontSize: 14,
    color: colors.gray,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  totalText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
  },
  totalPrice: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.green,
  },
  input: {
    height: 50,
    borderColor: colors.lightGray,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    color: colors.black,
    backgroundColor: colors.lightGray,
    fontSize: 16,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: colors.cardBackground,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  paymentOptionSelected: {
    borderColor: colors.green,
  },
  paymentText: {
    flex: 1,
    fontSize: 16,
    color: colors.black,
    fontWeight: "500",
  },
  bottomContainer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  checkoutButton: {
    backgroundColor: colors.green,
    borderRadius: 30,
    paddingVertical: 18,
    width: "100%",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  checkoutButtonDisabled: {
    backgroundColor: colors.darkGreen,
    opacity: 0.7,
  },
  checkoutButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  emptyCartText: {
    textAlign: "center",
    color: colors.gray,
    fontSize: 16,
    marginTop: 10,
  },
});

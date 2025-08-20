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
  ImageBackground,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../context/AuthContext";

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

interface CartItem {
  id: string;
  medicine_id: number;
  name: string;
  image_url: string;
  price: number;
  quantity: number;
}

// Interface to match the data shape from the Supabase join
interface FetchedCartItem {
  id: string;
  quantity: number;
  price: number;
  medicine_id: number;
  medicines: {
    name: string;
    image_url: string;
  };
}

export default function CartScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState(0);

  const fetchCartItems = async () => {
    const user = session?.user;

    if (!user) {
      console.error("User not logged in.");
      setCart([]);
      setCartTotal(0);
      return;
    }

    const { data, error } = (await supabase
      .from("carts")
      .select(
        `
        id,
        medicine_id,
        quantity,
        price,
        medicines (
          name,
          image_url
        )
      `
      )
      .eq("user_id", user.id)) as {
      data: FetchedCartItem[] | null;
      error: any;
    };

    if (error) {
      console.error("Error fetching cart items:", error);
    } else {
      const formattedCart: CartItem[] = (data || []).map((item) => ({
        id: item.id,
        medicine_id: item.medicine_id,
        name: item.medicines.name,
        image_url: item.medicines.image_url,
        quantity: item.quantity,
        price: item.price,
      }));
      setCart(formattedCart);
      const total = formattedCart.reduce((sum, item) => sum + item.price, 0);
      setCartTotal(total);
    }
  };

  const removeFromCart = async (itemId: string) => {
    const { error } = await supabase.from("carts").delete().eq("id", itemId);
    if (error) {
      console.error("Error removing item from cart:", error);
    } else {
      fetchCartItems();
    }
  };

  const handleCheckout = () => {
    if (!session?.user) {
      Alert.alert("Login Required", "Please log in to proceed to checkout.");
      return;
    }

    if (cart.length === 0) {
      Alert.alert(
        "Cart is Empty",
        "Add items to your cart before checking out."
      );
      return;
    }

    // Convert cart items to a JSON string for passing as a URL parameter
    const cartItemsString = JSON.stringify(cart);

    router.push({
      pathname: "/check_cart",
      params: {
        cartItems: cartItemsString,
        totalPrice: cartTotal.toFixed(2),
      },
    });
  };

  useEffect(() => {
    fetchCartItems();
  }, [session]);

  if (cart.length === 0) {
    return (
      <ImageBackground
        source={require("../../assets/images/wall.png")} // Make sure this path is correct
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <FontAwesome name="arrow-left" size={24} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Your Cart</Text>
          </View>
          <View style={styles.emptyCartContainer}>
            <Ionicons name="cart-outline" size={100} color={colors.gray} />
            <Text style={styles.emptyCartText}>Your cart is empty.</Text>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.shopNowButton}
            >
              <Text style={styles.shopNowButtonText}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={require("../../assets/images/wall.png")} // Make sure this path is correct
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Cart ({cart.length})</Text>
        </View>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          {cart.map((item) => (
            <View key={item.id} style={styles.cartItemCard}>
              <Image
                source={{ uri: item.image_url }}
                style={styles.cartItemImage}
              />
              <View style={styles.itemDetails}>
                <Text style={styles.cartItemName}>{item.name}</Text>
                <Text style={styles.cartItemQuantity}>
                  Quantity: {item.quantity}
                </Text>
                <Text style={styles.cartItemPrice}>
                  ₹{item.price.toFixed(2)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => removeFromCart(item.id)}
                style={styles.removeButton}
              >
                <Ionicons name="close-circle" size={24} color={colors.red} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
        <View style={styles.checkoutContainer}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total:</Text>
            <Text style={styles.totalPrice}>₹{cartTotal.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={handleCheckout}
          >
            <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
    backgroundColor: "transparent",
  },
  backgroundImage: {
    flex: 1,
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
  cartItemCard: {
    // New styles for vertical layout
    flexDirection: "column", // Stack children vertically
    alignItems: "stretch", // Stretch children to fill the width
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    overflow: "hidden", // Ensures the border radius is applied to the image
  },
  cartItemImage: {
    // Image now takes full width
    width: "100%",
    height: 150, // Set a fixed height for the image
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    marginBottom: 15,
  },
  itemDetails: {
    // This view now contains the content below the image
    paddingHorizontal: 5,
    paddingBottom: 5,
  },
  cartItemName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
  },
  cartItemPrice: {
    fontSize: 16,
    color: colors.darkGreen,
    marginTop: 5,
  },
  cartItemQuantity: {
    fontSize: 14,
    color: colors.gray,
  },
  removeButton: {
    // Positioning the remove button in the corner
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 2,
    backgroundColor: colors.white,
    borderRadius: 50,
  },
  checkoutContainer: {
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 15,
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
  checkoutButton: {
    backgroundColor: colors.green,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 25,
    width: "100%",
    alignItems: "center",
  },
  checkoutButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyCartContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyCartText: {
    fontSize: 18,
    color: colors.gray,
    marginTop: 10,
    marginBottom: 20,
  },
  shopNowButton: {
    backgroundColor: colors.green,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  shopNowButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});

import React, { useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  ImageBackground,
  Platform,
  StatusBar,
  Alert,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { CartContext } from "../../context/CartContext";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../context/AuthContext";

// Define a new, elegant green-based color palette
const colors = {
  primary: "#1A522A", // A deep, elegant forest green
  secondary: "#43A047", // A lively emerald green for accents
  accent: "#FFB300", // A bright, warm gold for a pop of color
  textDark: "#333333", // Dark gray for body text
  textLight: "#FFFFFF", // White text
  background: "#F9F9F9", // A clean, light gray for the overall background
  card: "rgba(255, 255, 255, 0.95)", // A slightly transparent white for the card
  shadow: "rgba(0, 0, 0, 0.15)", // A subtle shadow color
  starGold: "#FFC107", // A classic star rating gold
};

// Define a type for the medicine data, to ensure type safety
interface Medicine {
  id: number;
  name: string;
  description: string;
  image_url: string;
  rating: number;
  problems_for: string;
  price: number;
}

export default function MedicineBuyScreen() {
  const router = useRouter();
  const { addToCart } = useContext(CartContext);
  const { session } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);

  const params = useLocalSearchParams();
  const medicineString = params.medicine;
  const medicine: Medicine | null = medicineString
    ? JSON.parse(medicineString as string)
    : null;

  useEffect(() => {
    if (medicine) {
      setTotalPrice(medicine.price * quantity);
    }
  }, [quantity, medicine]);

  if (!medicine) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={24} color={colors.textLight} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Medicine Details</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>No medicine data available.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleIncreaseQuantity = () => {
    setQuantity((prevQuantity) => prevQuantity + 1);
  };

  const handleDecreaseQuantity = () => {
    setQuantity((prevQuantity) => (prevQuantity > 1 ? prevQuantity - 1 : 1));
  };

  const handleAddToCartAndStore = async () => {
    const user = session?.user;

    if (!user) {
      Alert.alert("Login Required", "Please log in to add items to your cart.");
      return;
    }

    Alert.alert(
      "Add to Cart",
      `Do you want to add ${quantity} x ${medicine.name} to your cart?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Add",
          onPress: async () => {
            const { data: existingCartItem, error: fetchError } = await supabase
              .from("carts")
              .select("*")
              .eq("user_id", user.id)
              .eq("medicine_id", medicine.id)
              .single();

            if (fetchError && fetchError.code !== "PGRST116") {
              console.error("Error fetching cart item:", fetchError);
              Alert.alert(
                "Error",
                "Failed to check your cart. Please try again."
              );
              return;
            }

            let response;
            if (existingCartItem) {
              const newQuantity = existingCartItem.quantity + quantity;
              const newPrice = existingCartItem.price + totalPrice;
              response = await supabase
                .from("carts")
                .update({ quantity: newQuantity, price: newPrice })
                .eq("id", existingCartItem.id)
                .select();
            } else {
              response = await supabase.from("carts").insert([
                {
                  user_id: user.id,
                  medicine_id: medicine.id,
                  quantity: quantity,
                  price: totalPrice,
                },
              ]);
            }

            if (response.error) {
              console.error(
                "Error updating/inserting into carts table:",
                response.error
              );
              Alert.alert(
                "Error",
                "Failed to update your cart. Please try again."
              );
            } else {
              Alert.alert(
                "Added to Cart",
                `${quantity} x ${medicine.name} has been added to your cart.`
              );
              setQuantity(1);
            }
          },
        },
      ]
    );
  };

  const handleBuyNow = () => {
    if (!session) {
      Alert.alert("Login Required", "Please log in to make a purchase.");
      return;
    }

    // Navigate to the new 'checkout.tsx' screen, passing the purchase details
    router.push({
      pathname: "/checkout",
      params: {
        medicineId: medicine.id.toString(),
        medicineName: medicine.name,
        quantity: quantity.toString(),
        totalPrice: totalPrice.toFixed(2),
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/wall.png")}
        style={styles.imageBackground}
        imageStyle={{ opacity: 0.15 }}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={24} color={colors.textLight} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{medicine.name}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <View style={styles.detailsCard}>
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: medicine.image_url }}
                style={styles.detailsImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.detailsTitle}>{medicine.name}</Text>
            <Text style={styles.detailsDescription}>
              {medicine.description}
            </Text>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Problems For</Text>
              <Text style={styles.detailText}>{medicine.problems_for}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Price per item</Text>
              <Text style={styles.priceText}>
                ₹{medicine.price?.toFixed(2)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Rating</Text>
              <View style={styles.ratingContainer}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Ionicons
                    key={i}
                    name={i < medicine.rating ? "star" : "star-outline"}
                    size={20}
                    color={colors.starGold}
                  />
                ))}
                <Text style={styles.ratingText}>
                  {medicine.rating.toFixed(1)}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.quantityContainer}>
              <Text style={styles.quantityLabel}>Quantity</Text>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={handleDecreaseQuantity}
                >
                  <Text style={styles.quantityButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={handleIncreaseQuantity}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.totalPriceContainer}>
              <Text style={styles.totalPriceLabel}>Total</Text>
              <Text style={styles.totalPriceText}>
                ₹{totalPrice.toFixed(2)}
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footerButtonContainer}>
          {/* Updated Cart Button with an icon */}
          <TouchableOpacity
            style={styles.cartButton}
            onPress={handleAddToCartAndStore}
          >
            <Ionicons name="cart" size={20} color={colors.primary} />
            <Text style={styles.cartButtonText}>Cart</Text>
          </TouchableOpacity>
          {/* Updated Buy Now Button with an icon */}
          <TouchableOpacity style={styles.buyButton} onPress={handleBuyNow}>
            <FontAwesome name="money" size={20} color={colors.textLight} />
            <Text style={styles.buyButtonText}>Buy Now</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  imageBackground: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 8,
    zIndex: 1,
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    textAlign: "center",
    fontSize: 16,
    color: colors.accent,
  },
  scrollViewContent: {
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  detailsCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 25,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  imageContainer: {
    backgroundColor: colors.background,
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  detailsImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },
  detailsTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  detailsDescription: {
    fontSize: 15,
    color: colors.textDark,
    marginBottom: 20,
    textAlign: "center",
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: colors.background,
    marginVertical: 15,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  detailText: {
    fontSize: 16,
    color: colors.textDark,
    flexShrink: 1,
    textAlign: "right",
  },
  priceText: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.secondary,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.textDark,
    marginLeft: 5,
  },
  quantityContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    backgroundColor: colors.background,
    width: 35,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 18,
    marginHorizontal: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  quantityButtonText: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.primary,
  },
  quantityText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.textDark,
    minWidth: 20,
    textAlign: "center",
  },
  totalPriceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  totalPriceLabel: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.primary,
  },
  totalPriceText: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.secondary,
  },
  footerButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 8,
  },
  cartButton: {
    flexDirection: "row",
    backgroundColor: colors.background,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    marginRight: 10,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  cartButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  buyButton: {
    flexDirection: "row", // Added to align icon and text
    backgroundColor: colors.primary,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    marginLeft: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  buyButtonText: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8, // Added margin for icon
  },
});

// OrderHistoryScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../context/AuthContext";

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

// Define interfaces for data structures
interface OrderItem {
  medicine_id: number;
  quantity: number;
  price: number;
  name: string;
  image_url: string;
}

interface Order {
  id: string;
  created_at: string;
  total_price: number;
  status_order: string;
  delivery_city: string;
  delivery_country: string;
  payment_method: string;
  item_details: OrderItem[] | OrderItem | null;
}

export default function OrderHistoryScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const fetchOrders = async () => {
    const user = session?.user;

    if (!user) {
      console.error("User not logged in.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select(
          "id, created_at, total_price, status_order, delivery_city, delivery_country, payment_method, item_details"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (ordersError) {
        throw ordersError;
      }

      if (!ordersData || ordersData.length === 0) {
        setOrders([]);
        return;
      }

      const allMedicineIds = new Set<number>();
      ordersData.forEach((order) => {
        if (order.item_details) {
          if (Array.isArray(order.item_details)) {
            order.item_details.forEach((item: OrderItem) => {
              allMedicineIds.add(item.medicine_id);
            });
          } else {
            allMedicineIds.add((order.item_details as OrderItem).medicine_id);
          }
        }
      });

      const { data: medicinesData, error: medicinesError } = await supabase
        .from("medicines")
        .select("id, name, image_url, price")
        .in("id", Array.from(allMedicineIds));

      if (medicinesError) {
        throw medicinesError;
      }

      const medicinesMap = medicinesData.reduce((acc, medicine) => {
        acc[medicine.id] = medicine;
        return acc;
      }, {} as Record<number, any>);

      const combinedOrders = ordersData.map((order) => {
        let normalizedItems: OrderItem[];

        if (Array.isArray(order.item_details)) {
          normalizedItems = order.item_details as OrderItem[];
        } else if (order.item_details) {
          normalizedItems = [order.item_details as OrderItem];
        } else {
          normalizedItems = [];
        }

        return {
          ...order,
          item_details: normalizedItems.map((item) => ({
            ...item,
            ...medicinesMap[item.medicine_id],
          })),
        };
      });

      setOrders(combinedOrders as Order[]);
    } catch (e) {
      console.error("An unexpected error occurred:", e);
      Alert.alert(
        "Error",
        "Failed to fetch your order history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    Alert.alert(
      "Confirm Cancellation",
      "Are you sure you want to cancel this order?",
      [
        {
          text: "No",
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("orders")
                .update({ status_order: "Canceled" })
                .eq("id", orderId);

              if (error) {
                throw error;
              }

              setOrders((prevOrders) =>
                prevOrders.map((order) =>
                  order.id === orderId
                    ? { ...order, status_order: "Canceled" }
                    : order
                )
              );
              Alert.alert("Success", "Your order has been canceled.");
            } catch (error) {
              console.error("Error canceling order:", error);
              Alert.alert(
                "Error",
                "Failed to cancel the order. Please try again."
              );
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    if (session) {
      fetchOrders();
    }
  }, [session]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return colors.yellow;
      case "Shipped":
        return colors.darkGreen;
      case "Delivered":
        return colors.green;
      case "Canceled":
        return colors.red;
      default:
        return colors.gray;
    }
  };

  const getStatusIconName = (status: string) => {
    switch (status) {
      case "Pending":
        return "time-outline";
      case "Shipped":
        return "cube-outline";
      case "Delivered":
        return "checkmark-circle-outline";
      case "Canceled":
        return "close-circle-outline";
      default:
        return "information-circle-outline";
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/wall.png")}
      style={styles.container}
      imageStyle={styles.imageBackground}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order History</Text>
        </View>

        {loading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color={colors.green} />
            <Text style={styles.loadingText}>Loading orders...</Text>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={100} color={colors.gray} />
            <Text style={styles.emptyText}>No orders found.</Text>
            <Text style={styles.emptySubText}>
              Looks like you haven't placed any orders yet.
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/")}
              style={styles.shopNowButton}
            >
              <Text style={styles.shopNowButtonText}>Start Shopping</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollViewContent}>
            {orders.map((order) => (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderCardHeader}>
                  <View style={styles.statusBadge}>
                    <Ionicons
                      name={getStatusIconName(order.status_order)}
                      size={20}
                      color={getStatusColor(order.status_order)}
                    />
                    <Text
                      style={[
                        styles.orderStatusText,
                        { color: getStatusColor(order.status_order) },
                      ]}
                    >
                      {order.status_order}
                    </Text>
                  </View>
                  <Text style={styles.orderDate}>
                    {formatDate(order.created_at)}
                  </Text>
                </View>

                {/* Main Order Details Section */}
                <View style={styles.orderBody}>
                  <View style={styles.rowContainer}>
                    <Text style={styles.label}>Order ID:</Text>
                    <Text style={styles.value}>#{order.id.slice(0, 8)}</Text>
                  </View>
                  <View style={styles.rowContainer}>
                    <Text style={styles.label}>Total Price:</Text>
                    <Text style={styles.value}>
                      ₹{order.total_price.toFixed(2)}
                    </Text>
                  </View>
                  {/* Delivery Location with an icon and city/country below */}
                  <View style={styles.addressContainer}>
                    <View style={styles.labelWithIcon}>
                      <Ionicons
                        name="location-outline"
                        size={16}
                        color={colors.black}
                        style={{ marginRight: 5 }}
                      />
                      <Text style={styles.label}>Delivery Location:</Text>
                    </View>
                    <Text style={styles.addressText}>
                      {order.delivery_city}, {order.delivery_country}
                    </Text>
                  </View>
                </View>

                {/* Ordered Items Section */}
                <View style={styles.itemDetailsSection}>
                  <Text style={styles.itemDetailsTitle}>Ordered Items</Text>
                  {Array.isArray(order.item_details) &&
                  order.item_details.length > 0 ? (
                    <>
                      {order.item_details
                        .slice(0, 1) // Only show the first item by default
                        .map((item, index) => (
                          <View key={index} style={styles.orderedItemCard}>
                            {item.image_url ? (
                              <Image
                                source={{ uri: item.image_url }}
                                style={styles.orderedItemImage}
                                resizeMode="cover"
                              />
                            ) : (
                              <View style={styles.orderedItemPlaceholder}>
                                <Ionicons
                                  name="bandage-outline"
                                  size={30}
                                  color={colors.gray}
                                />
                              </View>
                            )}
                            <View style={styles.orderedItemDetails}>
                              <Text style={styles.orderedItemName}>
                                {item.name}
                              </Text>
                              <View style={styles.itemQuantityAndPrice}>
                                <Text style={styles.orderedItemQuantity}>
                                  Qty: {item.quantity}
                                </Text>
                                <Text style={styles.orderedItemPrice}>
                                  ₹{(item.price * item.quantity).toFixed(2)}
                                </Text>
                              </View>
                            </View>
                          </View>
                        ))}
                      {order.item_details.length > 1 && (
                        <TouchableOpacity
                          style={styles.viewMoreButton}
                          onPress={() =>
                            Alert.alert(
                              "View All Items",
                              "This would navigate to a detailed order screen showing all items.",
                              [{ text: "OK" }]
                            )
                          }
                        >
                          <Text style={styles.viewMoreText}>
                            View more ({order.item_details.length - 1} more)
                          </Text>
                          <Ionicons
                            name="chevron-forward-outline"
                            size={16}
                            color={colors.green}
                          />
                        </TouchableOpacity>
                      )}
                    </>
                  ) : (
                    <Text style={styles.noItemsText}>
                      No item details available.
                    </Text>
                  )}
                </View>

                {/* Cancel Button */}
                {order.status_order?.toLowerCase() === "pending" && (
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => handleCancelOrder(order.id)}
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={20}
                        color={colors.white}
                      />
                      <Text style={styles.cancelButtonText}>Cancel Order</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageBackground: {
    resizeMode: "cover",
  },
  safeArea: {
    flex: 1,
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
    paddingBottom: 50,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    borderWidth: 1,
    borderColor: colors.lightGray,
    overflow: "hidden", // Ensures content stays within the rounded corners
  },
  orderCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.lightGray,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  orderStatusText: {
    fontSize: 14,
    fontWeight: "600",
  },
  orderDate: {
    fontSize: 14,
    color: colors.gray,
    fontStyle: "italic",
  },
  orderBody: {
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    paddingBottom: 10,
    marginBottom: 10,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    alignItems: "center",
  },
  labelWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  label: {
    fontSize: 16,
    color: colors.black,
    fontWeight: "500",
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.darkGreen,
  },
  addressContainer: {
    flexDirection: "column",
    marginTop: 5,
  },
  addressText: {
    fontSize: 16,
    color: colors.darkGreen,
    fontWeight: "bold",
    marginTop: 5,
    marginLeft: 21, // Align with the label text after the icon
  },
  itemDetailsSection: {
    marginTop: 5,
  },
  itemDetailsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 10,
  },
  orderedItemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.cardBackground,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  orderedItemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 15,
  },
  orderedItemPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  orderedItemDetails: {
    flex: 1,
  },
  orderedItemName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.black,
  },
  itemQuantityAndPrice: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  orderedItemQuantity: {
    fontSize: 14,
    color: colors.gray,
  },
  orderedItemPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  viewMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  viewMoreText: {
    fontSize: 14,
    color: colors.green,
    fontWeight: "600",
    marginRight: 5,
  },
  noItemsText: {
    fontSize: 14,
    color: colors.gray,
    textAlign: "center",
    marginTop: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.gray,
    marginTop: 10,
    marginBottom: 5,
  },
  emptySubText: {
    fontSize: 14,
    color: colors.gray,
    textAlign: "center",
    marginBottom: 20,
  },
  shopNowButton: {
    backgroundColor: colors.green,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    elevation: 3,
  },
  shopNowButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingText: {
    fontSize: 16,
    color: colors.gray,
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    paddingTop: 15,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.red,
    borderRadius: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    elevation: 3,
    gap: 5,
  },
  cancelButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
});

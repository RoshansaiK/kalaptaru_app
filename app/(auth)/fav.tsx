import React, { useState, useEffect, useCallback } from "react";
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

interface FavoriteItem {
  id: string;
  medicines: {
    id: number;
    name: string;
    image_url: string;
    price: number;
  };
}

interface FetchedFavoriteItem {
  id: string;
  medicines: {
    id: number;
    name: string;
    image_url: string;
    price: number;
  };
}

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.error("User not logged in.");
      setFavorites([]);
      setLoading(false);
      return;
    }

    const { data, error } = (await supabase
      .from("user_favorites")
      .select(
        `
        id,
        medicines (
          id,
          name,
          image_url,
          price
        )
      `
      )
      .eq("user_id", user.id)) as {
      data: FetchedFavoriteItem[] | null;
      error: any;
    };

    if (error) {
      console.error("Error fetching favorites:", error);
      Alert.alert("Error", "Failed to fetch your favorites. Please try again.");
    } else {
      setFavorites(data || []);
    }
    setLoading(false);
  }, []);

  const removeFromFavorites = async (favoriteId: string) => {
    const { error } = await supabase
      .from("user_favorites")
      .delete()
      .eq("id", favoriteId);

    if (error) {
      console.error("Error removing item from favorites:", error);
      Alert.alert(
        "Error",
        "Failed to remove item from favorites. Please try again."
      );
    } else {
      fetchFavorites();
    }
  };

  const handleCardPress = (medicineId: number) => {
    router.push({
      pathname: "/(auth)/MedicinesScreen",
      params: { id: medicineId.toString() },
    });
  };

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  return (
    <ImageBackground
      source={require("../../assets/images/wall.png")}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.green} />
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Favorites</Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading favorites...</Text>
          </View>
        ) : favorites.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={100} color={colors.gray} />
            <Text style={styles.emptyText}>
              You have no favorite medicines.
            </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.shopNowButton}
            >
              <Text style={styles.shopNowButtonText}>Explore Medicines</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollViewContent}>
            {favorites.map((favItem) => (
              <TouchableOpacity
                key={favItem.id}
                style={styles.favItemCard}
                onPress={() => handleCardPress(favItem.medicines.id)}
              >
                <Image
                  source={{ uri: favItem.medicines.image_url }}
                  style={styles.favItemImage}
                />
                <View style={styles.itemDetails}>
                  <Text style={styles.favItemName}>
                    {favItem.medicines.name}
                  </Text>
                  <Text style={styles.favItemPrice}>
                    ₹{favItem.medicines.price.toFixed(2)}
                  </Text>
                </View>
                {/* Favorite Icon at the top-right corner of the image */}
                <Ionicons
                  name="heart"
                  size={20}
                  color={colors.red}
                  style={styles.favoriteIcon}
                />
                {/* Remove button at the bottom-right corner */}
                <TouchableOpacity
                  onPress={() => removeFromFavorites(favItem.id)}
                  style={styles.removeButton}
                >
                  <Ionicons name="close-circle" size={30} color={colors.red} />
                </TouchableOpacity>
              </TouchableOpacity>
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
    backgroundColor: "transparent",
  },
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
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
  favItemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    position: "relative", // Needed for absolute positioning of children
  },
  favItemImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 15,
  },
  itemDetails: {
    flex: 1,
    justifyContent: "center",
  },
  favItemName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
  },
  favItemPrice: {
    fontSize: 16,
    color: colors.darkGreen,
    marginTop: 5,
  },
  // The 'favorite' heart icon style
  favoriteIcon: {
    position: "absolute",
    top: 5,
    left: 5,
    backgroundColor: "rgba(255, 255, 255, 0.7)", // Light translucent background
    borderRadius: 15,
    padding: 5,
    zIndex: 1,
  },
  // The 'remove' button style
  removeButton: {
    position: "absolute",
    bottom: 5,
    right: 5,
    zIndex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  loadingText: {
    fontSize: 18,
    color: colors.gray,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "transparent",
  },
  emptyText: {
    fontSize: 18,
    color: colors.gray,
    marginTop: 10,
    marginBottom: 20,
    textAlign: "center",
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

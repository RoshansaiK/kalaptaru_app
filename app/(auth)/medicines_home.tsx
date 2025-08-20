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
  Image,
  ActivityIndicator,
  ImageBackground,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "../../utils/supabase";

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

// Define a type for the medicine data, including the new 'rating'
interface Medicine {
  id: number;
  name: string;
  description: string;
  image_url: string;
  rating: number;
}

export default function MedicinesHome() {
  const router = useRouter();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch data from the Supabase 'medicines' table
  const fetchMedicines = async () => {
    try {
      const { data, error } = await supabase
        .from("medicines")
        .select("*")
        .order("rating", { ascending: false }) // Order by rating descending
        .limit(3); // Limit to the top 3 items

      if (error) {
        throw error;
      }

      if (data) {
        setMedicines(data as Medicine[]);
      }
    } catch (err: any) {
      console.error("Failed to fetch medicines from Supabase:", err.message);
      setError("Failed to load medicines. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="large"
          color={colors.green}
          style={styles.loadingIndicator}
        />
      );
    }

    if (error) {
      return <Text style={styles.errorText}>{error}</Text>;
    }

    if (medicines.length === 0) {
      return (
        <Text style={styles.noDataText}>
          No medicines available at the moment.
        </Text>
      );
    }

    return (
      <View style={styles.listContainer}>
        {medicines.map((medicine, index) => (
          <View key={medicine.id} style={styles.card}>
            <Image
              source={{ uri: medicine.image_url }}
              style={styles.cardImage}
              resizeMode="contain"
            />
            {/* Folded Corner and Icon */}
            <View style={styles.foldedCornerOverlay} />
            <View style={styles.foldedCornerShadow} />
            <View style={styles.cornerIconContainer}>
              <Ionicons name="medical-outline" size={20} color={colors.white} />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.cardTitle}>{medicine.name}</Text>
              <Text style={styles.cardDescription}>{medicine.description}</Text>
              <View style={styles.ratingContainer}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Ionicons
                    key={i}
                    name={i < medicine.rating ? "star" : "star-outline"}
                    size={16}
                    color={colors.yellow}
                  />
                ))}
                <Text style={styles.ratingText}>
                  {medicine.rating.toFixed(1)}
                </Text>
              </View>
            </View>

            {/* Next Button on the last card */}
            {index === medicines.length - 1 && (
              <TouchableOpacity
                style={styles.viewMoreButton}
                onPress={() => router.push("/(auth)/MedicinesScreen")}
              >
                <Ionicons
                  name="arrow-forward-circle-outline"
                  size={30}
                  color={colors.white}
                />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/wall.png")}
        style={styles.imageBackground}
        imageStyle={{ resizeMode: "cover" }}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Non-Prescription Medicines</Text>
        </View>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          {renderContent()}
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
    backgroundColor: colors.lightGray,
  },
  imageBackground: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.white,
  },
  scrollViewContent: {
    padding: 20,
  },
  loadingIndicator: {
    marginTop: 50,
  },
  errorText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: colors.red,
  },
  noDataText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: colors.gray,
  },
  listContainer: {
    // This is now a simple list, no need for flexWrap
  },
  card: {
    flexDirection: "row", // Side-by-side layout for image and text
    backgroundColor: colors.white,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    overflow: "hidden",
    position: "relative",
  },
  cardImage: {
    width: "40%", // The image takes up 40% of the card width
    height: 120, // Adjusted height for better a better look
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
  },
  textContainer: {
    flex: 1, // The text container takes up the remaining space
    padding: 15,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 10,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.black,
    marginLeft: 5,
  },
  foldedCornerOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: "solid",
    borderTopWidth: 40,
    borderLeftWidth: 40,
    borderTopColor: colors.lightGreen,
    borderLeftColor: "transparent",
    transform: [{ rotateZ: "90deg" }],
    zIndex: 2,
  },
  foldedCornerShadow: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: "solid",
    borderTopWidth: 40,
    borderLeftWidth: 40,
    borderTopColor: "rgba(0,0,0,0.1)",
    borderLeftColor: "transparent",
    zIndex: 1,
  },
  cornerIconContainer: {
    position: "absolute",
    top: 5,
    right: 5,
    zIndex: 3,
    backgroundColor: colors.lightGreen,
    borderRadius: 5,
    padding: 2,
    transform: [{ rotate: "45deg" }],
  },
  viewMoreButton: {
    position: "absolute",
    right: 10,
    bottom: 10,
    backgroundColor: colors.green,
    borderRadius: 50,
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    zIndex: 10,
  },
});

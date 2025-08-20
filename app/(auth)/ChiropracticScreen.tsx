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
  Dimensions,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "../../utils/supabase";

const { width } = Dimensions.get("window");

// Define a new, warmer color palette
const colors = {
  primary: "#4E7B62", // A deep, earthy green
  secondary: "#A5C6B7", // A soft, dusty green
  accent: "#EBD4A7", // A light, sandy beige for accents
  white: "#FFFFFF",
  gray: "#888888",
  lightGray: "#F5F5F5",
  black: "#333333",
};

// Define a type for the chiropractic data
interface Chiropractic {
  id: number;
  name: string;
  description: string;
  image_url: string;
}

export default function ChiropracticScreen() {
  const router = useRouter();
  const [chiropracticTreatments, setChiropracticTreatments] = useState<
    Chiropractic[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch data from the Supabase 'chiropractic' table
  const fetchChiropracticTreatments = async () => {
    try {
      const { data, error } = await supabase.from("chiropractic").select("*");

      if (error) {
        throw error;
      }

      if (data) {
        setChiropracticTreatments(data as Chiropractic[]);
      }
    } catch (err: any) {
      console.error("Failed to fetch chiropractic treatments:", err.message);
      setError("Failed to load treatments. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChiropracticTreatments();
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loadingIndicator}
        />
      );
    }

    if (error) {
      return <Text style={styles.errorText}>{error}</Text>;
    }

    if (chiropracticTreatments.length === 0) {
      return (
        <Text style={styles.noDataText}>
          No chiropractic treatments available at the moment.
        </Text>
      );
    }

    return (
      <View style={styles.listContainer}>
        {chiropracticTreatments.map((treatment) => (
          <View key={treatment.id} style={styles.card}>
            <Image
              source={{ uri: treatment.image_url }}
              style={styles.cardImage}
              resizeMode="cover"
            />
            <View style={styles.textContainer}>
              {/* Folded corner with a cleaner, more defined look */}
              <View style={styles.foldedCornerOverlay} />
              <View style={styles.foldedCornerBackground} />
              <Text style={styles.cardTitle}>{treatment.name}</Text>
              <Text style={styles.cardDescription}>
                {treatment.description}
              </Text>
            </View>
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
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chiropractic</Text>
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
    padding: 15,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: colors.black,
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
  loadingIndicator: {
    marginTop: 50,
  },
  errorText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "red",
  },
  noDataText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: colors.gray,
  },
  listContainer: {
    flex: 1,
  },
  card: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    overflow: "hidden",
  },
  cardImage: {
    width: width * 0.4, // Responsive image width
    height: width * 0.4, // Maintain aspect ratio
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
  },
  textContainer: {
    flex: 1,
    padding: 15,
    backgroundColor: colors.secondary, // Light green background for text content
    position: "relative",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 14,
    color: colors.gray,
  },
  foldedCornerBackground: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 35,
    borderTopWidth: 35,
    borderLeftColor: "transparent",
    borderTopColor: colors.accent, // The "underneath" color
  },
  foldedCornerOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 35,
    borderTopWidth: 35,
    borderLeftColor: "transparent",
    borderTopColor: colors.white, // The folded paper color
    transform: [{ rotate: "135deg" }], // Rotate the overlay for a different effect
    shadowColor: colors.black,
    shadowOffset: { width: -2, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
    zIndex: 1,
  },
});

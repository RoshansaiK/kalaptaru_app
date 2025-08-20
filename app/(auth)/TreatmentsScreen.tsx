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
  lightGreen: "#D1E7DD",
  cardBackground: "#FAFAFA",
  shadowColor: "rgba(0, 0, 0, 0.1)",
};

// Define a type for the treatment data
interface Treatment {
  id: number;
  name: string;
  description: string;
  image_url: string;
}

export default function TreatmentsScreen() {
  const router = useRouter();
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch data from the Supabase 'treatments' table
  const fetchTreatments = async () => {
    try {
      // Fetch all rows from the 'treatments' table
      const { data, error } = await supabase.from("treatments").select("*");

      if (error) {
        throw error;
      }

      if (data) {
        // Shuffle the data to show a different order on each refresh
        const shuffledData = data.sort(() => 0.5 - Math.random());
        setTreatments(shuffledData as Treatment[]);
      }
    } catch (err: any) {
      console.error("Failed to fetch treatments from Supabase:", err.message);
      setError("Failed to load treatments. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTreatments();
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

    if (treatments.length === 0) {
      return (
        <Text style={styles.noDataText}>
          No treatments available at the moment.
        </Text>
      );
    }

    return (
      <View style={styles.gridContainer}>
        {treatments.map((treatment) => (
          <TouchableOpacity
            key={treatment.id}
            style={styles.card}
            onPress={() => router.push(`/(auth)/hospitals-list`)}
          >
            <Image
              source={{ uri: treatment.image_url }}
              style={styles.cardImage}
              resizeMode="cover"
            />
            <View style={styles.textContainer}>
              {/* Folded corner overlay */}
              <View style={styles.foldedCornerOverlay} />
              <View style={styles.foldedCornerShadow} />
              <Text style={styles.cardTitle}>{treatment.name}</Text>
              <Text style={styles.cardDescription}>
                {treatment.description}
              </Text>
            </View>
          </TouchableOpacity>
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
          <Text style={styles.headerTitle}>Our Treatments</Text>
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
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%", // Adjust width for two-column layout with some margin
    backgroundColor: colors.white,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    overflow: "hidden",
  },
  cardImage: {
    width: "100%", // Image takes full width of the card
    height: 120, // Fixed height for a consistent look
  },
  textContainer: {
    flex: 1,
    padding: 15,
    position: "relative",
  },
  cardTitle: {
    fontSize: 16, // Smaller font size for two-column layout
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 12, // Smaller font size for two-column layout
    color: colors.gray,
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
  },
});

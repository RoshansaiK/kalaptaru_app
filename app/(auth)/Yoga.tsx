// Yoga.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  StatusBar,
  ImageBackground,
  ActivityIndicator, // Added for loading state
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "../../utils/supabase"; // Import Supabase client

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

// Define a type for your yoga pose data
interface YogaPose {
  id: number; // Changed to number to match database serial type
  name: string;
  description: string;
  image_url: string;
}

// Reusable Card Component for a single yoga pose
const YogaCard: React.FC<YogaPose> = ({ id, name, description, image_url }) => {
  const router = useRouter();
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        console.log(`Card for ${name} with ID ${id} pressed!`);
        // Add navigation logic to a detailed pose screen if needed
        // router.push(`/(auth)/pose-detail/${id}`);
      }}
    >
      <Image
        source={{ uri: image_url }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.textContainer}>
        <View style={styles.foldedCornerOverlay} />
        <View style={styles.foldedCornerShadow} />
        <Text style={styles.cardTitle}>{name}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
    </TouchableOpacity>
  );
};

// Main component to display all yoga poses
const YogaScreen = () => {
  const router = useRouter();
  const [yogaPoses, setYogaPoses] = useState<YogaPose[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchYogaPoses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("yoga_poses").select("*");

      if (error) {
        throw error;
      }

      if (data) {
        setYogaPoses(data as YogaPose[]);
      }
    } catch (err: any) {
      console.error("Failed to fetch yoga poses:", err.message);
      setError("Failed to load yoga poses. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchYogaPoses();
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

    if (yogaPoses.length === 0) {
      return (
        <Text style={styles.noDataText}>
          No yoga poses available at the moment.
        </Text>
      );
    }

    return (
      <View style={styles.gridContainer}>
        {yogaPoses.map((pose) => (
          <YogaCard key={pose.id} {...pose} />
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
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Yoga Poses</Text>
        </View>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          {renderContent()}
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
};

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
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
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
    width: "100%",
    height: 120,
  },
  textContainer: {
    flex: 1,
    padding: 15,
    position: "relative",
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
});

export default YogaScreen;

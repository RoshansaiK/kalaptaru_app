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
import { FontAwesome } from "@expo/vector-icons";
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
};

// Define a type for the naturopathy service data
interface NaturopathyService {
  id: number;
  name: string;
  description: string;
  image_url: string;
}

export default function NaturopathyScreen() {
  const router = useRouter();
  const [services, setServices] = useState<NaturopathyService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch data from the Supabase 'naturopathy_services' table
  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from("naturopathy_services")
        .select("*");

      if (error) {
        throw error;
      }

      if (data) {
        setServices(data as NaturopathyService[]);
      }
    } catch (err) {
      if (err instanceof Error) {
        console.error("Failed to fetch naturopathy services:", err.message);
        setError("Failed to load services. Please try again later.");
      } else {
        console.error(
          "Failed to fetch naturopathy services: An unknown error occurred."
        );
        setError("Failed to load services. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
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

    if (services.length === 0) {
      return (
        <Text style={styles.noDataText}>
          No naturopathy services available at the moment.
        </Text>
      );
    }

    return (
      <View style={styles.listContainer}>
        {services.map((service) => (
          <View key={service.id} style={styles.card}>
            <Image
              source={{ uri: service.image_url }}
              style={styles.cardImage}
              resizeMode="cover"
            />
            <View style={styles.textContainer}>
              <Text style={styles.cardTitle}>{service.name}</Text>
              <Text style={styles.cardDescription}>{service.description}</Text>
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
          <Text style={styles.headerTitle}>Naturopathy Services</Text>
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
  listContainer: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    height: 150,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  textContainer: {
    padding: 15,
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
});

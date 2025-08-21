// MedicinesScreen.tsx
import React, { useState, useEffect, useCallback } from "react";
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
  TextInput,
  Alert,
  Modal, // Import Modal for the pop-up
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { supabase } from "../../utils/supabase";

// Define a color palette for consistent styling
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

interface Medicine {
  id: number;
  name: string;
  description: string;
  image_url: string;
  rating: number;
  problems_for: string;
  price: number;
}

// Define sort order types for a type-safe approach
type SortOrder =
  | "None"
  | "Price: Low to High"
  | "Price: High to Low"
  | "Name: A-Z"
  | "Favorites";

export default function MedicinesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProblem, setSelectedProblem] = useState("All");
  const [selectedSort, setSelectedSort] = useState<SortOrder>("None");
  const [userFavorites, setUserFavorites] = useState<Set<number>>(new Set());
  const [isFilterModalVisible, setFilterModalVisible] = useState(false); // State to control modal visibility

  // Function to fetch all medicine data from Supabase
  const fetchMedicines = async () => {
    try {
      const { data, error } = await supabase.from("medicines").select("*");
      if (error) {
        throw error;
      }
      if (data) {
        setMedicines(data as Medicine[]);
        if (params.id) {
          const medicineId = parseInt(params.id as string);
          const medicine = (data as Medicine[]).find(
            (m) => m.id === medicineId
          );
          if (medicine) {
            setFilteredMedicines([medicine]);
          }
        }
      }
    } catch (err: any) {
      console.error("Failed to fetch medicines from Supabase:", err.message);
      setError("Failed to load medicines. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch the current user's favorite medicines
  const fetchUserFavorites = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setUserFavorites(new Set());
        return;
      }
      const { data, error } = await supabase
        .from("user_favorites")
        .select("medicine_id")
        .eq("user_id", user.id);
      if (error) {
        throw error;
      }
      if (data) {
        const favoriteIds = new Set(data.map((item) => item.medicine_id));
        setUserFavorites(favoriteIds);
      }
    } catch (err: any) {
      console.error("Failed to fetch user favorites:", err.message);
      Alert.alert("Error", "Failed to load your favorites.");
    }
  };

  // Fetch data on initial component mount
  useEffect(() => {
    fetchMedicines();
    fetchUserFavorites();
  }, []);

  // Filter and sort the medicines whenever the state changes
  useEffect(() => {
    let filtered = medicines.filter(
      (medicine) =>
        medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        medicine.problems_for.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (selectedProblem !== "All") {
      filtered = filtered.filter(
        (medicine) => medicine.problems_for === selectedProblem
      );
    }

    if (selectedSort === "Price: Low to High") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (selectedSort === "Price: High to Low") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (selectedSort === "Name: A-Z") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (selectedSort === "Favorites") {
      filtered = filtered.filter((medicine) => userFavorites.has(medicine.id));
    }

    setFilteredMedicines(filtered);
  }, [searchQuery, medicines, selectedProblem, selectedSort, userFavorites]);

  // Generate unique problem categories for the filter
  const uniqueProblems = [
    "All",
    ...new Set(medicines.map((m) => m.problems_for)),
  ];

  // Define the sorting options
  const sortOptions = [
    "None",
    "Price: Low to High",
    "Price: High to Low",
    "Name: A-Z",
    "Favorites",
  ];

  // Handle navigation to the medicine details page
  const handleCardPress = (medicine: Medicine) => {
    router.push({
      pathname: "/medicinebuy",
      params: { medicine: JSON.stringify(medicine) },
    });
  };

  // Handle adding or removing a medicine from favorites
  const toggleFavorite = async (medicineId: number) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      Alert.alert(
        "Login Required",
        "Please log in to add items to your favorites."
      );
      return;
    }

    const isFavorite = userFavorites.has(medicineId);
    const newFavorites = new Set(userFavorites);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from("user_favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("medicine_id", medicineId);
        if (error) throw error;
        newFavorites.delete(medicineId);
      } else {
        const { error } = await supabase
          .from("user_favorites")
          .insert({ user_id: user.id, medicine_id: medicineId });
        if (error) throw error;
        newFavorites.add(medicineId);
      }
      setUserFavorites(newFavorites);
    } catch (error: any) {
      console.error("Failed to update favorites:", error.message);
      Alert.alert("Error", "Could not update favorites. Please try again.");
    }
  };

  // Memoized function to render the medicine cards
  const renderContent = useCallback(() => {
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

    if (filteredMedicines.length === 0) {
      return (
        <Text style={styles.noDataText}>
          No medicines available for this category.
        </Text>
      );
    }

    return (
      <View style={styles.gridContainer}>
        {filteredMedicines.map((medicine) => (
          <TouchableOpacity
            key={medicine.id}
            style={styles.card}
            onPress={() => handleCardPress(medicine)}
          >
            <TouchableOpacity
              style={styles.likeButton}
              onPress={() => toggleFavorite(medicine.id)}
            >
              <Ionicons
                name={
                  userFavorites.has(medicine.id) ? "heart" : "heart-outline"
                }
                size={24}
                color={
                  userFavorites.has(medicine.id) ? colors.red : colors.gray
                }
              />
            </TouchableOpacity>
            <Image
              source={{ uri: medicine.image_url }}
              style={styles.cardImage}
              resizeMode="contain"
            />
            <View style={styles.textContainer}>
              <View style={styles.foldedCornerOverlay} />
              <View style={styles.foldedCornerShadow} />
              <Text style={styles.cardTitle}>{medicine.name}</Text>
              <Text style={styles.cardDescription}>{medicine.description}</Text>
              <Text style={styles.problemsText}>
                Problems For: {medicine.problems_for}
              </Text>
              <Text style={styles.priceText}>
                Price: ₹{medicine.price?.toFixed(2)}
              </Text>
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
          </TouchableOpacity>
        ))}
      </View>
    );
  }, [
    loading,
    error,
    filteredMedicines,
    handleCardPress,
    userFavorites,
    toggleFavorite,
  ]);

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
          <Text style={styles.headerTitle}>Our Medicines</Text>
        </View>

        {/* Search and Filter Controls */}
        <View style={styles.controlsContainer}>
          <View style={styles.searchBarContainer}>
            <Ionicons
              name="search"
              size={20}
              color={colors.gray}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchBar}
              placeholder="Search by name or problem..."
              placeholderTextColor={colors.gray}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setFilterModalVisible(true)}
          >
            <Ionicons name="options-outline" size={24} color={colors.green} />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          {renderContent()}
        </ScrollView>
      </ImageBackground>

      {/* Filter and Sort Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isFilterModalVisible}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Filter & Sort</Text>
            <ScrollView style={styles.modalScrollView}>
              {/* Filter Section */}
              <Text style={styles.sectionTitle}>Filter by Problem</Text>
              {uniqueProblems.map((problem) => (
                <TouchableOpacity
                  key={problem}
                  style={[
                    styles.modalOption,
                    selectedProblem === problem && styles.selectedOption,
                  ]}
                  onPress={() => {
                    setSelectedProblem(problem);
                    setFilterModalVisible(false); // Close modal on selection
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      selectedProblem === problem && styles.selectedOptionText,
                    ]}
                  >
                    {problem}
                  </Text>
                </TouchableOpacity>
              ))}

              {/* Sort Section */}
              <Text style={styles.sectionTitle}>Sort by</Text>
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.modalOption,
                    selectedSort === option && styles.selectedOption,
                  ]}
                  onPress={() => {
                    setSelectedSort(option as SortOrder);
                    setFilterModalVisible(false); // Close modal on selection
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      selectedSort === option && styles.selectedOptionText,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setFilterModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// All styles for the component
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
  controlsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    height: 40,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lightGray,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchBar: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: colors.black,
  },
  filterButton: {
    padding: 8,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lightGray,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  scrollViewContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
  likeButton: {
    position: "absolute",
    top: 5,
    right: 5,
    zIndex: 1,
    padding: 5,
  },
  cardImage: {
    width: "100%",
    height: 100,
    padding: 10,
  },
  textContainer: {
    flex: 1,
    padding: 15,
    position: "relative",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 10,
  },
  problemsText: {
    fontSize: 12,
    color: colors.darkGreen,
    fontWeight: "bold",
    marginTop: 5,
  },
  priceText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.darkGreen,
    marginTop: 5,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: "auto",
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
  // Modal Styles
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalView: {
    width: "85%",
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    color: colors.darkGreen,
  },
  modalScrollView: {
    maxHeight: 300,
    width: "100%",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginTop: 15,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    paddingBottom: 5,
  },
  modalOption: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  selectedOption: {
    backgroundColor: colors.lightGreen,
    borderColor: colors.darkGreen,
  },
  modalOptionText: {
    fontSize: 14,
    color: colors.black,
  },
  selectedOptionText: {
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  closeButton: {
    backgroundColor: colors.green,
    borderRadius: 10,
    padding: 12,
    elevation: 2,
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
  closeButtonText: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 16,
  },
});

import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Platform,
  StatusBar,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { Link, useLocalSearchParams } from "expo-router";
import React, { useState, useEffect } from "react";
import { supabase } from "../../utils/supabase";

const colors = {
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  yellow: "#FFFACD",
  lightGreen: "#E6F3EE",
  darkGreen: "#155936",
};

// Updated Type to match the prescription_diet_plans table
type DietPlan = {
  id: string;
  prescription_id: string;
  meal_type: string;
  meal_items: string[];
  notes: string;
};

export default function DietDetailsScreen() {
  const { prescriptionId } = useLocalSearchParams();
  // State now holds an array of diet plans
  const [dietPlans, setDietPlans] = useState<DietPlan[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!prescriptionId) {
      setLoading(false);
      return;
    }

    const fetchDietPlan = async () => {
      try {
        const { data, error } = await supabase
          // Correct table to fetch from
          .from("prescription_diet_plans")
          .select("*")
          .eq("prescription_id", prescriptionId);

        if (error) throw error;
        setDietPlans(data);
      } catch (error) {
        console.error("Error fetching diet plan:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDietPlan();
  }, [prescriptionId]);

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/wall.png")}
        style={styles.imageBackground}
        imageStyle={{ resizeMode: "cover" }}
      >
        <View style={styles.header}>
          <Link href="/(auth)/Prescription" asChild>
            <TouchableOpacity style={styles.backButton}>
              <FontAwesome name="arrow-left" size={24} color={colors.white} />
            </TouchableOpacity>
          </Link>
          <Text style={styles.headerTitle}>Diet Plan</Text>
        </View>
        <ScrollView contentContainerStyle={styles.contentContainer}>
          {loading ? (
            <Text style={styles.loadingText}>Loading diet plan...</Text>
          ) : dietPlans && dietPlans.length > 0 ? (
            // Map through the array of diet plans to display each one
            dietPlans.map((plan, index) => (
              <View key={index} style={styles.mealContainer}>
                <View style={styles.iconAndTitle}>
                  <View style={styles.iconCircle}>
                    <FontAwesome
                      name="cutlery"
                      size={24}
                      color={colors.darkGreen}
                    />
                  </View>
                  <Text style={styles.mealType}>{plan.meal_type}</Text>
                </View>
                {plan.meal_items && plan.meal_items.length > 0 && (
                  <View style={styles.mealItemsContainer}>
                    {plan.meal_items.map((item, itemIndex) => (
                      <Text key={itemIndex} style={styles.mealItem}>
                        • {item}
                      </Text>
                    ))}
                  </View>
                )}
                {plan.notes && (
                  <View style={styles.notesContainer}>
                    <Text style={styles.notesTitle}>Notes:</Text>
                    <Text style={styles.notesText}>{plan.notes}</Text>
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.noDataText}>No diet plan found.</Text>
          )}
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  imageBackground: {
    flex: 1,
    backgroundColor: colors.yellow,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: colors.green,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
  },
  contentContainer: {
    padding: 20,
  },
  mealContainer: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconAndTitle: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lightGreen,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  mealType: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  mealItemsContainer: {
    marginLeft: 50,
  },
  mealItem: {
    fontSize: 16,
    color: colors.gray,
    marginBottom: 5,
  },
  notesContainer: {
    marginTop: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.lightGreen,
  },
  notesTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.darkGreen,
    marginBottom: 5,
  },
  notesText: {
    fontSize: 14,
    fontStyle: "italic",
    color: colors.gray,
  },
  loadingText: {
    textAlign: "center",
    color: colors.gray,
    marginTop: 20,
  },
  noDataText: {
    textAlign: "center",
    color: colors.gray,
    marginTop: 20,
  },
});

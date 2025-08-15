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
  lightGreen: "#E6F3EE", // A new light green for the icon background
  darkGreen: "#155936", // A new dark green for contrast
};

// Updated type to match the new prescription_exercise_plans table schema
type ExercisePlanItem = {
  id: string;
  exercise_name: string;
  exercise_items: string[] | null;
  notes: string | null;
};

export default function ExerciseDetailsScreen() {
  const { prescriptionId } = useLocalSearchParams();
  const [exercisePlan, setExercisePlan] = useState<ExercisePlanItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!prescriptionId || typeof prescriptionId !== "string") {
      setLoading(false);
      return;
    }

    const fetchExercisePlan = async () => {
      try {
        // Query the correct table: prescription_exercise_plans
        const { data, error } = await supabase
          .from("prescription_exercise_plans")
          .select("*")
          .eq("prescription_id", prescriptionId);

        if (error) throw error;

        if (data && data.length > 0) {
          setExercisePlan(data);
        } else {
          setExercisePlan([]);
        }
      } catch (error) {
        console.error("Error fetching exercise plan:", error);
        setExercisePlan([]);
      } finally {
        setLoading(false);
      }
    };

    fetchExercisePlan();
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
          <Text style={styles.headerTitle}>Exercise Routine</Text>
        </View>
        <ScrollView contentContainerStyle={styles.contentContainer}>
          {loading ? (
            <Text style={styles.loadingText}>Loading exercise routine...</Text>
          ) : exercisePlan.length > 0 ? (
            exercisePlan.map((plan, index) => (
              <View key={index} style={styles.planItemContainer}>
                <View style={styles.iconAndTitle}>
                  <View style={styles.iconCircle}>
                    <FontAwesome
                      name="heartbeat" // Using the heartbeat icon for exercise
                      size={24}
                      color={colors.darkGreen}
                    />
                  </View>
                  <Text style={styles.exerciseName}>{plan.exercise_name}</Text>
                </View>
                {plan.exercise_items && plan.exercise_items.length > 0 && (
                  <View style={styles.itemList}>
                    {plan.exercise_items.map((item, itemIndex) => (
                      <Text key={itemIndex} style={styles.listItem}>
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
            <Text style={styles.noDataText}>No exercise routine found.</Text>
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
  planItemContainer: {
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
  exerciseName: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  itemList: {
    marginLeft: 50,
  },
  listItem: {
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

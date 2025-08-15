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

// Updated type to match the new prescription_treatments table schema
type TreatmentItem = {
  id: string;
  treatment_name: string;
  details: string | null;
  schedule: string | null;
  duration: string | null;
  notes: string | null;
};

export default function TreatmentsDetailsScreen() {
  const { prescriptionId } = useLocalSearchParams();
  const [treatments, setTreatments] = useState<TreatmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!prescriptionId || typeof prescriptionId !== "string") {
      setLoading(false);
      return;
    }

    const fetchTreatments = async () => {
      try {
        // Query the correct table: prescription_treatments
        const { data, error } = await supabase
          .from("prescription_treatments")
          .select("*")
          .eq("prescription_id", prescriptionId);

        if (error) throw error;

        if (data && data.length > 0) {
          setTreatments(data);
        } else {
          setTreatments([]);
        }
      } catch (error) {
        console.error("Error fetching treatments:", error);
        setTreatments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTreatments();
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
          <Text style={styles.headerTitle}>Treatments</Text>
        </View>
        <ScrollView contentContainerStyle={styles.contentContainer}>
          {loading ? (
            <Text style={styles.loadingText}>Loading treatments...</Text>
          ) : treatments.length > 0 ? (
            treatments.map((treatment, index) => (
              <View key={index} style={styles.treatmentCard}>
                <View style={styles.iconAndTitle}>
                  <View style={styles.iconCircle}>
                    <FontAwesome
                      name="stethoscope"
                      size={24}
                      color={colors.darkGreen}
                    />
                  </View>
                  <Text style={styles.treatmentName}>
                    {treatment.treatment_name}
                  </Text>
                </View>
                {treatment.details && (
                  <View style={styles.detailContainer}>
                    <Text style={styles.detailTitle}>Details:</Text>
                    <Text style={styles.detailText}>{treatment.details}</Text>
                  </View>
                )}
                {treatment.schedule && (
                  <View style={styles.detailContainer}>
                    <Text style={styles.detailTitle}>Schedule:</Text>
                    <Text style={styles.detailText}>{treatment.schedule}</Text>
                  </View>
                )}
                {treatment.duration && (
                  <View style={styles.detailContainer}>
                    <Text style={styles.detailTitle}>Duration:</Text>
                    <Text style={styles.detailText}>{treatment.duration}</Text>
                  </View>
                )}
                {treatment.notes && (
                  <View style={styles.detailContainer}>
                    <Text style={styles.detailTitle}>Notes:</Text>
                    <Text style={styles.detailText}>{treatment.notes}</Text>
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.noDataText}>No treatments found.</Text>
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
  treatmentCard: {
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
  treatmentName: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  detailContainer: {
    marginBottom: 10,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  detailText: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 5,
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

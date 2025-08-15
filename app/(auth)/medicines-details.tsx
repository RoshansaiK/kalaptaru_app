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

// Updated type to match the new prescription_medications table schema
type MedicationItem = {
  id: string;
  medicine_name: string;
  description: string | null;
  how_to_use: string | null;
  benefits: string[] | null;
};

export default function MedicinesDetailsScreen() {
  const { prescriptionId } = useLocalSearchParams();
  const [medications, setMedications] = useState<MedicationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!prescriptionId || typeof prescriptionId !== "string") {
      setLoading(false);
      return;
    }

    const fetchMedications = async () => {
      try {
        // Query the correct table: prescription_medications
        const { data, error } = await supabase
          .from("prescription_medications")
          .select("*")
          .eq("prescription_id", prescriptionId);

        if (error) throw error;

        if (data && data.length > 0) {
          setMedications(data);
        } else {
          setMedications([]);
        }
      } catch (error) {
        console.error("Error fetching medications:", error);
        setMedications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMedications();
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
          <Text style={styles.headerTitle}>Medications</Text>
        </View>
        <ScrollView contentContainerStyle={styles.contentContainer}>
          {loading ? (
            <Text style={styles.loadingText}>Loading medications...</Text>
          ) : medications.length > 0 ? (
            medications.map((medication, index) => (
              <View key={index} style={styles.medicationCard}>
                <View style={styles.iconContainer}>
                  <View style={styles.iconCircle}>
                    <FontAwesome
                      name="medkit"
                      size={24}
                      color={colors.darkGreen}
                    />
                  </View>
                </View>
                <Text style={styles.medicationName}>
                  {medication.medicine_name}
                </Text>
                {medication.description && (
                  <Text style={styles.medicationDetails}>
                    <Text style={styles.detailTitle}>Description:</Text>{" "}
                    {medication.description}
                  </Text>
                )}
                {medication.how_to_use && (
                  <Text style={styles.medicationDetails}>
                    <Text style={styles.detailTitle}>How to use:</Text>{" "}
                    {medication.how_to_use}
                  </Text>
                )}
                {medication.benefits && medication.benefits.length > 0 && (
                  <View>
                    <Text style={[styles.benefitsTitle, { marginTop: 10 }]}>
                      Benefits:
                    </Text>
                    {medication.benefits.map((benefit, benefitIndex) => (
                      <Text key={benefitIndex} style={styles.benefitItem}>
                        • {benefit}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.noDataText}>No medications found.</Text>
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
  medicationCard: {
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
  iconContainer: {
    alignItems: "center",
    marginBottom: 10,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.lightGreen,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.darkGreen,
  },
  medicationName: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.darkGreen,
    textAlign: "center",
    marginBottom: 15,
  },
  medicationDetails: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 5,
  },
  detailTitle: {
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  benefitsTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  benefitItem: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 10,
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

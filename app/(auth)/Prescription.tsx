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
import { Link, useFocusEffect } from "expo-router";
import React, { useState, useCallback } from "react";
import { supabase } from "../../utils/supabase";

const colors = {
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  yellow: "#FFFACD",
  lightGreen: "#E6F3EE", // A new light green for the icon background
  darkGreen: "#155936", // A new dark green for contrast
};

// Define a new type for the specific route paths
type AuthRoutePath =
  | "/(auth)/diet-details"
  | "/(auth)/exercise-details"
  | "/(auth)/medicines-details"
  | "/(auth)/treatments-details";

// Update the PrescriptionOverview type to use the specific AuthRoutePath
type PrescriptionOverview = {
  id: string;
  title: string;
  icon: "cutlery" | "heartbeat" | "medkit" | "stethoscope";
  description: string;
  link: AuthRoutePath; // Use the new specific type here
};

export default function PrescriptionScreen() {
  const [prescriptionId, setPrescriptionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPrescription = async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.error("User not authenticated.");
      setLoading(false);
      return;
    }

    try {
      const { data: appointments, error: appointmentError } = await supabase
        .from("patient_appointments")
        .select("id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (appointmentError) throw appointmentError;
      if (!appointments || appointments.length === 0) {
        console.log("No appointments found for this user.");
        setPrescriptionId(null);
        setLoading(false);
        return;
      }

      const latestAppointmentId = appointments[0].id;

      const { data: prescription, error: prescriptionError } = await supabase
        .from("doctors_prescriptions")
        .select("id")
        .eq("appointment_id", latestAppointmentId)
        .single();

      if (prescriptionError) {
        if (prescriptionError.code === "PGRST116") {
          setPrescriptionId(null);
        } else {
          throw prescriptionError;
        }
      } else if (prescription) {
        setPrescriptionId(prescription.id);
      } else {
        setPrescriptionId(null);
      }
    } catch (error) {
      console.error("Error fetching prescription:", error);
      setPrescriptionId(null);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchPrescription();
    }, [])
  );

  const prescriptionItems: PrescriptionOverview[] = [
    {
      id: "1",
      title: "Diet Plan",
      icon: "cutlery",
      description: "Personalized diet recommendations to support your health.",
      link: "/(auth)/diet-details",
    },
    {
      id: "2",
      title: "Exercise Routine",
      icon: "heartbeat",
      description: "Suggested physical activities and exercises.",
      link: "/(auth)/exercise-details",
    },
    {
      id: "3",
      title: "Medications",
      icon: "medkit",
      description: "List of prescribed medicines with dosage instructions.",
      link: "/(auth)/medicines-details",
    },
    {
      id: "4",
      title: "Treatments",
      icon: "stethoscope",
      description: "Follow-up treatments and procedures.",
      link: "/(auth)/treatments-details",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/wall.png")}
        style={styles.imageBackground}
        imageStyle={{ resizeMode: "cover" }}
      >
        <View style={styles.header}>
          <Link href="/home" asChild>
            <TouchableOpacity style={styles.backButton}>
              <FontAwesome name="arrow-left" size={24} color={colors.white} />
            </TouchableOpacity>
          </Link>
          <Text style={styles.headerTitle}>Prescription</Text>
        </View>

        <ScrollView contentContainerStyle={styles.cardListContainer}>
          {loading ? (
            <Text
              style={{ textAlign: "center", color: colors.gray, marginTop: 20 }}
            >
              Loading prescription...
            </Text>
          ) : prescriptionId ? (
            <View>
              {prescriptionItems.map((item) => (
                <Link
                  key={item.id}
                  href={{
                    pathname: item.link,
                    params: { prescriptionId: prescriptionId },
                  }}
                  asChild
                >
                  <TouchableOpacity style={styles.card}>
                    <View style={styles.iconCircle}>
                      <FontAwesome
                        name={item.icon}
                        size={24}
                        color={colors.darkGreen}
                      />
                    </View>
                    <View style={styles.cardTextContainer}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardDescription}>
                        {item.description}
                      </Text>
                    </View>
                    <FontAwesome
                      name="chevron-right"
                      size={20}
                      color={colors.gray}
                    />
                  </TouchableOpacity>
                </Link>
              ))}
            </View>
          ) : (
            <Text
              style={{ textAlign: "center", color: colors.gray, marginTop: 20 }}
            >
              No prescription found for your latest appointment.
            </Text>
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
  cardListContainer: {
    padding: 15,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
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
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.lightGreen,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  cardTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  cardDescription: {
    fontSize: 13,
    color: colors.gray,
    marginTop: 5,
  },
});

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  ImageBackground,
  Alert,
  Linking,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

// Define a consistent color palette
const colors = {
  black: "#000000",
  green: "#1E7145",
  lightGreen: "#D1E7DD",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#F0F0F0",
  red: "#DC3545",
  darkGreen: "#155734", // A darker green for accents
};

// Define the type for the router object
type AppRouter = ReturnType<typeof useRouter>;

// Phone numbers for different services
const mainPhoneNumber = "+919876543210";
const onlineConsultationNumber = "+919988776655";
const offlineConsultationNumber = "+919988776644";

// WhatsApp community link (replace with your actual link)
const whatsappCommunityLink =
  "https://chat.whatsapp.com/your-community-invite-link";

// Function to handle the phone call
const handlePhoneCall = (number: string) => {
  const url = `tel:${number}`;
  Linking.openURL(url).catch(() => {
    Alert.alert(
      "Phone Call Failed",
      "Could not open the dialer. Please check your device settings."
    );
  });
};

// Data structure for the service categories and buttons
const servicesData = [
  {
    title: "Queries",
    items: [
      {
        label: "Phone / WhatsApp",
        icon: "call-outline",
        action: () => {
          Alert.alert(
            "Contact Us",
            `Call us or join our WhatsApp community for queries.`,
            [
              {
                text: "Call Us",
                onPress: () => handlePhoneCall(mainPhoneNumber),
              },
              {
                text: "Join WhatsApp",
                onPress: () => Linking.openURL(whatsappCommunityLink),
              },
              {
                text: "Cancel",
                style: "cancel",
              },
            ]
          );
        },
      },
    ],
  },
  {
    title: "Consultation",
    items: [
      {
        label: "Phone Consultation",
        icon: "call-sharp",
        action: () => {
          Alert.alert(
            "Book Phone Consultation",
            `For a phone consultation, please call our dedicated number: ${onlineConsultationNumber}`,
            [
              {
                text: "Call Now",
                onPress: () => handlePhoneCall(onlineConsultationNumber),
              },
              {
                text: "Cancel",
                style: "cancel",
              },
            ]
          );
        },
      },
      {
        label: "Online Consultation",
        icon: "globe-outline",
        action: () => {
          Alert.alert(
            "Online Consultation",
            "To book an online consultation, please call us to schedule an appointment or use our online portal.",
            [
              {
                text: "Call Now",
                onPress: () => handlePhoneCall(onlineConsultationNumber),
              },
              {
                text: "Book Online",
                onPress: () =>
                  Alert.alert(
                    "Online Booking Portal",
                    "Redirecting to our booking website."
                  ),
              },
              {
                text: "Cancel",
                style: "cancel",
              },
            ]
          );
        },
      },
      {
        label: "Offline Consultation",
        icon: "location-sharp",
        action: () => {
          Alert.alert(
            "Book Offline Consultation",
            `To book an offline consultation, please call our clinic: ${offlineConsultationNumber}.`,
            [
              {
                text: "Call Clinic",
                onPress: () => handlePhoneCall(offlineConsultationNumber),
              },
              {
                text: "Cancel",
                style: "cancel",
              },
            ]
          );
        },
      },
    ],
  },
  // New section for side-by-side cards
  {
    title: "Treatments & Medicines",
    items: [
      {
        label: "Treatments",
        icon: "bandage-outline",
        action: (router: AppRouter) => router.push("/(auth)/TreatmentsScreen"),
      },
      {
        label: "Medicines",
        icon: "medkit-outline",
        action: (router: AppRouter) => router.push("/(auth)/MedicinesScreen"),
      },
    ],
    sideBySide: true, // Custom property to apply the side-by-side style
  },
  {
    title: "Other Therapies",
    items: [
      {
        label: "Chiropractic", // Corrected spelling
        icon: "body-outline", // New, relevant icon
        action: (router: AppRouter) =>
          router.push("/(auth)/ChiropracticScreen"),
      },
      {
        label: "EMS - Exercise",
        icon: "pulse-outline",
        action: (router: AppRouter) => router.push("/(auth)/EMSScreen"),
      },
      {
        label: "Naturopathy",
        icon: "leaf-outline",
        action: (router: AppRouter) => router.push("/(auth)/NaturopathyScreen"),
      },
    ],
  },
  // New section for Yoga & Meditation with a single button
  {
    title: "Yoga & Meditation",
    items: [
      {
        label: "Yoga",
        icon: "body-outline", // Updated icon for yoga
        action: (router: AppRouter) => router.push("/(auth)/Yoga"),
      },
    ],
  },
];

export default function ServicesScreen() {
  const router = useRouter();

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
          <Text style={styles.headerTitle}>Our Services</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          {servicesData.map((section, sectionIndex) => (
            <View key={sectionIndex} style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View
                style={[
                  styles.buttonGrid,
                  section.sideBySide && styles.sideBySideGrid,
                ]}
              >
                {section.items.map((item, itemIndex) => (
                  <TouchableOpacity
                    key={itemIndex}
                    style={[
                      styles.serviceButton,
                      section.sideBySide && styles.sideBySideButton,
                    ]}
                    onPress={() => {
                      if (item.action) {
                        if (
                          typeof item.action === "function" &&
                          item.action.length > 0
                        ) {
                          item.action(router as any); // Pass router if needed
                        } else {
                          (item.action as () => void)(); // Execute without router
                        }
                      }
                    }}
                  >
                    <View style={styles.foldedCornerOverlay} />
                    <View style={styles.foldedCornerShadow} />
                    <View style={styles.iconContainer}>
                      <Ionicons
                        name={item.icon as any}
                        size={30}
                        color={colors.green}
                        style={styles.buttonIcon}
                      />
                    </View>
                    <Text style={styles.buttonLabel}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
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
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: colors.darkGreen,
  },
  buttonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  sideBySideGrid: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    flexWrap: "nowrap",
  },
  serviceButton: {
    width: "48%",
    backgroundColor: colors.white,
    padding: 20,
    paddingTop: 30, // Extra padding to accommodate the corner
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    position: "relative",
    overflow: "hidden", // Crucial for the corner effect
  },
  sideBySideButton: {
    width: "45%", // Adjust width for the two-column layout
    marginHorizontal: 5,
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  buttonIcon: {},
  buttonLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.black,
    textAlign: "center",
  },
  foldedCornerOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: "solid",
    borderTopWidth: 50,
    borderLeftWidth: 50,
    borderTopColor: colors.lightGray, // Change color for contrast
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
    borderTopWidth: 50,
    borderLeftWidth: 50,
    borderTopColor: "rgba(0,0,0,0.1)",
    borderLeftColor: "transparent",
  },
});

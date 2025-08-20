import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
  ActivityIndicator,
  Platform,
  StatusBar,
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
const { width } = Dimensions.get("window");

// Define a type for the event object
interface Event {
  event_id: string;
  event_name: string;
  event_description: string;
  event_date: string;
  event_location: string;
  event_image_url: string;
}

const colors = {
  black: "#000000",
  green: "#1E7145",
  lightGreen: "#D1E7DD",
  white: "#FFFFFF",
  gray: "#777777",
};

export default function EventsScreen() {
  const { events, loading } = useAuth(); // Get events and loading state from context

  // Function to format the event date
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const renderHorizontalEventItem = ({ item }: { item: Event }) => (
    <View style={styles.horizontalCard}>
      <Image
        source={{ uri: item.event_image_url }}
        style={styles.horizontalImage}
      />
      <View style={styles.horizontalContent}>
        <Text style={styles.horizontalName}>{item.event_name}</Text>
        <Text style={styles.horizontalLocation}>
          <Ionicons name="location-outline" size={12} color={colors.white} />{" "}
          {item.event_location}
        </Text>
      </View>
    </View>
  );

  const renderVerticalEventItem = ({ item }: { item: Event }) => (
    <View style={styles.eventCard}>
      <Image source={{ uri: item.event_image_url }} style={styles.eventImage} />
      {/* Replaced old corner design with the new one */}
      <View style={styles.foldedCornerOverlay} />
      <View style={styles.foldedCornerShadow} />
      <View style={styles.cornerIconContainer}>
        <Ionicons name="calendar-outline" size={24} color={colors.black} />
      </View>

      <View style={styles.eventContent}>
        <Text style={styles.eventName}>{item.event_name}</Text>
        <Text style={styles.eventDate}>
          <Ionicons name="calendar-outline" size={14} color={colors.gray} />{" "}
          {formatDate(item.event_date)}
        </Text>
        <Text style={styles.eventLocation}>
          <Ionicons name="location-outline" size={14} color={colors.gray} />{" "}
          {item.event_location}
        </Text>
        <Text style={styles.eventDescription}>{item.event_description}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Upcoming Events</Text>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.green} />
            <Text style={{ marginTop: 10 }}>Loading events...</Text>
          </View>
        ) : events.length > 0 ? (
          <View>
            {/* Horizontal Events Section */}
            <Text style={styles.sectionTitle}>Featured Events</Text>
            <FlatList
              data={events}
              renderItem={renderHorizontalEventItem}
              keyExtractor={(item) => `horizontal-${item.event_id.toString()}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalListContainer}
            />

            {/* Vertical Events Section */}
            <Text style={styles.sectionTitle}>All Events</Text>
            <FlatList
              data={events}
              renderItem={renderVerticalEventItem}
              keyExtractor={(item) => `vertical-${item.event_id.toString()}`}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false} // Prevents nesting scroll issue
            />
          </View>
        ) : (
          <View style={styles.centered}>
            <Text style={styles.noDataText}>No upcoming events found.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.black,
    textAlign: "left",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.black,
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 15,
    textAlign: "left",
  },
  horizontalListContainer: {
    paddingHorizontal: 15,
  },
  horizontalCard: {
    backgroundColor: colors.green,
    borderRadius: 15,
    marginRight: 15,
    width: width * 0.55,
    height: width * 0.35,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    justifyContent: "flex-end",
  },
  horizontalImage: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    opacity: 0.3,
  },
  horizontalContent: {
    padding: 15,
  },
  horizontalName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.white,
    marginBottom: 5,
  },
  horizontalLocation: {
    fontSize: 12,
    color: colors.white,
    marginBottom: 5,
  },
  listContainer: {
    paddingHorizontal: 15,
  },
  eventCard: {
    backgroundColor: colors.lightGreen,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: colors.lightGreen,
    width: width * 0.9,
    alignSelf: "center",
  },
  eventImage: {
    width: "100%",
    height: width * 0.45,
    resizeMode: "cover",
  },
  eventContent: {
    padding: 15,
  },
  eventName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
  },
  eventDate: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 2,
  },
  eventLocation: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 10,
  },
  eventDescription: {
    fontSize: 12,
    color: colors.black,
    lineHeight: 18,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  noDataText: {
    fontSize: 16,
    color: colors.gray,
    fontStyle: "italic",
  },
  // --- New Folded Corner Design from your MedicinesScreen example ---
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
    zIndex: 2, // Ensure it's on top of the shadow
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
    zIndex: 1, // Place the shadow behind the main overlay
  },
  // --- New style for the icon container on the folded corner ---
  cornerIconContainer: {
    position: "absolute",
    top: 5,
    right: 5,
    zIndex: 3, // Ensure the icon is on top of everything
    // You can add a background to the icon if you want
    backgroundColor: colors.lightGreen,
    borderRadius: 5,
    padding: 2,
    // Add a slight rotation to align with the fold
    transform: [{ rotate: "45deg" }],
  },
});

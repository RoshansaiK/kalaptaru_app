import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  StatusBar,
  ImageBackground,
  Animated,
} from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import { Link, useLocalSearchParams } from "expo-router";

const colors = {
  green: "#1E7145",
  darkGreen: "#155734",
  white: "#FFFFFF",
  black: "#000000",
  gray: "#777777",
  lightGray: "#E0E0E0",
  softWhite: "rgba(255, 255, 255, 0.95)",
  vibrantGreen: "#28a745",
};

export default function BookingConfirmationScreen() {
  const params = useLocalSearchParams();
  const { hospitalName, bookingDay, bookingTime } = params;

  // Animation values
  const cardAnim = useRef(new Animated.Value(0)).current;
  const iconAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start animations in parallel
    Animated.parallel([
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(iconAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [cardAnim, iconAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/wall.png")}
        style={styles.imageBackground}
        imageStyle={{ resizeMode: "cover" }}
      >
        <Animated.View
          style={[
            styles.card,
            {
              opacity: cardAnim,
              transform: [{ scale: cardAnim }],
            },
          ]}
        >
          <View style={styles.headerSection}>
            <Animated.View
              style={[
                styles.iconCircle,
                {
                  transform: [{ scale: iconAnim }],
                },
              ]}
            >
              <FontAwesome5 name="check" size={50} color={colors.white} />
            </Animated.View>
            <Text style={styles.cardTitle}>Booking Confirmed!</Text>
            <Text style={styles.cardMessage}>
              Your appointment has been successfully scheduled.
            </Text>
          </View>
          <View style={styles.detailsContainer}>
            <View style={styles.detailsSection}>
              <Text style={styles.detailLabel}>Hospital:</Text>
              <Text style={styles.detailText}>{hospitalName}</Text>
            </View>
            <View style={styles.detailsSection}>
              <Text style={styles.detailLabel}>Visit Day:</Text>
              <View style={styles.detailRow}>
                <FontAwesome5
                  name="calendar-alt"
                  size={16}
                  color={colors.green}
                />
                <Text style={styles.detailValue}>{bookingDay}</Text>
              </View>
            </View>
            <View style={styles.detailsSection}>
              <Text style={styles.detailLabel}>Time Slot:</Text>
              <View style={styles.detailRow}>
                <FontAwesome5 name="clock" size={16} color={colors.green} />
                <Text style={styles.detailValue}>{bookingTime}</Text>
              </View>
            </View>
          </View>
          <Link href="/home" asChild>
            <TouchableOpacity style={styles.homeButton}>
              <Text style={styles.homeButtonText}>Go to Home</Text>
            </TouchableOpacity>
          </Link>
        </Animated.View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
    backgroundColor: colors.green,
  },
  imageBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: colors.softWhite,
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 25,
    width: "90%",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  headerSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  iconCircle: {
    backgroundColor: colors.vibrantGreen,
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.darkGreen,
    marginBottom: 5,
  },
  cardMessage: {
    fontSize: 16,
    textAlign: "center",
    color: colors.gray,
    width: "85%",
  },
  detailsContainer: {
    width: "100%",
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  detailsSection: {
    marginBottom: 15,
  },
  detailLabel: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: "bold",
    marginBottom: 5,
  },
  detailText: {
    fontSize: 18,
    fontWeight: "500",
    color: colors.black,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailValue: {
    fontSize: 16,
    color: colors.black,
    marginLeft: 10,
  },
  homeButton: {
    backgroundColor: colors.green,
    paddingVertical: 15,
    width: "100%",
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  homeButtonText: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 16,
  },
});

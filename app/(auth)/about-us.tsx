import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");

const colors = {
  black: "#000000",
  green: "#1E7145",
  lightGreen: "#D1E7DD",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#F0F0F0",
  red: "#DC3545",
  darkGreen: "#155734",
  secondaryGreen: "#2E8B57",
};

// Data for the summary statistics with new, advanced icons
const stats = [
  { label: "Total States", value: "4", icon: "map-marker-multiple" },
  { label: "Years of Excellence", value: "22", icon: "medal" },
  { label: "Years Exp Doctors", value: "40", icon: "stethoscope" },
  { label: "Satisfied Clients", value: "100", icon: "account-group" },
];

export default function AboutUsScreen() {
  const router = useRouter();

  const statCardAnimations = stats.map(() => ({
    opacity: useSharedValue(0),
    translateY: useSharedValue(50),
  }));

  const contentCardOpacity = useSharedValue(0);
  const contentCardTranslateY = useSharedValue(50);

  useEffect(() => {
    statCardAnimations.forEach((anim, index) => {
      anim.opacity.value = withDelay(
        300 + index * 100,
        withTiming(1, { duration: 800 })
      );
      anim.translateY.value = withDelay(
        300 + index * 100,
        withTiming(0, { duration: 800 })
      );
    });

    contentCardOpacity.value = withDelay(800, withTiming(1, { duration: 800 }));
    contentCardTranslateY.value = withDelay(
      800,
      withTiming(0, { duration: 800 })
    );
  }, []);

  const animatedContentCardStyle = useAnimatedStyle(() => {
    return {
      opacity: contentCardOpacity.value,
      transform: [{ translateY: contentCardTranslateY.value }],
    };
  });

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
          <Text style={styles.headerTitle}>About Us</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <Text style={styles.sectionHeaderTitle}>Our Achievements</Text>
          {/* New Advanced Stats Section with individual cards */}
          <View style={styles.statsCardContainer}>
            {stats.map((stat, index) => {
              const animatedStatCardStyle = useAnimatedStyle(() => ({
                opacity: statCardAnimations[index].opacity.value,
                transform: [
                  { translateY: statCardAnimations[index].translateY.value },
                ],
              }));
              return (
                <Animated.View
                  key={index}
                  style={[styles.statCard, animatedStatCardStyle]}
                >
                  <View style={styles.statIconBackground}>
                    <MaterialCommunityIcons
                      name={stat.icon as any}
                      size={20}
                      color={colors.white}
                    />
                  </View>
                  <View style={styles.statInfo}>
                    <View style={styles.statValueBackground}>
                      <Text style={styles.statCardValue}>{stat.value}</Text>
                    </View>
                    <Text style={styles.statCardLabel}>{stat.label}</Text>
                  </View>
                </Animated.View>
              );
            })}
          </View>

          {/* About Kalpataru Section */}
          <Animated.View style={[styles.contentCard, animatedContentCardStyle]}>
            <View style={styles.cardHeader}>
              <View style={styles.foldedCornerOverlay} />
              <View style={styles.foldedCornerShadow} />
              <Text style={styles.contentTitle}>
                Kalpataru Ayurveda Hospitals
              </Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.contentParagraph}>
                Established in 2000 at Hyderabad, Kalpataru Ayurveda Hospitals
                is under the aegis of Kriya Yoga Samasthan (WORLD VEDIC HEALTH
                SCIENCES PRIVATE LIMITED), a not-for-profit voluntary
                organization that was established in 1999 and instrumental in
                setting an example in creating awareness on individual, social,
                moral, psychological and physiological developments, thereby
                contributing to their well-being.
              </Text>
              <Text style={styles.contentParagraph}>
                Kriya Yoga Samasthan (WVHS) is working under an age-old Arya
                Samaj Principles a reputed service-oriented organization,
                established by maharshi dayanda saraswati.
              </Text>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardFooterText}>
                Dedicated to your well-being since 2000.
              </Text>
            </View>
          </Animated.View>

          {/* Vision, Mission, Quality Section */}
          <Animated.View style={[styles.contentCard, animatedContentCardStyle]}>
            <View style={styles.cardHeader}>
              <View style={styles.foldedCornerOverlay} />
              <View style={styles.foldedCornerShadow} />
              <Text style={styles.contentTitle}>Our Vision</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.contentParagraph}>
                We have a vision of spreading the traditional and natural
                methods of life style and health care. And thereby making our
                organization a pioneer in this field.
              </Text>
            </View>
            <View style={styles.cardHeader}>
              <View style={styles.foldedCornerOverlay} />
              <View style={styles.foldedCornerShadow} />
              <Text style={styles.contentTitle}>Our Mission</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.contentParagraph}>
                Our organization is having a mission of providing building
                blocks for the construction of an ideal social background in our
                country.
              </Text>
            </View>
            <View style={styles.cardHeader}>
              <View style={styles.foldedCornerOverlay} />
              <View style={styles.foldedCornerShadow} />
              <Text style={styles.contentTitle}>Our Quality</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.contentParagraph}>
                Ayurveda is committed to provide value added, innovative and
                continually improving quality health care services consistently
                through learning interfaced with modern technology.
              </Text>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardFooterText}>
                Striving for excellence in healthcare.
              </Text>
            </View>
          </Animated.View>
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
  sectionHeaderTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.darkGreen,
    textAlign: "center",
    marginBottom: 15,
  },
  statsCardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statCard: {
    width: "48%",
    backgroundColor: colors.darkGreen,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 8,
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
  },
  statIconBackground: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: colors.green,
    borderRadius: 50,
    padding: 8,
  },
  statInfo: {
    alignItems: "center",
  },
  statValueBackground: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 50,
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statCardValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.white,
    // No marginBottom here as it's handled by the parent view
  },
  statCardLabel: {
    fontSize: 12,
    color: colors.lightGreen,
    textAlign: "center",
  },
  contentCard: {
    backgroundColor: colors.white,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 8,
    overflow: "hidden",
    position: "relative",
  },
  cardHeader: {
    backgroundColor: colors.lightGreen,
    padding: 15,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    position: "relative",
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
    borderTopColor: colors.white,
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
  cardBody: {
    padding: 15,
  },
  cardFooter: {
    backgroundColor: colors.lightGray,
    padding: 10,
    alignItems: "center",
  },
  cardFooterText: {
    fontSize: 12,
    color: colors.gray,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.darkGreen,
  },
  contentParagraph: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.black,
    marginBottom: 15,
  },
});

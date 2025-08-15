import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
} from "react-native";

export default function ExploreScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.text}>
        This app includes example content to help you get started.
      </Text>

      <View style={styles.section}>
        <Text style={styles.subtitle}>Images</Text>
        <Text style={styles.text}>
          For static images, you can use @2x and @3x suffixes to provide files
          for different screen densities.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.subtitle}>Platform Info</Text>
        <Text style={styles.text}>
          You can open this project on Android, iOS, and the web. Explore how
          your UI adapts across platforms.
        </Text>
        {Platform.OS === "ios" && (
          <Text style={styles.text}>
            This device is running iOS – you can use iOS-specific components and
            designs here.
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.subtitle}>Themes</Text>
        <Text style={styles.text}>
          You can manually support light and dark themes using the Appearance
          API or context.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#F9FBE7",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#3B7A57",
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
    }),
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#4E342E",
    marginTop: 20,
    marginBottom: 5,
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
    }),
  },
  text: {
    fontSize: 16,
    color: "#444",
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
    }),
    marginBottom: 10,
    lineHeight: 22,
  },
  image: {
    width: 120,
    height: 120,
    resizeMode: "contain",
    alignSelf: "center",
    marginVertical: 10,
  },
  section: {
    marginBottom: 20,
  },
});

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function NotFoundScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>This screen does not exist.</Text>
      <TouchableOpacity onPress={() => navigation.navigate("Home")}>
        <Text style={styles.link}>Go to Home Screen!</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#3B7A57",
    fontFamily: "serif",
  },
  link: {
    fontSize: 18,
    color: "#006400",
    textDecorationLine: "underline",
    fontFamily: "serif",
  },
});

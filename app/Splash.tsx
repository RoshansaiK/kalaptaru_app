import React from "react";
import { View, StyleSheet, Image, ImageBackground } from "react-native";

export default function Splash({ onFinish }: { onFinish: () => void }) {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../assets/images/back2.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <Image
          source={require("../assets/images/logo.png")}
          style={styles.logo}
        />
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 200,
    height: 200,
    resizeMode: "contain",
  },
});

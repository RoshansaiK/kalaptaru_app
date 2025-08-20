import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Image,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { FontAwesome } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../utils/supabase";

import { Link, useRouter } from "expo-router";

// Increased panel height to 50% of the screen height
const { height } = Dimensions.get("window");
const PANEL_HEIGHT = height * 0.5;

const colors = {
  black: "#000000",
  green: "#1E7145",
  lightGreen: "#D1E7DD",
  white: "#FFFFFF",
  gray: "#777777",
};

type SidePanelProps = {
  mobileNumber: string;
  isOpen: boolean;
  onClose: () => void;
};

const SidePanel = ({ mobileNumber, isOpen, onClose }: SidePanelProps) => {
  const translateY = useSharedValue(-PANEL_HEIGHT);
  const router = useRouter();
  const { signOut } = useAuth();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: withTiming(isOpen ? 0 : -PANEL_HEIGHT, {
            duration: 300,
            easing: Easing.inOut(Easing.ease),
          }),
        },
      ],
    };
  });

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      await signOut();
      onClose();
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      {isOpen && <TouchableOpacity style={styles.overlay} onPress={onClose} />}
      <Animated.View style={[styles.panelContainer, animatedStyle]}>
        <View style={styles.topCurve}>
          <Image
            source={require("../assets/images/logo1.png")}
            style={styles.profileIcon}
          />
        </View>
        <View style={styles.panelContent}>
          <Text style={styles.mobileNumberText}>{mobileNumber}</Text>
          <Link href="/(auth)/update-profile" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <FontAwesome
                name="user-circle-o"
                size={20}
                color={colors.green}
              />
              <Text style={styles.menuItemText}>Update Profile</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/fav" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <FontAwesome name="heart-o" size={20} color={colors.green} />
              <Text style={styles.menuItemText}>Wishlist</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/cart" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <FontAwesome
                name="shopping-cart"
                size={20}
                color={colors.green}
              />
              <Text style={styles.menuItemText}>Cart</Text>
            </TouchableOpacity>
          </Link>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <FontAwesome name="sign-out" size={20} color={colors.green} />
            <Text style={styles.menuItemText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 99,
  },
  panelContainer: {
    position: "absolute",
    top: 0,
    width: "100%",
    height: PANEL_HEIGHT,
    zIndex: 100,
    overflow: "hidden",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    backgroundColor: colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  topCurve: {
    height: 80,
    backgroundColor: colors.green,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white,
    position: "absolute",
    bottom: -30,
    borderWidth: 2,
    borderColor: colors.white,
  },
  panelContent: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
  },
  mobileNumberText: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: colors.black,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGreen,
  },
  menuItemText: {
    marginLeft: 15,
    fontSize: 16,
    color: colors.black,
  },
});

export default SidePanel;

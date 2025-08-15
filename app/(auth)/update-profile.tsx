import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  StatusBar,
  ImageBackground,
  Image,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../utils/supabase";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from "react-native-reanimated";

// Using the color palette from the ExerciseDetailsScreen
const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#E5E5E5",
  darkGreen: "#155835",
  // Keeping danger separate for consistency
  danger: "#dc3545",
};

export default function UpdateProfileScreen() {
  const router = useRouter();
  const { signOut, mobileNumber } = useAuth();

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);

  // Animated values
  const headerOpacity = useSharedValue(0);
  const formOpacity = useSharedValue(0);
  const buttonsOpacity = useSharedValue(0);

  const headerTranslateY = useSharedValue(-50);
  const formTranslateY = useSharedValue(50);

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (!loading) {
      headerOpacity.value = withTiming(1, { duration: 400 });
      headerTranslateY.value = withTiming(0, { duration: 400 });

      formOpacity.value = withDelay(200, withTiming(1, { duration: 400 }));
      formTranslateY.value = withDelay(200, withTiming(0, { duration: 400 }));

      buttonsOpacity.value = withDelay(400, withTiming(1, { duration: 400 }));
    }
  }, [loading]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from("users")
          .select("name, location")
          .eq("id", user.id)
          .single();

        if (error && error.code !== "PGRST116") {
          throw error;
        }

        if (data) {
          setName(data.name || "");
          setLocation(data.location || "");
        }
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      Alert.alert("Error", "Could not fetch user details.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated.");
      }

      // First, try to update the user record.
      const { data: updateData, error: updateError } = await supabase
        .from("users")
        .update({ name: name, location: location })
        .eq("id", user.id)
        .select();

      // If an error occurs during update or no rows are updated, it means the record doesn't exist yet.
      if (updateError || (updateData && updateData.length === 0)) {
        console.warn("User record not found, performing an insert instead.");

        // Insert a new record for the user.
        const { error: insertError } = await supabase.from("users").insert({
          id: user.id,
          name: name,
          location: location,
          mobile_number: mobileNumber,
        });

        if (insertError) {
          throw insertError;
        }
      }

      Alert.alert("Success", "Profile updated successfully!");
      router.back();
    } catch (error) {
      console.error("Error updating or inserting profile:", error);
      Alert.alert("Error", "Could not update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Confirm Deletion",
      "Are you sure you want to delete your account? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              const {
                data: { user },
              } = await supabase.auth.getUser();
              if (!user) {
                throw new Error("User not authenticated.");
              }

              const { error: userError } = await supabase
                .from("users")
                .delete()
                .eq("id", user.id);

              if (userError) {
                throw userError;
              }

              const { error: authError } = await supabase.auth.admin.deleteUser(
                user.id
              );
              if (authError) {
                throw authError;
              }

              Alert.alert("Success", "Your account has been deleted.");
              await signOut();
              router.replace("/(auth)/login");
            } catch (error) {
              console.error("Error deleting account:", error);
              Alert.alert(
                "Error",
                "Could not delete account. Please try again."
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const animatedHeaderStyle = useAnimatedStyle(() => {
    return {
      opacity: headerOpacity.value,
      transform: [{ translateY: headerTranslateY.value }],
    };
  });

  const animatedFormStyle = useAnimatedStyle(() => {
    return {
      opacity: formOpacity.value,
      transform: [{ translateY: formTranslateY.value }],
    };
  });

  const animatedButtonsStyle = useAnimatedStyle(() => {
    return {
      opacity: buttonsOpacity.value,
    };
  });

  return (
    <ImageBackground
      source={require("../../assets/images/wall.png")}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.green} />
            <Text style={styles.loadingText}>Loading Profile...</Text>
          </View>
        ) : (
          <View style={styles.container}>
            <Animated.View style={[styles.header, animatedHeaderStyle]}>
              <TouchableOpacity
                onPress={() => router.back()}
                style={styles.backButton}
              >
                <Ionicons name="arrow-back" size={24} color={colors.white} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Update Profile</Text>
            </Animated.View>

            <Animated.View style={[styles.formContainer, animatedFormStyle]}>
              <View style={styles.profileInfo}>
                {/* Image container for the white circle background */}
                <View style={styles.profileImageContainer}>
                  <Image
                    source={require("../../assets/images/5.png")}
                    style={styles.profileImage}
                  />
                </View>
                <Text style={styles.mobileNumberText}>
                  {mobileNumber || "Mobile Number Not Found"}
                </Text>
              </View>

              <View style={styles.inputWrapper}>
                <FontAwesome
                  name="user"
                  size={18}
                  color={colors.green}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.gray}
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={styles.inputWrapper}>
                <FontAwesome
                  name="map-marker"
                  size={18}
                  color={colors.green}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your location"
                  placeholderTextColor={colors.gray}
                  value={location}
                  onChangeText={setLocation}
                />
              </View>

              <Animated.View style={[styles.buttonGroup, animatedButtonsStyle]}>
                <TouchableOpacity
                  style={[styles.button, styles.updateButton]}
                  onPress={handleUpdateProfile}
                  disabled={loading}
                >
                  <FontAwesome
                    name="check-circle"
                    size={18}
                    color={colors.white}
                    style={styles.buttonIcon}
                  />
                  <Text style={styles.buttonText}>Update Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.deleteButton]}
                  onPress={handleDeleteAccount}
                  disabled={loading}
                >
                  <FontAwesome
                    name="trash"
                    size={18}
                    color={colors.white}
                    style={styles.buttonIcon}
                  />
                  <Text style={styles.buttonText}>Delete Account</Text>
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>
          </View>
        )}
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
    backgroundColor: "transparent",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: colors.green,
    marginBottom: 0,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backButton: {
    paddingRight: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.white,
  },
  formContainer: {
    flex: 1,
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  profileInfo: {
    alignItems: "center",
    marginBottom: 30,
    marginTop: 20,
  },
  // New container for the white background
  profileImageContainer: {
    width: 120, // Slightly larger than the image to act as a border/background
    height: 120,
    borderRadius: 60, // Makes it a circle
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  mobileNumberText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
    marginTop: 10,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)", // Increased opacity for better readability
    borderRadius: 10,
    marginBottom: 15,
    paddingHorizontal: 15,
    width: "100%",
    height: 50,
    borderWidth: 1,
    borderColor: colors.green,
  },
  inputIcon: {
    marginRight: 10,
    color: colors.green,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.black,
  },
  buttonGroup: {
    width: "100%",
    marginTop: 30,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 25,
    paddingVertical: 12,
    marginBottom: 15,
  },
  buttonIcon: {
    marginRight: 10,
  },
  updateButton: {
    backgroundColor: colors.green,
  },
  deleteButton: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 18,
  },
});

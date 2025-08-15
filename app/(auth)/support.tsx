import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
  ImageBackground,
  Platform,
  StatusBar,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { FontAwesome } from "@expo/vector-icons"; // Use FontAwesome for the back icon
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../context/AuthContext";

const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#E5E5E5",
  darkGreen: "#155835",
};

export default function SupportPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { session } = useAuth();

  const handleSubmit = async () => {
    if (!subject || !message) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    if (!session?.user) {
      Alert.alert("Error", "User not authenticated.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.from("support_requests").insert([
        {
          user_id: session.user.id,
          subject: subject,
          message: message,
          status: "Open",
        },
      ]);

      if (error) {
        throw error;
      }

      Alert.alert(
        "Success",
        "Your support request has been submitted successfully."
      );
      setSubject("");
      setMessage("");
      router.back();
    } catch (e) {
      console.error("Error submitting support request:", e);
      Alert.alert("Error", "Could not submit your request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeAreaContainer}>
      <ImageBackground
        source={require("../../assets/images/wall.png")}
        style={styles.imageBackground}
        imageStyle={{ resizeMode: "cover" }}
      >
        <View style={styles.header}>
          <Link href="/(auth)/home" asChild>
            <TouchableOpacity style={styles.backButton}>
              <FontAwesome name="arrow-left" size={24} color={colors.white} />
            </TouchableOpacity>
          </Link>
          <Text style={styles.headerTitle}>Support</Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.label}>Subject</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Issue with an appointment"
            placeholderTextColor={colors.gray}
            value={subject}
            onChangeText={setSubject}
          />
          <Text style={styles.label}>Message</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your issue in detail"
            placeholderTextColor={colors.gray}
            multiline
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
          />
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Submitting..." : "Submit Request"}
            </Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeAreaContainer: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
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
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
    marginTop: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    backgroundColor: colors.white, // Use white background for inputs
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: colors.green,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 30,
  },
  buttonDisabled: {
    backgroundColor: colors.gray,
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
});

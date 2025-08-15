import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Link, router } from "expo-router"; // ✅ router for navigation
import { useState } from "react";
import SharedAuthLayout from "../../components/SharedAuthLayout2";
import { supabase } from "../../utils/supabase";

// Colors
const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#A9A9A9",
};

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setLoading(true);

    if (!name || !email) {
      Alert.alert("Error", "Name and email are required.");
      setLoading(false);
      return;
    }

    try {
      // Insert directly into public.profiles table
      const { error } = await supabase.from("profiles").insert([
        {
          full_name: name,
          gender: gender,
          email: email,
          mobile_number: mobileNumber,
        },
      ]);

      if (error) {
        Alert.alert("Insert Failed", error.message);
        setLoading(false);
        return;
      }

      Alert.alert("Success", "Profile created successfully!", [
        {
          text: "OK",
          onPress: () => router.push("/(auth)/login"), // ✅ Redirect after OK
        },
      ]);

      // Reset form
      setName("");
      setGender("");
      setEmail("");
      setMobileNumber("");
    } catch (e) {
      if (e instanceof Error) {
        Alert.alert("Error", e.message);
      } else {
        Alert.alert("Error", "An unknown error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SharedAuthLayout>
      <View style={styles.container}>
        <Text style={styles.title}>Complete Signup</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter Name *"
          placeholderTextColor={colors.lightGray}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Gender *"
          placeholderTextColor={colors.lightGray}
          value={gender}
          onChangeText={setGender}
        />
        <TextInput
          style={styles.input}
          placeholder="Email-ID *"
          keyboardType="email-address"
          placeholderTextColor={colors.lightGray}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Mobile Number *"
          keyboardType="phone-pad"
          placeholderTextColor={colors.lightGray}
          value={mobileNumber}
          onChangeText={setMobileNumber}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSignup}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Saving..." : "Submit"}
          </Text>
        </TouchableOpacity>

        <View style={styles.loginLinkContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <Link href="/(auth)/login">
            <Text style={styles.loginLink}>Login</Text>
          </Link>
        </View>
      </View>
    </SharedAuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "normal",
    color: colors.black,
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    height: 50,
    width: "100%",
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ced4da",
    paddingHorizontal: 20,
    fontSize: 16,
    marginBottom: 20,
  },
  button: {
    backgroundColor: colors.green,
    paddingVertical: 13,
    borderRadius: 8,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  loginLinkContainer: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  loginText: {
    color: colors.gray,
    fontSize: 14,
  },
  loginLink: {
    color: colors.green,
    fontSize: 14,
    fontWeight: "bold",
  },
});

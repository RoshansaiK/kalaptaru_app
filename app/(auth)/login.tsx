// app/(auth)/login.tsx
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import SharedAuthLayout from "../../components/SharedAuthLayout";
import { useState } from "react";
import { supabase } from "../../utils/supabase";

const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#A9A9A9",
};

const normalizeNumber = (num: string) => num.replace(/\D/g, "");

export default function LoginScreen() {
  const [mobileNumber, setMobileNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleContinue = async () => {
    if (!mobileNumber.trim()) {
      Alert.alert("Error", "Please enter a mobile number");
      return;
    }

    const cleanedNumber = normalizeNumber(mobileNumber);

    if (cleanedNumber.length !== 10) {
      Alert.alert(
        "Invalid Number",
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    setLoading(true);

    try {
      // Use signInWithOtp
      const { error } = await supabase.auth.signInWithOtp({
        phone: `+91${cleanedNumber}`,
      });

      if (error) {
        console.error("Supabase error:", error);
        Alert.alert("Error", error.message);
        return;
      }

      // Success — go to OTP screen with the mobile number as a parameter
      router.push({
        pathname: "/(auth)/otp",
        params: { mobile_number: `+91${cleanedNumber}` },
      });
    } catch (e) {
      console.error("Login error:", e);
      Alert.alert("Error", "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SharedAuthLayout>
      <SafeAreaView style={styles.contentContainer}>
        <Text style={[styles.heading, styles.centeredText]}>SAY HELLO TO</Text>
        <Text style={[styles.subheading, styles.centeredText]}>KALPATARU</Text>
        <Text style={[styles.tagline]}>
          Your partner in holistic health and wellness.
        </Text>

        <View style={styles.inputContainer}>
          <FontAwesome
            name="mobile"
            size={24}
            color={colors.gray}
            style={styles.inputIcon}
          />
          <TextInput
            style={[styles.input]}
            placeholder="Enter Mobile Number"
            keyboardType="phone-pad"
            value={mobileNumber}
            onChangeText={setMobileNumber}
            placeholderTextColor={colors.lightGray}
          />
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Sending OTP..." : "Continue"}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.termsText]}>
          By continuing, you accept our Privacy Policy and{"\n"}Terms &
          Conditions
        </Text>
      </SafeAreaView>
    </SharedAuthLayout>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 0,
  },
  heading: {
    fontSize: 16,
    color: colors.black,
    fontFamily: "System",
  },
  subheading: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
    fontFamily: "System",
  },
  tagline: {
    marginBottom: 10,
    textAlign: "center",
    fontSize: 13,
    fontFamily: "System",
  },
  centeredText: {
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ced4da",
    paddingHorizontal: 10,
    width: "95%",
    marginBottom: 10,
    height: 50,
    marginTop: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: colors.black,
  },
  termsText: {
    marginTop: 6,
    fontSize: 11,
    color: "#6c757d",
    textAlign: "center",
  },
  button: {
    backgroundColor: colors.green,
    borderRadius: 8,
    paddingVertical: 15,
    width: "95%",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});

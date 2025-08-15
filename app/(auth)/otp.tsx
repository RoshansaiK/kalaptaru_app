// app/(auth)/otp.tsx
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import SharedAuthLayout from "../../components/SharedAuthLayout";
import { useState, useRef, useEffect } from "react";
import { supabase } from "../../utils/supabase";

const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#A9A9A9",
};

export default function OTPScreen() {
  const router = useRouter();
  const { mobile_number } = useLocalSearchParams();

  // Redirect if mobile_number is missing
  if (!mobile_number) {
    // This handles direct navigation to the OTP screen without a phone number
    Alert.alert("Error", "No mobile number provided. Please try again.");
    router.replace("/login"); // or whatever your login screen route is
    return null; // Return null to prevent rendering
  }

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const otpInputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    // Focus on the first OTP input field when the component mounts
    otpInputRefs.current[0]?.focus();
  }, []);

  const formatToE164 = (num: string | string[] | undefined) => {
    if (!num) return "";
    const strNum = Array.isArray(num) ? num[0] : num;
    const cleaned = strNum.replace(/\D/g, "");
    if (cleaned.startsWith("91")) {
      return `+${cleaned}`;
    }
    return `+91${cleaned}`;
  };

  const handleOtpChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus on the next input field
    if (text && index < otp.length - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const fullOtp = otp.join("");
    if (fullOtp.length !== 6) {
      Alert.alert("Error", "Please enter the full 6-digit OTP.");
      return;
    }

    const e164Number = formatToE164(mobile_number);
    if (!e164Number) {
      Alert.alert("Error", "Invalid phone number.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: e164Number,
        token: fullOtp,
        type: "sms",
      });

      if (error) {
        console.error("OTP verification error:", error);
        Alert.alert("Error", error.message);
        return;
      }

      if (data.session) {
        const user = data.session.user;

        // Check if the user already exists in the 'users' table
        const { data: existingUser, error: fetchError } = await supabase
          .from("users")
          .select("id")
          .eq("id", user.id)
          .single();

        if (fetchError && fetchError.code !== "PGRST116") {
          // PGRST116 is the error code for "no rows found", which is expected for a new user.
          console.error("Error checking user profile:", fetchError);
          // Don't block login, but log the error.
        }

        // If no user was found, insert a new entry.
        if (!existingUser) {
          const { error: insertError } = await supabase.from("users").insert({
            id: user.id,
            mobile_number: e164Number,
          });

          if (insertError) {
            console.error(
              "Error inserting new user into 'users' table:",
              insertError
            );
            Alert.alert(
              "Login Error",
              "Failed to create user data. Please try again."
            );
            return;
          }
        }

        Alert.alert("Success", "OTP verified. You are now logged in!");
        // Use router.replace to prevent going back to the OTP screen
        router.replace("/home");
      } else {
        Alert.alert("Error", "Failed to create a session after verification.");
      }
    } catch (e) {
      console.error("Verification error:", e);
      Alert.alert("Error", "An unexpected error occurred during verification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SharedAuthLayout>
      <View style={styles.container}>
        <Text style={[styles.heading, styles.centeredText]}>Enter OTP</Text>
        <Text style={[styles.subtitle, styles.centeredText]}>
          Sent to Your Registered Mobile Number
        </Text>
        <Text style={styles.mobileNumberText}>
          {formatToE164(mobile_number)}
        </Text>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              style={styles.otpInput}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handleOtpChange(text, index)}
              ref={(el) => {
                otpInputRefs.current[index] = el;
              }}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleVerify}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Verifying..." : "Verify OTP"}
          </Text>
        </TouchableOpacity>
      </View>
    </SharedAuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 20,
  },
  centeredText: {
    textAlign: "center",
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 5,
  },
  subtitle: {
    marginBottom: 5,
    fontSize: 14,
    color: colors.black,
  },
  mobileNumberText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.green,
    marginBottom: 30,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },
  otpInput: {
    width: 45,
    height: 50,
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ced4da",
    textAlign: "center",
    fontSize: 20,
    marginHorizontal: 5,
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

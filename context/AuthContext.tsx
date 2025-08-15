import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../utils/supabase";
import { Session } from "@supabase/supabase-js";
import { View, ActivityIndicator, StyleSheet, Alert } from "react-native";
import * as Location from "expo-location";

// Define the shape of our context value with user and location data
interface AuthContextType {
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  mobileNumber: string | null;
  currentAddress: string | null;
  userLocation: { latitude: number; longitude: number } | null;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({
  session: null,
  loading: true,
  signOut: async () => {},
  mobileNumber: null,
  currentAddress: null,
  userLocation: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);
  const [currentAddress, setCurrentAddress] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        // Fetch Supabase session and user details
        const {
          data: { session: initialSession },
          error: sessionError,
        } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        setSession(initialSession);
        setMobileNumber("+" + initialSession?.user?.phone || "Not found");

        // Request and fetch user location
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setCurrentAddress("Permission to access location was denied.");
          setLoading(false);
          return;
        }

        const location = await Location.getCurrentPositionAsync({});
        if (location) {
          const newLocation = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
          setUserLocation(newLocation);

          const address = await Location.reverseGeocodeAsync(newLocation);
          if (address && address.length > 0) {
            const { street, city } = address[0];
            setCurrentAddress(`${street || ""} ${city || ""}`);
          } else {
            setCurrentAddress("Address not found.");
          }
        }
      } catch (e) {
        console.error("Failed to fetch initial data:", e);
        Alert.alert("Error", "Could not load user data or location.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();

    // Set up a listener for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setMobileNumber("+" + newSession?.user?.phone || "Not found");
    });

    // Cleanup the subscription on unmount
    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setSession(null);
    setMobileNumber(null);
    setCurrentAddress(null);
    setUserLocation(null);
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#1E7145" />
      </View>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        signOut,
        mobileNumber,
        currentAddress,
        userLocation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
});

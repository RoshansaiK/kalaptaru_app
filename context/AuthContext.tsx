// AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../utils/supabase";
import { Session } from "@supabase/supabase-js";
import { View, ActivityIndicator, StyleSheet, Alert } from "react-native";
import * as Location from "expo-location";

interface Event {
  event_id: string;
  event_name: string;
  event_description: string;
  event_date: string;
  event_location: string;
  event_image_url: string;
}

interface AuthContextType {
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  mobileNumber: string | null;
  currentAddress: string | null;
  userLocation: { latitude: number; longitude: number } | null;
  events: Event[];
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  loading: true,
  signOut: async () => {},
  mobileNumber: null,
  currentAddress: null,
  userLocation: null,
  events: [],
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
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);

        // Fetch initial session, location permission, and events concurrently
        const [
          {
            data: { session: initialSession },
            error: sessionError,
          },
          locationPermission,
          { data: eventsData, error: eventsError },
        ] = await Promise.all([
          supabase.auth.getSession(),
          Location.requestForegroundPermissionsAsync(),
          supabase
            .from("events")
            .select("*")
            .order("event_date", { ascending: true }),
        ]);

        if (sessionError) {
          console.error("Error fetching session:", sessionError);
        } else {
          setSession(initialSession);
          setMobileNumber(
            initialSession?.user?.phone ? `+${initialSession.user.phone}` : null
          );
        }

        if (eventsError) {
          console.error("Error fetching events:", eventsError);
        } else {
          setEvents(eventsData || []);
        }

        // Process location data
        if (locationPermission.status === "granted") {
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
              setCurrentAddress(`${street || ""}, ${city || ""}`);
            } else {
              setCurrentAddress("Address not found.");
            }
          }
        } else {
          setCurrentAddress("Location permission was denied.");
          console.warn("Location permission denied.");
        }
      } catch (error: any) {
        console.error("Failed to fetch initial data:", error.message);
        Alert.alert(
          "Error",
          "Could not load data. Please check your connection."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();

    // Set up auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setMobileNumber(
        newSession?.user?.phone ? `+${newSession.user.phone}` : null
      );
    });

    // Cleanup function for the subscription
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Error signing out:", error.message);
        Alert.alert("Error", `Failed to sign out: ${error.message}`);
        return;
      }
      // Clear all state on successful sign out
      setSession(null);
      setMobileNumber(null);
      setCurrentAddress(null);
      setUserLocation(null);
      setEvents([]);
    } catch (error: any) {
      console.error(
        "An unexpected error occurred during sign out:",
        error.message
      );
      Alert.alert("Error", "An unexpected error occurred. Please try again.");
    }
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
        events,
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

import { Stack, useSegments, Redirect } from "expo-router";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { useEffect } from "react";
import { supabase } from "../utils/supabase";

function AppLayout() {
  const { session, loading } = useAuth(); // Destructure loading state from useAuth
  const segments = useSegments();

  useEffect(() => {
    // Only run this logic after the loading state is false
    if (!loading) {
      const inAuthGroup = segments[0] === "(auth)";

      if (!session && !inAuthGroup) {
        // If there's no session and the user is not in the auth group,
        // redirect them to the login screen.
        console.log("Redirecting to login...");
        return; // Early return to avoid further logic
      } else if (session && inAuthGroup) {
        // If there is a session and the user is in the auth group,
        // redirect them to the home screen.
        console.log("Redirecting to home...");
        return; // Early return to avoid further logic
      }
    }
  }, [session, loading, segments]); // Depend on loading state

  // Show a blank screen or a simple loading indicator while the AuthContext is loading
  if (loading) {
    return null;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppLayout />
    </AuthProvider>
  );
}

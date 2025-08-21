import React, { useState, useEffect, JSX } from "react";
import { Redirect } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import Splash from "../Splash";

export default function Index(): JSX.Element {
  const { session } = useAuth();
  const [showSplash, setShowSplash] = useState<boolean>(true);

  useEffect(() => {
    // Show splash for 3 seconds
    const timer = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    // Show splash screen component
    return <Splash onFinish={() => setShowSplash(false)} />;
  }

  // After splash, redirect based on authentication state
  return session ? (
    <Redirect href="/home" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
}

import React, { useState, useEffect } from "react";
import { Redirect } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import Splash from "../Splash";

export default function Index() {
  const { session } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Show splash for 3 seconds, then hide
    const timer = setTimeout(() => setShowSplash(false), 3000);

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    // Show splash screen first
    return <Splash onFinish={() => setShowSplash(false)} />;
  }

  // After splash, redirect based on auth session
  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }
  return <Redirect href="/home" />;
}

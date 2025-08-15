import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  StatusBar,
  ImageBackground,
  Dimensions,
  Alert,
  ActivityIndicator,
  Animated,
  Easing,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { Link, useFocusEffect } from "expo-router";
import { supabase } from "../../utils/supabase";
import SidePanel from "../../components/SidePanel";
import { useAuth } from "../../context/AuthContext";

const colors = {
  black: "#000000",
  green: "#1E7145",
  lightGreen: "#D1E7DD",
  white: "#FFFFFF",
  gray: "#777777",
};

const { width } = Dimensions.get("window");

// Define a type for the hospital object
interface Hospital {
  id: string;
  name: string;
  address: string;
  specialty: string;
  rating: number;
  image_url: string;
  state?: string;
}

export default function HomeScreen() {
  const {
    mobileNumber,
    currentAddress,
    userLocation,
    loading: authLoading,
  } = useAuth();

  const [topHospitals, setTopHospitals] = useState<Hospital[]>([]);
  const [nearbyHospitals, setNearbyHospitals] = useState<Hospital[]>([]);
  const [allHospitals, setAllHospitals] = useState<Hospital[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [loadingTop, setLoadingTop] = useState(true);
  const [loadingNearby, setLoadingNearby] = useState(true);
  const [loadingAll, setLoadingAll] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const animatedValue = useRef(new Animated.Value(0)).current;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState<string | null>(null);

  const quickIcons = [
    {
      image: require("../../assets/images/1.png"),
      label: "Nearby Hospital",
      href: "/(auth)/hospitals-list",
    },
    {
      image: require("../../assets/images/2.png"),
      label: "Appointment",
      href: "/(auth)/appointments",
    },
    {
      image: require("../../assets/images/3.png"),
      label: "Prescription",
      href: "/(auth)/Prescription",
    },
    {
      image: require("../../assets/images/4.png"),
      label: "Support",
      href: "/(auth)/support",
    },
  ];

  const allStates = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
    "Lakshadweep",
    "Puducherry",
  ];

  const fetchTopHospitals = useCallback(async () => {
    setLoadingTop(true);
    try {
      const { data, error } = await supabase
        .from("top_hospitals")
        .select("id, name, address, specialty, rating, image_url")
        .order("rating", { ascending: false });

      if (error) throw error;
      setTopHospitals(data || []);
    } catch (e) {
      console.error("Error fetching top hospitals:", e);
      Alert.alert("Error", "Could not load top hospitals.");
      setTopHospitals([]);
    } finally {
      setLoadingTop(false);
    }
  }, []);

  const fetchNearbyHospitals = useCallback(async () => {
    setLoadingNearby(true);
    try {
      let nearbyData: Hospital[] = [];
      if (userLocation) {
        const { data, error } = await supabase.rpc("nearby_hospitals", {
          user_latitude: userLocation.latitude,
          user_longitude: userLocation.longitude,
        });
        if (error) throw error;
        nearbyData = data;
      }
      setNearbyHospitals(nearbyData);
    } catch (e) {
      console.error("Error fetching nearby hospitals:", e);
      Alert.alert("Error", "Could not load nearby hospitals.");
      setNearbyHospitals([]);
    } finally {
      setLoadingNearby(false);
    }
  }, [userLocation]);

  const fetchAllHospitals = useCallback(async () => {
    setLoadingAll(true);
    try {
      const { data, error } = await supabase
        .from("hospitals")
        .select("id, name, address, specialty, rating, image_url, state")
        .order("name", { ascending: true });

      if (error) throw error;
      setAllHospitals(data || []);
    } catch (e) {
      console.error("Error fetching all hospitals:", e);
      Alert.alert("Error", "Could not load all hospitals.");
      setAllHospitals([]);
    } finally {
      setLoadingAll(false);
    }
  }, []);

  const fetchNotifications = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        console.warn("User not authenticated. Cannot fetch notifications.");
        setUnreadNotifications(0);
        return;
      }

      const { count, error } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", 0);

      if (error) {
        console.error("Supabase error fetching notifications:", error.message);
        setUnreadNotifications(0);
      } else {
        setUnreadNotifications(count || 0);
      }
    } catch (e) {
      console.error("General error fetching notifications:", e);
      setUnreadNotifications(0);
    }
  };

  useEffect(() => {
    if (banners.length > 0) {
      const interval = setInterval(() => {
        const nextIndex = (currentIndex + 1) % banners.length;
        scrollRef.current?.scrollTo({
          x: nextIndex * width,
          animated: true,
        });
        setCurrentIndex(nextIndex);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [currentIndex, banners.length]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchTopHospitals();
      fetchNearbyHospitals();
      fetchAllHospitals();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [
    searchQuery,
    selectedState,
    fetchTopHospitals,
    fetchNearbyHospitals,
    fetchAllHospitals,
  ]);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const { data: bannerResponse, error: bannerError } = await supabase
          .from("banners")
          .select("id, image_url")
          .order("created_at", { ascending: true });
        if (bannerError) throw bannerError;
        setBanners(bannerResponse || []);
      } catch (e) {
        console.error("Error fetching banners:", e);
      }
    };
    fetchBanners();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [])
  );

  useEffect(() => {
    if (unreadNotifications > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 100,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: -1,
            duration: 100,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 100,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      animatedValue.stopAnimation();
      animatedValue.setValue(0);
    }
  }, [unreadNotifications]);

  const handlePanelOpen = () => {
    setIsPanelOpen(true);
  };

  const handlePanelClose = () => {
    setIsPanelOpen(false);
  };

  const notificationIconStyle = {
    transform: [
      {
        rotate: animatedValue.interpolate({
          inputRange: [-1, 1],
          outputRange: ["-10deg", "10deg"],
        }),
      },
    ],
  };

  const handleStatePress = (state: string | null) => {
    setSelectedState(state);
  };

  // Corrected logic: Filter top hospitals only by search query, not by state.
  const filteredTopHospitals = topHospitals.filter((hospital) => {
    const lowerCaseQuery = searchQuery.toLowerCase();
    return (
      hospital.name?.toLowerCase().includes(lowerCaseQuery) ||
      hospital.specialty?.toLowerCase().includes(lowerCaseQuery) ||
      hospital.address?.toLowerCase().includes(lowerCaseQuery)
    );
  });

  const filteredNearbyHospitals = nearbyHospitals
    .filter((hospital) => {
      const lowerCaseQuery = searchQuery.toLowerCase();
      const matchesQuery =
        hospital.name?.toLowerCase().includes(lowerCaseQuery) ||
        hospital.specialty?.toLowerCase().includes(lowerCaseQuery) ||
        hospital.address?.toLowerCase().includes(lowerCaseQuery);

      const lowerCaseSelectedState = selectedState
        ? selectedState.toLowerCase()
        : null;
      const matchesState =
        !lowerCaseSelectedState ||
        (hospital.state &&
          hospital.state.toLowerCase() === lowerCaseSelectedState);

      return matchesQuery && matchesState;
    })
    .sort((a, b) => {
      const stateA = a.state || "";
      const stateB = b.state || "";
      const stateComparison = stateA.localeCompare(stateB);
      if (stateComparison === 0) {
        return (a.name || "").localeCompare(b.name || "");
      }
      return stateComparison;
    });

  const filteredAndSortedAllHospitals = allHospitals
    .filter((hospital) => {
      const lowerCaseQuery = searchQuery.toLowerCase();
      const matchesQuery =
        hospital.name?.toLowerCase().includes(lowerCaseQuery) ||
        hospital.specialty?.toLowerCase().includes(lowerCaseQuery) ||
        hospital.address?.toLowerCase().includes(lowerCaseQuery);

      const lowerCaseSelectedState = selectedState
        ? selectedState.toLowerCase()
        : null;
      const matchesState =
        !lowerCaseSelectedState ||
        (hospital.state &&
          hospital.state.toLowerCase() === lowerCaseSelectedState);

      return matchesQuery && matchesState;
    })
    .sort((a, b) => {
      const stateA = a.state || "";
      const stateB = b.state || "";
      const stateComparison = stateA.localeCompare(stateB);
      if (stateComparison === 0) {
        return (a.name || "").localeCompare(b.name || "");
      }
      return stateComparison;
    });

  return (
    <>
      <SafeAreaView style={styles.container}>
        <ImageBackground
          source={require("../../assets/images/wall.png")}
          style={styles.imageBackground}
          imageStyle={{ resizeMode: "cover" }}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={handlePanelOpen} activeOpacity={0.8}>
              <View style={styles.headerInfoContainer}>
                <View style={styles.headerRow}>
                  <FontAwesome
                    name="user-circle-o"
                    size={16}
                    color={colors.black}
                    style={styles.icon}
                  />
                  <Text style={styles.headerLocation}>
                    {authLoading ? "Loading..." : mobileNumber || "Not found"}
                  </Text>
                </View>
                <View style={styles.headerRow}>
                  <FontAwesome
                    name="location-arrow"
                    size={12}
                    color={colors.gray}
                    style={styles.icon}
                  />
                  <Text style={styles.headerAddress}>
                    {authLoading
                      ? "Getting your location..."
                      : currentAddress || "Address not found"}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
            <Link href="/(auth)/NotificationsScreen" asChild>
              <TouchableOpacity style={styles.notificationIcon}>
                <Animated.View style={notificationIconStyle}>
                  <FontAwesome name="bell-o" size={24} color={colors.black} />
                </Animated.View>
                {unreadNotifications > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationText}>
                      {unreadNotifications > 99 ? "99+" : unreadNotifications}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </Link>
          </View>
          <View style={styles.searchContainer}>
            <View style={styles.searchIconCircle}>
              <Ionicons name="search-sharp" size={20} color={colors.white} />
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder="Find your suitable Doctor!"
              placeholderTextColor={colors.gray}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <ScrollView
            contentContainerStyle={styles.mainContent}
            showsVerticalScrollIndicator={false}
          >
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              ref={scrollRef}
              style={styles.bannerScrollView}
            >
              {banners.length > 0 ? (
                banners.map((banner: any, index: number) => (
                  <Image
                    key={index}
                    source={{ uri: banner.image_url }}
                    style={styles.bannerImage}
                  />
                ))
              ) : (
                <Image
                  source={require("../../assets/images/wall.png")}
                  style={styles.bannerImage}
                />
              )}
            </ScrollView>
            <View style={styles.quickAccessContainer}>
              {quickIcons.map((item: any, index: number) => (
                <Link key={index} href={item.href as never} asChild>
                  <TouchableOpacity style={styles.quickAccessButton}>
                    <View style={styles.quickIconCircle}>
                      <Image
                        source={item.image}
                        style={styles.quickIconImage}
                      />
                    </View>
                    <Text style={styles.quickAccessText}>{item.label}</Text>
                  </TouchableOpacity>
                </Link>
              ))}
            </View>
            <Text style={styles.sectionTitle}>Filter by State</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.stateScrollView}
            >
              <TouchableOpacity
                style={[
                  styles.stateButton,
                  !selectedState && styles.selectedStateButton,
                ]}
                onPress={() => handleStatePress(null)}
              >
                <Text
                  style={[
                    styles.stateButtonText,
                    !selectedState && styles.selectedStateText,
                  ]}
                >
                  All
                </Text>
              </TouchableOpacity>
              {allStates.map((state: string, index: number) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.stateButton,
                    selectedState === state && styles.selectedStateButton,
                  ]}
                  onPress={() => handleStatePress(state)}
                >
                  <Text
                    style={[
                      styles.stateButtonText,
                      selectedState === state && styles.selectedStateText,
                    ]}
                  >
                    {state}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
              Top Hospitals
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hospitalList}
            >
              {loadingTop ? (
                <ActivityIndicator
                  size="small"
                  color="#1E7145"
                  style={styles.listLoader}
                />
              ) : filteredTopHospitals.length > 0 ? (
                filteredTopHospitals.map((hospital: Hospital) => (
                  <Link
                    key={hospital.id}
                    href={{
                      pathname: "/(auth)/hospital-details",
                      params: { hospitalId: hospital.id },
                    }}
                    asChild
                  >
                    <TouchableOpacity style={styles.hospitalCard}>
                      <Image
                        source={{ uri: hospital.image_url }}
                        style={styles.hospitalImage}
                      />
                      <Text style={styles.hospitalName}>{hospital.name}</Text>
                      <Text style={styles.hospitalAddress}>
                        {hospital.specialty}
                      </Text>
                    </TouchableOpacity>
                  </Link>
                ))
              ) : (
                <Text style={styles.noDataText}>No top hospitals found.</Text>
              )}
            </ScrollView>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
              All Hospitals
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hospitalList}
            >
              {loadingAll ? (
                <ActivityIndicator
                  size="small"
                  color="#1E7145"
                  style={styles.listLoader}
                />
              ) : filteredAndSortedAllHospitals.length > 0 ? (
                filteredAndSortedAllHospitals.map((hospital: Hospital) => (
                  <Link
                    key={hospital.id}
                    href={{
                      pathname: "/(auth)/hospital-details",
                      params: { hospitalId: hospital.id },
                    }}
                    asChild
                  >
                    <TouchableOpacity style={styles.hospitalCard}>
                      <Image
                        source={{ uri: hospital.image_url }}
                        style={styles.hospitalImage}
                      />
                      <Text style={styles.hospitalName}>{hospital.name}</Text>
                      <Text style={styles.hospitalAddress}>
                        {hospital.specialty}
                      </Text>
                      {hospital.state && (
                        <Text style={styles.hospitalState}>
                          {hospital.state}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </Link>
                ))
              ) : (
                <Text style={styles.noDataText}>
                  No hospitals found with these criteria.
                </Text>
              )}
            </ScrollView>
          </ScrollView>
        </ImageBackground>
      </SafeAreaView>
      <SidePanel
        mobileNumber={mobileNumber || ""}
        isOpen={isPanelOpen}
        onClose={handlePanelClose}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.green,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  imageBackground: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerInfoContainer: {
    flexDirection: "column",
    justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  icon: {
    marginRight: 5,
  },
  headerLocation: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
  },
  headerAddress: {
    fontSize: 12,
    color: colors.gray,
  },
  notificationIcon: {
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    right: -5,
    top: -5,
    backgroundColor: "red",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 15,
    paddingHorizontal: 15,
    margin: 20,
    height: 55,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  searchIconCircle: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: colors.green,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.black,
  },
  mainContent: {
    paddingBottom: 20,
  },
  bannerScrollView: {
    width: width,
    height: 160,
    marginBottom: 20,
  },
  bannerImage: {
    width: width,
    height: 160,
    resizeMode: "cover",
  },
  quickAccessContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 20,
    marginBottom: 20,
  },
  quickAccessText: {
    marginTop: 5,
    fontSize: 12,
    color: colors.black,
    textAlign: "center",
  },
  quickAccessButton: {
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
  },
  quickIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  quickIconImage: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 10,
    marginLeft: 20,
  },
  stateScrollView: {
    paddingHorizontal: 15,
    marginBottom: 20,
    gap: 10,
  },
  stateButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: colors.lightGreen,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedStateButton: {
    backgroundColor: colors.green,
  },
  stateButtonText: {
    color: colors.black,
    fontWeight: "600",
  },
  selectedStateText: {
    color: colors.white,
  },
  hospitalList: {
    paddingHorizontal: 10,
    gap: 15,
  },
  hospitalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    overflow: "hidden",
    width: 144,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: "center",
  },
  hospitalImage: {
    width: "100%",
    height: 100,
  },
  hospitalName: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.black,
    marginTop: 8,
    paddingHorizontal: 8,
    textAlign: "center",
  },
  hospitalAddress: {
    fontSize: 12,
    color: colors.gray,
    paddingHorizontal: 8,
    textAlign: "center",
  },
  hospitalState: {
    fontSize: 12,
    color: colors.green,
    fontWeight: "bold",
    paddingBottom: 10,
    paddingHorizontal: 8,
    textAlign: "center",
  },
  noDataText: {
    fontSize: 14,
    color: colors.gray,
    fontStyle: "italic",
    paddingLeft: 20,
  },
  fullScreenLoader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listLoader: {
    flex: 1,
    marginHorizontal: 20,
    height: 100,
  },
});

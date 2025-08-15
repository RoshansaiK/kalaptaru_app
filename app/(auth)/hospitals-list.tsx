import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  StatusBar,
  ImageBackground,
  ActivityIndicator,
  Modal,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { supabase } from "../../utils/supabase";

const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#E0E0E0",
  yellow: "#FFFACD",
  red: "#DC3545",
  blue: "#007BFF",
  darkGray: "#444444",
};

interface Hospital {
  id: string;
  name: string;
  address: string | null;
  image_url: string | null;
  specialty: string | null;
  rating: number | null;
  location: any;
  availability: string | null;
  cancellation_policy: string | null;
}

const daysOfWeek = [
  { short: "S", full: "Sunday" },
  { short: "M", full: "Monday" },
  { short: "T", full: "Tuesday" },
  { short: "W", full: "Wednesday" },
  { short: "T", full: "Thursday" },
  { short: "F", full: "Friday" },
  { short: "S", full: "Saturday" },
];

const timeSlots = [
  "9:00 AM - 12:00 PM",
  "12:00 PM - 3:00 PM",
  "3:00 PM - 6:00 PM",
  "6:00 PM - 9:00 PM",
];

const sortOptions = [
  { label: "Rating (High to Low)", value: "rating_desc" },
  { label: "Name (A-Z)", value: "name_asc" },
  { label: "Name (Z-A)", value: "name_desc" },
];

export default function HospitalsListScreen() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(
    null
  );
  const [isBookingModalVisible, setIsBookingModalVisible] = useState(false);
  const [isSortModalVisible, setIsSortModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState("rating_desc");
  const router = useRouter();

  useEffect(() => {
    const fetchHospitals = async () => {
      const { data, error } = await supabase.from("hospitals").select("*");

      if (error) {
        console.error("Error fetching hospitals:", error);
      } else {
        setHospitals(data as Hospital[]);
      }
      setLoading(false);
    };

    fetchHospitals();
  }, []);

  const getSortedHospitals = () => {
    let sortedList = [...hospitals];

    switch (sortOption) {
      case "rating_desc":
        sortedList.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "name_asc":
        sortedList.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
      case "name_desc":
        sortedList.sort((a, b) => (b.name || "").localeCompare(a.name || ""));
        break;
      default:
        sortedList = [...hospitals];
        break;
    }

    return sortedList.filter((hospital) =>
      (hospital.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const filteredAndSortedHospitals = getSortedHospitals();

  const handleBookNowPress = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setIsBookingModalVisible(true);
  };

  const handleSortSelect = (option: string) => {
    setSortOption(option);
    setIsSortModalVisible(false);
  };

  const handleConfirmBooking = () => {
    if (selectedHospital && selectedDay && selectedTime) {
      setIsBookingModalVisible(false);
      router.push({
        pathname: "/(auth)/BookingConfirmationScreen",
        params: {
          hospitalName: selectedHospital.name,
          bookingDay: selectedDay,
          bookingTime: selectedTime,
        },
      });
      setSelectedHospital(null);
      setSelectedDay(null);
      setSelectedTime(null);
    } else {
      alert("Please select a day and a time slot.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  return (
    <>
      <SafeAreaView style={styles.container}>
        <ImageBackground
          source={require("../../assets/images/wall.png")}
          style={styles.imageBackground}
          imageStyle={{ resizeMode: "cover" }}
        >
          <View style={styles.header}>
            <Link href="/home" asChild>
              <TouchableOpacity style={styles.backButton}>
                <FontAwesome name="arrow-left" size={24} color={colors.white} />
              </TouchableOpacity>
            </Link>
            <Text style={styles.headerTitle}>Nearby Hospitals & Clinics</Text>
          </View>

          <View style={styles.filterBar}>
            <Text style={styles.foundText}>
              Result Found ({filteredAndSortedHospitals.length})
            </Text>
            <View style={styles.filterButtons}>
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => setIsSortModalVisible(true)}
              >
                <Text style={styles.filterButtonText}>Sort</Text>
                <FontAwesome name="sort" size={16} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.filterButton}>
                <FontAwesome name="filter" size={16} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView style={styles.hospitalList}>
            {filteredAndSortedHospitals.map((hospital) => (
              <TouchableOpacity
                key={hospital.id}
                style={styles.hospitalCard}
                onPress={() => handleBookNowPress(hospital)}
              >
                <View style={styles.cardHeader}>
                  {hospital.image_url && (
                    <Image
                      source={{ uri: hospital.image_url }}
                      style={styles.hospitalImage}
                    />
                  )}
                  <View style={styles.hospitalDetails}>
                    <Text style={styles.hospitalName}>{hospital.name}</Text>
                    <Text style={styles.typeText}>{hospital.specialty}</Text>
                    <Text style={styles.experienceText}>
                      25-30 Years experience
                    </Text>
                    <View style={styles.ratingRow}>
                      <FontAwesome
                        name="thumbs-up"
                        size={12}
                        color={colors.green}
                      />
                      {hospital.rating && (
                        <Text style={styles.ratingPercent}>
                          {" "}
                          {hospital.rating}%
                        </Text>
                      )}
                      <FontAwesome
                        name="comment"
                        size={12}
                        color={colors.green}
                        style={{ marginLeft: 10 }}
                      />
                      <Text style={styles.reviewText}> 60 Patient Review</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.footerLeft}>
                    <Text style={styles.addressText}>
                      {hospital.address}
                      <Text style={{ color: colors.gray }}> • </Text>
                      <Text style={true ? styles.openText : styles.closedText}>
                        OPEN
                      </Text>
                    </Text>
                    <Text style={styles.feeText}>
                      ₹500{" "}
                      <Text style={styles.feeLabel}>Consultation Fees</Text>
                    </Text>
                    <View style={styles.availabilityRow}>
                      <Text style={styles.availabilityTextLabel}>
                        Availibility
                      </Text>
                      <Text style={styles.availabilityDays}>
                        {hospital.availability}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.footerRight}>
                    <TouchableOpacity
                      style={styles.bookNowButton}
                      onPress={() => handleBookNowPress(hospital)}
                    >
                      <Text style={styles.bookNowText}>Book Now</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </ImageBackground>
      </SafeAreaView>

      {/* Modal for booking selection */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isBookingModalVisible}
        onRequestClose={() => setIsBookingModalVisible(false)}
      >
        <View style={styles.modalOverlayAboveHeader}>
          <View style={styles.modalContentNew}>
            {selectedHospital && (
              <View style={styles.modalHospitalInfo}>
                {selectedHospital.image_url && (
                  <Image
                    source={{ uri: selectedHospital.image_url }}
                    style={styles.modalHospitalImage}
                  />
                )}
                <View style={styles.modalHospitalDetails}>
                  <Text style={styles.modalHospitalName}>
                    {selectedHospital.name}
                  </Text>
                  <Text style={styles.modalHospitalSpecialty}>
                    {selectedHospital.specialty}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.separator} />

            <Text style={styles.sectionTitle}>Select Day</Text>
            <View style={styles.daySelectionContainerNew}>
              {daysOfWeek.map((day) => (
                <TouchableOpacity
                  key={day.full}
                  style={[
                    styles.dayButtonNew,
                    selectedDay === day.full && styles.dayButtonSelectedNew,
                  ]}
                  onPress={() => setSelectedDay(day.full)}
                >
                  <Text
                    style={[
                      styles.dayButtonTextNew,
                      selectedDay === day.full &&
                        styles.dayButtonTextSelectedNew,
                    ]}
                  >
                    {day.short}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Select Time Slot</Text>
            <View style={styles.timeSelectionContainerNew}>
              {timeSlots.map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.timeButtonNew,
                    selectedTime === time && styles.timeButtonSelectedNew,
                  ]}
                  onPress={() => setSelectedTime(time)}
                >
                  <Text
                    style={[
                      styles.timeButtonTextNew,
                      selectedTime === time && styles.timeButtonTextSelectedNew,
                    ]}
                  >
                    {time}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.confirmButtonNew}
              onPress={handleConfirmBooking}
            >
              <Text style={styles.confirmButtonText}>Confirm Booking</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsBookingModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* New Modal for sorting options */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isSortModalVisible}
        onRequestClose={() => setIsSortModalVisible(false)}
      >
        <View style={styles.modalOverlayAboveHeader}>
          <View style={styles.modalContentNew}>
            <Text style={styles.sectionTitle}>Sort by</Text>
            <View style={styles.sortOptionsContainer}>
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.sortOptionButton,
                    sortOption === option.value &&
                      styles.sortOptionButtonSelected,
                  ]}
                  onPress={() => handleSortSelect(option.value)}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      sortOption === option.value &&
                        styles.sortOptionTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsSortModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.green,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  imageBackground: {
    flex: 1,
    backgroundColor: colors.yellow,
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
    paddingRight: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
    flex: 1,
  },
  filterBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    marginTop: 15,
  },
  foundText: {
    fontSize: 14,
    color: colors.black,
  },
  filterButtons: {
    flexDirection: "row",
    gap: 10,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  filterButtonText: {
    color: colors.black,
  },
  hospitalList: {
    flex: 1,
    paddingHorizontal: 15,
  },
  hospitalCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    paddingBottom: 15,
  },
  hospitalImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 15,
  },
  hospitalDetails: {
    flex: 1,
    justifyContent: "center",
  },
  hospitalName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  typeText: {
    fontSize: 13,
    color: colors.gray,
    marginTop: 2,
  },
  experienceText: {
    fontSize: 12,
    color: colors.gray,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  ratingPercent: {
    fontSize: 12,
    color: colors.green,
    fontWeight: "bold",
  },
  reviewText: {
    fontSize: 12,
    color: colors.gray,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 15,
  },
  footerLeft: {
    flex: 1,
  },
  addressText: {
    fontSize: 13,
    color: colors.black,
    fontWeight: "500",
  },
  openText: {
    color: "#28A745",
    fontWeight: "bold",
  },
  closedText: {
    color: "#DC3545",
    fontWeight: "bold",
  },
  feeText: {
    fontSize: 12,
    color: colors.black,
    marginTop: 5,
  },
  feeLabel: {
    color: colors.gray,
  },
  availabilityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    gap: 5,
  },
  availabilityTextLabel: {
    fontSize: 12,
    color: colors.gray,
  },
  availabilityDays: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.black,
  },
  footerRight: {
    alignItems: "flex-end",
  },
  bookNowButton: {
    backgroundColor: colors.green,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  bookNowText: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlayAboveHeader: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
    marginTop:
      Platform.OS === "android" ? (StatusBar.currentHeight || 50) + 10 : 80,
  },
  modalContentNew: {
    width: "100%",
    backgroundColor: colors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingTop: 30,
    alignItems: "center",
  },
  modalHospitalInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    width: "100%",
  },
  modalHospitalImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 15,
  },
  modalHospitalDetails: {
    flex: 1,
  },
  modalHospitalName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
  },
  modalHospitalSpecialty: {
    fontSize: 14,
    color: colors.gray,
  },
  separator: {
    width: "100%",
    height: 1,
    backgroundColor: colors.lightGray,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.darkGray,
    alignSelf: "flex-start",
    marginBottom: 10,
    marginTop: 10,
  },
  daySelectionContainerNew: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  dayButtonNew: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  dayButtonSelectedNew: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  dayButtonTextNew: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.darkGray,
  },
  dayButtonTextSelectedNew: {
    color: colors.white,
  },
  timeSelectionContainerNew: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  timeButtonNew: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.lightGray,
    marginBottom: 10,
    width: "48%",
    alignItems: "center",
  },
  timeButtonSelectedNew: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  timeButtonTextNew: {
    color: colors.black,
    fontSize: 12,
    fontWeight: "600",
  },
  timeButtonTextSelectedNew: {
    color: colors.white,
  },
  confirmButtonNew: {
    backgroundColor: colors.green,
    paddingVertical: 15,
    borderRadius: 10,
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
  confirmButtonText: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 16,
  },
  closeButton: {
    marginTop: 15,
  },
  closeButtonText: {
    color: colors.red,
    fontSize: 14,
    fontWeight: "bold",
  },
  // New styles for the sort modal
  sortOptionsContainer: {
    width: "100%",
    marginBottom: 20,
  },
  sortOptionButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: colors.lightGray,
    width: "100%",
  },
  sortOptionButtonSelected: {
    backgroundColor: colors.green,
  },
  sortOptionText: {
    color: colors.darkGray,
    fontSize: 16,
    fontWeight: "bold",
  },
  sortOptionTextSelected: {
    color: colors.white,
  },
});

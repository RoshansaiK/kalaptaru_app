import React, { useEffect, useState } from "react";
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
  Alert,
  Modal,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "../../utils/supabase";

// Define the interfaces to provide explicit types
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
  services?: string[];
  photos?: string[];
}

interface BookedSlot {
  id: string;
  hospital_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
}

// Colors and other constants
const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#E5E5E5",
  yellow: "#FFFACD",
  darkGreen: "#155734",
  vibrantGreen: "#28a745",
  softWhite: "rgba(255, 255, 255, 0.95)",
  red: "#DC3545",
  darkGray: "#444444",
};

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Helper function to generate time slots
const generateAllHourlySlots = (): string[] => {
  const slots: string[] = [];
  const startHour = 9; // 9 AM
  const endHour = 21; // 9 PM
  for (let i = startHour; i < endHour; i++) {
    const start = new Date(1970, 0, 1, i, 0);
    const end = new Date(1970, 0, 1, i + 1, 0);

    const formatTime = (date: Date): string => {
      const hours = date.getHours();
      const h = hours % 12 || 12;
      const period = hours >= 12 ? "PM" : "AM";
      const minutes = String(date.getMinutes()).padStart(2, "0");
      return `${h}:${minutes} ${period}`;
    };
    slots.push(`${formatTime(start)} - ${formatTime(end)}`);
  }
  return slots;
};

const allHourlySlots = generateAllHourlySlots();

// Helper function to get the next 7 days
const getNext7Days = (): Date[] => {
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    dates.push(date);
  }
  return dates;
};

export default function HospitalDetailsScreen() {
  const { hospitalId } = useLocalSearchParams<{ hospitalId: string }>();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isBookingModalVisible, setIsBookingModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const router = useRouter();

  // Fetches hospital details and booked slots
  useEffect(() => {
    const fetchHospitalDetails = async () => {
      if (!hospitalId) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("hospitals")
          .select("*, services, photos")
          .eq("id", hospitalId)
          .single();

        if (error) {
          throw error;
        }

        if (data) {
          setHospital(data as Hospital);
        } else {
          Alert.alert("Error", "Hospital not found.");
        }
      } catch (e) {
        console.error("Error fetching hospital details:", e);
        Alert.alert("Error", "Could not load hospital details.");
      } finally {
        setLoading(false);
      }
    };
    fetchHospitalDetails();
  }, [hospitalId]);

  // Fetches booked slots for the selected date
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (hospital && selectedDate) {
        const { data, error } = await supabase
          .from("slot_user")
          .select("id, hospital_id, booking_date, start_time, end_time")
          .eq("hospital_id", hospital.id)
          .eq("booking_date", selectedDate.toISOString().split("T")[0]);

        if (error) {
          console.error("Error fetching booked slots:", error);
        } else {
          setBookedSlots(data as BookedSlot[]);
        }
      }
    };
    fetchBookedSlots();
  }, [hospital, selectedDate]);

  const isSlotBooked = (timeSlot: string): boolean => {
    const [start] = timeSlot.split(" - ");
    if (!start) return false;

    const [timeStr, period] = start.split(" ");
    if (!timeStr || !period) return false;

    let [hours, minutes] = timeStr.split(":").map(Number);

    if (period === "PM" && hours !== 12) {
      hours += 12;
    }
    if (period === "AM" && hours === 12) {
      hours = 0;
    }
    const slotHourMinute = `${String(hours).padStart(2, "0")}:${String(
      minutes
    ).padStart(2, "0")}`;

    return bookedSlots.some((slot) => {
      if (!slot || !slot.start_time) return false;
      const bookedSlotTime = slot.start_time.substring(0, 5); // Get HH:MM
      return bookedSlotTime === slotHourMinute;
    });
  };

  const handleBookNow = () => {
    setIsBookingModalVisible(true);
    setSelectedDate(new Date()); // Default to today's date
  };

  const handleTimeSlotPress = (time: string) => {
    if (isSlotBooked(time)) {
      Alert.alert(
        "Slot Booked",
        "This time slot is already booked. Please choose another one."
      );
      return;
    }
    setSelectedTime(time);
  };

  const handleConfirmBooking = async () => {
    if (hospital && selectedDate && selectedTime) {
      const [startStr, endStr] = selectedTime.split(" - ");
      if (!startStr || !endStr) {
        Alert.alert("Error", "Invalid time slot format.");
        return;
      }

      const parseTime = (timeStr: string): string => {
        const [time, period] = timeStr.split(" ");
        let [hours, minutes] = time.split(":").map(Number);
        if (period === "PM" && hours !== 12) hours += 12;
        if (period === "AM" && hours === 12) hours = 0;
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
          2,
          "0"
        )}:00`;
      };

      const startTime = parseTime(startStr);
      const endTime = parseTime(endStr);
      const bookingDate = selectedDate.toISOString().split("T")[0];

      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData?.user) {
        Alert.alert(
          "Error",
          "User not logged in. Please log in to book a slot."
        );
        return;
      }
      const userId = userData.user.id;

      const { data, error } = await supabase.from("slot_user").insert([
        {
          user_id: userId,
          hospital_id: hospital.id,
          booking_date: bookingDate,
          start_time: startTime,
          end_time: endTime,
        },
      ]);

      if (error) {
        console.error("Error confirming booking:", error);
        Alert.alert("Booking Failed", "Please try again.");
      } else {
        setIsBookingModalVisible(false);
        router.push({
          pathname: "/(auth)/BookingConfirmationScreen",
          params: {
            hospitalName: hospital.name,
            bookingDay: daysOfWeek[selectedDate.getDay()],
            bookingTime: selectedTime,
          },
        });
        setSelectedDate(null);
        setSelectedTime(null);
      }
    } else {
      Alert.alert("Error", "Please select a day and a time slot.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  if (!hospital) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={{ color: colors.gray }}>Hospital details not found.</Text>
      </View>
    );
  }

  const next7Days = getNext7Days();

  return (
    <>
      <SafeAreaView style={styles.container}>
        <ImageBackground
          source={require("../../assets/images/wall.png")}
          style={styles.imageBackground}
          imageStyle={{ resizeMode: "cover" }}
        >
          <View style={styles.header}>
            <Link href="/hospitals-list" asChild>
              <TouchableOpacity style={styles.backButton}>
                <FontAwesome name="arrow-left" size={24} color={colors.white} />
              </TouchableOpacity>
            </Link>
            <Text style={styles.headerTitle}>{hospital.name}</Text>
          </View>

          <ScrollView style={styles.scrollView}>
            <Image
              source={{
                uri:
                  hospital.image_url ||
                  "https://via.placeholder.com/400/A3E4D7/FFFFFF?text=No+Image",
              }}
              style={styles.hospitalImage}
            />

            <View style={styles.content}>
              <View style={styles.titleContainer}>
                <Text style={styles.hospitalName}>{hospital.name}</Text>
                <View style={styles.ratingRow}>
                  <FontAwesome name="star" size={16} color={colors.green} />
                  <Text style={styles.ratingText}>
                    {hospital.rating || "N/A"}
                  </Text>
                  <Text style={styles.ratingCount}> (Ratings N/A)</Text>
                </View>
                <Text style={styles.distanceText}>{hospital.specialty}</Text>
              </View>

              <Text style={styles.sectionTitle}>Photos</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.photoCarousel}
              >
                {hospital.photos && hospital.photos.length > 0 ? (
                  hospital.photos.map((photoUrl, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => setSelectedImage(photoUrl)}
                    >
                      <Image source={{ uri: photoUrl }} style={styles.photo} />
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.noDataText}>No photos available.</Text>
                )}
              </ScrollView>

              <Text style={styles.sectionTitle}>Address</Text>
              <Text style={styles.addressText}>
                {hospital.address || "Address not available"}
              </Text>

              <Text style={styles.sectionTitle}>Services</Text>
              {hospital.services && hospital.services.length > 0 ? (
                hospital.services.map((service, index) => (
                  <View key={index} style={styles.serviceItem}>
                    <FontAwesome
                      name="check-circle-o"
                      size={16}
                      color={colors.green}
                    />
                    <Text style={styles.serviceText}>{service}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noDataText}>No services available.</Text>
              )}

              <Text style={styles.sectionTitle}>Visit Our Website</Text>
              <View style={styles.socialMediaRow}>
                <FontAwesome
                  name="facebook-official"
                  size={30}
                  color={colors.gray}
                  style={styles.socialIcon}
                />
                <FontAwesome
                  name="instagram"
                  size={30}
                  color={colors.gray}
                  style={styles.socialIcon}
                />
              </View>
            </View>
          </ScrollView>
        </ImageBackground>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
            <Text style={styles.bookButtonText}>BOOK NOW</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Modal for viewing the full-screen photo */}
      <Modal
        visible={!!selectedImage}
        transparent={true}
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={styles.fullScreenImageModalContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedImage(null)}
          >
            <FontAwesome name="close" size={30} color={colors.white} />
          </TouchableOpacity>
          {selectedImage && (
            <Image
              source={{ uri: selectedImage }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>

      {/* New Modal for booking selection */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isBookingModalVisible}
        onRequestClose={() => setIsBookingModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentNew}>
            {hospital && (
              <View style={styles.modalHospitalInfo}>
                {hospital.image_url && (
                  <Image
                    source={{ uri: hospital.image_url }}
                    style={styles.modalHospitalImage}
                  />
                )}
                <View style={styles.modalHospitalDetails}>
                  <Text style={styles.modalHospitalName}>{hospital.name}</Text>
                  <Text style={styles.modalHospitalSpecialty}>
                    {hospital.specialty}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.separator} />

            <Text style={styles.sectionTitleModal}>Select Date</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.daySelectionContainerNew}
            >
              {next7Days.map((date, i) => {
                const dayName = daysOfWeek[date.getDay()];
                const dayNumber = date.getDate();
                const isSelected =
                  selectedDate &&
                  date.toDateString() === selectedDate.toDateString();

                return (
                  <TouchableOpacity
                    key={date.toDateString()}
                    style={[
                      styles.dayButtonNew,
                      { marginHorizontal: 5 },
                      isSelected && styles.dayButtonSelectedNew,
                    ]}
                    onPress={() => setSelectedDate(date)}
                  >
                    <Text
                      style={[
                        styles.dayButtonTextNew,
                        isSelected && styles.dayButtonTextSelectedNew,
                      ]}
                    >
                      {dayName}
                    </Text>
                    <Text
                      style={[
                        styles.dayNumberText,
                        isSelected && styles.dayButtonTextSelectedNew,
                      ]}
                    >
                      {dayNumber}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionTitleModal}>Select Time Slot</Text>
            <ScrollView style={styles.timeSelectionScrollView}>
              <View style={styles.timeSelectionContainerNew}>
                {allHourlySlots.map((time) => {
                  const isBooked = isSlotBooked(time);
                  return (
                    <TouchableOpacity
                      key={time}
                      style={[
                        styles.timeButtonNew,
                        selectedTime === time && styles.timeButtonSelectedNew,
                        isBooked && styles.timeButtonBookedRed,
                      ]}
                      onPress={() => handleTimeSlotPress(time)}
                      disabled={isBooked}
                    >
                      <Text
                        style={[
                          styles.timeButtonTextNew,
                          selectedTime === time &&
                            styles.timeButtonTextSelectedNew,
                          isBooked && styles.timeButtonTextBookedRed,
                        ]}
                      >
                        {time}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.confirmButtonNew}
              onPress={handleConfirmBooking}
            >
              <Text style={styles.confirmButtonText}>Confirm Booking</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButtonNew}
              onPress={() => setIsBookingModalVisible(false)}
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
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  imageBackground: {
    flex: 1,
    backgroundColor: colors.yellow,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: colors.green,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    zIndex: 1,
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
  },
  hospitalImage: {
    width: "100%",
    height: 270,
    resizeMode: "cover",
    marginTop: -40,
    borderRadius: 20,
  },
  content: {
    padding: 15,
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    zIndex: 2,
  },
  titleContainer: {
    marginBottom: 20,
  },
  hospitalName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  ratingText: {
    fontSize: 16,
    color: colors.green,
    fontWeight: "bold",
    marginLeft: 5,
  },
  ratingCount: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 5,
  },
  distanceText: {
    fontSize: 14,
    color: colors.gray,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 10,
  },
  photoCarousel: {
    marginBottom: 10,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 8,
    marginRight: 10,
  },
  addressText: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 15,
  },
  serviceItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  serviceText: {
    fontSize: 16,
    marginLeft: 10,
  },
  socialMediaRow: {
    flexDirection: "row",
    marginTop: 10,
  },
  socialIcon: {
    marginRight: 15,
  },
  bottomBar: {
    padding: 15,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.lightGray,
    zIndex: 3,
  },
  bookButton: {
    backgroundColor: colors.green,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: "center",
  },
  bookButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  noDataText: {
    fontSize: 14,
    color: colors.gray,
    fontStyle: "italic",
    paddingLeft: 20,
  },
  fullScreenImageModalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    marginTop:
      Platform.OS === "android" ? (StatusBar.currentHeight || 50) + 1 : 80,
  },
  fullScreenImage: {
    width: "100%",
    height: "80%",
  },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 1,
  },
  modalOverlay: {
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
  sectionTitleModal: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.darkGray,
    alignSelf: "flex-start",
    marginBottom: 10,
    marginTop: 10,
  },
  daySelectionContainerNew: {
    flexDirection: "row",
    marginBottom: 20,
    width: "100%",
  },
  dayButtonNew: {
    width: 60,
    height: 60,
    borderRadius: 10,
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
  dayNumberText: {
    fontSize: 12,
    color: colors.darkGray,
    marginTop: 2,
  },
  timeSelectionScrollView: {
    maxHeight: 200,
    width: "100%",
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
  timeButtonBookedRed: {
    backgroundColor: colors.red,
    borderColor: colors.red,
  },
  timeButtonTextNew: {
    color: colors.black,
    fontSize: 12,
    fontWeight: "600",
  },
  timeButtonTextSelectedNew: {
    color: colors.white,
  },
  timeButtonTextBookedRed: {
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
  closeButtonNew: {
    marginTop: 15,
  },
  closeButtonText: {
    color: colors.red,
    fontSize: 14,
    fontWeight: "bold",
  },
});

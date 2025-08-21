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
  TouchableWithoutFeedback,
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
  lightGray: "#E0E0E0",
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

// Helper function to generate calendar dates
const generateCalendarDates = (month: number, year: number) => {
  const dates = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDay = firstDay.getDay();

  for (let i = 0; i < startingDay; i++) {
    dates.push(null);
  }

  let datePointer = new Date(firstDay);
  while (datePointer <= lastDay) {
    dates.push(new Date(datePointer));
    datePointer.setDate(datePointer.getDate() + 1);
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
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [currentMonthYear, setCurrentMonthYear] = useState(new Date());
  const router = useRouter();

  // Fetches hospital details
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

        if (error) throw error;
        if (data) setHospital(data as Hospital);
        else Alert.alert("Error", "Hospital not found.");
      } catch (e) {
        console.error("Error fetching hospital details:", e);
        Alert.alert("Error", "Could not load hospital details.");
      } finally {
        setLoading(false);
      }
    };
    fetchHospitalDetails();
  }, [hospitalId]);

  // Fetches all booked slots for the selected hospital
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (hospital) {
        const { data, error } = await supabase
          .from("slot_user")
          .select("id, hospital_id, booking_date, start_time, end_time")
          .eq("hospital_id", hospital.id);

        if (error) {
          console.error("Error fetching booked slots:", error);
        } else {
          setBookedSlots(data as BookedSlot[]);
        }
      }
    };
    fetchBookedSlots();
  }, [hospital, isBookingModalVisible]); // Refresh when the modal is opened/closed

  const isSlotBooked = (timeSlot: string, date: Date) => {
    const [start] = timeSlot.split(" - ");
    const [timeStr, period] = start.split(" ");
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

    const bookingDateString = date.toISOString().split("T")[0];

    return bookedSlots.some((slot) => {
      const bookedSlotTime = slot.start_time.substring(0, 5);
      return (
        bookedSlotTime === slotHourMinute &&
        slot.booking_date === bookingDateString
      );
    });
  };

  const handleBookNow = () => {
    setIsBookingModalVisible(true);
    setSelectedDates([]);
    setSelectedTimes([]);
    setCurrentMonthYear(new Date());
  };

  const handleDatePress = (date: Date) => {
    setSelectedDates((prevDates) => {
      const dateString = date.toDateString();
      if (prevDates.some((d) => d.toDateString() === dateString)) {
        return prevDates.filter((d) => d.toDateString() !== dateString);
      } else {
        return [...prevDates, date];
      }
    });
  };

  const handleTimeSlotPress = (time: string) => {
    setSelectedTimes((prevTimes) => {
      if (prevTimes.includes(time)) {
        return prevTimes.filter((t) => t !== time);
      } else {
        return [...prevTimes, time];
      }
    });
  };

  const handleNextMonth = () => {
    setCurrentMonthYear((prev) => {
      const nextMonth = new Date(prev);
      nextMonth.setMonth(prev.getMonth() + 1);
      return nextMonth;
    });
  };

  const handlePrevMonth = () => {
    setCurrentMonthYear((prev) => {
      const prevMonth = new Date(prev);
      prevMonth.setMonth(prev.getMonth() - 1);
      return prevMonth;
    });
  };

  const handleConfirmBooking = async () => {
    if (hospital && selectedDates.length > 0 && selectedTimes.length > 0) {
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

      const bookingRecords = [];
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

      for (const date of selectedDates) {
        for (const time of selectedTimes) {
          if (isSlotBooked(time, date)) {
            Alert.alert(
              "Slot Booked",
              `The slot on ${date.toDateString()} at ${time} is already booked. Please choose another slot.`
            );
            return;
          }
          const [startStr, endStr] = time.split(" - ");
          bookingRecords.push({
            user_id: userId,
            hospital_id: hospital.id,
            booking_date: date.toISOString().split("T")[0],
            start_time: parseTime(startStr),
            end_time: parseTime(endStr),
          });
        }
      }

      const { data, error } = await supabase
        .from("slot_user")
        .insert(bookingRecords);

      if (error) {
        console.error("Error confirming booking:", error);
        Alert.alert("Booking failed", "Please try again.");
      } else {
        setIsBookingModalVisible(false);
        router.push({
          pathname: "/(auth)/BookingConfirmationScreen",
          params: {
            hospitalName: hospital.name,
            bookingDay: `Multiple Dates`,
            bookingTime: `Multiple Slots Booked`,
          },
        });
        setSelectedDates([]);
        setSelectedTimes([]);
      }
    } else {
      Alert.alert(
        "No Slots Selected",
        "Please select at least one date and one time slot."
      );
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

  const today = new Date();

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
              <View style={styles.separator} />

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
              <View style={styles.separator} />

              <Text style={styles.sectionTitle}>Address</Text>
              <Text style={styles.addressText}>
                {hospital.address || "Address not available"}
              </Text>
              <View style={styles.separator} />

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
              <View style={styles.separator} />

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

      {/* New Modal for booking selection with calendar */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isBookingModalVisible}
        onRequestClose={() => setIsBookingModalVisible(false)}
      >
        <TouchableWithoutFeedback
          onPress={() => setIsBookingModalVisible(false)}
        >
          <View style={styles.modalOverlayAboveHeader}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContentNew}>
                <ScrollView
                  style={{ flexGrow: 1 }}
                  showsVerticalScrollIndicator={false}
                >
                  {hospital && (
                    <View style={styles.modalHospitalInfo}>
                      {hospital.image_url && (
                        <Image
                          source={{ uri: hospital.image_url }}
                          style={styles.modalHospitalImage}
                        />
                      )}
                      <View style={styles.modalHospitalDetails}>
                        <Text style={styles.modalHospitalName}>
                          {hospital.name}
                        </Text>
                        <Text style={styles.modalHospitalSpecialty}>
                          {hospital.specialty}
                        </Text>
                      </View>
                    </View>
                  )}
                  <View style={styles.separator} />
                  <Text style={styles.sectionTitle}>Select Date(s)</Text>
                  <View style={styles.calendarContainer}>
                    <View style={styles.monthHeader}>
                      <TouchableOpacity onPress={handlePrevMonth}>
                        <FontAwesome
                          name="chevron-left"
                          size={20}
                          color={colors.darkGray}
                        />
                      </TouchableOpacity>
                      <Text style={styles.monthHeaderText}>
                        {currentMonthYear.toLocaleString("default", {
                          month: "long",
                          year: "numeric",
                        })}
                      </Text>
                      <TouchableOpacity onPress={handleNextMonth}>
                        <FontAwesome
                          name="chevron-right"
                          size={20}
                          color={colors.darkGray}
                        />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.calendarHeader}>
                      {daysOfWeek.map((day, index) => (
                        <Text key={index} style={styles.calendarHeaderDay}>
                          {day}
                        </Text>
                      ))}
                    </View>
                    <View style={styles.calendarGrid}>
                      {generateCalendarDates(
                        currentMonthYear.getMonth(),
                        currentMonthYear.getFullYear()
                      ).map((date, index) => {
                        if (!date) {
                          return (
                            <View
                              key={index}
                              style={styles.calendarDayPlaceholder}
                            />
                          );
                        }
                        const isSelected = selectedDates.some(
                          (d) => d.toDateString() === date.toDateString()
                        );
                        const isPast =
                          date.getTime() <
                          today.getTime() - 24 * 60 * 60 * 1000;
                        return (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.calendarDayButton,
                              isSelected && styles.dayButtonSelectedNew,
                              isPast && styles.calendarDayPast,
                            ]}
                            onPress={() => handleDatePress(date)}
                            disabled={isPast}
                          >
                            <Text
                              style={[
                                styles.calendarDayText,
                                isSelected && styles.dayButtonTextSelected,
                                isPast && styles.calendarDayTextPast,
                              ]}
                            >
                              {date.getDate()}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                  <Text style={styles.sectionTitle}>Select Time Slot(s)</Text>
                  <View style={styles.timeSelectionContainerNew}>
                    {allHourlySlots.map((time) => {
                      const isSelected = selectedTimes.includes(time);
                      const isBookedForAnySelectedDate = selectedDates.some(
                        (date) => isSlotBooked(time, date)
                      );
                      return (
                        <TouchableOpacity
                          key={time}
                          style={[
                            styles.timeButtonNew,
                            isSelected && styles.timeButtonSelectedNew,
                            isBookedForAnySelectedDate &&
                              styles.timeButtonBookedRed,
                          ]}
                          onPress={() => handleTimeSlotPress(time)}
                          disabled={isBookedForAnySelectedDate}
                        >
                          <Text
                            style={[
                              styles.timeButtonTextNew,
                              isSelected && styles.timeButtonTextSelectedNew,
                              isBookedForAnySelectedDate &&
                                styles.timeButtonTextBookedRed,
                            ]}
                          >
                            {time}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TouchableOpacity
                    style={styles.confirmButtonNew}
                    onPress={handleConfirmBooking}
                  >
                    <Text style={styles.confirmButtonText}>
                      Confirm Booking
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setIsBookingModalVisible(false)}
                  >
                    <Text style={styles.closeButtonText}>Cancel</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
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
  // New Modal Styling
  modalOverlayAboveHeader: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 50 : 0,
  },
  modalContentNew: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },
  modalHospitalInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  modalHospitalImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 10,
  },
  modalHospitalDetails: {
    flex: 1,
  },
  modalHospitalName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
  },
  modalHospitalSpecialty: {
    fontSize: 14,
    color: colors.gray,
  },
  separator: {
    height: 1,
    backgroundColor: colors.lightGray,
    marginBottom: 15,
  },
  sectionTitleModal: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 10,
  },
  calendarContainer: {
    backgroundColor: colors.lightGray,
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  monthHeaderText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  calendarHeaderDay: {
    fontSize: 12,
    color: colors.darkGray,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  calendarDayPlaceholder: {
    width: "14%",
    aspectRatio: 1,
  },
  calendarDayButton: {
    width: "13%",
    aspectRatio: 1,
    margin: "0.5%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    backgroundColor: colors.white,
  },
  calendarDayPast: {
    backgroundColor: colors.lightGray,
  },
  calendarDayText: {
    fontSize: 14,
    color: colors.black,
  },
  calendarDayTextPast: {
    color: colors.gray,
  },
  dayButtonSelectedNew: {
    backgroundColor: colors.green,
  },
  dayButtonTextSelected: {
    color: colors.white,
    fontWeight: "bold",
  },
  timeSelectionContainerNew: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between", // This ensures space between the two columns
    marginBottom: 20, // Add some bottom margin for spacing
  },

  timeButtonNew: {
    // We set the width to a little less than 50% to account for margin/padding
    width: "48%", // This is the key change to make them two-per-row
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.lightGray,
    marginBottom: 10,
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
    fontSize: 12,
    color: colors.black,
  },
  timeButtonTextSelectedNew: {
    color: colors.white,
    fontWeight: "bold",
  },
  timeButtonTextBookedRed: {
    color: colors.white,
    fontWeight: "bold",
  },
  confirmButtonNew: {
    backgroundColor: colors.green,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  confirmButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  closeButtonNew: {
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 10,
  },
  closeButtonText: {
    color: colors.red,
    fontSize: 14,
  },
});

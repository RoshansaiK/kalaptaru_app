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
  Alert,
  TextInput,
  TouchableWithoutFeedback,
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
  state: string | null;
}

interface BookedSlot {
  id: string;
  hospital_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
}

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const generateAllHourlySlots = () => {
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

const generateCalendarDates = (month: number, year: number) => {
  const dates = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDay = firstDay.getDay();

  // Add placeholders for the days of the previous month
  for (let i = 0; i < startingDay; i++) {
    dates.push(null);
  }

  // Add all days of the current month
  let datePointer = new Date(firstDay);
  while (datePointer <= lastDay) {
    dates.push(new Date(datePointer));
    datePointer.setDate(datePointer.getDate() + 1);
  }

  return dates;
};

const sortOptions = [
  { label: "Rating (High to Low)", value: "rating_desc" },
  { label: "Name (A-Z)", value: "name_asc" },
  { label: "Name (Z-A)", value: "name_desc" },
];

const allStates = [
  "All",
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

export default function HospitalsListScreen() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(
    null
  );
  const [isBookingModalVisible, setIsBookingModalVisible] = useState(false);
  const [isSortModalVisible, setIsSortModalVisible] = useState(false);
  const [isStateModalVisible, setIsStateModalVisible] = useState(false);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState("rating_desc");
  const [selectedState, setSelectedState] = useState("All");
  const [currentMonthYear, setCurrentMonthYear] = useState(new Date());

  const router = useRouter();

  useEffect(() => {
    const fetchHospitals = async () => {
      setLoading(true);
      let query = supabase.from("hospitals").select("*");

      if (selectedState !== "All") {
        query = query.eq("state", selectedState);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching hospitals:", error);
      } else {
        setHospitals(data as Hospital[]);
      }
      setLoading(false);
    };

    fetchHospitals();
  }, [selectedState]);

  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (selectedHospital) {
        const { data, error } = await supabase
          .from("slot_user")
          .select("id, hospital_id, booking_date, start_time, end_time")
          .eq("hospital_id", selectedHospital.id);

        if (error) {
          console.error("Error fetching booked slots:", error);
        } else {
          setBookedSlots(data as BookedSlot[]);
        }
      }
    };
    fetchBookedSlots();
  }, [selectedHospital]);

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
    setSelectedDates([]);
    setSelectedTimes([]);
    setIsBookingModalVisible(true);
  };

  const handleSortSelect = (option: string) => {
    setSortOption(option);
    setIsSortModalVisible(false);
  };

  const handleStateSelect = (state: string) => {
    setSelectedState(state);
    setIsStateModalVisible(false);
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
    if (
      selectedHospital &&
      selectedDates.length > 0 &&
      selectedTimes.length > 0
    ) {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData?.user) {
        alert("User not logged in. Please log in to book a slot.");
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
            hospital_id: selectedHospital.id,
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
            hospitalName: selectedHospital.name,
            bookingDay: `Multiple Dates`,
            bookingTime: `Multiple Slots Booked`,
          },
        });
        setSelectedHospital(null);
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  const today = new Date();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/wall.png")}
        style={styles.imageBackground}
        imageStyle={{ resizeMode: "cover" }}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Link href="/home" asChild>
              <TouchableOpacity style={styles.backButton}>
                <FontAwesome name="arrow-left" size={24} color={colors.white} />
              </TouchableOpacity>
            </Link>
            <Text style={styles.headerTitle}>Nearby Hospitals & Clinics</Text>
          </View>

          <View style={styles.searchAndFilterContainer}>
            <View style={styles.searchBar}>
              <FontAwesome name="search" size={20} color={colors.gray} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search hospitals..."
                placeholderTextColor={colors.gray}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <TouchableOpacity
              style={styles.stateSelectButton}
              onPress={() => setIsStateModalVisible(true)}
            >
              <Text style={styles.stateSelectButtonText}>{selectedState}</Text>
              <FontAwesome name="filter" size={16} color={colors.black} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sortButton}
              onPress={() => setIsSortModalVisible(true)}
            >
              <FontAwesome
                name="sort-amount-desc"
                size={20}
                color={colors.green}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.foundTextContainer}>
            <Text style={styles.foundText}>
              Result Found ({filteredAndSortedHospitals.length})
            </Text>
          </View>

          <ScrollView style={styles.hospitalList}>
            {filteredAndSortedHospitals.length > 0 ? (
              filteredAndSortedHospitals.map((hospital) => (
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
                            {hospital.rating}%
                          </Text>
                        )}
                        <FontAwesome
                          name="comment"
                          size={12}
                          color={colors.green}
                          style={{ marginLeft: 10 }}
                        />
                        <Text style={styles.reviewText}>60 Patient Review</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.cardFooter}>
                    <View style={styles.footerLeft}>
                      <Text style={styles.addressText}>
                        {hospital.address}
                        <Text style={{ color: colors.gray }}> • </Text>
                        <Text
                          style={true ? styles.openText : styles.closedText}
                        >
                          OPEN
                        </Text>
                      </Text>
                      <Text style={styles.feeText}>
                        ₹500
                        <Text style={styles.feeLabel}> Consultation Fees</Text>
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
              ))
            ) : (
              <View style={styles.noResultsContainer}>
                <Text style={styles.noResultsText}>No hospitals found.</Text>
                <Text style={styles.noResultsSubText}>
                  Try a different state or search query.
                </Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </ImageBackground>

      {/* Booking Modal */}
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
                  {/* The rest of your modal content goes here */}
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

      {/* Sort Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isSortModalVisible}
        onRequestClose={() => setIsSortModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsSortModalVisible(false)}>
          <View style={styles.modalOverlayAboveHeader}>
            <TouchableWithoutFeedback>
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
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* State Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isStateModalVisible}
        onRequestClose={() => setIsStateModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsStateModalVisible(false)}>
          <View style={styles.modalOverlayAboveHeader}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContentNew}>
                <Text style={styles.sectionTitle}>Select a State</Text>
                <ScrollView style={styles.stateSelectionScrollView}>
                  {allStates.map((state) => (
                    <TouchableOpacity
                      key={state}
                      style={[
                        styles.stateModalButton,
                        selectedState === state &&
                          styles.stateModalButtonSelected,
                      ]}
                      onPress={() => handleStateSelect(state)}
                    >
                      <Text
                        style={[
                          styles.stateModalButtonText,
                          selectedState === state &&
                            styles.stateModalButtonTextSelected,
                        ]}
                      >
                        {state}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setIsStateModalVisible(false)}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.yellow,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  imageBackground: {
    flex: 1,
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
  searchAndFilterContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginTop: 15,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: colors.black,
  },
  dayButtonTextSelected: {
    color: colors.white,
    fontWeight: "bold",
  },
  stateSelectButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    gap: 5,
  },
  stateSelectButtonText: {
    fontSize: 14,
    color: colors.black,
  },
  sortButton: {
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  foundTextContainer: {
    paddingHorizontal: 15,
    marginTop: 15,
    marginBottom: 5,
  },
  foundText: {
    fontSize: 14,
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
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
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
    marginLeft: 5,
  },
  reviewText: {
    fontSize: 12,
    color: colors.gray,
    marginLeft: 5,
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
    backgroundColor: colors.yellow,
  },
  modalOverlayAboveHeader: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 50 : 0,
  },
  modalContentNew: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: colors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingTop: 30,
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
  },
  modalHospitalSpecialty: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 2,
  },
  separator: {
    height: 1,
    width: "100%",
    backgroundColor: colors.lightGray,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  calendarContainer: {
    width: "100%",
    marginBottom: 20,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  calendarHeaderDay: {
    flex: 1,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "bold",
    color: colors.darkGray,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  calendarDayPlaceholder: {
    width: "14.28%",
    aspectRatio: 1,
  },
  calendarDayButton: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginVertical: 4,
  },
  calendarDayPast: {
    backgroundColor: colors.lightGray,
  },
  dayButtonSelectedNew: {
    backgroundColor: colors.green,
  },
  calendarDayText: {
    fontSize: 14,
    color: colors.black,
  },
  calendarDayTextPast: {
    color: colors.gray,
  },
  timeSelectionContainerNew: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between", // Distributes items evenly with space between them
    gap: 10,
    alignItems: "center", // Aligns items vertically in the center
  },

  timeButtonNew: {
    backgroundColor: colors.lightGray,
    flex: 1,
    minWidth: "45%", // Ensures buttons don't get too small on wider screens
    maxWidth: "48%", // Ensures buttons wrap correctly to the next line
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginVertical: 5,
    alignItems: "center", // Centers text horizontally inside the button
    justifyContent: "center", // Centers text vertically inside the button
  },
  timeButtonSelectedNew: {
    backgroundColor: colors.green,
  },
  timeButtonTextNew: {
    color: colors.black,
    fontSize: 14,
  },
  timeButtonTextSelectedNew: {
    color: colors.white,
    fontWeight: "bold",
  },
  timeButtonBookedRed: {
    backgroundColor: colors.red,
  },
  timeButtonTextBookedRed: {
    color: colors.white,
  },
  confirmButtonNew: {
    backgroundColor: colors.green,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 20,
  },
  confirmButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  closeButton: {
    marginTop: 15,
    alignItems: "center",
  },
  closeButtonText: {
    color: colors.gray,
    fontSize: 14,
    textDecorationLine: "underline",
  },
  sortOptionsContainer: {
    width: "100%",
    gap: 10,
  },
  sortOptionButton: {
    backgroundColor: colors.lightGray,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  sortOptionButtonSelected: {
    backgroundColor: colors.green,
  },
  sortOptionText: {
    fontSize: 16,
    color: colors.black,
  },
  sortOptionTextSelected: {
    color: colors.white,
    fontWeight: "bold",
  },
  stateSelectionScrollView: {
    maxHeight: 300,
    width: "100%",
  },
  stateModalButton: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  stateModalButtonSelected: {
    backgroundColor: colors.green,
  },
  stateModalButtonText: {
    fontSize: 16,
    color: colors.black,
  },
  stateModalButtonTextSelected: {
    color: colors.white,
    fontWeight: "bold",
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.darkGray,
  },
  noResultsSubText: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 5,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  monthHeaderText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.black,
  },
});

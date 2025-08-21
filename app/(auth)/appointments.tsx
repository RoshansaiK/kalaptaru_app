import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Platform,
  StatusBar,
  ActivityIndicator,
  ImageBackground,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { supabase } from "../../utils/supabase";
import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";

const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#E5E5E5",
  darkGreen: "#155835",
};

interface Appointment {
  id: string;
  user_id: string;
  patient_name: string;
  patient_age: number;
  patient_mobile_number: string;
  patient_location: string;
  problem_description: string;
  email: string;
  document_url: string | null;
  created_at: string;
}

interface HospitalSlot {
  id: string;
  user_id: string;
  hospital_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  created_at: string;
}

// Define filter types
type AppointmentType = "general" | "hospital" | "all";

export default function AppointmentsScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [documentUri, setDocumentUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [hospitalSlots, setHospitalSlots] = useState<HospitalSlot[]>([]);
  const [loadingHospitalSlots, setLoadingHospitalSlots] = useState(true);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<AppointmentType>("all");

  useEffect(() => {
    fetchAllAppointments();
    fetchHospitalSlots();
  }, []);

  const fetchAllAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setAllAppointments([]);
        setLoadingAppointments(false);
        return;
      }

      const { data, error } = await supabase
        .from("patient_appointments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      if (data) {
        setAllAppointments(data as Appointment[]);
      } else {
        setAllAppointments([]);
      }
    } catch (e) {
      console.error("Error fetching all appointments:", e);
      Alert.alert("Error", "Could not load your appointments.");
    } finally {
      setLoadingAppointments(false);
    }
  };

  const fetchHospitalSlots = async () => {
    setLoadingHospitalSlots(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setHospitalSlots([]);
        setLoadingHospitalSlots(false);
        return;
      }

      const { data, error } = await supabase
        .from("slot_user")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      if (data) {
        setHospitalSlots(data as HospitalSlot[]);
      } else {
        setHospitalSlots([]);
      }
    } catch (e) {
      console.error("Error fetching hospital slots:", e);
      Alert.alert("Error", "Could not load your hospital bookings.");
    } finally {
      setLoadingHospitalSlots(false);
    }
  };

  const handleDocumentPick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setDocumentUri(result.assets[0].uri);
        Alert.alert("Document selected", `File: ${result.assets[0].name}`);
      }
    } catch (e) {
      console.error("Error picking document:", e);
      Alert.alert("Error", "Could not pick document.");
    }
  };

  const uploadDocument = async (uri: string) => {
    console.log("Uploading document with URI:", uri);
    // Placeholder logic for document upload
    return `https://your-supabase-url.supabase.co/storage/v1/object/public/documents/${new Date().getTime()}`;
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert("Error", "You must be logged in to book an appointment.");
        router.replace("/login");
        return;
      }

      if (
        !name ||
        !age ||
        !mobileNumber ||
        !email ||
        !location ||
        !problemDescription
      ) {
        Alert.alert("Error", "All fields are required.");
        setLoading(false);
        return;
      }

      let documentUrl: string | null = null;
      if (documentUri) {
        documentUrl = await uploadDocument(documentUri);
      }

      const { error } = await supabase.from("patient_appointments").insert({
        user_id: user.id,
        patient_name: name,
        patient_age: parseInt(age),
        patient_mobile_number: mobileNumber,
        patient_location: location,
        problem_description: problemDescription,
        email: email,
        document_url: documentUrl,
      });

      if (error) {
        throw error;
      }

      Alert.alert("Success", "Appointment booked successfully!");
      setIsBooking(false);
      fetchAllAppointments();
      resetForm();
    } catch (e) {
      const errorMessage =
        e instanceof Error ? e.message : "An unknown error occurred.";
      Alert.alert("Error", errorMessage);
      console.error("Error booking appointment:", e);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setAge("");
    setMobileNumber("");
    setEmail("");
    setLocation("");
    setProblemDescription("");
    setDocumentUri(null);
  };

  const renderAppointmentCard = (appointment: Appointment) => (
    <View key={appointment.id} style={styles.appointmentCard}>
      <View style={styles.cardHeader}>
        <MaterialCommunityIcons
          name="calendar-check"
          size={20}
          color={colors.green}
          style={styles.cardIcon}
        />
        <Text style={styles.appointmentName}>{appointment.patient_name}</Text>
      </View>
      <View style={styles.cardDivider} />
      <View style={styles.cardBody}>
        <Text style={styles.updateMessage}>
          We will update on your appointment soon.
        </Text>
        <View style={styles.detailRow}>
          <FontAwesome
            name="mobile"
            size={16}
            color={colors.darkGreen}
            style={styles.detailIcon}
          />
          <Text style={styles.appointmentDetails}>
            {appointment.patient_mobile_number}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <FontAwesome
            name="envelope"
            size={16}
            color={colors.darkGreen}
            style={styles.detailIcon}
          />
          <Text style={styles.appointmentDetails}>{appointment.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <FontAwesome
            name="map-marker"
            size={16}
            color={colors.darkGreen}
            style={styles.detailIcon}
          />
          <Text style={styles.appointmentDetails}>
            {appointment.patient_location}
          </Text>
        </View>
        <Text style={styles.problemDescriptionTitle}>Problem Description:</Text>
        <Text style={styles.problemDescriptionText}>
          {appointment.problem_description || "N/A"}
        </Text>
      </View>
    </View>
  );

  const renderHospitalSlotCard = (slot: HospitalSlot) => (
    <View key={slot.id} style={styles.appointmentCard}>
      <View style={styles.cardHeader}>
        <MaterialCommunityIcons
          name="hospital-box"
          size={20}
          color={colors.green}
          style={styles.cardIcon}
        />
        <Text style={styles.appointmentName}>Hospital Appointment</Text>
      </View>
      <View style={styles.cardDivider} />
      <View style={styles.cardBody}>
        <View style={styles.detailRow}>
          <FontAwesome
            name="calendar"
            size={16}
            color={colors.darkGreen}
            style={styles.detailIcon}
          />
          <Text style={styles.appointmentDetails}>
            Date: {new Date(slot.booking_date).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <FontAwesome
            name="clock-o"
            size={16}
            color={colors.darkGreen}
            style={styles.detailIcon}
          />
          <Text style={styles.appointmentDetails}>
            Time: {slot.start_time.substring(0, 5)} -{" "}
            {slot.end_time.substring(0, 5)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <FontAwesome
            name="info-circle"
            size={16}
            color={colors.darkGreen}
            style={styles.detailIcon}
          />
          <Text style={styles.appointmentDetails}>Status: Confirmed </Text>
        </View>
      </View>
    </View>
  );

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
            <Text style={styles.headerTitle}>My Appointments</Text>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setIsFilterModalVisible(true)}
            >
              <FontAwesome name="filter" size={20} color={colors.white} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollView}>
            <View style={styles.content}>
              {isBooking ? (
                <View>
                  <Text style={styles.formTitle}>Book New Appointment</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    value={name}
                    onChangeText={setName}
                    placeholderTextColor={colors.gray}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Age"
                    keyboardType="numeric"
                    value={age}
                    onChangeText={setAge}
                    placeholderTextColor={colors.gray}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Mobile Number"
                    keyboardType="phone-pad"
                    value={mobileNumber}
                    onChangeText={setMobileNumber}
                    placeholderTextColor={colors.gray}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Email"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                    placeholderTextColor={colors.gray}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Location"
                    value={location}
                    onChangeText={setLocation}
                    placeholderTextColor={colors.gray}
                  />
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Problem Description"
                    multiline
                    value={problemDescription}
                    onChangeText={setProblemDescription}
                    placeholderTextColor={colors.gray}
                  />
                  <TouchableOpacity
                    style={styles.documentButton}
                    onPress={handleDocumentPick}
                  >
                    <FontAwesome
                      name="file-text-o"
                      size={18}
                      color={colors.green}
                      style={{ marginRight: 10 }}
                    />
                    <Text style={styles.documentButtonText}>
                      {documentUri
                        ? "Document Selected"
                        : "Upload Document (Optional)"}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  {selectedFilter === "all" || selectedFilter === "hospital" ? (
                    <>
                      <Text style={styles.sectionTitle}>
                        My Hospital Appointments
                      </Text>
                      {loadingHospitalSlots ? (
                        <View style={styles.loadingContainer}>
                          <ActivityIndicator
                            size="large"
                            color={colors.green}
                          />
                        </View>
                      ) : hospitalSlots.length > 0 ? (
                        hospitalSlots.map(renderHospitalSlotCard)
                      ) : (
                        <Text style={styles.noAppointmentsText}>
                          You have no hospital appointments.
                        </Text>
                      )}
                    </>
                  ) : null}

                  {selectedFilter === "all" || selectedFilter === "general" ? (
                    <>
                      <Text style={styles.sectionTitle}>
                        My General Appointments
                      </Text>
                      {loadingAppointments ? (
                        <View style={styles.loadingContainer}>
                          <ActivityIndicator
                            size="large"
                            color={colors.green}
                          />
                        </View>
                      ) : allAppointments.length > 0 ? (
                        allAppointments.map(renderAppointmentCard)
                      ) : (
                        <Text style={styles.noAppointmentsText}>
                          You have no general appointments.
                        </Text>
                      )}
                    </>
                  ) : null}
                </View>
              )}
            </View>
          </ScrollView>
        </ImageBackground>

        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => (isBooking ? handleSubmit() : setIsBooking(true))}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.bookButtonText}>
                {isBooking ? "SUBMIT APPOINTMENT" : "BOOK NEW APPOINTMENT"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Filter Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isFilterModalVisible}
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <TouchableWithoutFeedback
          onPress={() => setIsFilterModalVisible(false)}
        >
          <View style={styles.filterModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.filterModalContent}>
                <Text style={styles.filterModalTitle}>Filter Appointments</Text>
                <View style={styles.filterOptionsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.filterOptionButton,
                      selectedFilter === "all" &&
                        styles.filterOptionButtonSelected,
                    ]}
                    onPress={() => {
                      setSelectedFilter("all");
                      setIsFilterModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        selectedFilter === "all" &&
                          styles.filterOptionTextSelected,
                      ]}
                    >
                      All Appointments
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.filterOptionButton,
                      selectedFilter === "hospital" &&
                        styles.filterOptionButtonSelected,
                    ]}
                    onPress={() => {
                      setSelectedFilter("hospital");
                      setIsFilterModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        selectedFilter === "hospital" &&
                          styles.filterOptionTextSelected,
                      ]}
                    >
                      Hospital Appointments
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.filterOptionButton,
                      selectedFilter === "general" &&
                        styles.filterOptionButtonSelected,
                    ]}
                    onPress={() => {
                      setSelectedFilter("general");
                      setIsFilterModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        selectedFilter === "general" &&
                          styles.filterOptionTextSelected,
                      ]}
                    >
                      General Appointments
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.closeModalButton}
                  onPress={() => setIsFilterModalVisible(false)}
                >
                  <Text style={styles.closeModalButtonText}>Cancel</Text>
                </TouchableOpacity>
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
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
    flex: 1, // This makes the title take up the available space
  },
  filterButton: {
    marginLeft: 15,
    padding: 5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    color: colors.black,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 10,
    color: colors.black,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    fontSize: 16,
    color: colors.black,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  documentButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.green,
    justifyContent: "center",
  },
  documentButtonText: {
    fontSize: 16,
    color: colors.green,
    fontWeight: "bold",
  },
  appointmentCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  cardIcon: {
    marginRight: 10,
  },
  appointmentName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.green,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.lightGray,
    marginBottom: 10,
  },
  cardBody: {
    paddingLeft: 10,
  },
  updateMessage: {
    fontSize: 14,
    fontStyle: "italic",
    color: colors.gray,
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailIcon: {
    marginRight: 10,
    width: 20,
    textAlign: "center",
  },
  appointmentDetails: {
    fontSize: 14,
    color: colors.black,
    flexShrink: 1,
  },
  problemDescriptionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.darkGreen,
    marginTop: 8,
  },
  problemDescriptionText: {
    fontSize: 14,
    color: colors.black,
    marginTop: 4,
    lineHeight: 20,
  },
  noAppointmentsText: {
    fontSize: 16,
    color: colors.gray,
    textAlign: "center",
    marginTop: 20,
  },
  bottomBar: {
    padding: 15,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.lightGray,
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
  // Filter Modal Styles
  filterModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  filterModalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  filterModalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    color: colors.black,
  },
  filterOptionsContainer: {
    width: "100%",
    gap: 10,
  },
  filterOptionButton: {
    width: "100%",
    padding: 15,
    borderRadius: 10,
    backgroundColor: colors.lightGray,
    alignItems: "center",
  },
  filterOptionButtonSelected: {
    backgroundColor: colors.green,
  },
  filterOptionText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
  },
  filterOptionTextSelected: {
    color: colors.white,
  },
  closeModalButton: {
    marginTop: 20,
    padding: 10,
  },
  closeModalButtonText: {
    color: colors.gray,
    fontSize: 16,
    textDecorationLine: "underline",
  },
});

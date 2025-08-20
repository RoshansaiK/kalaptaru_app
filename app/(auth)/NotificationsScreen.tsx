import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  StatusBar,
  Alert,
  ImageBackground,
} from "react-native";
import { supabase } from "../../utils/supabase";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "expo-router";

const colors = {
  black: "#000000",
  green: "#1E7145",
  white: "#FFFFFF",
  gray: "#777777",
  lightGray: "#E5E5E5",
  darkGreen: "#155835",
  red: "#D9534F",
};

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    []
  );
  const navigation = useNavigation();

  const markNotificationsAsRead = async (userId: string) => {
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: 1 })
        .eq("user_id", userId)
        .eq("is_read", 0);

      if (error) {
        console.error(
          "Supabase error marking notifications as read:",
          error.message
        );
        throw error;
      }
      console.log("Notifications marked as read.");
    } catch (e) {
      console.error("Error marking notifications as read:", e);
    }
  };

  const fetchAndMarkNotifications = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert("Error", "User not authenticated.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setNotifications(data || []);

      if (data && data.some((n) => n.is_read === 0)) {
        await markNotificationsAsRead(user.id);
      }
    } catch (e) {
      console.error("Error fetching notifications:", e);
      Alert.alert("Error", "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectNotification = (notificationId: string) => {
    setSelectedNotifications((prevSelected) => {
      if (prevSelected.includes(notificationId)) {
        return prevSelected.filter((id) => id !== notificationId);
      } else {
        return [...prevSelected, notificationId];
      }
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedNotifications.length === 0) {
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete ${selectedNotifications.length} notification(s)?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              const { error } = await supabase
                .from("notifications")
                .delete()
                .in("id", selectedNotifications);

              if (error) throw error;

              setNotifications((prevNotifications) =>
                prevNotifications.filter(
                  (n) => !selectedNotifications.includes(n.id)
                )
              );
              setSelectedNotifications([]);
            } catch (e) {
              console.error("Error deleting notifications:", e);
              Alert.alert("Error", "Could not delete notifications.");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleClearAll = async () => {
    Alert.alert(
      "Confirm Clear All",
      "Are you sure you want to delete all notifications? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              const {
                data: { user },
              } = await supabase.auth.getUser();
              if (!user) {
                Alert.alert("Error", "User not authenticated.");
                setLoading(false);
                return;
              }

              const { error } = await supabase
                .from("notifications")
                .delete()
                .eq("user_id", user.id);

              if (error) throw error;

              setNotifications([]);
              setSelectedNotifications([]);
            } catch (e) {
              console.error("Error clearing notifications:", e);
              Alert.alert("Error", "Could not clear all notifications.");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchAndMarkNotifications();
    }, [])
  );

  const hasSelectedNotifications = selectedNotifications.length > 0;
  const hasNotifications = notifications.length > 0;

  return (
    <ImageBackground
      source={require("../../assets/images/wall.png")}
      style={styles.backgroundImage}
      imageStyle={styles.imageStyle}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={styles.headerRightContainer}>
            {hasSelectedNotifications ? (
              <TouchableOpacity onPress={handleDeleteSelected}>
                <FontAwesome name="trash" size={24} color={colors.white} />
              </TouchableOpacity>
            ) : hasNotifications ? (
              <TouchableOpacity onPress={handleClearAll}>
                <FontAwesome name="trash-o" size={24} color={colors.white} />
              </TouchableOpacity>
            ) : (
              <View style={{ width: 24 }} />
            )}
          </View>
        </View>

        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={colors.green} />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            {hasNotifications ? (
              notifications.map((notification) => {
                const isSelected = selectedNotifications.includes(
                  notification.id
                );
                return (
                  <TouchableOpacity
                    key={notification.id}
                    style={[
                      styles.notificationCard,
                      !notification.is_read && styles.unreadNotificationCard,
                      isSelected && styles.selectedNotificationCard,
                    ]}
                    onPress={() => handleSelectNotification(notification.id)}
                  >
                    <View style={styles.cardHeader}>
                      {isSelected ? (
                        <FontAwesome
                          name="times-circle"
                          size={20}
                          color={colors.red}
                          style={{ marginRight: 10 }}
                        />
                      ) : (
                        <FontAwesome
                          name="bell"
                          size={20}
                          color={colors.green}
                          style={{ marginRight: 10 }}
                        />
                      )}
                      <Text style={styles.notificationTitle}>
                        {notification.title}
                      </Text>
                    </View>
                    <Text style={styles.notificationText}>
                      {notification.body}
                    </Text>
                    <Text style={styles.notificationTimestamp}>
                      {new Date(notification.created_at).toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                );
              })
            ) : (
              <Text style={styles.noNotificationsText}>
                You have no new notifications.
              </Text>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
  },
  imageStyle: {
    resizeMode: "cover",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.green,
    padding: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.white,
    flex: 1,
    textAlign: "center",
  },
  headerRightContainer: {
    width: 24,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: 20,
  },
  notificationCard: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 5,
    borderLeftColor: "transparent",
  },
  unreadNotificationCard: {
    borderLeftColor: colors.green,
  },
  selectedNotificationCard: {
    borderLeftColor: colors.red,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.green,
  },
  notificationText: {
    fontSize: 14,
    color: colors.black,
    marginBottom: 5,
  },
  notificationTimestamp: {
    fontSize: 12,
    color: colors.gray,
    textAlign: "right",
  },
  noNotificationsText: {
    fontSize: 16,
    color: colors.gray,
    textAlign: "center",
    marginTop: 50,
  },
});

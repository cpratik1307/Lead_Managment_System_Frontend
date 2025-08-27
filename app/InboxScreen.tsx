import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ToastAndroid, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";

const API_URL = "http://localhost:5000/followups"; // Replace with your actual backend URL

const InboxScreen = () => {
    interface Notification {
        title: string;
        body: string;
        date: string;
    }

    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        registerForPushNotifications();
        loadNotifications();

        // Run the check at 9 AM daily
        scheduleDailyFollowUpCheck();
    }, []);

    // Register for push notifications (required on Android 13+)
    const registerForPushNotifications = async () => {
        if (Platform.OS === "android" && Device.isDevice) {
            const { status } = await Notifications.getPermissionsAsync();
            if (status !== "granted") {
                const { status: newStatus } = await Notifications.requestPermissionsAsync();
                if (newStatus !== "granted") {
                    alert("Permission required to show notifications!");
                    return;
                }
            }

            Notifications.setNotificationHandler({
                handleNotification: async () => ({
                    shouldShowAlert: true,
                    shouldPlaySound: true,
                    shouldSetBadge: true,
                }),
            });
        }
    };

    // Load stored notifications
    const loadNotifications = async () => {
        try {
            const storedNotifications = await AsyncStorage.getItem("notifications");
            if (storedNotifications) {
                setNotifications(JSON.parse(storedNotifications));
            }
        } catch (error) {
            console.error("Error loading notifications:", error);
        }
    };

    // Fetch follow-ups from the database every day at 9 AM
    const checkFollowUps = async () => {
        try {
            const response = await fetch(API_URL);
            const followUps = await response.json();

            if (followUps.length > 0) {
                followUps.forEach((followUp: { leadName: string; message: string }) => {
                    const newNotification = {
                        title: "Follow-Up Reminder",
                        body: `Follow up with ${ followUp.leadName }: ${ followUp.message }`,
                        date: new Date().toLocaleString(),
          };

                // Save in Inbox
                const updatedNotifications = [newNotification, ...notifications];
                setNotifications(updatedNotifications);
                AsyncStorage.setItem("notifications", JSON.stringify(updatedNotifications));

                // Show notification in Android system tray
                triggerAndroidNotification(newNotification);
            });

            ToastAndroid.show("New Follow-Up Reminder Added!", ToastAndroid.SHORT);
        } else {
            // Show toast if no follow-ups today
            ToastAndroid.show("No follow-ups for today!", ToastAndroid.SHORT);
        }
    } catch (error) {
        console.error("Error fetching follow-ups:", error);
    }
};

// Trigger an Android notification only if follow-ups exist
const triggerAndroidNotification = async (notification: { title: string; body: string }) => {
    await Notifications.scheduleNotificationAsync({
        content: {
            title: notification.title,
            body: notification.body,
            sound: "default",
        },
        trigger: null, // Trigger immediately
    });
};

// Schedule follow-up checks at 9 AM every day
const scheduleDailyFollowUpCheck = async () => {
    const now = new Date();
    const triggerTime = new Date();
    triggerTime.setHours(9, 0, 0, 0); // 9:00 AM

    // If 9 AM has already passed today, schedule for tomorrow
    if (now > triggerTime) {
        triggerTime.setDate(triggerTime.getDate() + 1);
    }

    await Notifications.cancelAllScheduledNotificationsAsync(); // Remove old schedules

    await Notifications.scheduleNotificationAsync({
        content: {
            title: "Checking Follow-Ups",
            body: "Checking for follow-ups today...",
        },
        trigger: { date: triggerTime.getTime() }, // Fix: Convert date to timestamp
    });

    console.log(`Scheduled follow - up check for: ${ triggerTime.toLocaleString() }`);
};

return (
    <View style={styles.container}>
        <Text style={styles.title}>Inbox</Text>
        <FlatList
            data={notifications}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
                <View style={styles.notificationCard}>
                    <Text style={styles.notificationTitle}>{item.title}</Text>
                    <Text style={styles.notificationBody}>{item.body}</Text>
                    <Text style={styles.date}>{item.date}</Text>
                </View>
            )}
        />
    </View>
);
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#fff",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 10,
    },
    notificationCard: {
        padding: 15,
        marginBottom: 10,
        borderRadius: 10,
        backgroundColor: "#f8f9fa",
    },
    notificationTitle: {
        fontSize: 16,
        fontWeight: "bold",
    },
    notificationBody: {
        fontSize: 14,
        color: "#555",
    },
    date: {
        fontSize: 12,
        color: "gray",
        marginTop: 5,
    },
});

export default InboxScreen;
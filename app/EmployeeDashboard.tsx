import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { useUser } from "./UserContext";

const Dashboard = () => {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    leads: 0,
    activities: 0,
    tasks: 0,
    callsMade: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.username) return;
      try {
        const response = await fetch(`https://lead-manage1-backend.onrender.com/status/count/${user.username}`);
        const result = await response.json();
        setData({
          leads: result.leads || 0,
          activities: result.activities || 0,
          tasks: result.tasks || 0,
          callsMade: result.callsMade || 0,
        });
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.username]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Hi, {user?.username}
          <Text style={styles.role}> ({user?.role})</Text>
        </Text>
        
        {/* Profile and Inbox Icons */}
        <View style={styles.iconContainer}>
          <Icon name="bell" size={21} color="black" style={styles.notificationIcon} onPress={() => router.push("/InboxScreen")} />
          <Icon name="user" size={24} color="black" onPress={() => router.push("/ProfileScreen")} />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <View style={styles.smartViews}>
          <View style={[styles.box, styles.blue]}>
            <Text style={styles.number}>{data.leads}</Text>
            <Text style={styles.label}>Lead SV</Text>
          </View>
          <View style={[styles.box, styles.yellow]}>
            <Text style={styles.number}>{data.activities}</Text>
            <Text style={styles.label}>Activity SV</Text>
          </View>
          <View style={[styles.box, styles.orange]}>
            <Text style={styles.number}>{data.tasks}</Text>
            <Text style={styles.label}>Task SV</Text>
          </View>
          <View style={[styles.box, styles.lightBlue]}>
            <Text style={styles.number}>{data.callsMade}</Text>
            <Text style={styles.label}>Calls Made</Text>
          </View>
        </View>
      )}

      <Text style={styles.quickLauncherTitle}>Quick Launcher</Text>
      <View style={styles.quickLauncher}>
        <TouchableOpacity style={styles.launcherButton} onPress={() => router.push("/ContactsScreen")}>
          <Icon name="users" size={24} color="blue" />
          <Text style={styles.buttonText}>Leads</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.launcherButton} onPress={() => router.push("/TaskList")}>
          <Icon name="pencil" size={24} color="blue" />
          <Text style={styles.buttonText}>Activities</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.launcherButton} onPress={() => router.push("/CallLogs")}>
          <Icon name="bar-chart" size={24} color="blue" />
          <Text style={styles.buttonText}>Call Logs</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  role: {
    fontSize: 13,
    color: "gray",
  },
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  iconContainer: {
    flexDirection: "row",
    gap: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  notificationIcon: {
    padding: 2,
    marginEnd: 10,
  },
  smartViews: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  box: {
    width: "48%",
    padding: 20,
    borderRadius: 10,
    marginBottom: 10,
  },
  blue: {
    backgroundColor: "#dbeafe",
  },
  yellow: {
    backgroundColor: "#fef9c3",
  },
  orange: {
    backgroundColor: "#fee2b3",
  },
  lightBlue: {
    backgroundColor: "#e0e7ff",
  },
  number: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
  },
  label: {
    fontSize: 16,
    color: "#555",
  },
  quickLauncherTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
  },
  quickLauncher: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  launcherButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
    width: "30%",
  },
  buttonText: {
    marginTop: 5,
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
  },
});

export default Dashboard;

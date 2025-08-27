import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, ActivityIndicator } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import axios from "axios";
import { router, useRouter } from "expo-router";
const API_BASE_URL = "http://your-server-ip:5000"; // Replace with actual server IP
import { useUser } from "./UserContext";


const EmployeeDashboard = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [modalData, setModalData] = useState<Record<string, any>[]>([]);
  const [counts, setCounts] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    onLeave: 0,
    todaysCalls: 0,
  });
  const [loading, setLoading] = useState(true);
  const { user, setUser } = useUser();

  useEffect(() => {
    fetchCounts();
  }, []);

  const fetchCounts = async () => {
    try {
      const [employeesRes, activeRes, leaveRes, todaysCallsRes] = await Promise.all([
        axios.get(`https://lead-manage1-backend.onrender.com/status/all/today`),
        axios.get(`https://lead-manage1-backend.onrender.com/status/all/today`),
        axios.get(`https://lead-manage1-backend.onrender.com/status/all/today`),
        axios.get(`https://lead-manage1-backend.onrender.com/status/all/today`),
      ]);

      setCounts({
        totalEmployees: employeesRes.data.totalCallsToday,
        activeEmployees: activeRes.data.totalCallsToday,
        onLeave: leaveRes.data.totalCallsToday,
        todaysCalls: todaysCallsRes.data.totalCallsToday,
      });

      setLoading(false);
    } catch (error) {
      console.error("Error fetching counts:", error);
      setLoading(false);
    }
  };

  const fetchData = async (endpoint: string, category: string) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/${endpoint}`);
      setModalData(response.data);
      setSelectedCategory(category);
      setModalVisible(true);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Hi, {user?.username}<Text style={styles.role}> ({user?.role})</Text></Text>
        <Icon name="user" size={24} color="black" onPress={() => router.push("/ProfileScreen")}/>
        </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <View style={styles.smartViews}>
          <TouchableOpacity style={[styles.box, styles.blue]} onPress={() => fetchData("employees", "Total Employees")}>
            <Text style={styles.number}>{counts.totalEmployees}</Text>
            <Text style={styles.label}>Total Employees</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.box, styles.yellow]} onPress={() => fetchData("active-employees", "Active Employees")}>
            <Text style={styles.number}>{counts.activeEmployees}</Text>
            <Text style={styles.label}>Active Employees</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.box, styles.orange]} onPress={() => fetchData("on-leave", "On Leave")}>
            <Text style={styles.number}>{counts.onLeave}</Text>
            <Text style={styles.label}>On Leave</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.box, styles.lightBlue]} onPress={() => fetchData("new-employees", "New Employees")}>
            <Text style={styles.number}>{counts.todaysCalls}</Text>
            <Text style={styles.label}>Today's Calls</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.quickLauncherTitle}>Quick Launcher</Text>
      <View style={styles.quickLauncher}>
        <TouchableOpacity style={styles.launcherButton} onPress={() => router.push("/EmployeeList")}>
          <Icon name="user" size={24} color="blue" />
          <Text style={styles.buttonText}>Employees</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.launcherButton} onPress={() => router.push("/AssignTask")}>
          <Icon name="tasks" size={24} color="blue" />
          <Text style={styles.buttonText}>Assign Tasks</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.launcherButton} onPress={() => fetchData("reports", "Reports")}>
          <Icon name="file-text" size={24} color="blue" />
          <Text style={styles.buttonText}>Reports</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedCategory}</Text>
            {modalData.map((item, index) => (
              <View key={index} style={styles.dataCard}>
                {Object.keys(item).map((key) => (
                  <Text key={key}>
                    {key.charAt(0).toUpperCase() + key.slice(1)}: {item[key]}
                  </Text>
                ))}
              </View>
            ))}
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
              <Text>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "bold" },
  notificationIcon: { padding: 10 },
  smartViews: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  box: { width: "48%", padding: 20, borderRadius: 10, marginBottom: 10 },
  blue: { backgroundColor: "#dbeafe" },
  yellow: { backgroundColor: "#fef9c3" },
  orange: { backgroundColor: "#fee2b3" },
  lightBlue: { backgroundColor: "#e0e7ff" },
  number: { fontSize: 24, fontWeight: "bold", color: "#000" },
  label: { fontSize: 16, color: "#555" },
  quickLauncherTitle: { fontSize: 18, fontWeight: "bold", marginVertical: 10 },
  quickLauncher: { flexDirection: "row", justifyContent: "space-between" },
  launcherButton: { alignItems: "center", justifyContent: "center", padding: 15, borderRadius: 10, backgroundColor: "#f8f9fa", width: "30%" },
  buttonText: { marginTop: 5, fontSize: 14, fontWeight: "bold", color: "#000" },
  modalContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContent: { backgroundColor: "#fff", padding: 20, borderRadius: 10, width: "80%" },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  dataCard: { backgroundColor: "#f9f9f9", padding: 10, marginBottom: 10, borderRadius: 5 },
  closeButton: { alignSelf: "center", padding: 10, backgroundColor: "#ddd", borderRadius: 5 },
  role: {
    fontSize: 13,
    color: "gray",
  },
});

export default EmployeeDashboard;

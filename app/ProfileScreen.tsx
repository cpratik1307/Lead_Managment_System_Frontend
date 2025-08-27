import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/FontAwesome";
import { useUser } from "./UserContext";


const ProfileScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { user, setUser } = useUser();

  const handleLogout = () => {
    // Perform logout actions here
    router.push("/"); // Redirect to admin dashboard
  };

  return (
    <View>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Profile</Text>
      </View>
      <View style={styles.container}>
        <Icon name="user-circle" size={100} color="#4a90e2" style={styles.profileIcon} />

        <Text style={styles.name}>{user?.username}</Text>
        <Text style={styles.role}>{user?.role}</Text>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginLeft: 15 },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  profileIcon: {
    marginBottom: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
  },
  role: {
    fontSize: 18,
    color: "gray",
    marginBottom: 20,
  },
  logoutButton: {
    backgroundColor: "#ff4d4d",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default ProfileScreen;

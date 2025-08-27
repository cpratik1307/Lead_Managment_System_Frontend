import React, { useEffect, useState } from "react";
import { 
  View, Text, FlatList, StyleSheet, TouchableOpacity, Linking, Modal, 
  ActivityIndicator, TextInput, Platform
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import Icon from "react-native-vector-icons/FontAwesome";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "./UserContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";
import { router } from "expo-router";

interface Contact {
  _id: string;
  Name: string;
  City: string;
  State: string;
  MobileNumber: string;
}

const ContactsScreen = () => {
  const navigation = useNavigation();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [narration, setNarration] = useState("");
  const { user } = useUser();
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    fetch("https://lead-mng-backend.onrender.com/contacts")
      .then((response) => response.json())
      .then((data: Contact[]) => {
        setContacts(data);
        setFilteredContacts(data);
      })
      .catch((error) => console.error("Error fetching contacts:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === "") {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(
        (contact) =>
          contact.Name.toLowerCase().includes(query.toLowerCase()) ||
          contact.MobileNumber.includes(query)
      );
      setFilteredContacts(filtered);
    }
  };

  // Handle date selection
  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setFollowUpDate(moment(selectedDate).format("YYYY-MM-DD")); // Format as YYYY-MM-DD
    }
  };

  const handleSaveStatus = async () => {
    if (!selectedContact || !selectedStatus || !followUpDate.trim()) {
      alert("Please complete all fields before saving.");
      return;
    }
  
    const callLog = {
      contactName: selectedContact.Name,
      mobileNumber: selectedContact.MobileNumber,
      employee: user?.username,
      city: selectedContact.City,
      state: selectedContact.State,
      status: selectedStatus,
      followUpDate,  // Ensure this is included
      narration,  // Ensure this is included
      timestamp: new Date().toISOString(),
    };
  
    try {
      const response = await fetch("https://lead-manage1-backend.onrender.com/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(callLog),
      });
  
      const result = await response.json();
  
      if (response.ok) {
        alert("Status saved successfully!");
        setStatusModalVisible(false);
        setSelectedStatus("");
        setFollowUpDate("");
        setNarration("");
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error("Error saving status:", error);
      alert("Failed to save status. Please try again.");
    }
  };
  

  const makeCall = (contact: Contact) => {
    Linking.openURL(`tel:${contact.MobileNumber}`).catch((err) =>
      console.error("Failed to make call:", err)
    );
    setSelectedContact(contact);
    setStatusModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Contacts List</Text>
        <TouchableOpacity onPress={() => router.push("/NewContact")} style={styles.addButton}>
          <Icon name="plus" size={24} color="black" />
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchBar}
        placeholder="Search by Name or Mobile Number"
        value={searchQuery}
        onChangeText={handleSearch}
      />

      {loading ? (
        <ActivityIndicator size="large" color="blue" style={styles.loader} />
      ) : (
        <FlatList
          data={filteredContacts}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item}>
              <View style={styles.info}>
                <Text style={styles.name}>{item.Name}</Text>
                <Text style={styles.phone}>{item.MobileNumber}</Text>
              </View>
              <TouchableOpacity onPress={() => makeCall(item)} style={styles.callButton}>
                <FontAwesome name="phone" size={24} color="white" />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginLeft: 10 },
  container: { flex: 1, padding: 20, backgroundColor: "#f8f8f8" },
  searchBar: { height: 40, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, marginBottom: 10, backgroundColor: "#fff" },
  loader: { marginTop: 20 },
  item: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 10, borderBottomWidth: 1, borderBottomColor: "#ddd", backgroundColor: "#fff", borderRadius: 10, marginBottom: 10 },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: "600" },
  phone: { fontSize: 16, color: "gray" },
  callButton: { backgroundColor: "green", padding: 10, borderRadius: 50, justifyContent: "center", alignItems: "center" },
  addButton: { marginLeft: "auto", padding: 5 },

  // Modal Styles
  modalContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0, 0, 0, 0.5)" },
  modalContent: { width: 320, padding: 20, backgroundColor: "white", borderRadius: 10, alignItems: "center" },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  modalText: { fontSize: 16, marginVertical: 5, textAlign: "center", color: "#333" }, // **Added missing style**
  modalSubTitle: { fontSize: 16, fontWeight: "bold", marginVertical: 10 },

  input: { width: "100%", borderWidth: 1, borderRadius: 5, padding: 10, marginBottom: 10 },

  // Status Button Style
  statusButton: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#e0e0e0",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  }, // **Added missing style**

  saveButton: { backgroundColor: "blue", padding: 10, borderRadius: 8, alignItems: "center", width: "100%" },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  dateInput: {
    width: "100%",
    padding: 10,
    borderWidth: 1,
    borderRadius: 5,
    backgroundColor: "#fff",
    alignItems: "center",
    marginBottom: 10,
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },

});


export default ContactsScreen;

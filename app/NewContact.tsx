import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useUser } from "./UserContext";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/FontAwesome";


const NewContact = () => {
    const { user } = useUser();
    const navigation = useNavigation();
    const [contact, setContact] = useState({
        Name: "",
        City: "",
        State: "",
        MobileNumber: "",
        AddedBy: user?.username,
    });

    const handleChange = (key: string, value: string) => {
        setContact((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async () => {
        if (!contact.Name || !contact.City || !contact.State || !contact.MobileNumber) {
            Alert.alert("Error", "Please fill all fields");
            return;
        }
    
        try {
            const response = await fetch("https://lead-manage1-backend.onrender.com/contacts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(contact),
            });
    
            const data = await response.json();
    
            if (response.ok) {
                Alert.alert("Success", "Contact added successfully");
                setContact({ Name: "", City: "", State: "", MobileNumber: "", AddedBy: user?.username }); // Reset form
                console.log(data);
            } else {
                Alert.alert("Error", data.message || "Failed to add contact");
            }
        } catch (error) {
            Alert.alert("Error", "Something went wrong. Please try again.");
        }
    };
    
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-left" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.title}>New Contact</Text>
            
            </View>

            <TextInput style={styles.input} placeholder="Name" value={contact.Name} onChangeText={(text) => handleChange("Name", text)} />
            <TextInput style={styles.input} placeholder="City" value={contact.City} onChangeText={(text) => handleChange("City", text)} />
            <TextInput style={styles.input} placeholder="State" value={contact.State} onChangeText={(text) => handleChange("State", text)} />
            <TextInput style={styles.input} placeholder="Mobile Number" keyboardType="numeric" value={contact.MobileNumber} onChangeText={(text) => handleChange("MobileNumber", text)} />

            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                <Text style={styles.buttonText}>Submit</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#f8f8f8" },
    title: { fontSize: 24, fontWeight: "bold", marginLeft: 10 },
    input: { height: 40, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, marginBottom: 10, backgroundColor: "#fff" },
    button: { backgroundColor: "blue", padding: 12, borderRadius: 8, alignItems: "center" },
    buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
    header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },

});

export default NewContact;

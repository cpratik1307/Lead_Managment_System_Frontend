import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/FontAwesome";

const AssignTask = () => {

  const [employees, setEmployees] = useState<{ id: string; name: string }[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [taskDescription, setTaskDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    fetch("https://lead-manage1-backend.onrender.com/users")
      .then((response) => response.json())
      .then((data) => {
        const filteredEmployees = data.filter((user: any) => user.role === "employee").map((user: any) => ({
          id: user._id,
          name: user.username,
        }));
        setEmployees(filteredEmployees);
      })
      .catch((error) => console.error("Error fetching employees:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleAssignTask = async () => {
    if (!selectedEmployee || !taskDescription.trim()) {
      alert("Please select an employee and enter a task.");
      return;
    }

    const taskData = {
      username: selectedEmployee, // Using employee ID as username
      task_description: taskDescription,
    };

    try {
      const response = await fetch("https://lead-manage1-backend.onrender.com/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskData),
      });

      const result = await response.json();

      if (response.ok) {
        alert(`Task assigned to ${selectedEmployee}!`);
        setSelectedEmployee(null);
        setTaskDescription("");
        navigation.goBack();
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error("Error assigning task:", error);
      alert("Failed to assign task. Please try again.");
    }
  };


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Assign Task</Text>
      </View>

      <Text style={styles.label}>Select Employee:</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedEmployee}
            onValueChange={(itemValue) => setSelectedEmployee(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Select an employee" value={null} />
            {employees.map((emp) => (
              <Picker.Item key={emp.name} label={emp.name} value={emp.name} />
            ))}
          </Picker>
        </View>
      )}

      <Text style={styles.label}>Task Description:</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter task description"
        value={taskDescription}
        onChangeText={setTaskDescription}
      />

      <TouchableOpacity style={styles.button} onPress={handleAssignTask}>
        <Text style={styles.buttonText}>Assign Task</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold", marginLeft: 15 },
  label: { fontSize: 16, marginBottom: 5 },
  pickerContainer: { borderWidth: 1, borderColor: "#ccc", borderRadius: 5, marginBottom: 15 },
  picker: { height: 50, width: "100%" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 10, borderRadius: 5, marginBottom: 15 },
  button: { backgroundColor: "#007bff", padding: 15, borderRadius: 5, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});

export default AssignTask;

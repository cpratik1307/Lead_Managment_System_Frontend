import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, TextInput } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { useNavigation } from "@react-navigation/native";

interface CallLog {
  contactName: string;
  mobileNumber: string;
  employee: string;
  city: string;
  state: string;
  status: string;
  timestamp: string;
}

const API_URL = "https://lead-manage1-backend.onrender.com/status";

const CallLogsScreen = () => {
  const navigation = useNavigation();
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisible, setFilterVisible] = useState<boolean>(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Fetch data from API
  useEffect(() => {
    const fetchCallLogs = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error("Failed to fetch call logs");
        }
        const data: CallLog[] = await response.json();

        // Filter only today's calls
        const today = new Date().toISOString().split("T")[0];
        const filteredLogs = data.filter(log => log.timestamp.startsWith(today));
        
        setCallLogs(filteredLogs);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        Alert.alert("Error", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCallLogs();
  }, []);

  // Format timestamp to readable date and time
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const toggleFilter = (filter: string) => {
    setSelectedFilters(prevFilters => 
      prevFilters.includes(filter) 
        ? prevFilters.filter(f => f !== filter) 
        : [...prevFilters, filter]
    );
  };

  const toggleSortOrder = () => {
    setSortOrder(prevOrder => (prevOrder === 'asc' ? 'desc' : 'asc'));
  };

  const filteredLogs = callLogs
  .filter(log =>
    log.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.mobileNumber.includes(searchQuery)
  )
  .filter(log => selectedFilters.length === 0 || selectedFilters.includes(log.status));


  const sortedLogs = [...filteredLogs].sort((a, b) => 
    sortOrder === 'asc' 
      ? new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime() 
      : new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Today's Call Logs</Text>
      </View>

      {/* Search Bar & Sort/Filter Buttons */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search by name or number..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.sortButton} onPress={toggleSortOrder}>
          <Icon name="sort" size={20} color="white" />
          <Text style={styles.sortButtonText}>{sortOrder === 'asc' ? 'Asc' : 'Desc'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton} onPress={() => setFilterVisible(!filterVisible)}>
          <Icon name="filter" size={20} color="white" />
          <Text style={styles.filterButtonText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Dropdown */}
      {filterVisible && (
        <View style={styles.filterDropdown}>
          {["Followed Up", "Email Sent", "Call Not Received"].map(filter => (
            <TouchableOpacity key={filter} style={styles.filterOption} onPress={() => toggleFilter(filter)}>
              <Text style={{ color: selectedFilters.includes(filter) ? "blue" : "black" }}>{filter}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Loading Indicator */}
      {loading && <ActivityIndicator size="large" color="blue" />}

      {/* Error Message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Call Logs List */}
      <FlatList
        data={sortedLogs}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.contactName}>{item.contactName}</Text>
              <Text style={styles.mobileNumber}>{item.mobileNumber}</Text>
            </View>
            <View style={styles.rightSection}>
              <Text style={styles.status}>{item.status}</Text>
              <Text style={styles.timestamp}>{formatTimestamp(item.timestamp)}</Text>
            </View>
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
    backgroundColor: "#f8f8f8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginLeft: 10,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  searchBar: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: "gray",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "white",
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "blue",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginLeft: 10,
  },
  sortButtonText: {
    color: "white",
    fontSize: 14,
    marginLeft: 5,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "green",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginLeft: 10,
  },
  filterButtonText: {
    color: "white",
    fontSize: 14,
    marginLeft: 5,
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 10,
  },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contactName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  mobileNumber: {
    fontSize: 16,
    color: "gray",
  },
  rightSection: {
    alignItems: "flex-end",
  },
  status: {
    fontSize: 14,
    fontWeight: "bold",
    color: "blue",
  },
  timestamp: {
    fontSize: 12,
    color: "gray",
    marginTop: 5,
  },
  filterDropdown: {
    backgroundColor: "white",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 3,
  },
  filterOption: {
    paddingVertical: 8,
  },
});

export default CallLogsScreen;

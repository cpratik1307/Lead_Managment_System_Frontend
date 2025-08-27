import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Linking, Modal, Button, ActivityIndicator, TextInput } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

interface Contact {
  _id: string;
  Name: string;
  City: string;
  State: string;
  MobileNumber: string;
}

export default function ContactsList() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch('https://lead-mng-backend.onrender.com/contacts')
      .then((response) => response.json())
      .then((data: Contact[]) => {
        console.log("Fetched Contacts:", data);
        setContacts(data);
        setFilteredContacts(data);
      })
      .catch((error) => console.error("Error fetching contacts:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(contact =>
        contact.Name.toLowerCase().includes(query.toLowerCase()) ||
        contact.MobileNumber.includes(query)
      );
      setFilteredContacts(filtered);
    }
  };

  const makeCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`).catch((err) =>
      console.error("Failed to make call:", err)
    );
  };

  const openWhatsApp = (phoneNumber: string) => {
    Linking.openURL(`https://wa.me/${phoneNumber}`).catch((err) =>
      console.error("Failed to open WhatsApp:", err)
    );
  };

  const openModal = (contact: Contact) => {
    setSelectedContact(contact);
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Contacts List</Text>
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
            <TouchableOpacity onPress={() => openModal(item)} style={styles.item}>
              <View style={styles.info}>
                <Text style={styles.name}>{item.Name}</Text>
                <Text style={styles.phone}>{item.MobileNumber}</Text>
              </View>
              <TouchableOpacity onPress={() => makeCall(item.MobileNumber)} style={styles.callButton}>
                <FontAwesome name="phone" size={24} color="white" />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal for Contact Details */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {selectedContact && (
              <>
                <Text style={styles.modalTitle}>{selectedContact.Name}</Text>
                <Text style={styles.modalText}>City: {selectedContact.City}</Text>
                <Text style={styles.modalText}>State: {selectedContact.State}</Text>
                <Text style={styles.modalText}>Mobile: {selectedContact.MobileNumber}</Text>
                <Button title="Send WhatsApp Message" onPress={() => openWhatsApp(selectedContact.MobileNumber)} />
                <Button title="Close" onPress={() => setModalVisible(false)} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f8f8' },
  heading: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  searchBar: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  loader: { marginTop: 20 },
  item: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 10, 
    borderBottomWidth: 1, 
    borderBottomColor: '#ddd',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
  },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: '600' },
  phone: { fontSize: 16, color: 'gray' },
  callButton: { 
    backgroundColor: 'green', 
    padding: 10, 
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: 300,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  modalText: { fontSize: 18, marginBottom: 5 },
});



import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, Modal, Linking, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from 'react-native-vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { auth, db } from '../config/firebase'; 
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const SupportModal = ({ visible, onClose }) => {
  const openWhatsApp = () => {
    const phoneNumber = '+2348107181148'; 
    const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent('Hello, I need help with the FynZo app.')}`;
    Linking.openURL(url).catch(() => alert('WhatsApp not installed'));
    onClose();
  };

  const openEmail = () => {
    Linking.openURL('mailto:obiagbasigreat@gmail.com?subject=FynZo Support Inquiry');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Customer Care</Text>

          <TouchableOpacity style={styles.optionContainer} onPress={openWhatsApp}>
            <Text style={styles.optionText}>Chat on WhatsApp</Text>
            <Icon name="logo-whatsapp" size={24} color="#25D366" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionContainer} onPress={openEmail}>
            <Text style={styles.optionText}>Send an Email</Text>
            <Icon name="mail-outline" size={24} color="#4B0082" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const SettingsScreen = ({ navigation }) => {
  const [isSupportVisible, setIsSupportVisible] = useState(false);
  const [userName, setUserName] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const currentUser = auth.currentUser;

  // Fetch userName and image from the 'users' collection on mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!currentUser) {
        setLoadingProfile(false);
        return;
      }

      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnapshot = await getDoc(userDocRef);

        if (userDocSnapshot.exists()) {
          const data = userDocSnapshot.data();
          setUserName(data.userName || currentUser.displayName || 'User');
          setProfileImage(data.image || data.photoURL || null);
        } else {
          setUserName(currentUser.displayName || 'User');
          setProfileImage(currentUser.photoURL || null);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchUserProfile();
  }, [currentUser]);

  // Function to extract initials for fallback avatar
  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  // Function to pick image from phone gallery and save to Firestore
  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert("Permission Denied", "Permission to access camera roll is required!");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      const selectedUri = pickerResult.assets[0].uri;
      setProfileImage(selectedUri);

      // Save the chosen image URI to the users collection in Firestore
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          await updateDoc(userDocRef, {
            image: selectedUri
          });
        } catch (error) {
          console.error("Error updating profile image in Firestore:", error);
          Alert.alert("Error", "Could not save profile image to database.");
        }
      }
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigation.replace('Login');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="chevron-back-outline" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Setting</Text>
        </View>

        {/* Profile Section */}
        <View style={styles.profileContainer}>
          <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8}>
            {loadingProfile ? (
              <View style={styles.initialsContainer}>
                <ActivityIndicator size="small" color="#fff" />
              </View>
            ) : profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.initialsContainer}>
                <Text style={styles.initialsText}>{getInitials(userName)}</Text>
              </View>
            )}
          </TouchableOpacity>
          <Text style={styles.userName}>{userName}</Text>
        </View>

        {/* Settings Options */}
        <TouchableOpacity
          style={styles.itemContainer}
          onPress={() => navigation.navigate('ChangePassword')}
        >
          <Text style={styles.itemText}>Password</Text>
          <Icon name="chevron-forward-outline" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemContainer}
          onPress={() => navigation.navigate('AppInfo')} 
        >
          <Text style={styles.itemText}>App Information</Text>
          <Icon name="chevron-forward-outline" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemContainer}
          onPress={() => setIsSupportVisible(true)}
        >
          <View style={styles.itemLabelContainer}>
            <Text style={styles.itemText}>Customer Care</Text>
          </View>
          <Icon name="chevron-forward-outline" size={20} color="#ccc" />
        </TouchableOpacity>

        {/* Log Out Option */}
        <TouchableOpacity
          style={styles.itemContainer}
          onPress={handleLogout}
        >
          <Text style={[styles.itemText, { color: '#ff4757', fontWeight: '600' }]}>Log Out</Text>
          <Icon name="log-out-outline" size={20} color="#ff4757" />
        </TouchableOpacity>

        {/* Support Modal */}
        <SupportModal visible={isSupportVisible} onClose={() => setIsSupportVisible(false)} />

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  scrollContent: {
    paddingBottom: 20
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 65,
    paddingBottom: 20
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 10
  },
  profileContainer: {
    alignItems: 'center',
    marginVertical: 30
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ddd'
  },
  initialsContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4B0082',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  userName: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '600',
    color: '#4B0082'
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  itemText: {
    fontSize: 16
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingVertical: 20,
    paddingHorizontal: 20,
    maxHeight: '80%',
  },
  optionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  optionText: {
    fontSize: 18,
    color: '#333',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 10,
  },
  cancelButton: {
    marginTop: 25,
    paddingVertical: 18,
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 15,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff4757',
  },
});

export default SettingsScreen;
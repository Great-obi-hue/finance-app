import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/ThemeContext';

// Firebase / Firestore imports
import { auth, db } from '../config/firebase';
import { collection, getDocs, getDoc, query, where, orderBy, limit, updateDoc, doc, serverTimestamp } from 'firebase/firestore';

const MobileConfirmScreen = ({ route, navigation }) => {
  const { theme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [transactionId, setTransactionId] = useState(null);

  const [accountValue, setAccountValue] = useState(null);
  const [toValue, setToValue] = useState('');
  const [amountValue, setAmountValue] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Fetch the latest transaction for the current user from the 'transactions' collection
  useEffect(() => {
    const fetchLatestTransaction = async () => {
      const currentUser = auth.currentUser;

      try {
        if (currentUser) {
          const q = query(
            collection(db, 'transactions'),
            where('userId', '==', currentUser.uid),
            orderBy('createdAt', 'desc'),
            limit(1)
          );
          const querySnapshot = await getDocs(q);

          if (!querySnapshot.empty) {
            const docSnap = querySnapshot.docs[0];
            const data = docSnap.data();

            setTransactionId(docSnap.id);
            setAccountValue({
              type: data.cardType,
              cardNumber: data.cardNumber,
            }); setToValue(data.phoneNumber || '');
            setAmountValue(data.amount ? String(data.amount) : '');
          } else {
            fallbackToParams();
          }
        } else {
          fallbackToParams();
        }
      } catch (error) {
        console.error("Error reading from transactions collection:", error);
        fallbackToParams();
      } finally {
        setLoading(false);
      }
    };

    const fallbackToParams = () => {
      const { account = null, recipient = '', initialAmount = '' } = route?.params || {};

      setAccountValue(account);
      setToValue(recipient);
      setAmountValue(initialAmount);
    };

    fetchLatestTransaction();
  }, [route?.params]);

  // Update the latest transaction record in the collection with any edited inputs before confirming
  const handleConfirm = async () => {
    if (isUpdating) return;

    setIsUpdating(true);

    try {

      const currentUser = auth.currentUser;

      if (!currentUser) {
        Alert.alert("Error", "User not logged in");
        return;
      }

      const accountRef = doc(
        db,
        "accounts",
        currentUser.uid
      );

      const accountSnap = await getDoc(accountRef);

      if (!accountSnap.exists()) {
        Alert.alert("Error", "Account not found");
        return;
      }

      const accountData = accountSnap.data();


      if (!accountValue) {
        Alert.alert("Error", "No payment card selected");
        return;
      }
      const cardType = accountValue.type;
      // visa or master

      const currentBalance =
        accountData[cardType]?.balance || 0;
      const rechargeAmount =
        Number(amountValue);

      if (currentBalance < rechargeAmount) {
        Alert.alert(
          "Insufficient balance",
          "Your card does not have enough funds."
        );
        return;
      }
      await updateDoc(accountRef, {

        [`${cardType}.balance`]:
          currentBalance - rechargeAmount

      });

      if (transactionId) {

        const transactionRef = doc(
          db,
          "transactions",
          transactionId
        );
        await updateDoc(transactionRef, {

          cardNumber: accountValue.cardNumber,
          cardType: accountValue.type,
          accountUsed: `${accountValue.type.toUpperCase()} •••• ${accountValue.cardNumber.slice(-4)}`,
          phoneNumber: toValue,
          amount: rechargeAmount,
          status: "successful",
          updatedAt: serverTimestamp(),

        });

      }
      navigation.navigate(
        'MobileSuccessful',
        {
          account: accountValue,
          recipient: toValue,
          amount: amountValue,
        }
      );
    } catch (error) {

      console.log(error);

      Alert.alert(
        "Error",
        "Payment failed."
      );
    } finally {

      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <View style={[styles.container, styles.centerLoader, { backgroundColor: theme.background }]}>
          <ActivityIndicator size="large" color="#4c669f" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Confirm</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.subtitleText, { color: '#9CA3AF' }]}>Confirm transaction information</Text>

          {/* From Field (Read-only / Selected Account Number) */}
          <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 10 }]}>From</Text>
          <TextInput
            style={[styles.input, styles.readOnlyInput, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            value={
              accountValue
                ? `${accountValue.type.toUpperCase()} •••• ${accountValue.cardNumber.slice(-4)}`
                : ''
            } editable={false}
          />

          {/* To Field (Editable & synced with collection) */}
          <Text style={[styles.sectionLabel, { color: theme.text }]}>To</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            value={toValue}
            onChangeText={setToValue}
            keyboardType="phone-pad"
            placeholder="Recipient number"
            placeholderTextColor="#9CA3AF"
          />

          {/* Amount Field (Editable & synced with collection) */}
          <Text style={[styles.sectionLabel, { color: theme.text }]}>Amount</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            value={amountValue}
            onChangeText={setAmountValue}
            keyboardType="numeric"
            placeholder="Enter amount"
            placeholderTextColor="#9CA3AF"
          />

          {/* Confirm Button */}
          <TouchableOpacity disabled={isUpdating} onPress={handleConfirm} style={styles.buttonWrapper}>
            <LinearGradient
              colors={theme.gradientColors}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.confirmButton}
            >
              {isUpdating ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmTextActive}>Confirm</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  centerLoader: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 70,
    paddingBottom: 30,
  },
  backButton: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitleText: {
    fontSize: 13,
    marginBottom: 10,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 40,
  },
  sectionLabel: {
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    marginBottom: 20,
  },
  readOnlyInput: {
    opacity: 0.8,
  },
  buttonWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 20,
  },
  confirmButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  confirmTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MobileConfirmScreen;
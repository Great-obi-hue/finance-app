import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import dayjs from 'dayjs';
import { useTheme } from '../components/ThemeContext';
import { auth, db } from '../config/firebase';
import {
  collection,
  addDoc,
  getDoc,
  doc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';


const TAX_RATE = 0.1; // 10%

export default function ElectricityBillingConfirmScreen({ route, navigation }) {
  const { theme } = useTheme();

  const params = route?.params || {};
  const rawCompany = params.company;
  const { meterNumber = 'N/A', amount = 0 } = params;

  // Handle company whether passed as string or object
  const company = typeof rawCompany === 'object' && rawCompany !== null
    ? (rawCompany.name || rawCompany.companyName || 'Electric Company')
    : (rawCompany || 'Electric Company');

  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingCards, setFetchingCards] = useState(true);

  const tax = Number(amount) * TAX_RATE;
  const total = Number(amount) + tax;
  const paymentDate = dayjs().format('DD/MM/YYYY');

  // Fetch cards/accounts from subcollections ('visa', 'master') under accounts -> {userId}
  useEffect(() => {
    const fetchUserCards = async () => {

      const currentUser = auth.currentUser;

      if (!currentUser) {
        setFetchingCards(false);
        return;
      }

      try {

        const accountRef = doc(
          db,
          "accounts",
          currentUser.uid
        );

        const accountSnap = await getDoc(accountRef);

        const fetchedCards = [];

        if (accountSnap.exists()) {

          const accountData = accountSnap.data();

          if (accountData.visa?.cardNumber) {

            fetchedCards.push({
              id: "visa",
              cardType: "visa",
              cardNumber: accountData.visa.cardNumber,
              balance: accountData.visa.balance || 0,
              label: `VISA •••• ${accountData.visa.cardNumber.slice(-4)}`
            });

          }
          if (accountData.master?.cardNumber) {

            fetchedCards.push({
              id: "master",
              cardType: "master",
              cardNumber: accountData.master.cardNumber,
              balance: accountData.master.balance || 0,
              label: `MASTERCARD •••• ${accountData.master.cardNumber.slice(-4)}`
            });

          }

        }

        console.log("ELECTRICITY CARDS:", fetchedCards);

        setCards(fetchedCards);

        if (fetchedCards.length > 0) {
          setSelectedCard(fetchedCards[0]);
        }

      } catch (error) {

        console.log(
          "Error fetching electricity cards:",
          error
        );

        Alert.alert(
          "Error",
          "Failed to load payment cards."
        );

      } finally {

        setFetchingCards(false);

      }

    };
    fetchUserCards();

  }, []);

  const handlePay = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      Alert.alert('Error', 'No authenticated user found. Please log in again.');
      return;
    }

    if (!selectedCard) {
      Alert.alert('Error', 'Please select a payment card or account.');
      return;
    }

    setLoading(true);

    try {

      // Get current account balance
      const accountRef = doc(
        db,
        "accounts",
        currentUser.uid
      );

      const accountSnap = await getDoc(accountRef);

      if (!accountSnap.exists()) {
        throw new Error("Account not found");
      }


      const accountData = accountSnap.data();

      const selectedType = selectedCard.cardType; // visa or master


      const currentBalance = Number(
        accountData[selectedType]?.balance || 0
      );


      if (currentBalance < total) {

        Alert.alert(
          "Insufficient Balance",
          "Your card balance is not enough for this payment."
        );

        setLoading(false);
        return;
      }


      // Deduct money from selected card
      const newBalance = currentBalance - total;


      await updateDoc(accountRef, {
        [`${selectedType}.balance`]: newBalance,
      });


      // Save transaction
      const transactionData = {
        userId: currentUser.uid,
        company,
        meterNumber,
        amount: Number(amount),
        tax,
        total,
        accountUsed: selectedCard.label,
        cardType: selectedCard.cardType,
        cardNumber: selectedCard.cardNumber,
        type: 'electricBill',
        status: 'successful',
        createdAt: serverTimestamp(),
      };


      await addDoc(
        collection(db, 'transactions'),
        transactionData
      );


      setLoading(false);


      navigation.navigate('ElectricityBillingSuccessful', {
        company,
        meterNumber,
        amount,
        tax,
        total,
      });


    } catch (error) {

      setLoading(false);

      console.error(
        "Electricity payment error:",
        error
      );


      try {

        await addDoc(collection(db, 'transactions'), {
          userId: currentUser.uid,
          company,
          meterNumber,
          amount: Number(amount),
          tax,
          total,
          accountUsed: selectedCard ? selectedCard.label : 'N/A',
          type: 'electricBill',
          status: 'failed',
          createdAt: serverTimestamp(),
        });

      } catch (err) {

        console.error(
          "Failed transaction logging error:",
          err
        );

      }


      Alert.alert(
        'Payment Failed',
        error.message || 'An error occurred while processing your payment.'
      );
    }
  };

  const canSelectCard = cards.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color="#1A1A2E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Electric bill</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>All the Bills</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Company name</Text>
            <Text style={styles.rowValue}>{company}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Meter number</Text>
            <Text style={styles.rowValue}>{meterNumber}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Amount</Text>
            <Text style={[styles.rowValueBlue, { color: theme.primaryColor }]}>₦{Number(amount).toLocaleString()}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Date</Text>
            <Text style={styles.rowValue}>{paymentDate}</Text>
          </View>

          <View style={styles.dashedLine} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Tax</Text>
            <Text style={[styles.rowValueBlue, { color: theme.primaryColor }]}>₦{tax.toLocaleString()}</Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalValue}>₦{total.toLocaleString()}</Text>
          </View>
        </View>

        {/* Account / Card dropdown */}
        <TouchableOpacity
          style={styles.dropdown}
          activeOpacity={canSelectCard ? 0.7 : 1}
          onPress={() => {
            if (canSelectCard) {
              setDropdownOpen(true);
            }
          }}
        >
          {fetchingCards ? (
            <ActivityIndicator size="small" color="#1A1A2E" />
          ) : (
            <Text style={styles.dropdownText}>
              {selectedCard ? selectedCard.label : 'No cards available'}
            </Text>
          )}
          {canSelectCard && <Feather name="chevron-down" size={20} color="#9A9AA5" />}
        </TouchableOpacity>

        {/* Pay the bill button */}
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={loading || fetchingCards || !selectedCard}
          onPress={handlePay}
        >
          <LinearGradient
            colors={theme.gradientColors}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={[styles.payButton, (!selectedCard || fetchingCards) && { opacity: 0.6 }]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.payButtonText}>Pay the bill</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Card selection modal */}
      {canSelectCard && (
        <Modal
          visible={dropdownOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDropdownOpen(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setDropdownOpen(false)}
          >
            <View style={styles.modalContent}>
              <FlatList
                data={cards}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => {
                      setSelectedCard(item);
                      setDropdownOpen(false);
                    }}
                  >
                    <Text style={styles.modalItemText}>{item.label}</Text>
                  </TouchableOpacity>
                )}
                ItemSeparatorComponent={() => <View style={styles.modalSeparator} />}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
    marginLeft: 12,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  rowLabel: {
    fontSize: 13,
    color: '#9A9AA5',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  rowValueBlue: {
    fontSize: 14,
    fontWeight: '700',
  },
  dashedLine: {
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#E4E4EC',
    marginBottom: 14,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#EF4444',
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4E4EC',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginTop: 20,
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  payButton: {
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 8,
    maxHeight: 260,
  },
  modalItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalItemText: {
    fontSize: 15,
    color: '#1A1A2E',
  },
  modalSeparator: {
    height: 1,
    backgroundColor: '#F0F0F5',
    marginHorizontal: 20,
  },
});
import React, { useState, useEffect } from "react";
import {
    doc,
    getDoc,
    runTransaction,
    addDoc,
    collection,
    serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../config/firebase";
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    Image,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { fetchAccountData } from "../services/financeService";




export default function TransferDetailsScreen() {

    const navigation = useNavigation();
    const route = useRoute();

    const recipient = route?.params?.recipient ?? null;

    const [account, setAccount] = useState({
        visa: null,
        master: null,
    });


    const [cards, setCards] = useState([]);
    const [selectedCard, setSelectedCard] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const [sending, setSending] = useState(false);


    useEffect(() => {
        const loadAccount = async () => {
            const data = await fetchAccountData();

            setAccount(data);

            const availableCards = [];

            if (data.visa) {
                availableCards.push({
                    type: "visa",
                    ...data.visa,
                });
            }

            if (data.master) {
                availableCards.push({
                    type: "master",
                    ...data.master,
                });
            }

            setCards(availableCards);

            if (availableCards.length > 0) {
                setSelectedCard(availableCards[0]);
            }
        };

        loadAccount();
    }, []);


    // Fallback recipient info if no data is passed yet
    const targetRecipient = {
        name: recipient?.name || 'Jane Cooper',
        cardNumber: recipient?.cardNumber || '3246 •••• •••• 3422',
        avatar: recipient?.avatar || null,
    };

    const [amount, setAmount] = useState('320.00');

    const handleSend = async () => {
        if (!selectedCard) {
            alert("Please select a card.");
            return;
        }

        const transferAmount = Number(amount);

        if (!transferAmount || transferAmount <= 0) {
            alert("Enter a valid amount.");
            return;
        }

        const currentUser = auth.currentUser;

        if (!currentUser) {
            alert("Please login again.");
            return;
        }

        if (!recipient?.uid) {
            alert("Recipient not found.");
            return;
        }

        setSending(true);

        try {
            const senderUid = currentUser.uid;

            const senderRef = doc(db, "accounts", senderUid);

            const recipientRef = doc(
                db,
                "accounts",
                recipient.uid
            );

            const cardType = selectedCard.type;

            // Secure balance update
            await runTransaction(db, async (transaction) => {

                const senderSnap = await transaction.get(senderRef);
                const recipientSnap = await transaction.get(recipientRef);

                if (!senderSnap.exists()) {
                    throw new Error("Sender account not found.");
                }

                if (!recipientSnap.exists()) {
                    throw new Error("Recipient account not found.");
                }

                const senderAccount = senderSnap.data();
                const recipientAccount = recipientSnap.data();

                if (!senderAccount[cardType]) {
                    throw new Error(
                        `Sender does not have a ${cardType} card.`
                    );
                }

                if (!recipientAccount[cardType]) {
                    throw new Error(
                        `Recipient does not have a ${cardType} card.`
                    );
                }

                if (
                    senderAccount[cardType].balance < transferAmount
                ) {
                    throw new Error("Insufficient balance.");
                }

                // Deduct from sender
                senderAccount[cardType].balance -= transferAmount;

                // Credit recipient
                recipientAccount[cardType].balance += transferAmount;

                transaction.update(senderRef, {
                    [cardType]: senderAccount[cardType],
                });

                transaction.update(recipientRef, {
                    [cardType]: recipientAccount[cardType],
                });
            });

            // Save transaction history
            const transactionRef = await addDoc(
                collection(db, "transactions"),
                {
                    senderUid,
                    recipientUid: recipient.uid,
                    recipientName: targetRecipient.name,
                    amount: transferAmount,
                    type: "withdrawal",

                    paymentMethod: {
                        cardType: selectedCard.type,
                        cardLast4: selectedCard.cardNumber.slice(-4),
                    },

                    createdAt: serverTimestamp(),
                    status: "Successful",
                }
            );

            setSending(false);

            alert("Transfer successful.");

            const transactionId = transactionRef.id;
            const transactionDate = new Date().toLocaleString();

            navigation.navigate("TransferSuccess", {
                amount: transferAmount,
                recipientName: targetRecipient.name,
                transactionId: transactionId,
                transactionDate: transactionDate,
                cardType: selectedCard.type,
                cardLast4: selectedCard.cardNumber.slice(-4),
            });
        } catch (error) {

            console.log("Transfer error:", error);

            setSending(false);

            alert(error.message || "Transfer failed.");
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons
                        name="chevron-back"
                        size={28}
                        color="#000" />
                </TouchableOpacity>

                <Text style={styles.title}>
                    Transfer money to
                </Text>
            </View>

            {/* Recipient Profile */}
            <View style={styles.profileSection}>
                {targetRecipient.avatar ? (
                    <Image source={{ uri: targetRecipient.avatar }} style={styles.avatar} />
                ) : (
                    <View style={[styles.avatar, styles.avatarPlaceholder]}>
                        <Text style={styles.avatarInitials}>
                            {targetRecipient.name ? targetRecipient.name.charAt(0).toUpperCase() : '?'}
                        </Text>
                    </View>
                )}
                <Text style={styles.recipientName}>{targetRecipient.name}</Text>
                <Text style={styles.recipientCard}>{targetRecipient.cardNumber}</Text>
            </View>

            {/* Amount Input */}
            <View style={styles.amountSection}>
                <View style={styles.amountRow}>
                    <Text style={styles.currencySymbol}>$</Text>
                    <TextInput
                        style={styles.amountInput}
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="decimal-pad"
                        placeholder="0.00"
                        placeholderTextColor="#94A3B8"
                    />
                </View>
                <Text style={styles.feeText}>No fee</Text>
            </View>

            {/* Select Account Selector */}
            <View style={styles.accountSection}>
                <Text style={styles.accountLabel}>Select your account</Text>

                {/* Selected Card */}
                <TouchableOpacity
                    style={styles.accountCard}
                    activeOpacity={0.8}
                    onPress={() => setShowDropdown(!showDropdown)}
                >

                    {selectedCard?.type === "master" ? (
                        <View style={styles.accountLeft}>
                            <View style={styles.mcBadge}>
                                <View style={[styles.mcCircle, { backgroundColor: "#EB001B" }]} />
                                <View style={[styles.mcCircle, { backgroundColor: "#F79E1B", marginLeft: -10 }]} />
                            </View>

                            <View style={styles.accountDetails}>
                                <Text style={styles.accountCardNumber}>
                                    {account.master
                                        ? "•••• " + account.master.cardNumber.slice(-4)
                                        : "----"}
                                </Text>
                                <Text style={styles.accountBalance}>
                                    Balance: ₦
                                    {account.master
                                        ? account.master.balance.toLocaleString()
                                        : "0"}
                                </Text>                            </View>
                        </View>

                    ) : (

                        <View style={styles.accountLeft}>
                            <Text style={styles.visaText}>VISA</Text>

                            <View style={styles.accountDetails}>
                                <Text style={styles.accountCardNumber}>
                                    {account.visa
                                        ? "•••• " + account.visa.cardNumber.slice(-4)
                                        : "----"}
                                </Text>

                                <Text style={styles.accountBalance}>
                                    Balance: ₦
                                    {account.visa
                                        ? account.visa.balance.toLocaleString()
                                        : "0"}
                                </Text>
                            </View>
                        </View>

                    )}

                    <Feather
                        name={showDropdown ? "chevron-up" : "chevron-down"}
                        size={20}
                        color="#64748B"
                    />

                </TouchableOpacity>

                {/* Dropdown */}
                {showDropdown &&
                    cards
                        .filter(card => card.type !== selectedCard?.type)
                        .map(card => (
                            <TouchableOpacity
                                key={card.type}
                                style={[styles.accountCard, { marginTop: 10 }]}
                                onPress={() => {
                                    setSelectedCard(card);
                                    setShowDropdown(false);
                                }}
                            >

                                <View style={styles.accountLeft}>

                                    {card.type === "master" ? (
                                        <View style={styles.mcBadge}>
                                            <View
                                                style={[
                                                    styles.mcCircle,
                                                    { backgroundColor: "#EB001B" }
                                                ]}
                                            />

                                            <View
                                                style={[
                                                    styles.mcCircle,
                                                    {
                                                        backgroundColor: "#F79E1B",
                                                        marginLeft: -10,
                                                    },
                                                ]}
                                            />
                                        </View>
                                    ) : (
                                        <Text style={styles.visaText}>VISA</Text>
                                    )}

                                    <View style={styles.accountDetails}>
                                        <Text style={styles.accountCardNumber}>
                                            •••• {card.cardNumber?.slice(-4)}
                                        </Text>

                                        <Text style={styles.accountBalance}>
                                            Balance: ₦{card.balance?.toLocaleString()}
                                        </Text>
                                    </View>

                                </View>

                            </TouchableOpacity>
                        ))}

            </View>

            {/* Send Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.sendButton}
                    activeOpacity={0.8}
                    onPress={handleSend}
                    disabled={sending}>
                    <LinearGradient
                        colors={['#4c669f', '#2563EB']}
                        start={{ x: 0, y: 1 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.actionButton}
                    >
                        <Text style={styles.sendButtonText}>
                            {sending ? "Sending..." : "Send"}
                        </Text>
                    </LinearGradient>

                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 65,
        paddingBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#000",
        marginLeft: 10,
    },
    profileSection: {
        alignItems: 'center',
        marginTop: 20,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        marginBottom: 12,
    },
    avatarPlaceholder: {
        backgroundColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarInitials: {
        fontSize: 28,
        fontWeight: '600',
        color: '#64748B',
    },
    recipientName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4,
    },
    recipientCard: {
        fontSize: 13,
        color: '#94A3B8',
        letterSpacing: 0.5,
    },
    amountSection: {
        alignItems: 'center',
        marginVertical: 32,
    },
    amountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    currencySymbol: {
        fontSize: 32,
        fontWeight: '700',
        color: '#0F172A',
        marginRight: 6,
    },
    amountInput: {
        fontSize: 32,
        fontWeight: '700',
        color: '#0F172A',
        minWidth: 100,
    },
    feeText: {
        fontSize: 13,
        color: '#94A3B8',
        marginTop: 6,
    },
    accountSection: {
        paddingHorizontal: 20,
    },
    accountLabel: {
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
        marginBottom: 12,
    },
    accountCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
    },
    accountLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    mcBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    mcCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
    },
    accountDetails: {
        justifyContent: 'center',
    },
    accountCardNumber: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
        marginLeft: 10,

    },
    accountBalance: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 10,
        marginLeft: 10,
    },
    footer: {
        position: 'absolute',
        bottom: 90,
        left: 20,
        right: 20,
    },
    sendButton: {
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
    },
    sendButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    visaBadge: {
        width: 40,
        alignItems: "center",
        justifyContent: "center",
    },

    visaText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1A1F71",
    },
    actionButton: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
});
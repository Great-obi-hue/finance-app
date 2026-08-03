import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    StatusBar,
    Modal,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import TransferSuccessImage from "../../assets/images/transferSuccess.svg";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from "@react-navigation/native";

export default function TransferSuccessScreen() {

    const navigation = useNavigation();
    const route = useRoute();

    const {
        amount = 0,
        recipientName = "Unknown",
        transactionId = "",
        transactionDate = "",
        cardType = "",
        cardLast4 = "",
    } = route.params || {};

    const [receiptVisible, setReceiptVisible] = useState(false);


    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Success Content */}
            <View style={styles.content}>

                {/* Animated/Celebration Checkmark Icon */}
                <View style={styles.iconContainer}>
                    <TransferSuccessImage style={styles.successImage} />
                </View>

                {/* Success Message */}
                <Text style={styles.successText}>
                    ₦{Number(amount).toFixed(2)} has been{'\n'}sent to {recipientName}!
                </Text>

                {/* View Receipt Link */}
                <TouchableOpacity
                    style={styles.receiptButton}
                    onPress={() => setReceiptVisible(true)}
                >
                    <Text style={styles.receiptButtonText}>View receipt</Text>
                </TouchableOpacity>

                {/* Close Button */}
                <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() =>
                        navigation.navigate("Tabs", {
                            screen: "Home",
                        })
                    }
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={['#4c669f', '#2563EB']}
                        start={{ x: 0, y: 1 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.actionButton}
                    >
                        <Text style={styles.closeButtonText}>Close</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            {/* Receipt Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={receiptVisible}
                onRequestClose={() => setReceiptVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Transaction Receipt</Text>
                            <TouchableOpacity onPress={() => setReceiptVisible(false)}>
                                <Feather name="x" size={24} color="#0F172A" />
                            </TouchableOpacity>
                        </View>

                        {/* Receipt Card Body */}
                        <View style={styles.receiptCard}>
                            <MaterialCommunityIcons name="check-decagram" size={48} color="#3721e0" style={{ alignSelf: 'center', marginBottom: 8 }} />
                            <Text style={styles.receiptAmount}>
                                ₦{Number(amount).toFixed(2)}
                            </Text>
                            <Text style={styles.receiptStatus}>Completed</Text>

                            <View style={styles.divider} />

                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>Recipient</Text>
                                <Text style={styles.receiptValue}>{recipientName}</Text>
                            </View>

                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>Transaction ID</Text>
                                <Text style={styles.receiptValue}>{transactionId}</Text>
                            </View>

                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>Date & Time</Text>
                                <Text style={styles.receiptValue}>{transactionDate}</Text>
                            </View>

                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>Payment Method</Text>
                                <Text style={styles.receiptValue}>
                                    {cardType === "visa" ? "Visa" : "Mastercard"} (•••• ₦{cardLast4})
                                </Text>
                            </View>

                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>Transfer Fee</Text>
                                <Text style={styles.receiptValue}>₦0.00</Text>
                            </View>
                        </View>

                        {/* Done Button in Modal */}
                        <TouchableOpacity
                            style={styles.modalCloseButton}
                            onPress={() => setReceiptVisible(false)}
                        >
                            <LinearGradient
                                colors={['#4c669f', '#2563EB']}
                                start={{ x: 0, y: 1 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.actionButton}
                            >
                                <Text style={styles.modalCloseButtonText}>Done</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingBottom: 75,
    },
    iconContainer: {
        marginBottom: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    successImage: {
        width: 90,
        height: 80,
    },
    successText: {
        fontSize: 24,
        fontWeight: '700',
        color: '#0F172A',
        textAlign: 'center',
        lineHeight: 32,
        marginBottom: 40,
    },
    receiptButton: {
        marginBottom: 20,
        paddingVertical: 10,
    },
    receiptButtonText: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,

    },
    closeButton: {
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
    },
    actionButton: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    closeButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },

    /* Modal Styles */
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    receiptCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
    },
    receiptAmount: {
        fontSize: 28,
        fontWeight: '700',
        color: '#0F172A',
        textAlign: 'center',
    },
    receiptStatus: {
        fontSize: 13,
        color: '#10B981',
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 4,
    },
    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 16,
    },
    receiptRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    receiptLabel: {
        fontSize: 14,
        color: '#64748B',
    },
    receiptValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0F172A',
    },
    modalCloseButton: {
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
    },
    modalCloseButtonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
    },
    actionButton: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
});
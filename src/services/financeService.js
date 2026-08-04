import {
    collection,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    where,
} from "firebase/firestore";
import { auth, db } from "../config/firebase";

// Fallback mock data used whenever Firestore returns 0 items or loses network

export const searchTransferUsers = async (searchText) => {
    try {
        if (!searchText) {
            return [];
        }

        const results = [];

        // Search users collection
        const usersRef = collection(db, "users");

        const usernameQuery = query(
            usersRef,
            where("username", "==", searchText)
        );

        const phoneQuery = query(
            usersRef,
            where("phoneNumber", "==", searchText)
        );


        const usernameSnapshot = await getDocs(usernameQuery);
        const phoneSnapshot = await getDocs(phoneQuery);


        usernameSnapshot.forEach((docSnap) => {
            results.push({
                id: docSnap.id,
                name: docSnap.data().username,
                phone: docSnap.data().phoneNumber,
            });
        });


        phoneSnapshot.forEach((docSnap) => {

            // prevent duplicates
            if (!results.some(user => user.id === docSnap.id)) {
                results.push({
                    id: docSnap.id,
                    name: docSnap.data().username,
                    phone: docSnap.data().phoneNumber,
                });
            }

        });


        // Search accounts collection for card number
        const accountsRef = collection(db, "accounts");

        const accountsSnapshot = await getDocs(accountsRef);


        accountsSnapshot.forEach((docSnap) => {

            const account = docSnap.data();

            const visaCard = account.visa?.cardNumber;
            const masterCard = account.master?.cardNumber;


            if (
                visaCard === searchText ||
                masterCard === searchText
            ) {

                results.push({
                    id: docSnap.id,
                    name:
                        account.visa?.fullName ||
                        account.master?.fullName,

                    cardNumber:
                        visaCard ||
                        masterCard,

                });

            }

        });


        return results;


    } catch (error) {

        console.log(
            "Error searching transfer users:",
            error
        );

        return [];

    }
};
const FALLBACK_TRANSACTIONS = [
    {
        id: "1",
        type: "waterBill",
        amount: "- ₦280.00",
        title: "Water Bill",
        status: "Successful",
        isExpense: true,
        icon: "water-outline",
        iconBg: "#5B72FF",
        createdAt: new Date().toISOString(),
    },
    {
        id: "2",
        type: "salary",
        amount: "+ ₦3,500.00",
        title: "Salary",
        status: "Successful",
        isExpense: false,
        icon: "wallet-outline",
        iconBg: "#FF4267",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: "3",
        type: "grocery",
        amount: "- ₦120.50",
        title: "Grocery",
        status: "Successful",
        isExpense: true,
        icon: "cart-outline",
        iconBg: "#FFB703",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
        id: "4",
        type: "electricBill",
        amount: "- ₦480.50",
        title: "Electric Bill",
        status: "Successful",
        isExpense: true,
        icon: "power",
        iconBg: "#0890FE",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
        id: "5",
        type: "internetBill",
        amount: "- ₦100.00",
        title: "Internet Bill",
        status: "Successful",
        isExpense: true,
        icon: "wifi-outline",
        iconBg: "#2EC4B6",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: "txn_001",
        type: "withdrawal",
        recipientName: "Jane Cooper",
        recipientAccount: "••••2236",
        amount: "- ₦320.00",
        title: "Withdrawal",
        status: "Successful",
        isExpense: true,
        icon: "swap-horizontal",
        iconBg: "#2563EB",
        createdAt: new Date().toISOString(),
    },
    {
        id: "txn_002",
        type: "mobileRecharge",
        network: "MTN",
        phoneNumber: "+2348012345678",
        rechargeType: "Airtime",
        amount: "- ₦20.00",
        title: "Mobile Recharge",
        status: "Successful",
        isExpense: true,
        icon: "phone-portrait-outline",
        iconBg: "#8B145F",
        createdAt: new Date().toISOString(),
    },
    {
        id: "txn_003",
        type: "deposit",
        depositMethod: "Cash",
        amount: "+ ₦500.00",
        title: "Cash Deposit",
        status: "Successful",
        isExpense: false,
        icon: "cash-outline",
        iconBg: "#22C55E",
        createdAt: new Date().toISOString(),
    },
    {
        id: "txn_004",
        type: "deposit",
        depositMethod: "Bank Transfer",
        amount: "+ ₦1,500.00",
        title: "Bank Deposit",
        status: "Failed",
        isExpense: false,
        icon: "close-circle-outline",
        iconBg: "#EF4444",
        createdAt: new Date().toISOString(),
    },
    {
        id: "txn_005",
        type: "deposit",
        depositMethod: "Card",
        amount: "+ ₦750.00",
        title: "Card Deposit",
        status: "Pending",
        isExpense: false,
        icon: "time-outline",
        iconBg: "#F59E0B",
        createdAt: new Date().toISOString(),
    },
];

export const fetchContacts = async () => {
    try {
        const currentUser = auth?.currentUser;

        if (!currentUser || !db) {
            return FALLBACK_CONTACTS;
        }

        const q = query(
            collection(db, "contacts"),
            where("userId", "==", currentUser.uid),
        );
        const querySnapshot = await getDocs(q);
        const contacts = [];

        querySnapshot.forEach((docSnap) => {
            contacts.push({ id: docSnap.id, ...docSnap.data() });
        });

        return contacts.length > 0 ? contacts : FALLBACK_CONTACTS;
    } catch (error) {
        console.error("Error fetching contacts, using fallback:", error);
        return FALLBACK_CONTACTS;
    }
};

/**
 * Fetch dynamic transaction report
 */
export const fetchTransactionReport = async () => {
    try {
        const currentUser = auth?.currentUser;

        if (!currentUser) {
            console.log("No user logged in.");
            return [];
        }

        const q = query(
            collection(db, "transactions"),
            where("userId", "==", currentUser.uid),
            orderBy("createdAt", "desc")
        );

        const querySnapshot = await getDocs(q);

        const transactions = [];

        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();

            let createdAtIso = new Date().toISOString();

            if (data.createdAt && typeof data.createdAt.toDate === "function") {
                createdAtIso = data.createdAt.toDate().toISOString();
            }

            // Find matching UI template
            const template = FALLBACK_TRANSACTIONS.find(
                item => item.type === data.type
            );

            transactions.push({
                // Firebase values
                id: docSnap.id,
                ...data,
                createdAt: createdAtIso,

                // UI values from fallback
                title: template?.title || data.type,
                icon: template?.icon || "card-outline",
                iconBg: template?.iconBg || "#2563EB",

                // Determine expense automatically
                isExpense:
                    template?.isExpense ??
                    (
                        data.type === "withdrawal" ||
                        data.type === "mobileRecharge" ||
                        data.type === "waterBill" ||
                        data.type === "internetBill" ||
                        data.type === "electricBill" ||
                        data.type === "grocery"
                    ),
            });
        });

        return transactions;

    } catch (error) {
        console.log(
            "Transaction fetch error:",
            error
        );

        return [];
    }
};




export const fetchCardBalances = async () => {
    try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            return {
                visaBalance: 0,
                masterBalance: 0,
            };
        }

        const accountSnap = await getDoc(
            doc(db, "accounts", currentUser.uid)
        );

        if (!accountSnap.exists()) {
            return {
                visaBalance: 0,
                masterBalance: 0,
            };
        }

        const data = accountSnap.data();

        return {
            visaBalance: Number(data.visa?.balance || 0),
            masterBalance: Number(data.master?.balance || 0),
        };
    } catch (error) {
        console.log(error);

        return {
            visaBalance: 0,
            masterBalance: 0,
        };
    }
};


/**
 * Fetch dynamic user profile details
 */
export const fetchUserProfile = async () => {
    try {
        const currentUser = auth?.currentUser;
        if (!currentUser) {
            return { displayName: "Guest User", email: "" };
        }

        const userDocRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userDocRef);

        if (userSnap.exists()) {
            return userSnap.data();
        } else {
            return {
                displayName: currentUser.displayName || "User",
                email: currentUser.email,
            };
        }
    } catch (error) {
        console.error("Error fetching user profile:", error);
        return { displayName: "User", email: "" };
    }
};




export const fetchGreeting = async () => {
    try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            return {
                greetingName: "--",
            };
        }

        const userRef = doc(db, "users", currentUser.uid);

        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            return {
                greetingName: "--",
            };
        }

        const user = userSnap.data();

        return {
            greetingName: user.userName,
        };

    } catch (error) {
        console.log("Error fetching greeting:", error);

        return {
            greetingName: "--",
        };
    }
};



export const fetchUserData = async () => {
    try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            return {
                cardHolder: null,
                tier: "OverBridge Expert",
                cardNumber: null,
                balance: 0,
            };
        }

        const accountRef = doc(db, "accounts", currentUser.uid);
        const accountSnap = await getDoc(accountRef);

        if (!accountSnap.exists()) {
            return {
                cardHolder: null,
                tier: "OverBridge Expert",
                cardNumber: null,
                balance: 0,
            };
        }

        const data = accountSnap.data();
        const visa = data.visa;

        return {
            cardHolder: visa?.fullName || null,
            tier: "OverBridge Expert",
            cardNumber: visa?.cardNumber || null,
            balance: visa?.balance ?? 0,
        };
    } catch (error) {
        console.log("Error fetching user data:", error);

        return {
            cardHolder: null,
            tier: "OverBridge Expert",
            cardNumber: null,
            balance: 0,
        };
    }
};


export const fetchAccountData = async () => {
    try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            return {
                visa: null,
                master: null,
            };
        }

        const accountRef = doc(db, "accounts", currentUser.uid);

        const accountSnap = await getDoc(accountRef);

        if (accountSnap.exists()) {
            return accountSnap.data();
        }

        return {
            visa: null,
            master: null,
        };

    } catch (error) {
        console.log("Error fetching account:", error);

        return {
            visa: null,
            master: null,
        };
    }
};

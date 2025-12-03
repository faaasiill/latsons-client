import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    serverTimestamp,
    orderBy,
    query,
    doc,
    updateDoc
} from "firebase/firestore";
import { app } from "./firebaseConfig";

const db = getFirestore(app);

// ------------ CREATE ORDER ------------
export const createOrder = async (order) => {
    const ref = collection(db, "orders");

    return await addDoc(ref, {
        ...order,
        createdAt: serverTimestamp(),
        status: "pending",  // default status
    });
};

// ------------ GET ALL ORDERS ------------
export const getAllOrders = async () => {
    const ref = collection(db, "orders");
    const q = query(ref, orderBy("createdAt", "desc"));
    const snap = await getDocs(q);

    let list = [];

    snap.forEach((docSnap) => {
        list.push({
            id: docSnap.id,
            ...docSnap.data(),
        });
    });

    return list;
};

// ------------ UPDATE ORDER STATUS ------------
export const updateOrderStatus = async (orderId, status) => {
    const allowed = ["pending", "received", "reject"];

    if (!allowed.includes(status)) {
        throw new Error(
            `Invalid status '${status}'. Allowed: pending, received, reject`
        );
    }

    const ref = doc(db, "orders", orderId);

    await updateDoc(ref, {
        status,
        updatedAt: serverTimestamp(),
    });

    return true;
};

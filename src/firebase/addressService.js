import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    query,
    where,
    updateDoc,
    doc,
    serverTimestamp,
    limit,
} from "firebase/firestore";

import { app } from "./firebaseConfig";

const db = getFirestore(app);

/**
 * Save stock reminder
 */
export const saveStockReminder = async (data) => {
    const ref = collection(db, "stockReminders");
    await addDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
    });
};

/**
 * Fetch exactly ONE address for the user.
 */
export const getSingleUserAddress = async (uid) => {
    const q = query(
        collection(db, "addresses"),
        where("uid", "==", uid),
        limit(1)
    );

    const snap = await getDocs(q);
    if (snap.empty) return null;

    const docSnap = snap.docs[0];
    return { id: docSnap.id, ...docSnap.data() };
};

/**
 * Save OR update user address — prevents duplicates
 */
export const saveOrUpdateUserAddress = async (uid, newAddress) => {
    const existing = await getSingleUserAddress(uid);

    // Update
    if (existing) {
        const ref = doc(db, "addresses", existing.id);
        await updateDoc(ref, {
            ...newAddress,
            updatedAt: serverTimestamp(),
        });
        return existing.id;
    }

    // Create new
    const ref = collection(db, "addresses");
    const docRef = await addDoc(ref, {
        uid,
        ...newAddress,
        createdAt: serverTimestamp(),
    });

    return docRef.id;
};

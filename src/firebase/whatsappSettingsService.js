// ----------------------------------------------
// FIREBASE WHATSAPP SYSTEM SETTINGS SERVICE (FIXED)
// ----------------------------------------------

import {
    getFirestore,
    doc,
    getDoc,
    updateDoc,
    setDoc,
    serverTimestamp,
} from "firebase/firestore";
import { app } from "./firebaseConfig";

const db = getFirestore(app);
const SETTINGS_DOC = doc(db, "systemSettings", "whatsapp");

// ----------------------------------------------
// ENSURE DOCUMENT EXISTS
// ----------------------------------------------
const ensureDocument = async () => {
    const snap = await getDoc(SETTINGS_DOC);
    if (!snap.exists()) {
        await setDoc(SETTINGS_DOC, {
            numbers: [],
            activeNumber: "",
            updatedAt: serverTimestamp(),
        });
    }
};

// ----------------------------------------------
// GET SETTINGS
// ----------------------------------------------
export const getWhatsAppSettings = async () => {
    await ensureDocument(); // <-- Critical
    const snap = await getDoc(SETTINGS_DOC);
    return snap.data();
};

// ----------------------------------------------
// ADD NUMBER
// ----------------------------------------------
export const addWhatsAppNumber = async ({ name, number }) => {
    await ensureDocument(); // <-- Prevents crash

    const snap = await getDoc(SETTINGS_DOC);
    const data = snap.data();

    const newEntry = {
        id: `num_${Date.now()}`,
        name,
        number,
        isActive: false,
    };

    await updateDoc(SETTINGS_DOC, {
        numbers: [...data.numbers, newEntry],
        updatedAt: serverTimestamp(),
    });

    return newEntry.id;
};

// ----------------------------------------------
// SET ACTIVE NUMBER
// ----------------------------------------------
export const setActiveWhatsAppNumber = async (id) => {
    await ensureDocument();

    const snap = await getDoc(SETTINGS_DOC);
    const data = snap.data();

    const updatedList = data.numbers.map((entry) => ({
        ...entry,
        isActive: entry.id === id,
    }));

    const active = updatedList.find((n) => n.isActive);

    await updateDoc(SETTINGS_DOC, {
        numbers: updatedList,
        activeNumber: active?.number || "",
        updatedAt: serverTimestamp(),
    });
};

// ----------------------------------------------
// DELETE NUMBER
// ----------------------------------------------
export const deleteWhatsAppNumber = async (id) => {
    await ensureDocument();

    const snap = await getDoc(SETTINGS_DOC);
    const data = snap.data();

    const remaining = data.numbers.filter((n) => n.id !== id);
    const deletedWasActive = data.numbers.find((n) => n.id === id)?.isActive;

    let activeNumber = data.activeNumber;

    // If you deleted the active number → auto-select next one
    if (deletedWasActive) {
        if (remaining.length > 0) {
            remaining[0].isActive = true;
            activeNumber = remaining[0].number;
        } else {
            activeNumber = "";
        }
    }

    await updateDoc(SETTINGS_DOC, {
        numbers: remaining,
        activeNumber,
        updatedAt: serverTimestamp(),
    });
};

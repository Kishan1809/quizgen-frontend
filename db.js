// src/db.js
import { openDB } from "idb";

export const dbPromise = openDB("quizgen-db", 1, {
    upgrade(db) {
        console.log("🔥 DB CREATED");

        if (!db.objectStoreNames.contains("quizzes")) {
            db.createObjectStore("quizzes");
        }

        if (!db.objectStoreNames.contains("attempts")) {
            db.createObjectStore("attempts", { keyPath: "id" });
        }
    },
});

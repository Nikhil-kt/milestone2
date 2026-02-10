"use client";

import { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function ProfileSetupPage() {
  const [subjects, setSubjects] = useState("");
  const [examDate, setExamDate] = useState("");
  const [dailyHours, setDailyHours] = useState("");
  const [error, setError] = useState("");

  const router = useRouter();

  const handleSaveProfile = async () => {
    const user = auth.currentUser;

    if (!user) {
      setError("User not logged in");
      return;
    }

    if (!subjects || !examDate || !dailyHours) {
      setError("Please fill all fields");
      return;
    }

    try {
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        subjects: subjects.split(",").map((s) => s.trim()),
        examDate,
        dailyHours,
        createdAt: new Date(),
      });

      // 🔥 CHANGE IS HERE
      router.push("/weak-areas"); // go to weak areas setup
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Profile Setup
        </h1>

        {error && (
          <p className="text-red-500 text-sm text-center mb-3">{error}</p>
        )}

        <input
          type="text"
          placeholder="Subjects (comma separated)"
          className="w-full px-4 py-2 border rounded-lg mb-3"
          onChange={(e) => setSubjects(e.target.value)}
        />

        <input
          type="date"
          className="w-full px-4 py-2 border rounded-lg mb-3"
          onChange={(e) => setExamDate(e.target.value)}
        />

        <input
          type="number"
          placeholder="Daily study hours"
          className="w-full px-4 py-2 border rounded-lg mb-4"
          onChange={(e) => setDailyHours(e.target.value)}
        />

        <button
          onClick={handleSaveProfile}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
        >
          Save & Continue
        </button>
      </div>
    </div>
  );
}

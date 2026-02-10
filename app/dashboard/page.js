"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function Dashboard() {
  const [studyPlan, setStudyPlan] = useState("");

  useEffect(() => {
    const fetchPlan = async () => {
      const ref = doc(db, "plans", auth.currentUser.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setStudyPlan(snap.data().plan);
      }
    };

    fetchPlan();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Your Study Plan</h1>

      <pre className="whitespace-pre-wrap bg-gray-100 p-4 rounded-lg">
        {studyPlan}
      </pre>
    </div>
  );
}

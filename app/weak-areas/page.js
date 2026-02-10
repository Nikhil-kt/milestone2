"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function WeakAreasPage() {
  const [subjects, setSubjects] = useState([]);
  const [weakAreas, setWeakAreas] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const fetchSubjects = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        setSubjects(snap.data().subjects || []);
      }
    };

    fetchSubjects();
  }, []);

  const addTopic = (subject) => {
    setWeakAreas({
      ...weakAreas,
      [subject]: [
        ...(weakAreas[subject] || []),
        { topic: "", level: "Medium" },
      ],
    });
  };

  const updateTopic = (subject, index, field, value) => {
    const updated = [...weakAreas[subject]];
    updated[index][field] = value;

    setWeakAreas({
      ...weakAreas,
      [subject]: updated,
    });
  };

  const generatePlan = async () => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    setError("");

    try {
      await updateDoc(doc(db, "users", user.uid), { weakAreas });

      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjects, weakAreas }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      await setDoc(doc(db, "plans", user.uid), {
        plan: data.plan,
        createdAt: new Date(),
      });

      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "AI generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow">
        <h1 className="text-2xl font-bold mb-4">Weak Areas Setup</h1>

        {error && <p className="text-red-500 mb-3">{error}</p>}

        {subjects.map((subject) => (
          <div key={subject} className="mb-6">
            <h2 className="font-semibold mb-2">{subject}</h2>

            {(weakAreas[subject] || []).map((item, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  className="flex-1 border px-3 py-2 rounded"
                  placeholder="Topic"
                  value={item.topic}
                  onChange={(e) =>
                    updateTopic(subject, index, "topic", e.target.value)
                  }
                />

                <select
                  className="border px-3 py-2 rounded"
                  value={item.level}
                  onChange={(e) =>
                    updateTopic(subject, index, "level", e.target.value)
                  }
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
            ))}

            <button
              onClick={() => addTopic(subject)}
              className="text-indigo-600 text-sm"
            >
              + Add topic
            </button>
          </div>
        ))}

        <button
          onClick={generatePlan}
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg"
        >
          {loading ? "Generating..." : "Generate Study Plan"}
        </button>
      </div>
    </div>
  );
}

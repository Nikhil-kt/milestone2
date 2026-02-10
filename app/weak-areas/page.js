"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function WeakAreasPage() {
  const [subjects, setSubjects] = useState([]);
  const [weakAreas, setWeakAreas] = useState({});
  const [error, setError] = useState("");

  const router = useRouter();

  useEffect(() => {
    const fetchSubjects = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        const data = snap.data();
        setSubjects(data.subjects || []);
      }
    };

    fetchSubjects();
  }, []);

  const addTopic = (subject) => {
    setWeakAreas({
      ...weakAreas,
      [subject]: [...(weakAreas[subject] || []), { topic: "", level: "Medium" }],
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

  const saveWeakAreas = async () => {
    const user = auth.currentUser;
    if (!user) {
      setError("User not logged in");
      return;
    }

    try {
      await updateDoc(doc(db, "users", user.uid), {
        weakAreas,
      });

      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow">
        <h1 className="text-2xl font-bold mb-4">Weak Areas Setup</h1>

        {error && (
          <p className="text-red-500 text-sm mb-3">{error}</p>
        )}

        {subjects.map((subject) => (
          <div key={subject} className="mb-6">
            <h2 className="font-semibold text-lg mb-2">{subject}</h2>

            {(weakAreas[subject] || []).map((item, index) => (
              <div
                key={index}
                className="flex gap-2 mb-2 items-center"
              >
                <input
                  type="text"
                  placeholder="Topic name"
                  className="flex-1 px-3 py-2 border rounded"
                  value={item.topic}
                  onChange={(e) =>
                    updateTopic(subject, index, "topic", e.target.value)
                  }
                />

                <select
                  className="px-3 py-2 border rounded"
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
              className="text-sm text-indigo-600 mt-1"
            >
              + Add topic
            </button>
          </div>
        ))}

        <button
          onClick={saveWeakAreas}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
        >
          Save Weak Areas
        </button>
      </div>
    </div>
  );
}

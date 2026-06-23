// ============================================================
//  App.jsx  —  React + Firebase Firestore Demo
//  Concepts covered:
//    • useState  (form state management)
//    • useEffect (fetch data on mount)
//    • Firebase Firestore — addDoc, collection, onSnapshot
//    • Controlled inputs
//    • Real-time listener (live updates from DB)
// ============================================================

import { useState, useEffect } from "react";
import { collection, addDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "./firebaseConfig";   // <-- our separate config file
import "./App.css";

// ── Firestore collection name ──────────────────────────────
const COLLECTION = "profiles";

export default function App() {
  // ── Form state ────────────────────────────────────────────
  const [formData, setFormData] = useState({
    name: "",
    jobRole: "",
    hobbies: "",
    city: "",
    experience: "",
  });

  // ── Profiles fetched from Firestore ───────────────────────
  const [profiles, setProfiles] = useState([]);

  // ── UI state ──────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // ── Real-time listener: runs once on component mount ──────
  useEffect(() => {
    // onSnapshot keeps the UI in sync with Firestore in real-time
    const unsubscribe = onSnapshot(collection(db, COLLECTION), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      // Sort newest first
      data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setProfiles(data);
    });

    // Cleanup: stop listening when component unmounts
    return () => unsubscribe();
  }, []);

  // ── Handle input change (single handler for all fields) ───
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ── Submit form → write to Firestore ──────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Basic validation
    if (!formData.name.trim() || !formData.jobRole.trim()) {
      setErrorMsg("Name and Job Role are required fields.");
      return;
    }

    setLoading(true);
    try {
      // addDoc() → creates a new document in the "profiles" collection
      await addDoc(collection(db, COLLECTION), {
        ...formData,
        createdAt: serverTimestamp(), // Firebase server timestamp
      });

      setSuccessMsg(`✅ Profile for "${formData.name}" saved to Firebase!`);
      // Reset form
      setFormData({ name: "", jobRole: "", hobbies: "", city: "", experience: "" });
    } catch (err) {
      console.error("Firestore write error:", err);
      setErrorMsg("❌ Failed to save. Check your Firebase config and try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className="app-container">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-icon">🔥</div>
        <h1>React + Firebase</h1>
        <p className="subtitle">Profile Form Demo — data syncs live with Firestore</p>
      </header>

      <main className="main-grid">
        {/* ══════════════ LEFT: Form ══════════════ */}
        <section className="card form-card">
          <h2 className="card-title">
            <span className="step-badge">01</span> Enter Your Profile
          </h2>

          <form onSubmit={handleSubmit} noValidate>
            {/* Name */}
            <div className="field-group">
              <label htmlFor="name">Full Name <span className="required">*</span></label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="e.g. Amit Waghmare"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            {/* Job Role */}
            <div className="field-group">
              <label htmlFor="jobRole">Job Role <span className="required">*</span></label>
              <input
                id="jobRole"
                name="jobRole"
                type="text"
                placeholder="e.g. Platform Engineer"
                value={formData.jobRole}
                onChange={handleChange}
              />
            </div>

            {/* City */}
            <div className="field-group">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                type="text"
                placeholder="e.g. Pune, India"
                value={formData.city}
                onChange={handleChange}
              />
            </div>

            {/* Experience */}
            <div className="field-group">
              <label htmlFor="experience">Years of Experience</label>
              <input
                id="experience"
                name="experience"
                type="number"
                min="0"
                placeholder="e.g. 3"
                value={formData.experience}
                onChange={handleChange}
              />
            </div>

            {/* Hobbies */}
            <div className="field-group">
              <label htmlFor="hobbies">Hobbies</label>
              <textarea
                id="hobbies"
                name="hobbies"
                rows={3}
                placeholder="e.g. Coding, Photography, Gaming"
                value={formData.hobbies}
                onChange={handleChange}
              />
            </div>

            {/* Feedback messages */}
            {errorMsg && <p className="msg msg-error">{errorMsg}</p>}
            {successMsg && <p className="msg msg-success">{successMsg}</p>}

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? "Saving to Firebase…" : "Save Profile →"}
            </button>
          </form>
        </section>

        {/* ══════════════ RIGHT: Live Profiles ══════════════ */}
        <section className="card profiles-card">
          <h2 className="card-title">
            <span className="step-badge">02</span> Live Firestore Data
            <span className="live-dot" title="Real-time sync" />
          </h2>

          {profiles.length === 0 ? (
            <div className="empty-state">
              <p>No profiles yet.</p>
              <p className="empty-hint">Fill the form and hit Save — it appears here instantly!</p>
            </div>
          ) : (
            <ul className="profile-list">
              {profiles.map((p) => (
                <li key={p.id} className="profile-card">
                  <div className="profile-avatar">{p.name?.[0]?.toUpperCase() || "?"}</div>
                  <div className="profile-info">
                    <h3>{p.name}</h3>
                    <span className="tag">{p.jobRole}</span>
                    {p.city && <p className="meta">📍 {p.city}</p>}
                    {p.experience && <p className="meta">💼 {p.experience} yrs experience</p>}
                    {p.hobbies && <p className="meta">🎯 {p.hobbies}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* ── Concept Footer ── */}
      <footer className="concepts-bar">
        <span>📌 Concepts: </span>
        <code>useState</code>
        <code>useEffect</code>
        <code>addDoc</code>
        <code>onSnapshot</code>
        <code>serverTimestamp</code>
        <code>Controlled Inputs</code>
      </footer>
    </div>
  );
}

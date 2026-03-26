"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const text = await res.text();
      console.log("RAW:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch {
        console.error("Not JSON:", text);
        setLoading(false);
        return;
      }

      setResult(data);

    } catch (err) {
      console.error("ERROR:", err);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">

      <h1 className="text-4xl font-bold mb-6 gradient-text">
        AI Resume Analyzer 🚀
      </h1>

      <p className="text-gray-400 mb-6 max-w-md">
        Upload your resume and get instant skill analysis and score.
      </p>

      <div className="glass p-6 w-full max-w-md">

        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="mb-4 w-full"
        />

        <button
          onClick={handleUpload}
          className="btn-primary w-full"
        >
          {loading ? "Analyzing..." : "Analyze Resume"}
        </button>

      </div>

      {/* Error */}
      {result?.error && (
        <div className="mt-6 text-red-500 font-semibold">
          {result.error}
        </div>
      )}

      {/* Success */}
      {result && !result.error && (
        <div className="glass p-6 mt-8 w-full max-w-md text-left">

          <h2 className="text-2xl font-bold mb-3">
            Score: {result.score ?? 0}/100
          </h2>

          <p className="mt-2">
            <span className="text-green-400">✅ Skills:</span>{" "}
            {result.foundSkills?.join(", ") || "None"}
          </p>

          <p className="mt-2">
            <span className="text-red-400">❌ Missing:</span>{" "}
            {result.missingSkills?.join(", ") || "None"}
          </p>

          {/* 🔥 AI Suggestions */}
          <div className="mt-4">
            <h3 className="font-semibold text-blue-400">
              💡 AI Suggestions:
            </h3>

            <pre className="text-gray-300 mt-2 whitespace-pre-wrap">
              {result.suggestions || "No suggestions available"}
            </pre>
          </div>

        </div>
      )}

    </div>
  );
}
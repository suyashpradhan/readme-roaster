"use client";
import { useCompletion } from "@ai-sdk/react";
import { useState } from "react";

export default function Page() {
  const [readme, setReadme] = useState("");

  const { completion, complete, isLoading } = useCompletion({
    api: "/api/roast",
    streamProtocol: "text",
    onError: (err) => {
      window.alert(err.message);
    },
  });

  const roastSection = completion
    .split("## Rewritten README")[0]
    ?.replace("## The Roast", "")
    .trim();

  const rewriteSection = completion.split("## Rewritten README")[1]?.trim();

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">README Roaster</h1>
          <p className="text-gray-400 mt-1">
            Paste your README. Get roasted. Get a better one.
          </p>
        </div>

        {/* Input */}
        <textarea
          className="w-full bg-gray-900 border border-gray-700 rounded-lg p-4 h-56 font-mono text-sm text-gray-200
   placeholder-gray-600 focus:outline-none focus:border-gray-500"
          placeholder="Paste your README here..."
          value={readme}
          onChange={(e) => setReadme(e.target.value)}
        />

        <button
          className="mt-4 bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white
  font-semibold px-8 py-3 rounded-lg transition-colors"
          disabled={isLoading || !readme.trim()}
          onClick={() => complete(readme)}
        >
          {isLoading ? "Roasting..." : "Roast it"}
        </button>

        {/* Output */}
        {completion && (
          <div className="mt-10 space-y-8">
            {/* Roast */}
            {roastSection && (
              <div className="bg-red-950 border border-red-800 rounded-lg p-6">
                <h2 className="text-red-400 font-bold text-lg mb-4">
                  The Roast
                </h2>
                <p className="text-gray-200 whitespace-pre-wrap text-sm leading-relaxed">
                  {roastSection}
                </p>
              </div>
            )}

            {/* Rewrite */}
            {rewriteSection && (
              <div className="bg-green-950 border border-green-800 rounded-lg p-6">
                <h2 className="text-green-400 font-bold text-lg mb-4">
                  Rewritten README
                </h2>
                <pre className="text-gray-200 whitespace-pre-wrap text-sm leading-relaxed font-mono">
                  {rewriteSection}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

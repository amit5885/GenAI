import { useState } from "react";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [paper, setPaper] = useState("");
  const [style, setStyle] = useState("");
  const [length, setLength] = useState("");
  const [result, setResult] = useState("");

  const handleSummarize = async () => {
    setIsLoading(true);
    const res = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paper_input: paper,
        style_input: style,
        length_input: length,
      }),
    });

    const data = await res.json();
    setResult(data.result || "Error fetching result");
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen pt-12 pb-12 bg-gray-800 text-primary">
      <h1 className="text-3xl font-bold text-gray-100 text-center mb-2">
        Research Tool
      </h1>

      <div className="max-w-md mx-auto bg-gradient-to-br from-red-200 to-blue-200">
        <div className="p-6 space-y-4">
          <label htmlFor="paper" className="text-lg font-semibold">
            Research Paper
          </label>
          <select
            id="paper"
            className="w-full border border-primary py-2"
            value={paper}
            onChange={(e) => setPaper(e.target.value)}
          >
            <option value="">Select...</option>
            {papers.map((p, i) => (
              <option key={i} value={p}>
                {p}
              </option>
            ))}
          </select>

          <label htmlFor="style" className="text-lg font-semibold">
            Style
          </label>
          <select
            id="style"
            className="w-full border border-primary py-2"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
          >
            <option value="">Select...</option>
            {styles.map((s, i) => (
              <option key={i} value={s}>
                {s}
              </option>
            ))}
          </select>

          <label htmlFor="length" className="text-lg font-semibold">
            Length
          </label>
          <select
            id="length"
            className="w-full border border-primary py-2"
            value={length}
            onChange={(e) => setLength(e.target.value)}
          >
            <option value="">Select...</option>
            {lengths.map((l, i) => (
              <option key={i} value={l}>
                {l}
              </option>
            ))}
          </select>

          {isLoading ? (
            <button
              className="w-full mt-4 bg-blue-700 text-white py-2 rounded hover:bg-blue-800 transition cursor-pointer"
              disabled={isLoading}
            >
              Loading...
            </button>
          ) : (
            <button
              onClick={handleSummarize}
              className="w-full mt-4 bg-blue-700 text-white py-2 rounded hover:bg-blue-800 transition cursor-pointer"
              disabled={!paper || !style || !length}
            >
              Summarize
            </button>
          )}
        </div>
      </div>

      {result && (
        <div className="max-w-2xl mx-auto mt-6 p-4 text-gray-100 bg-black/90">
          <div className="whitespace-pre-wrap">{result}</div>
        </div>
      )}
    </div>
  );
}

const papers = [
  "Attention Is All You Need",
  "BERT: Pre-training of Deep Bidirectional Transformers",
  "GPT-3: Language Models are Few-Shot Learners",
  "Diffusion Models Beat GANs on Image Synthesis",
];

const styles = [
  "Beginner-Friendly",
  "Technical",
  "Code-Oriented",
  "Mathematical",
];
const lengths = [
  "Short (1-2 paragraphs)",
  "Medium (3-5 paragraphs)",
  "Long (detailed explanation)",
];

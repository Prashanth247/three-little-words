import { useMemo, useState } from "react";
import { BookOpen, Sparkles, RefreshCw, Copy, Check, WandSparkles, MoonStar, Stars, Heart, Feather, ArrowRight } from "lucide-react";

const examples = [
  ["dragon", "rainbow", "bicycle"],
  ["moon", "panda", "cake"],
  ["ocean", "treasure", "turtle"]
];

export default function App() {
  const [words, setWords] = useState(["", "", ""]);
  const [age, setAge] = useState("6");
  const [style, setStyle] = useState("Adventure");
  const [length, setLength] = useState("Medium");
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const ready = useMemo(() => words.every((word) => word.trim().length > 0), [words]);

  function updateWord(index, value) {
    setWords((current) => current.map((word, i) => i === index ? value.replace(/\s+/g, "").slice(0, 30) : word));
  }

  async function createStory() {
    if (!ready || loading) return;
    setLoading(true);
    setError("");
    setStory(null);
    try {
      const response = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words, age: Number(age), style, length })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      setStory(data);
    } catch (err) {
      setError(err.message || "We couldn't make your story. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function tryExample() {
    setWords(examples[Math.floor(Math.random() * examples.length)]);
    setStory(null);
    setError("");
  }

  async function copyStory() {
    if (!story) return;
    try {
      await navigator.clipboard.writeText(`${story.title}\n\n${story.story}\n\nA little takeaway: ${story.lesson}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Copy isn't available in this browser. You can still select the story text.");
    }
  }

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#" aria-label="Three Little Words home">
          <span className="brand-mark"><BookOpen size={20} /></span>
          <span>three little <b>words</b></span>
        </a>
        <span className="top-note"><Stars size={15} /> Little words. Big adventures.</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span /> YOUR IMAGINATION STARTS HERE</div>
        <h1>Three little words.<br /><em>One big adventure.</em></h1>
        <p className="hero-copy">Pick any three words. We'll turn them into a story<br className="desktop-break" /> that's yours and yours alone.</p>
        <div className="hero-doodles" aria-hidden="true">
          <span className="doodle-star">✳</span><span className="doodle-spark">✧</span><span className="doodle-heart">♡</span>
        </div>
      </section>

      <section className="builder-card">
        <div className="section-heading">
          <div><span className="step-label">THE STORY INGREDIENTS</span><h2>What should be in your story?</h2></div>
          <span className="three-count">01 <i>/</i> 03</span>
        </div>
        <div className="word-grid">
          {words.map((word, index) => (
            <label className={`word-box word-${index + 1}`} key={index}>
              <span className="word-number">WORD 0{index + 1}</span>
              <input value={word} onChange={(e) => updateWord(index, e.target.value)} onKeyDown={(e) => e.key === "Enter" && createStory()} placeholder={["A character…", "A place…", "A surprise…"][index]} aria-label={`Word ${index + 1}`} maxLength={30} />
              <span className="word-decoration">{["✦", "✧", "·"][index]}</span>
            </label>
          ))}
        </div>
        <button className="example-link" onClick={tryExample}><RefreshCw size={14} /> Surprise me with three words</button>

        <div className="options-divider" />
        <div className="options-grid">
          <div className="option-group">
            <span className="option-label">WHO'S THE STORY FOR?</span>
            <div className="age-options">
              {["4", "6", "8", "10", "12"].map((value) => <button type="button" key={value} className={age === value ? "age-pill active" : "age-pill"} onClick={() => setAge(value)}>{value} <small>yrs</small></button>)}
            </div>
          </div>
          <div className="option-group">
            <label className="option-label" htmlFor="style">STORY MOOD</label>
            <select id="style" value={style} onChange={(e) => setStyle(e.target.value)}>
              <option>Adventure</option><option>Bedtime</option><option>Funny</option><option>Magical</option>
            </select>
          </div>
          <div className="option-group">
            <label className="option-label" htmlFor="length">STORY LENGTH</label>
            <select id="length" value={length} onChange={(e) => setLength(e.target.value)}>
              <option>Short</option><option>Medium</option><option>Long</option>
            </select>
          </div>
        </div>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button type="button" className="create-button" disabled={!ready || loading} onClick={createStory}>
          {loading ? <><span className="spinner" /> Making a little magic…</> : <><WandSparkles size={19} /> Make my story <ArrowRight size={17} /></>}
        </button>
        <p className="privacy-note"><Heart size={12} fill="currentColor" /> Made for curious minds and cosy moments.</p>
      </section>

      {story && <section className="story-card" aria-live="polite">
        <div className="story-topline"><span><Sparkles size={15} /> YOUR STORY IS READY</span><span className="mode-tag">{story.mode === "ai" ? "AI STORY" : "DEMO STORY"}</span></div>
        <div className="story-illustration"><MoonStar size={28} /><span>✦</span><span>✧</span></div>
        <h2>{story.title}</h2>
        <div className="story-words">{words.map((word, i) => <span key={i}>{word}</span>)}</div>
        <p className="story-text">{story.story}</p>
        <div className="lesson-box"><Feather size={18} /><div><b>A little thought to keep</b><p>{story.lesson}</p></div></div>
        <div className="story-actions">
          <button type="button" className="secondary-button" onClick={copyStory}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy story"}</button>
          <button type="button" className="secondary-button" onClick={createStory}><RefreshCw size={16} /> Make another</button>
        </div>
      </section>}

      <footer><span>© 2026 Three Little Words</span><span>Dream a little. Wonder a lot. <span className="footer-star">✳</span></span></footer>
    </main>
  );
}

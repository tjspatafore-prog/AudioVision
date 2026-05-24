import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Upload, Music, ArrowRight, FileAudio, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import StylePresetPicker from "@/components/StylePresetPicker";

const ACCEPTED = [".mp3", ".wav", ".mp4", ".m4a"];

function formatBytes(n) {
  if (!n) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(n) / Math.log(1024));
  return `${(n / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

export default function UploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [name, setName] = useState("");
  const [phraseGrouping, setPhraseGrouping] = useState(1);
  const [imagesPerScene, setImagesPerScene] = useState(1);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [resolution, setResolution] = useState("720p");
  const [style, setStyle] = useState("cinematic");
  const [customStyle, setCustomStyle] = useState("");
  const [presets, setPresets] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/style-presets").then((r) => setPresets(r.data)).catch(() => {});
  }, []);

  const handleFile = (f) => {
    if (!f) return;
    const ext = "." + (f.name.split(".").pop() || "").toLowerCase();
    if (!ACCEPTED.includes(ext)) {
      toast.error(`Unsupported format ${ext}. Use MP3, WAV, MP4, or M4A.`);
      return;
    }
    setFile(f);
    if (!name) setName(f.name.replace(/\.[^.]+$/, ""));
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const onSubmit = async () => {
    if (!file) return toast.error("Pick an audio file first");
    if (!name.trim()) return toast.error("Give your project a name");
    if (style === "other" && !customStyle.trim()) {
      return toast.error("Describe your custom style");
    }
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("audio", file);
      form.append("name", name.trim());
      form.append("phrase_grouping", String(phraseGrouping));
      form.append("images_per_scene", String(imagesPerScene));
      form.append("style", style);
      form.append("aspect_ratio", aspectRatio);
      form.append("resolution", resolution);
      if (customStyle) form.append("custom_style", customStyle);
      const res = await api.post("/projects", form);
      toast.success("Project created — generating...");
      navigate(`/projects/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="grid lg:grid-cols-[1.1fr_1fr] gap-10 items-start">
        <div className="space-y-6">
          <div className="eyebrow">Step 01 / Upload your song</div>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[0.95] tracking-tighter">
            Turn any song <br />
            into a <span className="text-[#CCFF00]">music video</span> <br />
            <span className="text-zinc-500">in minutes.</span>
          </h1>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            Drop an MP3 or WAV. Whisper transcribes word-perfect timestamps,
            Gemini Nano Banana paints a scene for every lyric phrase, MoviePy
            stitches it all together into an MP4 you can download.
          </p>

          {/* Drag-drop zone */}
          <motion.div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            data-testid="upload-dropzone"
            initial={false}
            animate={{
              borderColor: dragOver
                ? "#CCFF00"
                : file
                ? "rgba(204,255,0,0.3)"
                : "rgba(255,255,255,0.15)",
            }}
            className="relative cursor-pointer rounded-3xl border-2 border-dashed p-8 bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
            style={dragOver ? { boxShadow: "0 0 32px rgba(204,255,0,0.25)" } : {}}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED.join(",")}
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
              data-testid="upload-file-input"
            />
            {!file ? (
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-[#CCFF00]/10 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-[#CCFF00]" />
                </div>
                <div>
                  <div className="font-display text-xl font-medium">
                    Drop your audio here
                  </div>
                  <div className="text-sm text-zinc-500 mt-1">
                    MP3 · WAV · MP4 · M4A · max 25 MB
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-[#CCFF00]/10 flex items-center justify-center shrink-0">
                    <FileAudio className="w-6 h-6 text-[#CCFF00]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium truncate" data-testid="upload-file-name">
                      {file.name}
                    </div>
                    <div className="text-sm text-zinc-500">{formatBytes(file.size)}</div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="p-2 rounded-full hover:bg-white/10 text-zinc-400"
                  data-testid="upload-clear-button"
                  type="button"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Config panel */}
        <div className="glass rounded-3xl p-6 lg:p-8 space-y-7">
          <div>
            <label className="eyebrow block mb-2">Project name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Midnight in Tokyo"
              data-testid="project-name-input"
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#CCFF00]/60 focus:ring-1 focus:ring-[#CCFF00]/30 transition-colors"
            />
          </div>

          <div>
            <label className="eyebrow block mb-3">Phrase grouping</label>
            <div className="grid grid-cols-2 gap-2">
              {[1, 2].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPhraseGrouping(n)}
                  data-testid={`phrase-grouping-${n}`}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    phraseGrouping === n
                      ? "bg-[#CCFF00] text-black"
                      : "bg-white/5 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  {n === 1 ? "Every line" : "Every 2 lines"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="eyebrow block mb-3">Aspect ratio</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: "16:9", label: "16:9 Landscape" },
                { v: "9:16", label: "9:16 Shorts" },
              ].map((a) => (
                <button
                  key={a.v}
                  type="button"
                  onClick={() => setAspectRatio(a.v)}
                  data-testid={`aspect-ratio-${a.v.replace(":", "-")}`}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    aspectRatio === a.v
                      ? "bg-[#CCFF00] text-black"
                      : "bg-white/5 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="eyebrow block mb-3">Resolution</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: "720p", label: "720p · Fast" },
                { v: "1080p", label: "1080p · HD" },
              ].map((r) => (
                <button
                  key={r.v}
                  type="button"
                  onClick={() => setResolution(r.v)}
                  data-testid={`resolution-${r.v}`}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    resolution === r.v
                      ? "bg-[#CCFF00] text-black"
                      : "bg-white/5 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="eyebrow block mb-3">Images per scene</label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setImagesPerScene(n)}
                  data-testid={`images-per-scene-${n}`}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    imagesPerScene === n
                      ? "bg-[#CCFF00] text-black"
                      : "bg-white/5 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  {n} {n === 1 ? "image" : "images"}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-zinc-500 mt-2">
              More images = more variety + longer generation time
            </div>
          </div>

          <div>
            <label className="eyebrow block mb-3">Visual style</label>
            <StylePresetPicker presets={presets} value={style} onChange={setStyle} />
            {style === "other" && (
              <textarea
                value={customStyle}
                onChange={(e) => setCustomStyle(e.target.value)}
                placeholder="Describe the style you want…"
                rows={2}
                data-testid="custom-style-input"
                className="mt-3 w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#CCFF00]/60"
              />
            )}
          </div>

          <button
            onClick={onSubmit}
            disabled={submitting || !file}
            data-testid="generate-button"
            className="w-full group flex items-center justify-center gap-2 bg-[#CCFF00] text-black font-semibold rounded-xl px-6 py-4 hover:bg-[#D4FF33] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting ? (
              "Uploading..."
            ) : (
              <>
                <Music className="w-4 h-4" />
                Generate music video
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Download,
  FileText,
  RefreshCw,
  Wand2,
  ArrowLeft,
  Sparkles,
  Square,
  Share2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  api,
  audioUrl,
  fileUrl,
  videoUrl,
  downloadVideoUrl,
  downloadSrtUrl,
  teaserUrl,
} from "@/lib/api";
import Waveform from "@/components/Waveform";

const POSITIONS = [
  { v: "top", label: "Top" },
  { v: "center", label: "Center" },
  { v: "bottom", label: "Bottom" },
];

export default function EditorPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [regenIdx, setRegenIdx] = useState(null);
  const [rerendering, setRerendering] = useState(false);

  useEffect(() => {
    let alive = true;
    let timer;
    const tick = async () => {
      try {
        const r = await api.get(`/projects/${projectId}`);
        if (!alive) return;
        setProject(r.data);
        const stillRunning =
          ["transcribing", "generating_images", "rendering"].includes(r.data.status) ||
          r.data.teaser_status === "generating";
        if (stillRunning) timer = setTimeout(tick, 2500);
      } catch {
        toast.error("Could not load project");
      }
    };
    tick();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [projectId]);

  if (!project) {
    return <div className="flex items-center justify-center py-32 text-zinc-500">Loading…</div>;
  }

  const overlay = project.overlay_style || {};
  const isRendering = project.status === "rendering";

  const updateOverlay = async (patch) => {
    setProject({ ...project, overlay_style: { ...overlay, ...patch } });
    try {
      const r = await api.put(`/projects/${projectId}/overlay`, patch);
      setProject(r.data);
    } catch {
      toast.error("Could not save overlay");
    }
  };

  const regenerateScene = async (idx) => {
    setRegenIdx(idx);
    try {
      const r = await api.post(`/projects/${projectId}/scenes/${idx}/regenerate-image`);
      setProject(r.data);
      toast.success("Scene image regenerated");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Regeneration failed");
    } finally {
      setRegenIdx(null);
    }
  };

  const updateSceneText = async (idx, text) => {
    setProject({
      ...project,
      scenes: project.scenes.map((s, i) => (i === idx ? { ...s, text } : s)),
    });
    try {
      await api.patch(`/projects/${projectId}/scenes/${idx}`, { text });
    } catch {
      toast.error("Could not save text");
    }
  };

  const updateSceneStart = async (idx, start) => {
    try {
      const r = await api.patch(`/projects/${projectId}/scenes/${idx}`, { start });
      setProject(r.data);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Invalid timestamp");
    }
  };

  const scrollToScene = (idx) => {
    const el = document.querySelector(`[data-testid="scene-card-${idx}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-[#CCFF00]");
      setTimeout(() => el.classList.remove("ring-2", "ring-[#CCFF00]"), 1500);
    }
  };

  const startTeaser = async () => {
    try {
      const r = await api.post(`/projects/${projectId}/teaser`);
      setProject(r.data);
      toast.success("Building 15s teaser clips...");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not start teaser");
    }
  };

  const rerender = async () => {
    setRerendering(true);
    try {
      await api.post(`/projects/${projectId}/render`);
      toast.success("Re-rendering...");
      setProject({ ...project, status: "rendering", progress: 85 });
      navigate(`/projects/${projectId}`);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not start render");
    } finally {
      setRerendering(false);
    }
  };

  const cancelRender = async () => {
    try {
      await api.post(`/projects/${projectId}/cancel`);
      toast.success("Cancelled");
    } catch {
      toast.error("Could not cancel");
    }
  };

  const downloadFile = (url, filename) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  return (
    <div className="grid lg:grid-cols-[1.05fr_1fr] gap-0 h-[calc(100vh-66px)]">
      {/* Left: preview + controls */}
      <div className="border-r border-white/5 overflow-y-auto hide-scrollbar">
        <div className="p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <Link
              to="/projects"
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
              data-testid="back-to-library"
            >
              <ArrowLeft className="w-4 h-4" /> Library
            </Link>
            <div className="font-mono text-xs text-zinc-500">
              {project.scenes.length} scenes · {project.audio_duration.toFixed(1)}s
            </div>
          </div>

          <div>
            <div className="eyebrow">Editing</div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1" data-testid="editor-project-name">
              {project.name}
            </h1>
          </div>

          {/* Video preview */}
          <div
            className="relative rounded-2xl overflow-hidden bg-black border border-white/10"
            style={{ aspectRatio: project.aspect_ratio === "9:16" ? "9/16" : "16/9" }}
            data-testid="video-preview"
          >
            {project.video_filename ? (
              <video
                key={`${project.id}-${project.updated_at}`}
                controls
                className="w-full h-full object-contain"
                src={videoUrl(project)}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 text-sm gap-3">
                <Sparkles className="w-6 h-6 text-zinc-700" />
                {isRendering ? "Rendering..." : "Click Re-render to build your video"}
              </div>
            )}
          </div>

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-3">
            {!isRendering ? (
              <button
                onClick={rerender}
                disabled={rerendering}
                data-testid="rerender-button"
                className="inline-flex items-center gap-2 bg-[#CCFF00] hover:bg-[#D4FF33] text-black font-semibold px-5 py-3 rounded-xl transition-colors"
              >
                <RefreshCw className="w-4 h-4" /> Re-render video
              </button>
            ) : (
              <button
                onClick={cancelRender}
                data-testid="cancel-render-button"
                className="inline-flex items-center gap-2 bg-[#FF4444]/10 text-[#FF6666] border border-[#FF4444]/30 hover:bg-[#FF4444]/20 px-5 py-3 rounded-xl font-medium"
              >
                <Square className="w-4 h-4 fill-current" /> Stop render
              </button>
            )}

            <button
              onClick={() => downloadFile(downloadVideoUrl(projectId), `${project.name}.mp4`)}
              disabled={!project.video_filename}
              data-testid="download-mp4-button"
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 disabled:opacity-40 px-5 py-3 rounded-xl font-medium"
            >
              <Download className="w-4 h-4" /> MP4
            </button>
            <button
              onClick={() => downloadFile(downloadSrtUrl(projectId), `${project.name}.srt`)}
              disabled={!project.srt_filename}
              data-testid="download-srt-button"
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 disabled:opacity-40 px-5 py-3 rounded-xl font-medium"
            >
              <FileText className="w-4 h-4" /> SRT
            </button>
          </div>

          {/* Waveform with draggable scene markers */}
          {project.audio_filename && (
            <Waveform
              audioUrl={audioUrl(project.id)}
              scenes={project.scenes}
              onSceneJump={(idx) => scrollToScene(idx)}
              onSceneStartChange={(idx, start) => updateSceneStart(idx, start)}
            />
          )}

          {/* Teaser panel */}
          <div className="glass rounded-2xl p-6 space-y-4" data-testid="teaser-panel">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-display text-lg font-medium flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-[#CCFF00]" /> Share to social
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  Auto-finds the loudest 15s and re-cuts it for Shorts & feeds
                </div>
              </div>
              <button
                onClick={startTeaser}
                disabled={
                  !project.video_filename ||
                  project.teaser_status === "generating"
                }
                data-testid="generate-teaser-button"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 disabled:opacity-40 px-4 py-2.5 rounded-xl text-sm font-medium"
              >
                {project.teaser_status === "generating" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Cutting…
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {project.teaser_status === "completed" ? "Re-generate" : "Generate teasers"}
                  </>
                )}
              </button>
            </div>

            {project.teaser_status === "completed" && (
              <div className="grid grid-cols-2 gap-3">
                {["9:16", "1:1"].map((ratio) => (
                  <a
                    key={ratio}
                    href={teaserUrl(projectId, ratio)}
                    download={`${project.name}_teaser_${ratio}.mp4`}
                    data-testid={`download-teaser-${ratio.replace(":", "-")}`}
                    className="rounded-xl border border-white/10 hover:border-[#CCFF00]/50 bg-white/[0.02] p-4 transition-colors flex items-center gap-3"
                  >
                    <div
                      className="rounded-md bg-[#CCFF00]/15 border border-[#CCFF00]/30"
                      style={{
                        width: ratio === "9:16" ? 24 : 32,
                        height: 32,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-sm">{ratio} teaser</div>
                      <div className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5">
                        <Download className="w-3 h-3" /> 15s MP4
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}

            {project.teaser_status === "failed" && project.teaser_error && (
              <div className="text-xs text-[#FF6666]">
                {project.teaser_error}
              </div>
            )}
          </div>

          {/* Overlay controls */}
          <div className="glass rounded-2xl p-6 space-y-5" data-testid="overlay-panel">
            <div className="flex items-center justify-between">
              <div className="font-display text-lg font-medium">Text overlay</div>
              <div className="font-mono text-xs text-zinc-500">live preview after re-render</div>
            </div>

            <ControlRow label={`Font size · ${overlay.font_size}px`}>
              <input
                type="range"
                min="24"
                max="140"
                step="2"
                value={overlay.font_size}
                onChange={(e) => updateOverlay({ font_size: Number(e.target.value) })}
                className="accent-range w-full"
                data-testid="overlay-font-size"
              />
            </ControlRow>

            <ControlRow label="Color">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={overlay.font_color}
                  onChange={(e) => updateOverlay({ font_color: e.target.value })}
                  className="w-10 h-10 rounded-lg overflow-hidden"
                  data-testid="overlay-font-color"
                />
                <span className="font-mono text-xs text-zinc-400">{overlay.font_color}</span>
              </div>
            </ControlRow>

            <ControlRow label={`Shadow opacity · ${Math.round(overlay.shadow_opacity * 100)}%`}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={overlay.shadow_opacity}
                onChange={(e) => updateOverlay({ shadow_opacity: Number(e.target.value) })}
                className="accent-range w-full"
                data-testid="overlay-shadow-opacity"
              />
            </ControlRow>

            <ControlRow label={`Shadow blur · ${overlay.shadow_blur}px`}>
              <input
                type="range"
                min="0"
                max="40"
                step="1"
                value={overlay.shadow_blur}
                onChange={(e) => updateOverlay({ shadow_blur: Number(e.target.value) })}
                className="accent-range w-full"
                data-testid="overlay-shadow-blur"
              />
            </ControlRow>

            <ControlRow label="Position">
              <div className="grid grid-cols-3 gap-2">
                {POSITIONS.map((p) => (
                  <button
                    key={p.v}
                    onClick={() => updateOverlay({ text_position: p.v })}
                    data-testid={`overlay-position-${p.v}`}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      overlay.text_position === p.v
                        ? "bg-[#CCFF00] text-black"
                        : "bg-white/5 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </ControlRow>
          </div>
        </div>
      </div>

      {/* Right: scenes list */}
      <div className="overflow-y-auto p-6 lg:p-8 space-y-3" data-testid="scenes-list">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="eyebrow">Scenes</div>
            <div className="font-display text-2xl font-semibold mt-1">
              {project.scenes.length} timestamped phrases
            </div>
          </div>
        </div>
        {project.scenes.map((s, idx) => (
          <SceneCard
            key={s.idx}
            scene={s}
            idx={idx}
            project={project}
            onRegen={() => regenerateScene(idx)}
            regenLoading={regenIdx === idx}
            onTextChange={(t) => updateSceneText(idx, t)}
            onStartChange={(t) => updateSceneStart(idx, t)}
          />
        ))}
      </div>
    </div>
  );
}

function ControlRow({ label, children }) {
  return (
    <div className="space-y-2">
      <div className="text-xs text-zinc-400 font-medium">{label}</div>
      {children}
    </div>
  );
}

function SceneCard({ scene, idx, project, onRegen, regenLoading, onTextChange, onStartChange }) {
  const [localText, setLocalText] = useState(scene.text);
  const [localStart, setLocalStart] = useState(scene.start.toFixed(2));

  useEffect(() => {
    setLocalText(scene.text);
  }, [scene.text]);
  useEffect(() => {
    setLocalStart(scene.start.toFixed(2));
  }, [scene.start]);

  return (
    <motion.div
      layout
      className="rounded-2xl bg-white/[0.02] border border-white/5 p-3 hover:border-white/10 transition-colors"
      data-testid={`scene-card-${idx}`}
    >
      <div className="grid grid-cols-[120px_1fr] gap-3">
        <div
          className="relative rounded-xl overflow-hidden border border-white/10 bg-black group"
          style={{ aspectRatio: project.aspect_ratio === "9:16" ? "9/16" : "16/9" }}
        >
          {scene.image_filename ? (
            <img
              src={fileUrl(project.id, scene.image_filename)}
              alt={scene.text}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-zinc-700 text-xs">
              {scene.image_status === "failed" ? "Failed" : "..."}
            </div>
          )}
          <button
            onClick={onRegen}
            disabled={regenLoading}
            data-testid={`scene-regen-${idx}`}
            className="absolute inset-0 flex items-center justify-center gap-1 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium text-white disabled:opacity-100 disabled:bg-black/80"
          >
            {regenLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Wand2 className="w-3.5 h-3.5" /> Regen
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col gap-2 min-w-0">
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              value={localStart}
              onChange={(e) => setLocalStart(e.target.value)}
              onBlur={() => {
                const v = parseFloat(localStart);
                if (!isNaN(v) && Math.abs(v - scene.start) > 0.001) onStartChange(v);
              }}
              data-testid={`scene-start-${idx}`}
              className="w-20 bg-black/40 border border-white/10 rounded-md px-2 py-1 text-xs font-mono text-[#CCFF00] focus:outline-none focus:border-[#CCFF00]/60"
            />
            <span className="font-mono text-[10px] text-zinc-600">START · sec</span>
            <span className="ml-auto font-mono text-[10px] text-zinc-600">#{idx + 1}</span>
          </div>
          <textarea
            value={localText}
            onChange={(e) => setLocalText(e.target.value)}
            onBlur={() => {
              if (localText !== scene.text) onTextChange(localText);
            }}
            rows={2}
            data-testid={`scene-text-${idx}`}
            className="bg-black/40 border border-white/10 rounded-md px-3 py-2 text-sm text-white resize-none focus:outline-none focus:border-[#CCFF00]/60 leading-relaxed"
          />
        </div>
      </div>
    </motion.div>
  );
}

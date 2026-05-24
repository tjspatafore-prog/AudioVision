import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Wand2, Film, Square, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { api, fileUrl } from "@/lib/api";

const STAGES = [
  { key: "transcribing", label: "Transcribing audio", icon: Mic, lo: 0, hi: 20 },
  { key: "generating_images", label: "Painting scenes", icon: Wand2, lo: 20, hi: 85 },
  { key: "rendering", label: "Rendering video", icon: Film, lo: 85, hi: 100 },
];

export default function ProgressPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let alive = true;
    let timer;

    const tick = async () => {
      try {
        const res = await api.get(`/projects/${projectId}`);
        if (!alive) return;
        setProject(res.data);
        if (res.data.status === "completed") {
          navigate(`/projects/${projectId}/editor`);
          return;
        }
        if (["failed", "cancelled"].includes(res.data.status)) {
          return;
        }
      } catch (e) {
        if (!alive) return;
        toast.error("Could not load project");
      }
      timer = setTimeout(tick, 2000);
    };
    tick();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [projectId, navigate]);

  const onCancel = async () => {
    if (!window.confirm("Stop generation? You can re-render later from the editor.")) {
      return;
    }
    setCancelling(true);
    try {
      await api.post(`/projects/${projectId}/cancel`);
      toast.success("Cancellation requested");
    } catch {
      toast.error("Failed to cancel");
    } finally {
      setCancelling(false);
    }
  };

  if (!project) {
    return (
      <div className="flex items-center justify-center py-32 text-zinc-500">Loading…</div>
    );
  }

  const completedScenes = project.scenes.filter((s) => s.image_status === "completed");
  const isRunning = ["transcribing", "generating_images", "rendering"].includes(project.status);
  const isFailed = project.status === "failed";
  const isCancelled = project.status === "cancelled";

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between gap-6 flex-wrap">
        <div>
          <div className="eyebrow">Project</div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-1" data-testid="project-name-header">
            {project.name}
          </h1>
          <div className="text-zinc-500 text-sm mt-2 font-mono">
            {project.aspect_ratio} · {project.style}
            {project.audio_duration > 0 && ` · ${project.audio_duration.toFixed(1)}s`}
          </div>
        </div>

        {isRunning && (
          <button
            onClick={onCancel}
            disabled={cancelling}
            data-testid="cancel-button"
            className="flex items-center gap-2 bg-[#FF4444]/10 text-[#FF6666] border border-[#FF4444]/30 hover:bg-[#FF4444]/20 px-5 py-3 rounded-xl font-medium transition-colors"
          >
            <Square className="w-4 h-4 fill-current" /> Stop
          </button>
        )}

        {isCancelled && (
          <button
            onClick={async () => {
              try {
                await api.post(`/projects/${projectId}/render`);
                toast.success("Re-render started");
                setProject({ ...project, status: "rendering", progress: 85 });
              } catch (e) {
                toast.error(e.response?.data?.detail || "Could not resume");
              }
            }}
            data-testid="resume-button"
            className="bg-[#CCFF00] text-black px-5 py-3 rounded-xl font-medium hover:bg-[#D4FF33]"
          >
            Resume render
          </button>
        )}
      </div>

      {/* Big progress bar */}
      <div className="glass rounded-3xl p-8" data-testid="progress-panel">
        <div className="flex items-end justify-between mb-4">
          <div>
            <div className="eyebrow">{isFailed ? "Failed" : isCancelled ? "Cancelled" : "Progress"}</div>
            <div className="font-display text-6xl font-semibold mt-1 tracking-tighter">
              {project.progress}<span className="text-zinc-600 text-3xl">%</span>
            </div>
          </div>
          <div className="text-right">
            <div className="eyebrow">Status</div>
            <div className="font-medium mt-1 capitalize" data-testid="project-status">
              {project.status.replace(/_/g, " ")}
            </div>
          </div>
        </div>

        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full bg-[#CCFF00]"
            style={{ boxShadow: "0 0 16px #CCFF00" }}
            initial={{ width: 0 }}
            animate={{ width: `${project.progress}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>

        {/* Stage indicators */}
        <div className="grid sm:grid-cols-3 gap-3 mt-8">
          {STAGES.map((s) => {
            const active = project.status === s.key;
            const done =
              (project.status === "completed") ||
              (s.key === "transcribing" && ["generating_images", "rendering"].includes(project.status)) ||
              (s.key === "generating_images" && project.status === "rendering");
            const Icon = s.icon;
            return (
              <div
                key={s.key}
                className={`rounded-2xl p-4 border transition-colors ${
                  active
                    ? "border-[#CCFF00]/60 bg-[#CCFF00]/5"
                    : done
                    ? "border-white/10 bg-white/[0.02]"
                    : "border-white/5 bg-white/[0.01]"
                }`}
                data-testid={`stage-${s.key}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      active ? "bg-[#CCFF00] text-black" : done ? "bg-white/10 text-white" : "bg-white/5 text-zinc-600"
                    }`}
                  >
                    {done && !active ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <div className="text-sm font-medium">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>

        {isFailed && project.error_message && (
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#FF4444]/10 border border-[#FF4444]/30 p-4 text-sm text-[#FF8888]">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span data-testid="error-message">{project.error_message}</span>
          </div>
        )}
      </div>

      {/* Scene thumbnails as they appear */}
      {project.scenes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="eyebrow">
              Scenes · {completedScenes.length} / {project.scenes.length}
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            <AnimatePresence>
              {project.scenes.map((s) => (
                <motion.div
                  key={s.idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative rounded-xl overflow-hidden border border-white/10 bg-white/[0.02]"
                  style={{ aspectRatio: project.aspect_ratio === "9:16" ? "9/16" : "16/9" }}
                  data-testid={`scene-thumb-${s.idx}`}
                >
                  {s.image_status === "completed" && s.image_filename ? (
                    <img
                      src={fileUrl(project.id, s.image_filename)}
                      alt={s.text}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-600 text-xs">
                      {s.image_status === "failed" ? "Failed" : "..."}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="font-mono text-[10px] text-[#CCFF00]">
                      {s.start.toFixed(2)}s
                    </div>
                    <div className="text-xs text-white line-clamp-2 mt-0.5">{s.text}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

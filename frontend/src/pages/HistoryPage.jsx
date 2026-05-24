import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Trash2, Music, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, fileUrl } from "@/lib/api";

const STATUS_STYLE = {
  completed: "bg-[#CCFF00] text-black",
  failed: "bg-[#FF4444] text-white",
  cancelled: "bg-zinc-600 text-white",
  rendering: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
  generating_images: "bg-purple-500/20 text-purple-300 border border-purple-500/30",
  transcribing: "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30",
  created: "bg-white/10 text-zinc-300",
};

export default function HistoryPage() {
  const [projects, setProjects] = useState(null);

  const load = async () => {
    try {
      const r = await api.get("/projects");
      setProjects(r.data);
    } catch {
      toast.error("Could not load projects");
      setProjects([]);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  const onDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm("Delete this project and all its files?")) return;
    try {
      await api.delete(`/projects/${id}`);
      setProjects((p) => p.filter((x) => x.id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="eyebrow">Library</div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tighter mt-1">
            Your music videos
          </h1>
        </div>
        <Link
          to="/"
          data-testid="new-project-link"
          className="inline-flex items-center gap-2 bg-[#CCFF00] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#D4FF33] transition-colors"
        >
          <Plus className="w-4 h-4" /> New project
        </Link>
      </div>

      {projects === null ? (
        <div className="py-32 flex justify-center text-zinc-500">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center" data-testid="empty-state">
          <div className="w-14 h-14 rounded-2xl bg-[#CCFF00]/10 flex items-center justify-center mx-auto mb-4">
            <Music className="w-6 h-6 text-[#CCFF00]" />
          </div>
          <div className="font-display text-2xl font-medium mb-2">No projects yet</div>
          <p className="text-zinc-500 mb-6 max-w-sm mx-auto">
            Drop your first song to see it become a fully animated music video.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#CCFF00] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#D4FF33]"
          >
            <Plus className="w-4 h-4" /> Create your first
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="project-grid">
          {projects.map((p) => {
            const cover = p.scenes?.find((s) => s.image_filename);
            const href =
              p.status === "completed" ? `/projects/${p.id}/editor` : `/projects/${p.id}`;
            return (
              <motion.div
                key={p.id}
                whileHover={{ y: -3 }}
                className="group rounded-2xl bg-white/[0.02] border border-white/5 overflow-hidden hover:border-white/15 transition-colors"
                data-testid={`project-card-${p.id}`}
              >
                <Link to={href} className="block">
                  <div
                    className="relative bg-black"
                    style={{ aspectRatio: p.aspect_ratio === "9:16" ? "9/16" : "16/9" }}
                  >
                    {cover ? (
                      <img
                        src={fileUrl(p.id, cover.image_filename)}
                        alt={p.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-zinc-700">
                        <Music className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute top-2 left-2">
                      <span
                        className={`inline-block text-[10px] font-medium uppercase tracking-wider px-2 py-1 rounded-md ${
                          STATUS_STYLE[p.status] || "bg-white/10 text-zinc-300"
                        }`}
                      >
                        {p.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <button
                      onClick={(e) => onDelete(p.id, e)}
                      data-testid={`delete-project-${p.id}`}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 opacity-0 group-hover:opacity-100 hover:bg-[#FF4444] transition-all flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                  <div className="p-4">
                    <div className="font-display font-semibold truncate">{p.name}</div>
                    <div className="font-mono text-[11px] text-zinc-500 mt-1">
                      {p.aspect_ratio} · {p.style.replace(/_/g, " ")} · {p.scenes?.length || 0} scenes
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

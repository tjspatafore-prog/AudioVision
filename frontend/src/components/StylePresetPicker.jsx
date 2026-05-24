import { motion } from "framer-motion";

const PRESET_PREVIEW = {
  cinematic: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  anime: "linear-gradient(135deg, #ffd1dc 0%, #c9e4ff 100%)",
  vintage_film: "linear-gradient(135deg, #c9a66b 0%, #6b4423 100%)",
  neon_cyberpunk: "linear-gradient(135deg, #ff006e 0%, #00f5ff 100%)",
  watercolor: "linear-gradient(135deg, #fbc4ab 0%, #a8dadc 100%)",
  oil_painting: "linear-gradient(135deg, #6b3410 0%, #c98b2f 100%)",
  film_noir: "linear-gradient(135deg, #000 0%, #555 100%)",
  pixel_art: "linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 100%)",
  comic_book: "linear-gradient(135deg, #fcd116 0%, #ff4500 100%)",
  pastel_dream: "linear-gradient(135deg, #ffd6e0 0%, #c9b1ff 100%)",
  synthwave: "linear-gradient(135deg, #ff00aa 0%, #00d9ff 100%)",
  documentary: "linear-gradient(135deg, #555 0%, #aaa 100%)",
  lofi_cafe: "linear-gradient(135deg, #c8a17e 0%, #5d4037 100%)",
  surrealist: "linear-gradient(135deg, #fcb045 0%, #fd1d1d 50%, #833ab4 100%)",
  bronze_relief: "linear-gradient(135deg, #4a2c0a 0%, #b87333 50%, #5d3a1a 100%)",
  other: "linear-gradient(135deg, #1a1a1a 0%, #333 100%)",
};

export default function StylePresetPicker({ presets, value, onChange }) {
  if (!presets?.length) return null;
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3" data-testid="style-preset-grid">
      {presets.map((p) => {
        const active = value === p.key;
        return (
          <motion.button
            type="button"
            key={p.key}
            data-testid={`style-preset-${p.key}`}
            onClick={() => onChange(p.key)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className={`relative aspect-square rounded-2xl overflow-hidden border transition-all text-left ${
              active
                ? "border-[#CCFF00] ring-2 ring-[#CCFF00]/40"
                : "border-white/10 hover:border-white/25"
            }`}
            style={{ background: PRESET_PREVIEW[p.key] || PRESET_PREVIEW.cinematic }}
          >
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 p-3 flex flex-col justify-end">
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/70">
                Style
              </div>
              <div className="font-display text-sm font-semibold text-white leading-tight">
                {p.label}
              </div>
            </div>
            {active && (
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#CCFF00] shadow-[0_0_10px_#CCFF00]" />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

# SonicVision AI — Music Video Generator

## Original problem statement
Turn songs into music videos: upload MP3/MP4/WAV, transcribe with accurate timestamps (every 1 or 2 lyric lines), generate a scene image per phrase, overlay editable lyric text on the image, and stitch into an MP4 with a downloadable SRT.

## Architecture
- **Backend** (FastAPI on :8001, `/api` prefix)
  - `server.py` — REST endpoints, pipeline orchestration, subprocess-based render cancellation
  - `ai_services.py` — Whisper STT (segment timestamps) + Gemini Nano Banana image gen (normalized to PNG) + SRT builder
  - `video_engine.py` — MoviePy + PIL text overlay (Ken Burns zoom, glassy shadow)
  - `render_runner.py` — subprocess entrypoint to render so we can SIGTERM ffmpeg on cancel
  - MongoDB stores `Project` documents (id, scenes, overlay style, status, progress)
  - Files persisted at `/app/backend/storage/{project_id}/`
- **Frontend** (React + Tailwind + shadcn + framer-motion)
  - `/` Upload page (drag-drop, style preset grid, aspect ratio, phrase grouping)
  - `/projects` Library (project history grid w/ thumbnails)
  - `/projects/:id` Progress view (live polling, big STOP button, scene thumbnails)
  - `/projects/:id/editor` Editor (preview player, overlay controls, per-scene edits & regen, MP4/SRT download, re-render)
- **Integrations**: Emergent Universal LLM key powers both Whisper + Nano Banana.

## User personas
- Indie musician / hobbyist wanting a quick lyric video
- Creator producing Shorts/Reels visuals from a single track

## What's been implemented (2026-02)
- End-to-end pipeline: upload → transcribe → group → parallel image gen (sem=3) → MoviePy render → SRT
- 15 style presets + custom style option
- 16:9 / 9:16 aspect ratios
- 720p / 1080p resolution toggle (per project, picked at upload)
- Multi-image-per-scene (1/2/3) with alternating Ken Burns pans + crossfade per scene
- Stop/cancel mid-pipeline (SIGTERM ffmpeg via subprocess group); `_is_cancelled` also catches mid-pipeline DELETEs
- Resume / re-render after edits
- Per-scene editing: text + start timestamp (auto-adjusts prev scene end)
- **Per-scene style override** — each scene can override the project-wide visual style; pipeline + regenerate-image both honor it
- Regenerate any specific image variation (image_idx 0/1/2) on a scene
- Overlay controls: font size, color, shadow opacity/blur, position
- **Burn-subtitles toggle** — when off, video renders without baked-in lyric text (SRT sidecar is still always exported)
- MP4 + SRT downloads, embedded preview player, project history list with delete
- Waveform scrubber (wavesurfer.js) with draggable scene-region markers — click to jump, drag left edge to nudge a scene's start time
- Share-to-social teaser bundle: finds the loudest 15s of audio, ffmpeg re-cuts to 9:16 + 1:1 MP4s with blurred-cover letterboxing (now uses imageio-ffmpeg's bundled binary — portable across containers)
- **Full frontend redesign (LyricVision style)**: Outfit/IBM Plex fonts, amber accent on near-black, "Pro NLE" 1px borders, horizontal scene timeline, modal scene-edit dialog with style picker, dashboard hero, processing stepper
- Tested across 4 iterations: 10/10 latest tests pass; all earlier features confirmed working

## Prioritized backlog
- P1: Audio waveform scrubber synced to scene markers in the editor
- P1: Multi-image-per-scene with auto Ken-Burns variety
- P2: YouTube URL import (yt-dlp) once user opts in
- P2: Style mixing (per-scene style override)
- P2: Burn-in vs soft-sub SRT toggle for the final MP4

## Next tasks
- Ship audio waveform timeline (huge UX upgrade)
- Multi-resolution exports (1080p / 720p)

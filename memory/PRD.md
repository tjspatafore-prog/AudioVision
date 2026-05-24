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
- Stop/cancel mid-pipeline (SIGTERM ffmpeg via subprocess group)
- Resume / re-render after edits
- Per-scene editing: text + start timestamp (auto-adjusts prev scene end)
- Regenerate any scene image individually
- Overlay controls: font size, color, shadow opacity/blur, position
- MP4 + SRT downloads, embedded preview player, project history list with delete
- 17/17 endpoints verified by testing subagent; only blocker observed is per-key Universal LLM budget

## Prioritized backlog
- P1: Audio waveform scrubber synced to scene markers in the editor
- P1: Multi-image-per-scene with auto Ken-Burns variety
- P2: YouTube URL import (yt-dlp) once user opts in
- P2: Style mixing (per-scene style override)
- P2: Burn-in vs soft-sub SRT toggle for the final MP4

## Next tasks
- Ship audio waveform timeline (huge UX upgrade)
- Multi-resolution exports (1080p / 720p)

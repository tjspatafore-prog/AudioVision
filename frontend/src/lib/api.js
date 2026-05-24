import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const fileUrl = (projectId, filename) =>
  `${API}/files/${projectId}/${filename}`;

export const videoUrl = (project) =>
  project?.video_filename ? fileUrl(project.id, project.video_filename) : null;

export const downloadVideoUrl = (projectId) =>
  `${API}/projects/${projectId}/video`;

export const downloadSrtUrl = (projectId) =>
  `${API}/projects/${projectId}/srt`;

export const audioUrl = (projectId) =>
  `${API}/projects/${projectId}/audio`;

export const teaserUrl = (projectId, ratio /* "9:16" | "1:1" */) =>
  `${API}/projects/${projectId}/teaser/${ratio.replace(":", "-")}`;

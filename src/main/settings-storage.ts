import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { AppSettings, defaultSettings, normalizeSettings } from "../shared/app-settings.js";

const settingsFile = "settings.json";

export async function loadSettings(userDataPath: string): Promise<AppSettings> {
  try {
    const raw = await readFile(path.join(userDataPath, settingsFile), "utf8");
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return { ...defaultSettings };
  }
}

export async function saveSettings(userDataPath: string, settings: AppSettings): Promise<void> {
  await mkdir(userDataPath, { recursive: true });
  await writeFile(path.join(userDataPath, settingsFile), JSON.stringify(normalizeSettings(settings), null, 2), "utf8");
}

import fs from "fs";
import path from "path";

export type ServiceRequest = {
  id: string;
  name: string;
  phone: string;
  service: string;
  note: string;
  status: "pending" | "in_progress" | "completed";
  createdAt: string;
};

export type TrendingBanner = {
  badgeBn: string;
  badgeEn: string;
  seasonBn: string;
  seasonEn: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  href: string;
};

export type Database = {
  requests: ServiceRequest[];
  trending: TrendingBanner;
};

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "db.json");

const DEFAULT_DB: Database = {
  requests: [],
  trending: {
    badgeBn: "চলমান ট্রেন্ডিং আবেদন",
    badgeEn: "TRENDING NOW",
    seasonBn: "ভর্তি ২০২৬–২৭",
    seasonEn: "Admission 2026–27",
    titleBn: "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি",
    titleEn: "NU Honours Admission",
    subtitleBn: "কলেজ চয়েস ও অনলাইন আবেদন চলছে",
    subtitleEn: "College choice & online form open",
    href: "/admissions/national-university",
  },
};

export function readDb(): Database {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
      return DEFAULT_DB;
    }
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw) as Database;
  } catch {
    return DEFAULT_DB;
  }
}

export function writeDb(db: Database): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

import type { Metadata } from "next";
import { WorkerLayoutClient } from "./WorkerLayoutClient";

export default function WorkerSectionLayout({ children }: { children: React.ReactNode }) {
  return <WorkerLayoutClient>{children}</WorkerLayoutClient>;
}

export const metadata: Metadata = {
  manifest: "/manifest-worker.webmanifest",
  themeColor: "#0ea5e9",
};

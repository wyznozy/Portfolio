import type { Metadata } from "next";
import { GarenSection } from "../components/GarenSection";
import { SocialsSection } from "../components/SocialsSection";

// Unlisted page: nothing on the site links here, and search engines are asked not to index it.
export const metadata: Metadata = {
  title: "Garen Lab | Michael Chau",
  description: "Compare League of Legends Garen builds by E spin damage.",
  robots: { index: false, follow: false },
};

export default function GarenPage() {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <main className="flex-1">
        <GarenSection />
      </main>
      <footer className="px-6 py-4 border-t border-white/5">
        <SocialsSection show />
      </footer>
    </div>
  );
}

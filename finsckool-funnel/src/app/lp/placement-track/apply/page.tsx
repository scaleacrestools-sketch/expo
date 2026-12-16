import type { Metadata } from "next";
import { ApplicationForm } from "@/components/apply/ApplicationForm";

export const metadata: Metadata = {
  title: { absolute: "Apply — Finance Career Advancement & Placement Track | Finsckool" },
  description: "Your free application to the Finsckool Finance Career Advancement & Placement Track.",
  robots: { index: false, follow: false },
};

export default function ApplyPage() {
  return <ApplicationForm />;
}

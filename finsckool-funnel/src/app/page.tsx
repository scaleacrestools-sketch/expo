import { redirect } from "next/navigation";
import { PT_PATH } from "@/lib/placement-track/config";

/** Standalone preview only: the real Finsckool app owns "/". */
export default function Root() {
  redirect(PT_PATH);
}

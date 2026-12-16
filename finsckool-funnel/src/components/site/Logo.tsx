import Image from "next/image";

/** The official logo is a white wordmark (logo.webp), so it always sits on an ink plate. */
export function Logo({ size = "md", plate = true }: { size?: "sm" | "md"; plate?: boolean }) {
  const img = (
    <Image
      src="/assets/image/logo.webp"
      alt="Finsckool — The School of Finance"
      width={715}
      height={207}
      priority
      className={size === "sm" ? "h-6 w-auto" : "h-7 w-auto sm:h-8"}
    />
  );
  if (!plate) return img;
  return <span className="inline-flex items-center rounded-[10px] bg-ink-900 px-2.5 py-1.5">{img}</span>;
}

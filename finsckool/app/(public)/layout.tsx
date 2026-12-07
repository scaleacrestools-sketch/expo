// The public funnel has no marketing chrome. Each screen (registration, checkout, sign-in) owns its layout.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div id="main" className="min-h-screen">{children}</div>;
}

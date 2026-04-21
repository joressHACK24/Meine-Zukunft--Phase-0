import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="page-wrap">
      <div className="container" style={{ paddingTop: "4rem", display: "grid", gap: "1.25rem" }}>
        <h1 style={{ margin: 0, fontSize: "2.3rem" }}>Learn English with AI Tutors</h1>
        <p className="muted" style={{ maxWidth: 680 }}>
          Praktika-style experience on web: personalized tutors, realistic roleplay, and instant
          feedback on each answer.
        </p>
        <div style={{ display: "flex", gap: "0.7rem" }}>
          <Link className="btn" href="/onboarding">
            Start placement
          </Link>
          <Link
            href="/tutors"
            style={{
              padding: "0.7rem 1rem",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.2)"
            }}
          >
            See tutors
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="page-wrap">
      <div className="container" style={{ maxWidth: 420, paddingTop: "6rem" }}>
        <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.9rem" }}>
          <h2 style={{ margin: 0 }}>Welcome back</h2>
          <p className="muted" style={{ margin: 0 }}>
            Temporary auth screen. After login, run placement to personalize your learning path.
          </p>
          <input
            placeholder="Email"
            style={{
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(5,10,22,0.7)",
              color: "white",
              padding: "0.7rem"
            }}
          />
          <input
            placeholder="Password"
            type="password"
            style={{
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(5,10,22,0.7)",
              color: "white",
              padding: "0.7rem"
            }}
          />
          <Link href="/onboarding" className="btn" style={{ textAlign: "center" }}>
            Continue
          </Link>
        </section>
      </div>
    </main>
  );
}

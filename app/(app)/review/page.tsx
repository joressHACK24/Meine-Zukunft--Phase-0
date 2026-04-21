import { SpacedReview } from "@/components/spaced-review";
import { reviewCardsSeed } from "@/lib/mock-data";

export default function ReviewPage() {
  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <div>
        <h1 style={{ marginBottom: "0.25rem" }}>Memory review</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          Train high-frequency phrases with spaced repetition and adaptive difficulty.
        </p>
      </div>
      <SpacedReview initialCards={reviewCardsSeed} />
    </section>
  );
}

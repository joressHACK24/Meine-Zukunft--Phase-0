import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonChat } from "@/components/lesson-chat";
import { lessonSeed, tutors } from "@/lib/mock-data";

type Props = {
  params: { tutorId: string };
};

export default function LessonPage({ params }: Props) {
  const tutor = tutors.find((entry) => entry.id === params.tutorId);
  if (!tutor) notFound();

  const messages = lessonSeed[tutor.id] ?? [];

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0 }}>
            {tutor.avatar} Lesson with {tutor.name}
          </h1>
          <p className="muted" style={{ margin: "0.4rem 0 0 0" }}>
            Scenario roleplay + instant corrections + speaking workflow
          </p>
        </div>
        <Link href="/tutors" className="muted">
          Back to tutors
        </Link>
      </div>
      <LessonChat tutor={tutor} initialMessages={messages} />
    </section>
  );
}

const steps = [
  { title: "Share your plan", body: "Add where and when you want to travel." },
  {
    title: "Compatible plans are suggested",
    body: "Students with similar routes and times can be shown to each other once matching launches.",
  },
  { title: "You decide", body: "Review suggestions and choose whether to get in touch. Nothing happens automatically." },
];

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works"
      className="flex flex-col gap-4 rounded-vit-lg border border-line-default bg-surface-page p-6 shadow-vit-card"
    >
      <h2 id="how-it-works" className="text-h3 text-content-primary">
        How matching will work
      </h2>
      <ol className="flex flex-col gap-4">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-vit-full bg-surface-primary-subtle text-label text-content-brand"
            >
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-label text-content-primary">{s.title}</p>
              <p className="text-body-sm text-content-secondary">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="border-t border-line-default pt-4 text-caption text-content-secondary">
        Matching isn&apos;t live yet, so no suggestions are shown in this preview.
      </p>
    </section>
  );
}

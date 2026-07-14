type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-200">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-black text-white md:text-4xl">{title}</h2>
      {description ? (
        <p className="mt-3 text-base leading-7 text-slate-300">{description}</p>
      ) : null}
    </div>
  );
}

const SectionHeader = ({
  heading,
  subHeading,
  description,
}: {
  heading: string;
  subHeading: string;
  description: string;
}) => {
  return (
    <section className="text-center max-w-2xl mx-auto mb-8">
      <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-3">
        {subHeading}
      </p>
      <h1 className="text-3xl md:text-5xl font-serif font-medium tracking-wide leading-[1.12] text-foreground mb-4">
        {heading}
      </h1>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </section>
  );
};

export default SectionHeader;

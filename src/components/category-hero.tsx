import Image from "next/image";

export function CategoryHero({
  title,
  subtitle,
  image,
  pills,
  active,
  onSelect,
}: {
  title: string;
  subtitle: string;
  image: string;
  pills: string[];
  active: string;
  onSelect: (label: string) => void;
}) {
  return (
    <header className="relative h-[420px] overflow-hidden bg-[#1C1416] md:h-[460px]">
      <Image src={image} alt="" fill priority sizes="100vw" className="object-cover object-[center_20%] md:object-center" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,16,18,0.28)_0%,rgba(22,16,18,0.42)_46%,rgba(22,16,18,0.62)_100%)]" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 pb-16 text-center text-[#F7F1EE]">
        <h1 className="font-display text-4xl leading-none tracking-[-0.03em] sm:text-5xl md:text-6xl">{title}</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#F7F1EE]/85">{subtitle}</p>
      </div>
      <div className="absolute inset-x-0 bottom-4 z-10 px-4">
        <div className="mx-auto flex max-w-[1380px] justify-center gap-2 overflow-x-auto" aria-label="Filter products">
          {pills.map((label) => {
            const selected = active === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onSelect(label)}
                aria-pressed={selected}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] backdrop-blur-md ${
                  selected
                    ? "border-white/80 bg-white/85 text-[#1C1416]"
                    : "border-white/35 bg-white/15 text-[#F7F1EE]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}

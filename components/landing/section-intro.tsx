import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** The one heading pattern every landing section uses, so the rhythm stays identical. */
export function SectionIntro({ eyebrow, title, children, className = "" }: Props) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
      <h2 className="name-type mt-4 text-balance text-[clamp(2rem,4.2vw,3.25rem)]">{title}</h2>
      {children && <p className="mt-5 max-w-xl text-pretty text-[17px] leading-relaxed text-muted-foreground">{children}</p>}
    </div>
  );
}

import type { ThemeName } from "../../shared/types";

const THEMES: { name: ThemeName; label: string }[] = [
  { name: "midnight", label: "Midnight" },
  { name: "neon", label: "Neon" },
  { name: "purple", label: "Purple" },
  { name: "gold", label: "Gold" },
  { name: "light", label: "Light" },
];

interface Props {
  current: ThemeName;
  onChange: (theme: ThemeName) => void;
}

export default function ThemeSwitcher({ current, onChange }: Props) {
  return (
    <div className="theme-switcher">
      {THEMES.map((t) => (
        <button
          key={t.name}
          className={`theme-dot${current === t.name ? " active" : ""}`}
          data-t={t.name}
          data-tip={t.label}
          onClick={() => onChange(t.name)}
          title={t.label}
          aria-label={`Switch to ${t.label} theme`}
        />
      ))}
    </div>
  );
}

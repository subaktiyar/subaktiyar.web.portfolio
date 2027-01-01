const paths = {
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  posts: "M6 3h8l5 5v13H6ZM14 3v5h5M9.5 13h6M9.5 17h6",
  projects: "M3 6.5h6l2 2.5h10v10.5H3Z",
  experience: "M3 8h18v12H3ZM8.5 8V4.5h7V8M3 13h18",
  education: "M2 9.5 12 5l10 4.5L12 14ZM6 11.5v5c3 2.5 9 2.5 12 0v-5M22 9.5v5.5",
  certifications: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12M8.5 14 7 21.5l5-2.5 5 2.5-1.5-7.5",
  profile: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.5 20.5c.6-3.6 3.6-5.5 7.5-5.5s6.9 1.9 7.5 5.5",
  external: "M14 4h6v6M20 4l-9 9M17 14v6H4V7h6",
  signOut: "M14 4H5v16h9M10 12h11M17.5 8.5 21 12l-3.5 3.5",
};

export type IconName = keyof typeof paths;

/** Ikon garis 24×24. Selalu hiasan: teks atau aria-label ada di tombol atau link-nya. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={`icon${className ? ` ${className}` : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

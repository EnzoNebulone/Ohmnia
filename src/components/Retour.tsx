import Link from "next/link";

/**
 * La flèche de retour d'une mission, d'un défi, d'un montage ou d'un boss : un rond jaune, la flèche seule,
 * dessinée (pas un caractère) pour tomber pile au centre. La destination est dite par l'info-bulle.
 */
export function Retour({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="retour-rond" aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </Link>
  );
}

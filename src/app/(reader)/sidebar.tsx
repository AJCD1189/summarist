"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiBookOpen, FiBookmark, FiCompass, FiHelpCircle, FiSearch, FiSettings } from "react-icons/fi";
import { AccountButton } from "../../components/auth";

const destinations = [
  { label: "For you", path: "/for-you", Icon: FiCompass },
  { label: "My Library", path: "/library", Icon: FiBookOpen },
  { label: "Highlights", Icon: FiBookmark },
  { label: "Search", Icon: FiSearch },
  { label: "Settings", path: "/settings", Icon: FiSettings },
  { label: "Help & Support", Icon: FiHelpCircle },
];

export function Sidebar({ sample }: { sample: boolean }) {
  const pathname = usePathname();
  return (
    <aside className="reader-sidebar">
      <nav aria-label="Library navigation">
        <ul>
          {destinations.map(({ label, path, Icon }) => (
            <li key={label}>
              {path ? (
                <Link href={sample ? `${path}?sample=1` : path} aria-current={pathname === path ? "page" : undefined}>
                  <Icon aria-hidden="true" />{label}
                </Link>
              ) : (
                <span aria-disabled="true"><Icon aria-hidden="true" />{label}</span>
              )}
            </li>
          ))}
        </ul>
        <AccountButton />
      </nav>
    </aside>
  );
}

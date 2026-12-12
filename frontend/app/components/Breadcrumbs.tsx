'use client';

import Link from 'next/link';

export default function Breadcrumbs({ path }: { path: string }) {
  const segments = path.split('/').filter(Boolean);

  const crumbs = [
    { label: 'Home', href: '/' },
    ...segments.map((seg, idx) => ({
      label: seg.charAt(0).toUpperCase() + seg.slice(1),
      href: '/' + segments.slice(0, idx + 1).join('/'),
    })),
  ];

  return (
    <nav aria-label="breadcrumb">
      <ol className="breadcrumb">
        {crumbs.map((c, i) => (
          <li
            key={c.href}
            className={`breadcrumb-item ${i === crumbs.length - 1 ? 'active' : ''}`}
            aria-current={i === crumbs.length - 1 ? 'page' : undefined}
          >
            {i === crumbs.length - 1 ? c.label : <Link href={c.href}>{c.label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

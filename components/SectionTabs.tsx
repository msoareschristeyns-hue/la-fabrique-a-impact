import Link from 'next/link';
import { isOn, sectionOf } from '../lib/navigation';
import styles from './Journey.module.css';

export default function SectionTabs({ pathname }: { pathname: string }) {
  const section = sectionOf(pathname);
  if (!section || section.tabs.length < 2) return null;
  return <nav className={styles.tabs} aria-label={section.label}>
    {section.tabs.map(([href, label]) => <Link key={href} href={href} aria-current={isOn(pathname, href) ? 'page' : undefined}>{label}</Link>)}
  </nav>;
}

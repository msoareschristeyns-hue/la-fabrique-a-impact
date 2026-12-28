'use client';
import {ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import dynamic from 'next/dynamic';
import PublicShell from './PublicShell';

const AppShell = dynamic(() => import('./AppShell'), {
  ssr: false,
  loading: () => <main className="formPage"><div className="formWrap"><p role="status">Ouverture de votre espace entreprise…</p></div></main>,
});

const publicRoutes=['/','/connexion','/inscription','/tarifs','/evaluation-rse','/roi','/demo','/mentions-legales','/confidentialite'];

export default function SiteShell({children}:{children:ReactNode}){
  const pathname=usePathname();
  const isPublic=publicRoutes.some(route=>route==='/'?pathname==='/':pathname===route||pathname.startsWith(route+'/'));
  return isPublic?<PublicShell>{children}</PublicShell>:<AppShell>{children}</AppShell>;
}

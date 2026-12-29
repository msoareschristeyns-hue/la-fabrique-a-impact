'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { capGroups, capProfile, capSource, type CapItem, type CapProfile } from '../../lib/valueChainCap';
import styles from './client-requests.module.css';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; count: number | null; profile: CapProfile | null };

const allItems = capGroups.flatMap(group => group.items);
const smallCount = allItems.filter(item => item.small).length;

function ItemList({ filter }: { filter: (item: CapItem) => boolean }) {
  return <>{capGroups.map(group => {
    const items = group.items.filter(filter);
    return items.length > 0 && <section key={group.title} className={styles.group}>
      <h3>{group.title}</h3>
      <ul>{items.map(item => <li key={item.ref}>
        <div><b>{item.title}</b>{item.detail && <p>{item.detail}</p>}</div>
        <span>{item.ref}</span>
      </li>)}</ul>
    </section>;
  })}</>;
}

export default function ClientRequests() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let current = true;
    async function load() {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw userError ?? new Error('Session absente');
      const { data, error } = await supabase.from('company_members')
        .select('company_id,companies(size_band,employee_count)').eq('user_id', user.id).limit(1).maybeSingle();
      if (error) throw error;
      const company = data?.companies as unknown as { size_band: string | null; employee_count: number | null } | null;
      const count = company?.employee_count ?? null;
      if (current) setState({ status: 'ready', count, profile: capProfile(count, company?.size_band ?? null) });
    }
    load().catch(() => { if (current) setState({ status: 'error' }); });
    return () => { current = false; };
  }, []);

  if (state.status === 'loading') return <p role="status">Chargement de votre fiche entreprise…</p>;

  const profile = state.status === 'ready' ? state.profile : null;
  const headcount = state.status === 'ready' && state.count !== null
    ? `${state.count.toLocaleString('fr-FR')} salarié${state.count > 1 ? 's' : ''}` : 'Votre tranche d’effectif';

  return <div className="modulePage">
    <h1>Ce qu’un client peut vous demander</h1>
    <p className={styles.lead}>Les grandes entreprises soumises à la CSRD ne peuvent pas exiger n’importe quelle information de leurs fournisseurs pour leur rapport de durabilité. Un règlement européen fixe une liste maximale, plus courte jusqu’à 10 salariés.</p>

    {state.status === 'error' && <p role="alert" className={styles.answer}>Votre effectif n’a pas pu être lu. Les deux listes sont affichées.</p>}
    {profile === 'small' && <p className={styles.answer}><b>{headcount} : {smallCount} informations au maximum.</b> Aucune ne porte sur l’environnement.</p>}
    {profile === 'large' && <p className={styles.answer}><b>{headcount} : {allItems.length} informations au maximum.</b></p>}
    {profile === 'above' && <p className={styles.answer}><b>{headcount} : ce plafond ne vous protège pas.</b> Il concerne les fournisseurs de 1 000 salariés au plus. La liste reste utile comme repère.</p>}
    {state.status === 'ready' && !profile && <p className={styles.answer}><b>Indiquez votre effectif exact pour savoir quelle liste s’applique.</b> <Link href="/settings/">Compléter ma fiche entreprise</Link></p>}

    {profile === 'small' ? <>
      <h2>Informations que votre client peut exiger</h2>
      <ItemList filter={item => item.small}/>
      <details className={styles.others}>
        <summary>Les {allItems.length - smallCount} informations réservées aux entreprises de plus de 10 salariés</summary>
        <p>Vous pouvez les fournir si vous le souhaitez. Un client ne peut pas les exiger de vous au titre de la CSRD.</p>
        <ItemList filter={item => !item.small}/>
      </details>
    </> : profile ? <>
      <h2>{profile === 'above' ? 'Liste de référence' : 'Informations que votre client peut exiger'}</h2>
      <ItemList filter={() => true}/>
    </> : <>
      <h2>Quel que soit votre effectif, jusqu’à 1 000 salariés</h2>
      <ItemList filter={item => item.small}/>
      <h2>En plus, au-delà de 10 salariés</h2>
      <ItemList filter={item => !item.small}/>
    </>}

    <section className={styles.limits}>
      <h2>À savoir avant de répondre</h2>
      <ul>
        <li>Ce plafond s’applique aux exercices ouverts à partir du 1er janvier 2027.</li>
        <li>Il limite seulement les demandes faites pour le rapport CSRD. Un client peut demander autre chose pour un autre motif, par exemple une obligation légale ou un cahier des charges.</li>
        <li>Votre client ne doit demander que ce dont il a besoin, même si la liste est plus longue.</li>
        <li>Cette page est une aide à la lecture, pas un avis juridique. En cas de désaccord, consultez le texte ou un conseil.</li>
      </ul>
      <p><a href={capSource} target="_blank" rel="noopener noreferrer">Lire le règlement (UE) 2026/1560, annexe II</a></p>
    </section>
  </div>;
}

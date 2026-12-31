'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Check, X, ShieldCheck, Gift, Clock3, ArrowRight} from 'lucide-react';
import {premiumContactHref} from '../../lib/legal';
import styles from './tarifs.module.css';

const discovery=[
  ['Diagnostic RSE de base',true],
  ['Copilote RSE limité',true],
  ['Parcours de sensibilisation',true],
  ['Export PDF diagnostic',true],
  ['Plan d’action RSE',false],
  ['Bibliothèque de modèles opérationnels',false],
  ['Coffre de preuves RSE',false],
  ['Support prioritaire',false],
];

const premium=[
  ['Diagnostic RSE complet',true],
  ['Copilote RSE contextuel',true],
  ['Parcours de sensibilisation',true],
  ['Export PDF diagnostic',true],
  ['Plan d’action RSE',true],
  ['Bibliothèque de modèles opérationnels',true],
  ['Coffre de preuves RSE',true],
  ['Support prioritaire',true],
];

const comparison=[
  ['Diagnostic RSE',true,true],
  ['Copilote RSE','Limité','Contextuel'],
  ['Parcours de sensibilisation',true,true],
  ['Export PDF diagnostic',true,true],
  ['Plan d’action RSE',false,true],
  ['Bibliothèque de modèles',false,true],
  ['Coffre de preuves RSE',false,true],
  ['Support prioritaire',false,true],
];

function Mark({value}:{value:boolean|string}){
  if(value===true)return <Check className={styles.yes}/>;
  if(value===false)return <X className={styles.no}/>;
  return <span className={styles.textValue}>{value}</span>;
}

export default function Tarifs(){
  const[annual,setAnnual]=useState(false);
  const monthly=annual?40:50;
  return <main className={styles.page}>
    <section className={styles.hero}>
      <span className="publicEyebrow publicMenuEyebrow">LA RSE QUI RENFORCE LA PERFORMANCE DE VOTRE ENTREPRISE</span>
      <h1>Choisissez votre offre</h1>
      <p>Pas du reporting. Pas du greenwashing. Un outil structurant, accessible par abonnement, pour aider chaque TPE/PME à initier ou renforcer une démarche RSE claire, mesurable et alignée avec ses priorités business.</p>
      <div className={styles.toggleWrap}>
        <button className={!annual?styles.toggleActive:''} onClick={()=>setAnnual(false)}>Mensuel</button>
        <button className={annual?styles.toggleActive:''} onClick={()=>setAnnual(true)}>Annuel <small>-20 %</small></button>
      </div>
    </section>

    <p className={styles.launchNote}><strong>Période de lancement :</strong> toutes les fonctions de l’espace sont aujourd’hui accessibles avec un compte gratuit. Le détail ci-dessous présente les offres prévues.</p>

    <section className={styles.plans}>
      <article className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.planEyebrow}>DÉCOUVRIR</span>
          <h2>Pack Découverte</h2>
          <p>Commencez par situer votre maturité RSE.</p>
          <div className={styles.price}><b>0 €</b><span>/ mois</span></div>
          <small>Gratuit pour toujours</small>
        </div>
        <ul>{discovery.map(([label,ok])=><li key={String(label)}>{ok?<Check/>:<X className={styles.off}/>}<span>{label}</span></li>)}</ul>
        <Link className={styles.secondaryCta} href="/inscription/">Créer mon espace</Link>
        <Link className={styles.inlineLink} href="/evaluation-rse/">Essayer le diagnostic sans inscription</Link>
      </article>

      <article className={styles.card+' '+styles.premium}>
        <div className={styles.recommended}>RECOMMANDÉ</div>
        <div className={styles.cardHead}>
          <span className={styles.planEyebrow}>STRUCTURER & PILOTER</span>
          <h2>Premium</h2>
          <p>Passez du diagnostic à l’action.</p>
          <div className={styles.price}><b>{monthly} €</b><span>HT / mois</span></div>
          <small>{annual?'480 € HT facturés annuellement':'600 € HT sur 12 mois, sans engagement annuel'}</small>
        </div>
        <ul>{premium.map(([label])=><li key={String(label)}><Check/><span>{label}</span></li>)}</ul>
        <a className={styles.primaryCta} href={premiumContactHref}>Demander l’offre Premium <ArrowRight/></a>
        <span className={styles.planNote}>Nous convenons ensemble de l’activation et de la facturation.</span>
        <span className={styles.planNote}>{annual?'Équivalent à 40 € HT par mois':'Résiliable à tout moment'}</span>
      </article>
    </section>

    <section className={styles.roiTeaser} aria-labelledby="renvoi-roi">
      <div>
        <h2 id="renvoi-roi">Combien de temps pourriez-vous gagner ?</h2>
        <p>Indiquez vos activités RSE et le temps que vous y passez : le simulateur estime les heures libérées et leur valeur.</p>
      </div>
      <Link className={styles.primaryCta} href="/roi/">Ouvrir le simulateur <ArrowRight aria-hidden="true"/></Link>
    </section>

    <section className={styles.comparison}>
      <div className={styles.sectionHead}>
        <span>COMPARAISON DÉTAILLÉE</span>
        <h2>Choisissez le niveau d’accompagnement adapté à votre entreprise.</h2>
      </div>
      <div className={styles.table}>
        <div className={styles.tableHead}><b>Fonctionnalité</b><b>Découverte</b><b>Premium</b></div>
        {comparison.map(([label,free,pro])=><div className={styles.row} key={String(label)}><span>{label}</span><div><Mark value={free as boolean|string}/></div><div className={styles.proCol}><Mark value={pro as boolean|string}/></div></div>)}
      </div>
    </section>

    <section className={styles.valueStrip}>
      <div><ShieldCheck/><span><b>Confidentiel</b><small>Vos données restent privées</small></span></div>
      <div><Gift/><span><b>Sans engagement</b><small>Commencez simplement</small></span></div>
      <div><Clock3/><span><b>Résiliation à tout moment</b><small>Vous gardez la maîtrise</small></span></div>
    </section>
  </main>
}
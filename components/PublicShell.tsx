'use client';
import Link from 'next/link';
import {ReactNode,useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {Menu,X,ArrowRight,ArrowUp,Info,Route,MonitorPlay,ClipboardCheck,Calculator,Tag,LockKeyhole} from 'lucide-react';
import LegalLinks from './LegalLinks';

const nav=[
 {href:'/#apropos',label:'À propos',Icon:Info},
 {href:'/#methode',label:'La méthode',Icon:Route},
 {href:'/demo/',label:'Démo',Icon:MonitorPlay},
 {href:'/evaluation-rse/',label:'Évaluation RSE',Icon:ClipboardCheck},
 {href:'/roi/',label:'Simulateur ROI',Icon:Calculator},
 {href:'/tarifs/',label:'Tarifs',Icon:Tag},
 {href:'/connexion/',label:'Espace privé',Icon:LockKeyhole},
] as const;

export default function PublicShell({children}:{children:ReactNode}){
 const pathname=usePathname();
 const[open,setOpen]=useState(false);
 const[activeHash,setActiveHash]=useState('');
 const[scrolled,setScrolled]=useState(false);
 const[showTop,setShowTop]=useState(false);
 const menuButton=useRef<HTMLButtonElement>(null);
 const brand=useRef<HTMLAnchorElement>(null);
 const content=useRef<HTMLDivElement>(null);
 const isHome=pathname==='/';
 const topEnabled=isHome||pathname.startsWith('/tarifs')||pathname.startsWith('/roi');

 useEffect(()=>{
   let frame=0;
   const update=()=>{
     frame=0;
     setScrolled(window.scrollY>12);
     setShowTop(window.scrollY>Math.max(500,window.innerHeight*.8));
   };
   const onScroll=()=>{if(!frame)frame=window.requestAnimationFrame(update)};
   update();
   window.addEventListener('scroll',onScroll,{passive:true});
   window.addEventListener('resize',onScroll);
   return()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);if(frame)window.cancelAnimationFrame(frame)};
 },[pathname]);

 useEffect(()=>{
   if(!open)return;
   const onKey=(event:KeyboardEvent)=>{
     if(event.key==='Escape'){setOpen(false);menuButton.current?.focus()}
   };
   window.addEventListener('keydown',onKey);
   return()=>window.removeEventListener('keydown',onKey);
 },[open]);

 useEffect(()=>{
   if(!isHome||!content.current||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const observer=new IntersectionObserver(entries=>{
     entries.forEach(entry=>{
       if(!entry.isIntersecting)return;
       entry.target.setAttribute('data-motion-entered','true');
       observer.unobserve(entry.target);
     });
   },{threshold:.12});
   content.current.querySelectorAll('[data-public-reveal]').forEach(element=>{
     // Do not animate already-visible content or hide content before JS is ready.
     if(element.getBoundingClientRect().top>=window.innerHeight)observer.observe(element);
   });
   return()=>observer.disconnect();
 },[isHome]);

 const backToTop=()=>{
   brand.current?.focus({preventScroll:true});
   window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 };
 useEffect(()=>{
   const sync=()=>setActiveHash(window.location.hash||'');
   sync();
   window.addEventListener('hashchange',sync);
   return()=>window.removeEventListener('hashchange',sync);
 },[pathname]);
 const isActive=(href:string)=>{
   if(href.startsWith('/demo'))return pathname.startsWith('/demo');
   if(href.startsWith('/tarifs'))return pathname.startsWith('/tarifs');
   if(href.startsWith('/roi'))return pathname.startsWith('/roi');
   if(href.startsWith('/evaluation-rse'))return pathname.startsWith('/evaluation-rse');
   if(href.startsWith('/connexion'))return pathname.startsWith('/connexion');
   if(pathname!=='/')return false;
   if(href.includes('#apropos'))return activeHash==='#apropos';
   if(href.includes('#methode'))return activeHash==='#methode';
   return false;
 };
 const handleNavClick=(href:string)=>{
   if(href.includes('#'))setActiveHash('#'+href.split('#')[1]);
   setOpen(false);
 };
 return <div className="publicSite" data-public-home={isHome?'true':undefined}>
   <header className="publicNav" data-scrolled={scrolled?'true':undefined}>
     <div className="publicNavInner">
       <Link href="/" ref={brand} className="publicBrand" onClick={()=>{setOpen(false);setActiveHash('')}}><img src="/logo-la-fabrique-impact.svg?v=2" alt="La Fabrique à Impact"/></Link>
       <nav className="publicDesktopNav" aria-label="Navigation principale">
         {nav.map(item=><Link key={item.href} href={item.href} onClick={()=>handleNavClick(item.href)} className={`${isActive(item.href)?'active':''} ${item.href.startsWith('/connexion')?'connexionNav':''}`.trim()} aria-current={isActive(item.href)?(item.href.includes('#')?'location':'page'):undefined}><item.Icon className="navIcon" aria-hidden="true"/><span>{item.label}</span></Link>)}
       </nav>
       <Link href="/evaluation-rse/" className="publicCta">Évaluer ma maturité <ArrowRight/></Link>
       <button ref={menuButton} type="button" className="publicMenuButton" onClick={()=>setOpen(v=>!v)} aria-controls="public-mobile-nav" aria-expanded={open} aria-label={open?'Fermer le menu':'Ouvrir le menu'}>{open?<X/>:<Menu/>}</button>
     </div>
     <nav id="public-mobile-nav" className="publicMobileNav" aria-label="Navigation mobile" hidden={!open}>
       {nav.map(item=><Link key={item.href} href={item.href} onClick={()=>handleNavClick(item.href)} className={`${isActive(item.href)?'active':''} ${item.href.startsWith('/connexion')?'connexionNav':''}`.trim()} aria-current={isActive(item.href)?(item.href.includes('#')?'location':'page'):undefined}><item.Icon className="navIcon" aria-hidden="true"/><b>{item.label}</b><ArrowRight/></Link>)}
     </nav>
   </header>
   <div className="publicContent" ref={content}>{children}</div>
   {!isHome&&<footer className="publicLegalFooter"><span>© 2026 La Fabrique à Impact</span><LegalLinks/></footer>}
   {topEnabled&&showTop&&<button type="button" className="publicBackToTop" onClick={backToTop} aria-label="Retour en haut de page"><ArrowUp size={21} aria-hidden="true"/></button>}
 </div>
}
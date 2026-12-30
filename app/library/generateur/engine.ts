import modelsData from './models.json';
import type {CompanyProcess} from '../../../lib/companyOrganisation';

type Grid={title:string;rows:string[][]};
export type Model={id:string;title:string;group:string;aim:string};
export type FormValues=Record<string,string>;
export type Logo={bytes:Uint8Array;width:number;height:number;url:string};
export type Evidence={theme:string;pillar:string;status:string;criterion:string;claim:string;scope:string;ref:string;revision:string;date:string;owner:string;page:string;limit:string;action:string;realDoc:boolean};
type Options={profile:FormValues;doc:FormValues;examples?:boolean;evidence?:Evidence[];processes?:CompanyProcess[]};
type Prepared={company:string;title:string;status:string;aim:string;identity:[string,string][];details:[string,string][];sections:string[][];grids:Grid[];missing:string[];check:string};
export const models:Model[]=modelsData;
// Shared, dependency-free document engine used by the private prototype.
// CommonJS keeps the same functions testable in Node (without a browser).
export const profile=require('./profile.js') as {
 fields:[key:string,label:string,autocomplete:string,length:number][];
 tailored:Record<string,[string,string]>;
 prepare(m:Model,company:string,p:FormValues,d:FormValues,o:Options):Prepared;
};
export const docx=require('./generator.js') as {
 create(m:Model,company:string,logo:Logo|null,opts:Options):Uint8Array;
 fileName(company:string,title:string):string;
};
export const evidence=require('./evidence.js') as {
 themes:Record<string,string>;
 pillars:Record<string,string>;
 decisions:Record<string,string>;
 ecoReview(r:Evidence):string;
 ecoMatrix(rows:Evidence[]):Grid|null;
};

export const emptyEvidence:Evidence={theme:'',pillar:'',status:'pending',criterion:'',claim:'',scope:'',ref:'',revision:'',date:'',owner:'',page:'',limit:'',action:'',realDoc:false};
export const profileKey=(uid:string,cid:string)=>`lafi.generator.profile.v1:${uid}:${cid}`;
export function readProfile(storage:Pick<Storage,'getItem'>,key:string){
 const result:FormValues={};
 try{
  const raw=JSON.parse(storage.getItem(key)||'null');
  for(const [id,,,max] of profile.fields)if(id!=='company'&&raw&&typeof raw[id]==='string')result[id]=raw[id].slice(0,max);
 }catch{/* A corrupt local preference must not block opening the generator. */}
 return result;
}
export function trustedLogo(raw:string,companyId:string){
 try{
  const actual=new URL(raw);
  const api=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL||'');
  const prefix=`/storage/v1/object/public/fabrique-company-branding/${companyId}/`;
  return actual.origin===api.origin&&!actual.username&&!actual.password&&actual.pathname.startsWith(prefix)&&/^logo-[a-zA-Z0-9._-]+$/.test(actual.pathname.slice(prefix.length))?actual.href:null;
 }catch{return null;}
}
export async function makeLogo(blob:Blob):Promise<Logo>{
 if(blob.size>8*1024*1024||!['image/png','image/jpeg','image/webp','image/svg+xml'].includes(blob.type))throw Error('Choisissez une image valide de 8 Mo maximum.');
 const url=URL.createObjectURL(blob);
 try{
  const image=new Image();image.src=url;await image.decode();
  if(!image.naturalWidth||!image.naturalHeight)throw Error('Dimensions du logo introuvables.');
  const scale=Math.min(1,640/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Conversion du logo indisponible sur cet appareil.');
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Conversion PNG impossible.')),'image/png'));
  return{bytes:new Uint8Array(await png.arrayBuffer()),url:canvas.toDataURL('image/png'),width:canvas.width,height:canvas.height};
 }finally{URL.revokeObjectURL(url);}
}

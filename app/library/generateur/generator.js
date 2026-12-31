(function(root){
  'use strict';
  const XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', W='http://schemas.openxmlformats.org/wordprocessingml/2006/main', REL='http://schemas.openxmlformats.org/package/2006/relationships', OFF='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const enc=new TextEncoder();
  const clean=x=>String(x??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g,'');
  const xml=x=>clean(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const tableCRC=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
  function crc(bytes){let c=0xffffffff;for(const b of bytes)c=tableCRC[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
  function concat(parts){let out=new Uint8Array(parts.reduce((a,x)=>a+x.length,0)),off=0;for(const x of parts){out.set(x,off);off+=x.length;}return out;}
  function zip(files){
    let pos=0,local=[],central=[];
    for(const [name,value] of files){
      const f=enc.encode(name),data=typeof value==='string'?enc.encode(value):value,c=crc(data),l=new Uint8Array(30),d=new Uint8Array(46),lv=new DataView(l.buffer),dv=new DataView(d.buffer);
      lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint16(12,33,true);lv.setUint32(14,c,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,f.length,true);
      dv.setUint32(0,0x02014b50,true);dv.setUint16(4,20,true);dv.setUint16(6,20,true);dv.setUint16(8,0x800,true);dv.setUint16(14,33,true);dv.setUint32(16,c,true);dv.setUint32(20,data.length,true);dv.setUint32(24,data.length,true);dv.setUint16(28,f.length,true);dv.setUint32(42,pos,true);
      local.push(l,f,data);central.push(d,f);pos+=30+f.length+data.length;
    }
    const index=concat(central),end=new Uint8Array(22),e=new DataView(end.buffer);
    e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,index.length,true);e.setUint32(16,pos,true);
    return concat([...local,index,end]);
  }
  const styles=XML+'<w:styles xmlns:w="'+W+'"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="21"/><w:lang w:val="fr-FR"/><w:color w:val="182B2A"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="95"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:styleId="Normal" w:default="1"><w:name w:val="Normal"/></w:style></w:styles>';
  function p(s,{size=21, bold=false, color='182B2A', before=0,after=95,keep=false,page=false}={}){
    return '<w:p><w:pPr>'+(keep?'<w:keepNext/>':'')+(page?'<w:pageBreakBefore/>':'')+'<w:spacing w:before="'+before+'" w:after="'+after+'"/></w:pPr><w:r><w:rPr>'+(bold?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>';
  }
  function picture(logo){
    const scale=Math.min(1450000/logo.width,570000/logo.height),cx=Math.max(1,Math.round(logo.width*scale)),cy=Math.max(1,Math.round(logo.height*scale));
    return '<w:p><w:pPr><w:jc w:val="right"/><w:spacing w:after="100"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="1" name="Logo entreprise" descr="Logo de l’entreprise"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="Logo entreprise"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }
  function tbl(grid){
    const widths=grid[0].length===3?[1950,4230,3000]:Array.from({length:grid[0].length},()=>Math.floor(9180/grid[0].length)), cols=widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('');
    return '<w:tbl><w:tblPr><w:tblW w:w="9180" w:type="dxa"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="6" w:color="CBD7D1"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="100" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cols+'</w:tblGrid>'+grid.map((r,j)=>'<w:tr><w:trPr><w:cantSplit/>'+(j===0?'<w:tblHeader/>':'')+'</w:trPr>'+r.map((v,k)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[k]+'" w:type="dxa"/>'+(j===0?'<w:shd w:fill="E5EFE8"/>':'')+'</w:tcPr>'+p(v,{bold:j===0,size:19,after:0,keep:j===0})+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
  }
  function fileName(company,title){return [company,title].map(x=>clean(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'Document').join('_')+'.docx';}
  function create(model,company,logo,opts={}){
    if(!model||!company||!company.trim())throw new Error('Choisissez un modèle et indiquez le nom de l’entreprise.');
    if(logo&&(!logo.bytes||!logo.width||!logo.height))throw new Error('Le logo n’est pas valide.');
    const profileApi=typeof module!=='undefined'&&module.exports?require('./profile.js'):root.LafiProfile;
    const ev=typeof module!=='undefined'&&module.exports?require('./evidence.js'):root.LafiEvidence;
    const data=opts.evidence||[];
    const d=opts.handoff?ev.presentation(model,opts.handoff,data,opts):profileApi.prepare(model,company,opts.profile,opts.doc,opts);
    const appendix=!opts.handoff&&(model.id==='18'?ev.ecoMatrix(data,opts.today):ev.internal(data));
    if(appendix)d.grids.push(appendix);
    const date=opts.date||new Intl.DateTimeFormat('fr-FR').format(new Date());
    const heading=t=>p(t,{size:26,bold:true,color:'164537',before:190,after:90,keep:true});
    const body=(logo?picture(logo):'')+p(company,{size:23,bold:true,color:'23604C',after:120,keep:true})+p(d.title,{size:38,bold:true,color:'13352F',keep:true,after:210})+
      p(d.status,{size:19,bold:true,color:'594227',keep:true})+
      d.identity.map(([k,v])=>p(k+' : '+v,{size:19,color:'435D55'})).join('')+
      p('Généré le '+date+' (date de création, non de validation)',{size:18,color:'435D55'})+
      d.details.map(([k,v])=>p(k+' : '+v,{size:19,color:'435D55'})).join('')+
      p(d.aim,{bold:true,before:130,after:140})+
      d.sections.map(([head,...lines])=>heading(head)+lines.map(l=>p(l)).join('')).join('')+
      (d.handoff?'':p(d.title+' · Mise en pratique',{size:23,bold:true,color:'23604C',before:0,after:150,keep:true,page:true}))+
      d.grids.map(g=>heading(g.title)+tbl(g.rows)).join('')+
      heading(d.handoff?'Avant transmission':'Avant approbation')+p(d.check,{size:20})+
      (d.missing.length?p('À compléter : '+d.missing.join(', ')+'.',{size:19}):'')+
      (d.handoff?'':p('Approbation (nom et date) : à renseigner après revue.',{size:19,after:120}))+
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1250" w:right="1250" w:bottom="1250" w:left="1250" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr>';
    return packageDocx(body,logo);
  }
  function createReport(report){
    const summary=p(report.company,{size:23,bold:true,color:'23604C',before:120,keep:true})+
      p(report.title,{size:42,bold:true,color:'13352F',after:210,keep:true})+
      p('Édition du '+report.date,{size:19,color:'435D55',keep:true})+p(report.summary,{size:20,after:260});
    const body=report.sections.map(section=>
      p(section.title,{size:30,bold:true,color:'164537',before:280,after:110,keep:true})+
      section.blocks.map(block=>{
        if(block.kind==='table')return tbl(block.rows);
        if(block.kind==='heading')return p(block.text,{size:23,bold:true,color:'23604C',before:165,after:75,keep:true});
        return block.text.split(/\r?\n/).map(line=>p(line)).join('');
      }).join('')
    ).join('');
    return packageDocx(summary+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1250" w:right="1250" w:bottom="1250" w:left="1250" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr>');
  }
  function packageDocx(body,logo){
    const document=XML+'<w:document xmlns:w="'+W+'" xmlns:r="'+OFF+'" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'+body+'</w:body></w:document>';
    const types=XML+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+(logo?'<Default Extension="png" ContentType="image/png"/>':'')+'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
    const top=XML+'<Relationships xmlns="'+REL+'"><Relationship Id="rIdDoc" Type="'+OFF+'/officeDocument" Target="word/document.xml"/></Relationships>';
    const dr=XML+'<Relationships xmlns="'+REL+'"><Relationship Id="rIdStyles" Type="'+OFF+'/styles" Target="styles.xml"/>'+(logo?'<Relationship Id="rIdLogo" Type="'+OFF+'/image" Target="media/logo.png"/>':'')+'</Relationships>';
    const files=[['[Content_Types].xml',types],['_rels/.rels',top],['word/document.xml',document],['word/styles.xml',styles],['word/_rels/document.xml.rels',dr]];
    if(logo)files.push(['word/media/logo.png',logo.bytes]);return zip(files);
  }
  function createMaster({title,company,draft,identity,blocks}){
    const heading=text=>p(text,{size:26,bold:true,color:'164537',before:190,after:90,keep:true});
    const body=p(company,{size:23,bold:true,color:'23604C',after:120,keep:true})+
      p(title,{size:38,bold:true,color:'13352F',keep:true,after:210})+
      (draft?p('BROUILLON — à compléter et à vérifier',{bold:true,color:'75552A'}):'')+
      identity.filter(([,value])=>value).map(([label,value])=>p(label+' : '+value,{size:19})).join('')+
      blocks.map(block=>block.rows?tbl(block.rows):block.heading?heading(block.heading):p(block.text)).join('')+
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1250" w:right="1250" w:bottom="1250" w:left="1250" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr>';
    return packageDocx(body,null);
  }
  const api={create,fileName,createReport,createMaster,zip};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LafiDocx=api;
})(typeof window!=='undefined'?window:globalThis);


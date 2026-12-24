const FAV='enkidu-favorites', COL='enkidu-colors';
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
const key=(kind,name)=>kind+':'+String(name).replace(/^@/,'').trim().toLocaleLowerCase('cs');
export const COLORS=['#d1453b','#eb8909','#d4a800','#4f9d3a','#1f9d8f','#2f81c7','#5b6ee1','#9b5de5','#d6459b','#8a8f98'];
export const getColor=(kind,name)=>read(COL)[key(kind,name)]||'';
export function setColor(kind,name,hex){const all=read(COL);if(hex)all[key(kind,name)]=hex;else delete all[key(kind,name)];write(COL,all);}
export const isFav=(kind,name)=>!!read(FAV)[key(kind,name)];
export function toggleFav(kind,name){const all=read(FAV),k=key(kind,name);if(all[k])delete all[k];else all[k]=1;write(FAV,all);return !!all[k];}

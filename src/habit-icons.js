import {iconNode,habitIcon} from './icons.js';
const st=document.createElement('style');
st.textContent='html body .ds-hab .bd{color:var(--hc)}html body .ds-hab .bd .ic{width:1.15rem;height:1.15rem}html body .ds-list .task{padding-inline-end:0!important}';
document.head.append(st);
function fix(){
 for(const b of document.querySelectorAll('.ds-hab .bd:not([data-ic])')){
  const t=b.textContent;b.dataset.ic='';
  if(b.querySelector('.ic'))continue;
  b.replaceChildren(iconNode(habitIcon(t)));
 }
}
new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
fix();

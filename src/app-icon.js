(async()=>{
 try{
  const img=new Image();img.src='./icons/icon-ios.svg';
  await img.decode();
  const c=document.createElement('canvas');c.width=c.height=180;
  c.getContext('2d').drawImage(img,0,0,180,180);
  const url=c.toDataURL('image/png');
  document.querySelectorAll('link[rel=apple-touch-icon]').forEach(x=>x.remove());
  const l=document.createElement('link');l.rel='apple-touch-icon';l.setAttribute('sizes','180x180');l.href=url;document.head.append(l);
 }catch{}
})();

/* Small newsroom archive: semantic categories and shared language preference. */
(()=>{
 function syncTitle(){const title=document.querySelector('main h1');if(title)document.title=title.textContent+' — 智元 远征';
  const english=document.documentElement.lang.startsWith('en');
  document.querySelectorAll('img[data-alt-zh][data-alt-en]').forEach(img=>{img.alt=english?img.dataset.altEn:img.dataset.altZh})}
 new MutationObserver(syncTitle).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});syncTitle();
 const buttons=[...document.querySelectorAll('[data-filter]')];
 buttons.forEach(button=>button.addEventListener('click',()=>{
  buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
  document.querySelectorAll('[data-category]').forEach(row=>{row.hidden=button.dataset.filter!=='all'&&!row.dataset.category.split(' ').includes(button.dataset.filter)});
 }));
})();

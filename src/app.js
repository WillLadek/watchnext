'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const key='watchnext.entries.v1';
 const store={read(){const raw=localStorage.getItem(key);return raw===null?[]:JSON.parse(raw);},write(entries){localStorage.setItem(key,JSON.stringify(entries));}};
 let list;
 try{list=new Watchlist(store);}catch(_){$('load-error').textContent='Could not load your watchlist. Reload to try again.';$('load-error').hidden=false;$('open').disabled=true;return;}
 function render(){
  const all=list.all(),visible=list.query($('search').value,$('filter-type').value,$('filter-status').value);
  $('empty').hidden=visible.length>0;$('empty').textContent=all.length?'No matching titles.':'No entries yet.';
  const usedIndexes=new Set();
  const nodes=visible.map(entry=>{
   const index=all.findIndex((e,i)=>!usedIndexes.has(i)&&e.title===entry.title&&e.mediaType===entry.mediaType&&e.status===entry.status&&e.rating===entry.rating&&e.note===entry.note);
   usedIndexes.add(index);
   const li=document.createElement('li');const text=document.createElement('p');text.textContent=entry.title+' — '+entry.mediaType+' — '+entry.status;li.append(text);
   const label=document.createElement('label');label.textContent='Status for '+entry.title+' ';
   const select=document.createElement('select');select.setAttribute('aria-label','Status for '+entry.title);
   ['Planned','Watching','Completed'].forEach(s=>{const option=document.createElement('option');option.textContent=s;option.selected=s===entry.status;select.append(option);});
   const save=document.createElement('button');save.textContent='Save status';save.type='button';
   save.onclick=()=>{try{list.setStatus(index,select.value);$('error').textContent='';render();$('open').focus();}catch(_){$('error').textContent='Could not save. Try again.';}};
   label.append(select);li.append(label,save);return li;
  });
  $('entries').replaceChildren(...nodes);
 }
 $('open').onclick=()=>{$('add-form').hidden=false;$('open').hidden=true;$('title').value='';$('type').value='';$('error').textContent='';$('title').focus();};
 $('cancel').onclick=()=>{$('add-form').hidden=true;$('open').hidden=false;$('error').textContent='';$('open').focus();};
 $('add-form').onsubmit=event=>{
  event.preventDefault();const error=WatchlistEntry.validate($('title').value,$('type').value);
  if(error){$('error').textContent=error;return;}
  try{list.add($('title').value,$('type').value);}catch(_){$('error').textContent='Could not save. Try again.';return;}
  $('add-form').hidden=true;$('open').hidden=false;$('error').textContent='';render();$('open').focus();
 };
 $('search-form').onsubmit=event=>{
  event.preventDefault();const start=performance.now();render();
  requestAnimationFrame(()=>{const ms=performance.now()-start;$('query-time').textContent=ms.toFixed(3);window.dispatchEvent(new CustomEvent('watchnext-query-complete',{detail:ms}));});
 };
 render();
})();
 'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const key='watchnext.entries.v1';
 const store={read(){const raw=localStorage.getItem(key);return raw===null?[]:JSON.parse(raw);},write(entries){localStorage.setItem(key,JSON.stringify(entries));}};
 let list;
 try{list=new Watchlist(store);}catch(_){$('load-error').textContent='Could not load your watchlist. Your saved data has not been replaced. Reload to try again.';$('load-error').hidden=false;$('open').disabled=true;$('search-fieldset').disabled=true;return;}
 const message=text=>{$('notice').textContent=text;};
 function element(tag,text){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;}
 function button(text){const node=element('button',text);node.type='button';return node;}
 let entryNodes=new Map();
 function render(focusId,refresh=true){
  if(refresh)entryNodes.clear();
  const all=list.all(),visible=list.queryIndexed($('search').value,$('filter-type').value,$('filter-status').value);
  $('count').textContent=visible.length+' of '+all.length+' entries';
  ['Planned','Watching','Completed'].forEach(status=>{$('total-'+status.toLowerCase()).textContent=all.filter(e=>e.status===status).length;});
  $('empty').hidden=visible.length>0;$('empty').textContent=all.length?'No matching titles. Try another search or clear the filters.':'Your next great watch starts here. Add a movie or show to begin.';
  const nodes=visible.map(({entry,index})=>{
   if(entryNodes.has(index))return entryNodes.get(index);
   const li=element('li');li.className='entry';li.setAttribute('aria-labelledby','entry-title-'+index);
   const top=element('div');top.className='entry-top';
   const media=element('span',entry.mediaType);media.className='media-label';
   const badge=element('span',entry.status);badge.className='badge '+entry.status.toLowerCase();top.append(media,badge);
   const heading=element('h3',entry.title);heading.id='entry-title-'+index;
   const savedRating=element('p',entry.rating===null?'Not rated yet':'Your rating: '+entry.rating+' / 5');savedRating.className='saved-rating';
   li.append(top,heading,savedRating);
   const error=element('p');error.className='error';error.id='entry-error-'+index;error.setAttribute('role','alert');
   const statusForm=element('form');statusForm.className='status-form';
   const label=element('label','Viewing status');const select=element('select');select.id='status-'+index;label.htmlFor=select.id;
   ['Planned','Watching','Completed'].forEach(s=>{const option=element('option',s);option.selected=s===entry.status;select.append(option);});
   const save=element('button','Save status');save.type='submit';save.id='save-status-'+index;
   const cancel=button('Cancel');cancel.setAttribute('aria-label','Cancel status change for '+entry.title);cancel.className='quiet';cancel.onclick=()=>{select.value=entry.status;error.textContent='';message('Status change canceled.');select.focus();};
   statusForm.append(label,select,save,cancel);
   statusForm.onsubmit=event=>{event.preventDefault();try{list.setStatus(index,select.value);message('Status saved for '+entry.title+'.');render('save-status-'+index);}catch(_){error.textContent='Could not save the status. The saved entry is unchanged. Try again.';}};
   const details=element('details');const summary=element('summary','Rating and note');details.append(summary);
   let built=false;const buildDetails=()=>{if(built)return;built=true;
   const ratingForm=element('form');ratingForm.noValidate=true;
   const ratingLabel=element('label','Personal rating (1–5, or blank)');const rating=element('input');rating.id='rating-'+index;ratingLabel.htmlFor=rating.id;rating.type='text';rating.inputMode='decimal';rating.value=entry.rating===null?'':String(entry.rating);rating.setAttribute('aria-describedby',error.id);
   const ratingSave=element('button','Save rating');ratingSave.type='submit';ratingSave.id='save-rating-'+index;
   ratingForm.append(ratingLabel,rating,ratingSave);
   ratingForm.onsubmit=event=>{event.preventDefault();const raw=rating.value.trim();const value=raw===''?null:(/^[+-]?\d+(?:\.\d+)?$/.test(raw)?Number(raw):NaN);if(!Watchlist.validRating(value)){error.textContent='Enter a whole number from 1 to 5, or leave the rating blank.';rating.setAttribute('aria-invalid','true');rating.focus();return;}try{list.setRating(index,value);message('Rating saved for '+entry.title+'.');render('save-rating-'+index);}catch(_){error.textContent='Could not save the rating. The saved rating is unchanged. Try again.';}};
   const noteForm=element('form');const noteLabel=element('label','Personal note');const note=element('textarea');note.id='note-'+index;noteLabel.htmlFor=note.id;note.rows=3;note.value=entry.note;note.placeholder='What did you think? Anything to remember?';
   const noteSave=element('button','Save note');noteSave.type='submit';noteSave.id='save-note-'+index;noteForm.append(noteLabel,note,noteSave);
   noteForm.onsubmit=event=>{event.preventDefault();try{list.setNote(index,note.value);message('Note saved for '+entry.title+'.');render('save-note-'+index);}catch(_){error.textContent='Could not save the note. The saved note is unchanged. Try again.';}};
   details.append(ratingForm,noteForm);};
   summary.onclick=buildDetails;details.ontoggle=()=>{if(details.open)buildDetails();};
   if(focusId==='save-rating-'+index||focusId==='save-note-'+index){buildDetails();details.open=true;}
   li.append(statusForm,details,error);entryNodes.set(index,li);return li;
  });
  $('entries').replaceChildren(...nodes);
  if(focusId){const target=$(focusId);if(target){const details=target.closest('details');if(details)details.open=true;target.focus();}else $('open').focus();}
 }
 $('open').onclick=()=>{$('add-form').hidden=false;$('open').hidden=true;$('title').value='';$('type').value='';$('error').textContent='';message('');$('title').focus();};
 $('cancel').onclick=()=>{$('add-form').hidden=true;$('open').hidden=false;$('error').textContent='';$('open').focus();};
 $('add-form').onsubmit=event=>{
  event.preventDefault();const error=WatchlistEntry.validate($('title').value,$('type').value);
  if(error){$('error').textContent=error;(error==='Enter a title.'?$('title'):$('type')).focus();return;}
  try{list.add($('title').value,$('type').value);}catch(_){$('error').textContent='Could not save. Your list is unchanged. Try again.';return;}
  $('add-form').hidden=true;$('open').hidden=false;$('error').textContent='';
  $('search-form').reset();render('open');message('Entry added with status Planned.');
 };
 function query(){const start=performance.now();render(undefined,false);requestAnimationFrame(()=>{const ms=performance.now()-start;$('query-time').textContent=ms.toFixed(3);window.dispatchEvent(new CustomEvent('watchnext-query-complete',{detail:ms}));});}
 $('search-form').onsubmit=event=>{event.preventDefault();query();};
 $('clear').onclick=()=>{$('search-form').reset();query();message('Search and filters cleared.');$('search').focus();};
 render();
})();

(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./watchlist-entry'):root.WatchlistEntry);if(typeof module==='object'&&module.exports)module.exports=api;else root.Watchlist=api;})(globalThis,function(Entry){
'use strict';
class Watchlist {
 constructor(store){this.store=store;const loaded=store.read();if(!Array.isArray(loaded))throw new Error('Invalid saved list');this.entries=structuredClone(loaded);}
 all(){return structuredClone(this.entries);}
 commit(next){this.store.write(structuredClone(next));this.entries=next;}
 add(title,mediaType){const entry=Entry.create(title,mediaType);this.commit([...this.entries,entry]);return structuredClone(entry);}
 setStatus(index,status){if(!Number.isInteger(index)||index<0||index>=this.entries.length)throw new Error('Unknown entry');if(!['Planned','Watching','Completed'].includes(status))throw new Error('Invalid status');const next=this.all();next[index].status=status;this.commit(next);}
 query(text='',mediaType='',status=''){const q=text.toLowerCase();return this.all().filter(e=>e.title.toLowerCase().includes(q)&&(!mediaType||e.mediaType===mediaType)&&(!status||e.status===status));}
}
return Watchlist;
});

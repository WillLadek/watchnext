(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./watchlist-entry'):root.WatchlistEntry);if(typeof module==='object'&&module.exports)module.exports=api;else root.Watchlist=api;})(globalThis,function(Entry){
'use strict';
class Watchlist {
 constructor(store){this.store=store;const loaded=store.read();if(!Array.isArray(loaded)||loaded.some(e=>!e||Entry.validate(e.title,e.mediaType)||!['Planned','Watching','Completed'].includes(e.status)||!Watchlist.validRating(e.rating)||typeof e.note!=='string'))throw new Error('Invalid saved list');this.entries=structuredClone(loaded);}
 static validRating(rating){return rating===null||(Number.isInteger(rating)&&rating>=1&&rating<=5);}
 checkIndex(index){if(!Number.isInteger(index)||index<0||index>=this.entries.length)throw new Error('Unknown entry');}
 all(){return structuredClone(this.entries);}
 commit(next){this.store.write(structuredClone(next));this.entries=next;}
 add(title,mediaType){const entry=Entry.create(title,mediaType);this.commit([...this.entries,entry]);return structuredClone(entry);}
 setStatus(index,status){this.checkIndex(index);if(!['Planned','Watching','Completed'].includes(status))throw new Error('Invalid status');if(this.entries[index].status===status)return;const next=this.all();next[index].status=status;this.commit(next);}
 setRating(index,rating){this.checkIndex(index);if(!Watchlist.validRating(rating))throw new Error('Enter a whole number from 1 to 5, or leave the rating blank.');const next=this.all();next[index].rating=rating;this.commit(next);}
 setNote(index,note){this.checkIndex(index);if(typeof note!=='string')throw new Error('Enter a text note.');const next=this.all();next[index].note=note;this.commit(next);}
 queryIndexed(text='',mediaType='',status=''){const q=text.toLowerCase();return this.entries.flatMap((e,index)=>e.title.toLowerCase().includes(q)&&(!mediaType||e.mediaType===mediaType)&&(!status||e.status===status)?[{index,entry:structuredClone(e)}]:[]);}
 query(text='',mediaType='',status=''){return this.queryIndexed(text,mediaType,status).map(result=>result.entry);}
}
return Watchlist;
});

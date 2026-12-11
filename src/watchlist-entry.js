(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WatchlistEntry=api;})(globalThis,function(){
'use strict';
function validate(title, mediaType) {
  if (typeof title !== 'string' || title.trim().length === 0) return 'Enter a title.'; // B1
  if (mediaType !== 'Movie' && mediaType !== 'TV Show') return 'Choose Movie or TV Show.'; // B2
  return null; // B3
}
function create(title,mediaType){
 const error=validate(title,mediaType);
 if(error)throw new Error(error);
 return {title:title.trim(),mediaType,status:'Planned',rating:null,note:''};
}
return {validate,create};
});

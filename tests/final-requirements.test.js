const Watchlist=require('../src/watchlist');
const Entry=require('../src/watchlist-entry');
const seed=()=>({...Entry.create('Arrival','Movie'),status:'Watching',rating:4,note:'Watch again'});
function store(entries=[seed(),Entry.create('Arrival','Movie')]){let raw=JSON.stringify(entries);return {read:()=>JSON.parse(raw),write:jest.fn(next=>{raw=JSON.stringify(next);})};}
describe('Final SRS requirements',()=>{
 test.each([1,5,3,null])('REQ-12 accepts rating boundary/value %s and keeps other fields',(rating)=>{
  const saved=store(),list=new Watchlist(saved),before=list.all();list.setRating(0,rating);
  expect(list.all()).toEqual([{...before[0],rating},before[1]]);
  expect(new Watchlist(saved).all()).toEqual(list.all());
 });
 test.each([0,6,1.5,-1,NaN,Infinity,'4',undefined])('REQ-13 rejects invalid rating %s without replacing saved data',rating=>{
  const saved=store(),list=new Watchlist(saved),before=list.all();expect(()=>list.setRating(0,rating)).toThrow();expect(list.all()).toEqual(before);expect(saved.write).not.toHaveBeenCalled();
 });
 test.each(['Updated note','', 'Line one\nLine two <script>not code</script>'])('REQ-14 replaces text note without changing other fields: %s',note=>{
  const saved=store(),list=new Watchlist(saved),before=list.all();list.setNote(0,note);expect(new Watchlist(saved).all()).toEqual([{...before[0],note},before[1]]);
 });
 test('REQ-14 rejects non-text notes',()=>{const list=new Watchlist(store()),before=list.all();expect(()=>list.setNote(0,null)).toThrow();expect(list.all()).toEqual(before);});
 test.each(['setRating','setNote'])('rejects unknown entry in %s',method=>{const list=new Watchlist(store());expect(()=>list[method](-1,method==='setNote'?'note':4)).toThrow('Unknown entry');});
 test('UC-2 selecting the current status leaves storage unchanged',()=>{const saved=store(),list=new Watchlist(saved);list.setStatus(0,'Watching');expect(saved.write).not.toHaveBeenCalled();});
 test('REQ-6 duplicate entries retain distinct indexes after filtering',()=>{
  const saved=store([Entry.create('Other','TV Show'),seed(),seed()]),list=new Watchlist(saved);
  const results=list.queryIndexed('arrival','Movie','Watching');expect(results.map(r=>r.index)).toEqual([1,2]);
  list.setStatus(results[1].index,'Completed');expect(list.all().map(e=>e.status)).toEqual(['Planned','Watching','Completed']);
 });
 test('REQ-11 clearing all conditions restores every entry without changing data',()=>{const list=new Watchlist(store()),before=list.all();expect(list.query('missing')).toEqual([]);expect(list.query('','','')).toEqual(before);expect(list.all()).toEqual(before);});
 test.each(['setStatus','setRating','setNote'])('failed %s preserves every saved field',method=>{
  const before=[seed()],saved={read:()=>before,write:()=>{throw new Error('Storage unavailable');}},list=new Watchlist(saved);
  expect(()=>list[method](0,{setStatus:'Completed',setRating:5,setNote:'changed'}[method])).toThrow('Storage unavailable');expect(list.all()).toEqual(before);
 });
 test.each([null,{...seed(),title:''},{...seed(),mediaType:'Film'},{...seed(),status:'Paused'},{...seed(),rating:7},{...seed(),note:42}])('invalid stored entry is rejected without a write: %s',entry=>{const saved=store([entry]);expect(()=>new Watchlist(saved)).toThrow('Invalid saved list');expect(saved.write).not.toHaveBeenCalled();});
 test('REQ-8 / NFR-3 model storage round trips preserve 200 entries over ten reopenings',()=>{
  const entries=Array.from({length:200},(_,i)=>({title:'Title '+i,mediaType:i%2?'Movie':'TV Show',status:['Planned','Watching','Completed'][i%3],rating:i%6||null,note:'Note '+i+'\nSecond line'}));
  const saved=store(entries);for(let i=0;i<10;i++)expect(new Watchlist(saved).all()).toEqual(entries);
 });
});

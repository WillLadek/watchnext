const Watchlist=require('../src/watchlist');
const Entry=require('../src/watchlist-entry');
function jsonStore(initial=[]){
 let text=JSON.stringify(initial);
 return {read:()=>JSON.parse(text),write:(entries)=>{text=JSON.stringify(entries);}};
}
describe('Watchlist (design class module)',()=>{
 test('TC-07 saved entry fields survive a new model instance',()=>{
  // Arrange
  const expected={title:'Dune',mediaType:'Movie',status:'Watching',rating:4,note:'Rewatch'};
  const store=jsonStore([expected]);
  // Act
  const first=new Watchlist(store);first.add('Up','Movie');
  const reopened=new Watchlist(store);
  // Assert
  expect(reopened.all()).toEqual([expected,{title:'Up',mediaType:'Movie',status:'Planned',rating:null,note:''}]);
 });
 test('TC-08 failed saving does not commit a new entry',()=>{
  // Arrange
  const old=Entry.create('Dune','Movie');
  const store={read:()=>[old],write:()=>{throw new Error('disk full');}};
  const list=new Watchlist(store);
  // Act / Assert
  expect(()=>list.add('Up','Movie')).toThrow('disk full');
  expect(list.all()).toEqual([old]);
 });
 test('TC-01 add appends one entry; duplicates stay distinct',()=>{
  // Arrange
  const list=new Watchlist(jsonStore());
  // Act
  list.add('A','Movie');list.add('A','Movie');
  // Assert
  expect(list.all()).toHaveLength(2);
 });
 test('status change saves only the selected entry',()=>{
  // Arrange
  const store=jsonStore([Entry.create('Dune','Movie'),Entry.create('Up','Movie')]);
  const list=new Watchlist(store);
  // Act
  list.setStatus(0,'Watching');
  // Assert
  expect(new Watchlist(store).all().map(e=>e.status)).toEqual(['Watching','Planned']);
 });
 test.each([[-1,'Watching'],[2,'Watching'],[0.5,'Watching'],[0,'Paused']])('rejects invalid status/index %s %s',(index,status)=>{
  // Arrange
  const list=new Watchlist(jsonStore([Entry.create('A','Movie')]));
  // Act / Assert
  expect(()=>list.setStatus(index,status)).toThrow();
  expect(list.all()[0].status).toBe('Planned');
 });
 test('rejects a non-array stored list',()=>{
  // Arrange
  const store={read:()=>({}),write:()=>{}};
  // Act / Assert
  expect(()=>new Watchlist(store)).toThrow('Invalid saved list');
 });
 test('query combines case-insensitive title, type, and status filters',()=>{
  // Arrange
  const entries=[{...Entry.create('Dune','Movie'),status:'Watching'},Entry.create('Dune TV','TV Show'),Entry.create('Up','Movie')];
  const list=new Watchlist(jsonStore(entries));
  // Act
  const all=list.query(), title=list.query('DUNE'),type=list.query('','Movie'),status=list.query('','','Watching'),combined=list.query('du','Movie','Watching');
  // Assert
  expect([all.length,title.length,type.length,status.length,combined.length]).toEqual([3,2,2,1,1]);
 });
 test('returned data does not expose mutable internal entries',()=>{
  // Arrange
  const list=new Watchlist(jsonStore([Entry.create('A','Movie')]));
  // Act
  const copy=list.all();copy[0].title='changed';
  // Assert
  expect(list.all()[0].title).toBe('A');
 });
});

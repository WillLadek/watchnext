const Entry = require('../src/watchlist-entry');
describe('WatchlistEntry (design class module)', () => {
  test.each([
    ['TC-01','A','Movie',null],
    ['TC-02','','Movie','Enter a title.'],
    ['TC-03','   ','Movie','Enter a title.'],
    ['TC-04','Dune','','Choose Movie or TV Show.'],
    ['TC-05','Dune','Film','Choose Movie or TV Show.'],
    ['BOUND-ABOVE','Up','Movie',null],
    ['NONSTRING',null,'Movie','Enter a title.'],
    ['VALID-TV','Severance','TV Show',null]
  ])('%s validates title/type boundaries', (id,title,mediaType,expected) => {
    // Arrange
    const input = {title,mediaType};
    // Act
    const actual = Entry.validate(input.title,input.mediaType);
    // Assert
    expect(actual).toBe(expected);
  });
  test('TC-06 new entries have the Planned status', () => {
    // Arrange
    const title=' Dune ', mediaType='Movie';
    // Act
    const result=Entry.create(title,mediaType);
    // Assert
    expect(result).toEqual({title:'Dune',mediaType:'Movie',status:'Planned',rating:null,note:''});
  });
  test('invalid creation throws instead of returning an entry', () => {
    // Arrange
    const title='', mediaType='Movie';
    // Act / Assert
    expect(()=>Entry.create(title,mediaType)).toThrow('Enter a title.');
  });
});

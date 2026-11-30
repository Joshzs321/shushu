// 运行：node --test tests/logic.test.js tests/board.test.js tests/kanban.test.js
const test = require('node:test');
const assert = require('node:assert');
const K = require('../js/kanban-core.js');

const COLUMNS = [
  { id: 'todo', name: '待办' },
  { id: 'doing', name: '进行中' },
  { id: 'done', name: '已完成' },
];

const CARDS = [
  { column: 'todo', title: '任务A' },
  { column: 'doing', title: '任务B', text: '备注B' },
  { column: 'done', title: '任务C' },
];

test('buildBoard uses default columns when none are passed', () => {
  const board = K.buildBoard();
  assert.strictEqual(board.length, 3);
  assert.deepStrictEqual(board.map((c) => c.id), ['todo', 'doing', 'done']);
  board.forEach((col) => assert.strictEqual(col.cards.length, 0));
});

test('buildBoard places cards in their columns and generates ids', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  assert.strictEqual(board[0].cards.length, 1);
  assert.strictEqual(board[1].cards.length, 1);
  assert.strictEqual(board[2].cards.length, 1);
  assert.strictEqual(board[0].cards[0].title, '任务A');
  assert.ok(board[0].cards[0].id, 'card should have an auto-generated id');
  assert.strictEqual(board[1].cards[0].text, '备注B');
});

test('buildBoard rejects a card in a non-existent column', () => {
  assert.throws(() => K.buildBoard(COLUMNS, [{ column: 'nope', title: 'x' }]), /不存在的列/);
});

test('buildBoard rejects a card without a title', () => {
  assert.throws(() => K.buildBoard(COLUMNS, [{ column: 'todo' }]), /必须有标题/);
});

test('buildBoard rejects duplicate column ids', () => {
  assert.throws(() => K.buildBoard([{ id: 'a', name: 'A' }, { id: 'a', name: 'B' }], []), /不能重复/);
});

test('addCard appends to the right column without mutating the old board', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  const next = K.addCard(board, 'todo', { title: '任务D' });
  assert.strictEqual(next[0].cards.length, 2);
  assert.strictEqual(board[0].cards.length, 1, 'old board untouched');
  assert.strictEqual(next[0].cards[1].title, '任务D');
});

test('removeCard removes the right card and leaves others untouched', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  const id = board[0].cards[0].id;
  const next = K.removeCard(board, id);
  assert.strictEqual(next[0].cards.length, 0);
  assert.strictEqual(board[0].cards.length, 1, 'old board untouched');
  // Removing a non-existent id returns the same board
  assert.strictEqual(K.removeCard(board, 'nope'), board);
});

test('moveCard moves a card between columns', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  const id = board[0].cards[0].id;
  const next = K.moveCard(board, id, 'done');
  assert.strictEqual(next[0].cards.length, 0);
  assert.strictEqual(next[2].cards.length, 2);
  assert.strictEqual(board[0].cards.length, 1, 'old board untouched');
});

test('moveCard reorders within the same column', () => {
  const board = K.buildBoard(COLUMNS, [
    { column: 'todo', title: 'A', id: 'a' },
    { column: 'todo', title: 'B', id: 'b' },
    { column: 'todo', title: 'C', id: 'c' },
  ]);
  const next = K.moveCard(board, 'c', 'todo', 0);
  assert.deepStrictEqual(next[0].cards.map((c) => c.id), ['c', 'a', 'b']);
});

test('moveCard to a non-existent column throws', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  assert.throws(() => K.moveCard(board, board[0].cards[0].id, 'nope'), /找不到目标列/);
});

test('moveCard on a non-existent id returns the same board', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  assert.strictEqual(K.moveCard(board, 'nope', 'done'), board);
});

test('editCard updates fields without mutating the old board', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  const id = board[0].cards[0].id;
  const next = K.editCard(board, id, { title: '改了', color: '#ff0000' });
  assert.strictEqual(next[0].cards[0].title, '改了');
  assert.strictEqual(next[0].cards[0].color, '#ff0000');
  assert.strictEqual(board[0].cards[0].title, '任务A', 'old board untouched');
});

test('editCard on a non-existent id returns the same board', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  assert.strictEqual(K.editCard(board, 'nope', { title: 'x' }), board);
});

test('summary counts cards per column and total', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  const s = K.summary(board);
  assert.deepStrictEqual(s.counts, { todo: 1, doing: 1, done: 1 });
  assert.strictEqual(s.total, 3);
});

test('findCard locates a card and findColumn locates a column', () => {
  const board = K.buildBoard(COLUMNS, CARDS);
  const id = board[1].cards[0].id;
  const found = K.findCard(board, id);
  assert.strictEqual(found.column, 1);
  assert.strictEqual(found.card.title, '任务B');
  assert.strictEqual(K.findCard(board, 'nope'), null);
  assert.strictEqual(K.findColumn(board, 'doing'), 1);
  assert.strictEqual(K.findColumn(board, 'nope'), -1);
});

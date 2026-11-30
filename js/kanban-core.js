/* 看板的规则：不碰 DOM，node 里可以直接测。
 *
 * 看板是一组列（待办 / 进行中 / 完成），每列放着一些卡片。
 * 卡片可以在列之间移动，也可以在同一列里排序。
 * 状态用不可变的方式更新：所有方法都返回新的看板，不改原来的。
 */
(function (root) {
  'use strict';

  var DEFAULT_COLUMNS = [
    { id: 'todo', name: '待办' },
    { id: 'doing', name: '进行中' },
    { id: 'done', name: '已完成' },
  ];

  /** 生成一个简单的唯一 id。 */
  function uid() {
    return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /**
   * buildBoard(columns, cards)
   * columns: [{ id, name }] —— 不传时用默认三列
   * cards:   [{ id?, column, title, text?, color? }]
   *   column 必须是 columns 里某一列的 id，否则报错。
   *   不传 id 时自动生成。
   */
  function buildBoard(columns, cards) {
    var cols = (Array.isArray(columns) && columns.length) ? columns : DEFAULT_COLUMNS.slice();
    if (cols.some(function (c) { return !c.id || !c.name; })) {
      throw new Error('看板的每一列必须有 id 和 name');
    }
    var idSet = {};
    cols.forEach(function (c) {
      if (idSet[c.id]) throw new Error('看板的列 id 不能重复：' + c.id);
      idSet[c.id] = true;
    });

    var board = cols.map(function (c) { return { id: c.id, name: c.name, cards: [] }; });
    var byId = {};
    board.forEach(function (c) { byId[c.id] = c; });

    (cards || []).forEach(function (card) {
      if (!card || !card.column) throw new Error('卡片必须指定 column');
      if (!byId[card.column]) throw new Error('卡片放在了不存在的列里：' + card.column);
      if (!card.title) throw new Error('卡片必须有标题');
      byId[card.column].cards.push({
        id: card.id || uid(),
        title: card.title,
        text: card.text || '',
        color: card.color || '',
      });
    });

    return board;
  }

  /** 在看板里找到一张卡片，返回 { column, index, card }。找不到返回 null。 */
  function findCard(board, cardId) {
    for (var ci = 0; ci < board.length; ci++) {
      for (var i = 0; i < board[ci].cards.length; i++) {
        if (board[ci].cards[i].id === cardId) return { column: ci, index: i, card: board[ci].cards[i] };
      }
    }
    return null;
  }

  function findColumn(board, columnId) {
    for (var i = 0; i < board.length; i++) {
      if (board[i].id === columnId) return i;
    }
    return -1;
  }

  function cloneBoard(board) {
    return board.map(function (col) {
      return { id: col.id, name: col.name, cards: col.cards.map(function (c) { return Object.assign({}, c); }) };
    });
  }

  /**
   * addCard(board, columnId, card)
   * 在某一列的末尾加一张卡片。
   * card: { title, text?, color?, id? }
   * 返回新的看板；原来的不改。
   */
  function addCard(board, columnId, card) {
    var ci = findColumn(board, columnId);
    if (ci < 0) throw new Error('找不到这一列：' + columnId);
    if (!card || !card.title) throw new Error('卡片必须有标题');
    var next = cloneBoard(board);
    next[ci].cards.push({ id: card.id || uid(), title: card.title, text: card.text || '', color: card.color || '' });
    return next;
  }

  /**
   * removeCard(board, cardId)
   * 删掉一张卡片。找不到就原样返回。返回新的看板。
   */
  function removeCard(board, cardId) {
    var found = findCard(board, cardId);
    if (!found) return board;
    var next = cloneBoard(board);
    next[found.column].cards.splice(found.index, 1);
    return next;
  }

  /**
   * moveCard(board, cardId, toColumnId, toIndex)
   * 把一张卡片移到某一列的指定位置。
   * toIndex 不传或越界时放到那一列的末尾。
   * 如果卡片本来就在那一列，就只是改它的顺序。
   * 返回新的看板；找不到卡片时原样返回。
   */
  function moveCard(board, cardId, toColumnId, toIndex) {
    var found = findCard(board, cardId);
    if (!found) return board;
    var toCi = findColumn(board, toColumnId);
    if (toCi < 0) throw new Error('找不到目标列：' + toColumnId);
    var next = cloneBoard(board);
    var card = next[found.column].cards[found.index];
    next[found.column].cards.splice(found.index, 1);
    var idx = (typeof toIndex === 'number' && toIndex >= 0) ? Math.min(toIndex, next[toCi].cards.length) : next[toCi].cards.length;
    if (found.column === toCi && found.index < idx) idx = Math.max(0, idx - 1);
    next[toCi].cards.splice(idx, 0, card);
    return next;
  }

  /**
   * editCard(board, cardId, changes)
   * 修改一张卡片的 title / text / color。changes 里只改出现的字段。
   * 返回新的看板；找不到时原样返回。
   */
  function editCard(board, cardId, changes) {
    var found = findCard(board, cardId);
    if (!found) return board;
    if (!changes) return board;
    var next = cloneBoard(board);
    var card = next[found.column].cards[found.index];
    if ('title' in changes && changes.title) card.title = changes.title;
    if ('text' in changes) card.text = changes.text || '';
    if ('color' in changes) card.color = changes.color || '';
    return next;
  }

  /** 统计：每列多少张卡片，总共多少张。 */
  function summary(board) {
    var counts = {};
    var total = 0;
    board.forEach(function (col) { counts[col.id] = col.cards.length; total += col.cards.length; });
    return { counts: counts, total: total };
  }

  var api = {
    DEFAULT_COLUMNS: DEFAULT_COLUMNS,
    uid: uid,
    buildBoard: buildBoard,
    findCard: findCard,
    findColumn: findColumn,
    addCard: addCard,
    removeCard: removeCard,
    moveCard: moveCard,
    editCard: editCard,
    summary: summary,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AnnivKanban = api;
})(typeof window !== 'undefined' ? window : globalThis);

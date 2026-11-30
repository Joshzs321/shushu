/* 看板页：渲染看板列和卡片，支持拖拽移动、新增、删除、编辑（逻辑在 kanban-core.js） */
(function () {
  'use strict';

  var A = window.Anniv;
  var K = window.AnnivKanban;
  var $ = A.$;

  var board = K.buildBoard(
    (A.config.kanban && A.config.kanban.columns) || K.DEFAULT_COLUMNS,
    (A.config.kanban && A.config.kanban.cards) || []
  );

  var dragId = null;
  var dragFromColumn = null;

  function el(tag, className) { var node = document.createElement(tag); if (className) node.className = className; return node; }

  function renderBoard() {
    var wrap = $('kanbanBoard');
    wrap.textContent = '';
    board.forEach(function (col) {
      var column = el('div', 'kanban-col');
      column.dataset.columnId = col.id;

      var head = el('div', 'kanban-col-head');
      var title = el('span', 'kanban-col-name');
      title.textContent = col.name;
      var count = el('span', 'kanban-col-count');
      count.textContent = col.cards.length;
      var addBtn = el('button', 'kanban-add-btn');
      addBtn.type = 'button';
      addBtn.textContent = '+';
      addBtn.setAttribute('aria-label', '在这一列加一张卡片');
      addBtn.addEventListener('click', function () { openAddForm(col.id); });
      head.appendChild(title);
      head.appendChild(count);
      head.appendChild(addBtn);
      column.appendChild(head);

      var list = el('div', 'kanban-list');
      list.dataset.columnId = col.id;
      list.addEventListener('dragover', function (e) { e.preventDefault(); list.classList.add('is-over'); });
      list.addEventListener('dragleave', function (e) { if (e.target === list) list.classList.remove('is-over'); });
      list.addEventListener('drop', function (e) {
        e.preventDefault();
        list.classList.remove('is-over');
        if (!dragId) return;
        var toIndex = computeDropIndex(list, e.clientY);
        board = K.moveCard(board, dragId, col.id, toIndex);
        dragId = null;
        dragFromColumn = null;
        A.sfx('pop');
        renderBoard();
      });

      col.cards.forEach(function (card, index) {
        var cardEl = makeCard(card, col.id);
        cardEl.style.setProperty('--card-color', card.color || 'var(--tomato)');
        list.appendChild(cardEl);
      });

      column.appendChild(list);
      wrap.appendChild(column);
    });
    updateSummary();
  }

  function computeDropIndex(list, clientY) {
    var cards = Array.prototype.slice.call(list.querySelectorAll('.kanban-card'));
    if (cards.length === 0) return 0;
    for (var i = 0; i < cards.length; i++) {
      var rect = cards[i].getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return i;
    }
    return cards.length;
  }

  function makeCard(card, columnId) {
    var node = el('div', 'kanban-card');
    node.draggable = true;
    node.dataset.cardId = card.id;
    node.addEventListener('dragstart', function () { dragId = card.id; dragFromColumn = columnId; node.classList.add('is-dragging'); });
    node.addEventListener('dragend', function () { node.classList.remove('is-dragging'); });

    var body = el('div', 'kanban-card-body');
    var title = el('p', 'kanban-card-title');
    title.textContent = card.title;
    body.appendChild(title);
    if (card.text) {
      var text = el('p', 'kanban-card-text');
      text.textContent = card.text;
      body.appendChild(text);
    }
    node.appendChild(body);

    var actions = el('div', 'kanban-card-actions');
    var editBtn = el('button', 'kanban-icon-btn');
    editBtn.type = 'button';
    editBtn.textContent = '✎';
    editBtn.setAttribute('aria-label', '编辑这张卡片');
    editBtn.addEventListener('click', function (e) { e.stopPropagation(); openEditForm(card.id); });
    var delBtn = el('button', 'kanban-icon-btn');
    delBtn.type = 'button';
    delBtn.textContent = '×';
    delBtn.setAttribute('aria-label', '删除这张卡片');
    delBtn.addEventListener('click', function (e) { e.stopPropagation(); board = K.removeCard(board, card.id); A.sfx('whoosh'); renderBoard(); });
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    node.appendChild(actions);

    return node;
  }

  function updateSummary() {
    var s = K.summary(board);
    var parts = board.map(function (col) { return col.name + ' ' + s.counts[col.id]; });
    $('kanbanSummary').textContent = parts.join(' · ') + '　共 ' + s.total + ' 张';
  }

  /* ---------- 新增 / 编辑表单 ---------- */
  var formColId = null;
  var formEditId = null;

  function openForm(titleLabel, titleValue, textValue, colorValue) {
    $('kanbanFormTitle').textContent = titleLabel;
    $('kanbanFormCardTitle').value = titleValue || '';
    $('kanbanFormCardText').value = textValue || '';
    $('kanbanFormColor').value = colorValue || '#d9482b';
    $('kanbanForm').hidden = false;
    setTimeout(function () { $('kanbanFormCardTitle').focus(); }, 50);
  }

  function openAddForm(colId) {
    formColId = colId;
    formEditId = null;
    openForm('加一张卡片', '', '', '');
  }

  function openEditForm(cardId) {
    formColId = null;
    formEditId = cardId;
    var found = K.findCard(board, cardId);
    if (!found) return;
    openForm('编辑卡片', found.card.title, found.card.text, found.card.color);
  }

  function closeForm() {
    $('kanbanForm').hidden = true;
    formColId = null;
    formEditId = null;
  }

  $('kanbanFormSave').addEventListener('click', function () {
    var title = $('kanbanFormCardTitle').value.trim();
    if (!title) { $('kanbanFormCardTitle').focus(); return; }
    var text = $('kanbanFormCardText').value.trim();
    var color = $('kanbanFormColor').value;
    if (formEditId) {
      board = K.editCard(board, formEditId, { title: title, text: text, color: color });
    } else {
      board = K.addCard(board, formColId, { title: title, text: text, color: color });
    }
    A.sfx('pop');
    closeForm();
    renderBoard();
  });

  $('kanbanFormCancel').addEventListener('click', closeForm);
  $('kanbanForm').addEventListener('click', function (e) { if (e.target === this) closeForm(); });
  document.addEventListener('keydown', function (e) {
    if (!$('kanbanForm').hidden && e.key === 'Escape') closeForm();
  });

  A.onEnter('p-kanban', function () { setTimeout(function () { A.nudgeNext('p-kanban'); }, 5000); });

  renderBoard();

  // 给自动化测试用
  window.__annivKanban = {
    board: function () { return board; },
    summary: function () { return K.summary(board); },
  };
})();

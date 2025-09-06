function query(x) {
  return document.querySelector(x);
}

function clear(x) {
  x.replaceChildren();
}

function addChildren(el, xs) {
  for (x of xs) {
    addChild(el, x)
  }
}

function addChild(el, x) {
  el.appendChild(x)
}

function element(tag, children) {
  var children = (typeof children !== 'undefined') ? children : [];
  let el = document.createElement(tag);
  addChildren(el, children);
  return el;
}

function tr(children) {
  return element("tr", children);
}

function th(children) {
  return element("th", children);
}

function td(children) {
  return element("td", children);
}

function thead(children) {
  return element("thead", children);
}

function tbody(children) {
  return element("tbody", children);
}

function tfoot(children) {
  return element("tfoot", children);
}

function div(children) {
  return element("div", children);
}

function button(attrs) {
  let el = element("button");
  if (attrs.text !== undefined) {
    el.innerText = attrs.text;
  }
  if (attrs.disabled !== undefined) {
    el.disabled = attrs.disabled;
  }
  if (attrs.click !== undefined) {
    el.addEventListener("click", attrs.click);
  }
  return el;
}

function input(attrs) {
  let el = element("input");
  if (attrs.type !== undefined) {
    el.type = attrs.type;
  }
  if (attrs.value !== undefined) {
    el.value = attrs.value;
  }
  if (attrs.change !== undefined) {
    el.addEventListener("change", attrs.change);
  }
  return el;
}

function text(x) {
  return document.createTextNode(x);
}

function sum(array) {
  return array.reduce((a, x) => a + x, 0)
}

let table = query("#the-table");
let scoreHistory = [[]];
let historyIdx = 0;

function getScores() {
  return scoreHistory[historyIdx];
}

function pushScores() {
  scoreHistory.splice(historyIdx + 1);
  scoreHistory.push(structuredClone(scoreHistory[historyIdx]));
  historyIdx++;

  query("#undo").disabled = false;
  query("#redo").disabled = true;
  return scoreHistory[historyIdx];
}

function undo() {
  if (historyIdx >= 0) {
    historyIdx--;
    query("#undo").disabled = (historyIdx == 0);
    query("#redo").disabled = false;
    rebuildTable();
  }
}

function redo() {
  if (historyIdx < scoreHistory.length - 1) {
    historyIdx++;
    query("#undo").disabled = false;
    query("#redo").disabled = (historyIdx == scoreHistory.length - 1);
    rebuildTable();
  }
}

function rebuildTable() {
  clear(table);

  let scores = getScores();
  let players = scores.map((x) => x.name);

  let player_count = scores.length;

  let player_control_fn = (x, i) => th([div([
    button({
      text: "<",
      disabled: i == 0,
      click: () => {
        if (i > 0) {
          let s = pushScores();
          let x = s.splice(i, 1);
          s.splice(i-1, 0, ...x);
        }
        rebuildTable();
      },
    }),
    button({
      text: "x",
      click: () => {
        let s = pushScores();
        s.splice(i, 1);
        rebuildTable();
      },
    }),
    button({
      text: ">",
      disabled: i == player_count - 1,
      click: () => {
          let scores = pushScores();
          let x = s.splice(i, 1);
          scores.splice(i+1, 0, ...x);
          rebuildTable();
      },
    }),
  ])])

  let player_controls = players.map(player_control_fn);


  let player_input = (x, i) => th([input({
    type: "text",
    value: x,
    change: (ev) => {
      let s = pushScores();
      s[i].name = ev.target.value;
      rebuildTable();
    }
  })]);

  let player_names = players.map(player_input);
  
  let head = thead([
    tr([ th() ].concat(player_controls) ),
    tr(
      [th([text("Round")])]
        .concat(player_names)
    ),
  ]);

  let body = tbody();

  let rounds = getNumRounds();

  for (let i = 0; i < rounds; i++) {

    let row_values = scores.map((x) => x.scores[i]);
    let row_cells = row_values.map((v, j) => td([input({
      value: v,
      type: "number",
      change: (ev) => {
        let s = pushScores();
        s[j].scores[i] = parseFloat(ev.target.value),
        rebuildTable();
      }
    })]));
    
    addChild(body, tr(
      [ td([text((i+1).toString())]) ].concat(row_cells)
    ))
  }

  let totals = scores.map((x) => sum(x.scores));
  let total_cells = totals.map((x) => td([text(x.toString())]));
  let foot = tfoot([
    tr(
      [ td([text("Total")]) ].concat(total_cells)
    ),
  ])

  addChildren(table, [
    head,
    body,
    foot,
  ]);
}

function fullReset() {
  let s = pushScores();
  s.splice(0);
  s.push({
    name: "Player 1",
    scores: [0],
  });
  s.push({
    name: "Player 2",
    scores: [0],
  });
  rebuildTable();
}

function resetScores() {
  let s = pushScores();
  for (player of s) {
    player.scores = [0];
  }
  rebuildTable();
}

function getNumRounds() {
  let s = getScores();
  return s[0]?.scores?.length ?? 0;
}

function addPlayer() {
  let scores = pushScores();
  let name = `Player ${scores.length + 1}`;
  let player_scores = Array(getNumRounds()).fill(0);
  scores.push({
    name: name,
    scores: player_scores,
  });
  rebuildTable();
}

function addRound() {
  let s = pushScores();
  for (player of s) {
    player.scores.push(0);
  }
  rebuildTable();
}

query("#full-reset").addEventListener("click", (ev) => {
  fullReset()
});

query("#reset-scores").addEventListener("click", (ev) => {
  resetScores()
});

query("#add-player").addEventListener("click", (ev) => {
  addPlayer()
});

query("#add-round").addEventListener("click", (ev) => {
  addRound()
});

query("#undo").addEventListener("click", (ev) => {
  undo()
});

query("#redo").addEventListener("click", (ev) => {
  redo()
});

fullReset();

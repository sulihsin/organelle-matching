const organelles = [
  { name: "粒線體", image: "mitochondria.png", function: "呼吸作用\n產生能量" },
  { name: "葉綠體", image: "chloroplast.png", function: "光合作用\n製造養分" },
  { name: "液泡", image: "vacuole.png", function: "倉庫\n儲存物質" },
  { name: "細胞核", image: "nucleus.png", function: "細胞生命中樞\n含遺傳物質(DNA)" },
  { name: "細胞質", image: "cytoplasm.png", function: "化學反應場所" },
  { name: "細胞壁", image: "cellwall.png", function: "保護\n結構支撐" },
  { name: "細胞膜", image: "membrane.png", function: "控制物質進出\n(只有小分子可以進出)" }
];

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const startBtn = document.getElementById('start-btn');
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const imageRow = document.getElementById('image-row');
const nameRow = document.getElementById('name-row');
const functionRow = document.getElementById('function-row');
const timerSpan = document.getElementById('timer');
const plusTime = document.getElementById('plus-time');
const audioCorrect = document.getElementById('audio-correct');
const audioWrong = document.getElementById('audio-wrong');
const matchLines = document.getElementById('match-lines'); // SVG for lines

let leftOrder = [], midOrder = [], rightOrder = [];
let selected = { image: null, name: null, func: null };
let matched = [];
let startTime = 0, timerInterval = null, elapsed = 0, penalty = 0;

startBtn.onclick = function() {
  startScreen.style.display = 'none';
  gameScreen.style.display = '';
  leftOrder = shuffle([...Array(organelles.length).keys()]);
  midOrder = shuffle([...Array(organelles.length).keys()]);
  rightOrder = shuffle([...Array(organelles.length).keys()]);
  matched = [];
  selected = { image: null, name: null, func: null };
  penalty = 0;
  elapsed = 0;
  startTime = Date.now();
  renderRows();
  timerSpan.textContent = "時間：0 秒";
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 100);
};

function updateTimer() {
  const now = Date.now();
  elapsed = Math.floor((now - startTime) / 1000) + penalty;
  timerSpan.textContent = `時間：${elapsed} 秒`;
}

function renderRows() {
  imageRow.innerHTML = "";
  nameRow.innerHTML = "";
  functionRow.innerHTML = "";

  leftOrder.forEach((idx, i) => {
    const btn = document.createElement('button');
    btn.className = 'img-btn';
    btn.innerHTML = `<img src="assets/images/${organelles[idx].image}" alt="${organelles[idx].name}">`;
    btn.onclick = () => handleSelect("image", i, btn);
    if (isMatched("image", i)) btn.classList.add("correct");
    if (selected.image === i) btn.classList.add("selected");
    imageRow.appendChild(btn);
  });
  midOrder.forEach((idx, i) => {
    const btn = document.createElement('button');
    btn.className = 'name-btn';
    btn.textContent = organelles[idx].name;
    btn.onclick = () => handleSelect("name", i, btn);
    if (isMatched("name", i)) btn.classList.add("correct");
    if (selected.name === i) btn.classList.add("selected");
    nameRow.appendChild(btn);
  });
  rightOrder.forEach((idx, i) => {
    const btn = document.createElement('button');
    btn.className = 'func-btn';
    btn.innerHTML = organelles[idx].function.replace(/\n/g, "<br>");
    btn.onclick = () => handleSelect("func", i, btn);
    if (isMatched("func", i)) btn.classList.add("correct");
    if (selected.func === i) btn.classList.add("selected");
    functionRow.appendChild(btn);
  });

  // 畫出所有已配對的連線
  setTimeout(drawMatchLines, 0);
}

function handleSelect(type, idx, btn) {
  if (isMatched(type, idx)) return;
  if (selected[type] === idx) {
    selected[type] = null;
    renderRows();
    return;
  }
  selected[type] = idx;
  if (selected.image !== null && selected.name !== null && selected.func !== null) {
    let l = leftOrder[selected.image];
    let m = midOrder[selected.name];
    let r = rightOrder[selected.func];
    if (
      organelles[l].name === organelles[m].name &&
      organelles[m].function === organelles[r].function
    ) {
      matched.push({ image: selected.image, name: selected.name, func: selected.func });
      selected = { image: null, name: null, func: null };
      renderRows();
      audioCorrect.volume = 0.3;
      audioCorrect.currentTime = 0;
      audioCorrect.play();
      if (matched.length === organelles.length) {
        clearInterval(timerInterval);
        timerSpan.textContent = `完成！總時間：${elapsed} 秒`;
      }
    } else {
      showWrong(selected.image, selected.name, selected.func);
      plusPenalty();
      selected = { image: null, name: null, func: null };
      renderRows();
      audioWrong.currentTime = 0;
      audioWrong.play();
    }
  } else {
    renderRows();
  }
}

function isMatched(type, idx) {
  return matched.some(m => m[type] === idx);
}

function showWrong(imgIdx, nameIdx, funcIdx) {
  let imgBtn = imageRow.children[imgIdx];
  let nameBtn = nameRow.children[nameIdx];
  let funcBtn = functionRow.children[funcIdx];
  [imgBtn, nameBtn, funcBtn].forEach(btn => btn && btn.classList.add("wrong"));
  setTimeout(() => {
    [imgBtn, nameBtn, funcBtn].forEach(btn => btn && btn.classList.remove("wrong"));
  }, 3000);
}

function plusPenalty() {
  penalty += 3;
  plusTime.textContent = "+3";
  plusTime.style.opacity = 1;
  plusTime.style.transform = "translateY(0px)";
  setTimeout(() => {
    plusTime.style.transform = "translateY(-10px)";
    plusTime.style.opacity = 0;
  }, 100);
}

// 畫出答對題目的連線
function drawMatchLines() {
  const svg = document.getElementById('match-lines');
  svg.innerHTML = '';
  if (!matched.length) return;

  const imgBtns = Array.from(imageRow.children);
  const nameBtns = Array.from(nameRow.children);
  const funcBtns = Array.from(functionRow.children);

  // 取得按鈕「上中」與「下中」的座標
  function getBtnEdge(btn, pos) {
    const rect = btn.getBoundingClientRect();
    const parentRect = svg.getBoundingClientRect();
    if (pos === 'top') {
      return {
        x: rect.left + rect.width / 2 - parentRect.left,
        y: rect.top - parentRect.top
      };
    } else if (pos === 'bottom') {
      return {
        x: rect.left + rect.width / 2 - parentRect.left,
        y: rect.bottom - parentRect.top
      };
    }
  }

  matched.forEach(m => {
    if (imgBtns[m.image] && nameBtns[m.name] && funcBtns[m.func]) {
      // 從圖排下緣 → 名稱排上緣
      const from1 = getBtnEdge(imgBtns[m.image], 'bottom');
      const to1   = getBtnEdge(nameBtns[m.name], 'top');
      // 從名稱排下緣 → 功能排上緣
      const from2 = getBtnEdge(nameBtns[m.name], 'bottom');
      const to2   = getBtnEdge(funcBtns[m.func], 'top');

      // 畫兩條線
      const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line1.setAttribute('x1', from1.x); line1.setAttribute('y1', from1.y);
      line1.setAttribute('x2', to1.x);   line1.setAttribute('y2', to1.y);
      line1.setAttribute('stroke', '#02a93cff');
      line1.setAttribute('stroke-width', '4');
      line1.setAttribute('stroke-linecap', 'round');
      svg.appendChild(line1);

      const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line2.setAttribute('x1', from2.x); line2.setAttribute('y1', from2.y);
      line2.setAttribute('x2', to2.x);   line2.setAttribute('y2', to2.y);
      line2.setAttribute('stroke', '#02a93cff');
      line2.setAttribute('stroke-width', '4');
      line2.setAttribute('stroke-linecap', 'round');
      svg.appendChild(line2);
    }
  });
}
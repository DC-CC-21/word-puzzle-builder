function createLetter(text: string, id: string) {
  if (!container) throw Error("Container not defined");
  const element = document.createElement("span");
  element.id = id;
  element.classList.add("letter");
  element.innerHTML = text.trim() ? text : LETTERS[rand(LETTERS.length)];
  container.appendChild(element);
}

function placeWord(grid: string[][], word: string) {
  const n = grid.length;
  const spots: Array<[number, number, number, number]> = [];

  for (let row = 0; row < n; row++) {
    for (let column = 0; column < n; column++) {
      for (const [d_row, d_col] of DIRS)
        spots.push([row, column, d_row, d_col]);
    }
  }

  while (spots.length) {
    const randIdx = rand(spots.length);
    const randomSpot = spots[randIdx];
    if (!randomSpot) continue;
    const [row, col, d_row, d_col] = randomSpot;

    // Replace the used spot with the last element, and then remove the last element
    spots[randIdx] = spots.at(-1)!;
    spots.pop();

    const fits = [...word].every((character, idx) => {
      // Map random start and direction to x/y pos
      const x = row + d_row * idx;
      const y = col + d_col * idx;

      // Check that the pos is empty or contains the right character
      console.log(x, y);
      const cell = grid?.[x]?.[y];
      return cell === "" || cell === character;
    });

    if (fits) {
      const positions = [...word].map((character, idx) => {
        const x = row + d_row * idx;
        const y = col + d_col * idx;

        grid[x][y] = character;
        return { x, y };
      });
      return positions;
    }
  }

  return false;
}

function renderGrid(grid: string[][]) {
  if (!container) throw Error("Container is not defined");
  ``;
  const rows = grid.length;
  const cols = grid[0].length;

  container.innerHTML = "";
  container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  container.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

  grid.forEach((row, r_idx) =>
    row.forEach((col, c_idx) => {
      createLetter(col, `${r_idx}-${c_idx}`);
    }),
  );
}

function addToBank(meta: WordBankItem, index: number) {
  if (!wordBankContainer) return;
  const div = document.createElement("div");
  div.classList.add("bank-item");

  const span = document.createElement("span");
  span.innerText = meta.word;

  const button = document.createElement("button");
  button.innerText = "X";
  button.type = "button";

  button.onclick = () => {
    wordBank.splice(index, 1);
    div.remove();
    resizeGrid(grid.length);
    renderGrid(grid);
  };

  div.appendChild(span);
  div.appendChild(button);
  wordBankContainer.appendChild(div);
}

function resizeGrid(size: number) {
  grid = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ""),
  );
  for (const word of wordBank) {
    placeWord(grid, word.word);
  }
}
const container = document.getElementById("word-container");
const addWordForm = document.getElementById("add-word-form") as HTMLFormElement;
const gridSizeEl = document.getElementById("grid-size") as HTMLInputElement;
const wordBankContainer = document.getElementById("word-bank");
const DIRS = [
  // HORIZONTAL
  [1, 0], // right
  [-1, 0], // left

  // VERTICAL
  [0, -1], // up
  [0, 1], // down

  // DIAGONAL
  [-1, -1], // up-left
  [1, -1], // up-right
  [-1, 1], // down-left
  [1, 1], // down-right
];
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const rand = (n: number) => ~~(Math.random() * n);
let grid = Array.from({ length: 10 }, () =>
  Array.from({ length: 10 }, () => ""),
);

type WordBankItem = {
  word: string;
  id: string;
  status: "ok" | "failed";
  positions: { x: number; y: number }[];
};
const wordBank: WordBankItem[] = [];
renderGrid(grid);

addWordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  const formData = new FormData(form);
  let newWord = formData.get("new-word") as string;
  if (!newWord.trim()) return;
  newWord = newWord.toUpperCase();

  form.reset();
  form.focus();

  const wordMeta: WordBankItem = {
    word: newWord,
    id: crypto.randomUUID(),
    status: "ok",
    positions: [],
  };
  const result = placeWord(grid, newWord.replaceAll(" ", "").toUpperCase());
  if (!result) return;
  else wordMeta.positions = result;
  wordBank.push(wordMeta);
  addToBank(wordMeta, wordBank.length - 1);
  renderGrid(grid);
});

gridSizeEl.addEventListener("input", (e) => {
  const size = (e.currentTarget as HTMLInputElement).value;
  console.log(size);

  resizeGrid(+size);
  renderGrid(grid);
});

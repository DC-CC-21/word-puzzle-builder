function createLetter(text: string, id: string) {
  if (!container) throw Error("Container not defined");
  const element = document.createElement("span");
  element.id = id;
  element.classList.add("letter");
  element.innerHTML = text;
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
      [...word].forEach((character, idx) => {
        const x = row + d_row * idx;
        const y = col + d_col * idx;
        grid[x][y] = character;
      });
      return true;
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

const container = document.getElementById("word-container");
const addWordForm = document.getElementById("add-word-form") as HTMLFormElement;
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
const rand = (n: number) => ~~(Math.random() * n);
const grid = Array.from({ length: 10 }, () =>
  Array.from({ length: 10 }, () => ""),
);
const wordBank: string[] = [];
renderGrid(grid);

addWordForm.addEventListener("click", (e) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  const formData = new FormData(form);
  const newWord = formData.get("new-word") as string;
  if (!newWord.trim()) return;

  form.reset();
  form.focus();
  placeWord(grid, newWord);
  renderGrid(grid);
});

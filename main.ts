// Bounty: u-coral-stork-91-cerita-pendek-terbaik-untuk-animasi-6ad78ce6
// Cerita Pendek Terbaik untuk Animasi AI — gate: 1-1000 chars.
// Task: ONE complete short story (max 1000 chars) to be turned into an AI
// animation, written in Bahasa Indonesia.
//
// Draft notes — three angles considered:
// 1. A child plants a sunflower seed in a tin can to "grow the sun" for a sick
//    mother. Warm and drawable, but the ending is predictable (it blooms, she
//    smiles) and the central image never changes meaning.
// 2. A shadow-collector boy trades shadows at a night market. Original image,
//    but it needs lore to land; in 1000 chars the rules would crowd out the
//    emotion and the shots would turn abstract.
// 3. Paper boats on a market river (CHOSEN): Bima folds a paper boat every
//    afternoon for his fisherman father, who has not come home for a month,
//    even though the river only runs to a ditch, not the sea. Wins on every
//    criterion: it is a complete arc (ritual, mockery, rain, reunion, final
//    fold); the premise is concrete and original; the emotion is earned
//    through repeated visible action (folding, switching to oil paper so the
//    boats survive longer); every beat is a drawable shot (receipt paper,
//    glowing sails in the rain, a soaked man crossing a bamboo bridge); and
//    the ending reframes the opening image — the last boat is never launched,
//    it is folded into a star above the door, so the boat that was meant to
//    carry a message away becomes the sign that nobody needs to leave.

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Di tepi sungai kecil di belakang pasar, Bima (9) melipat perahu kertas dari struk belanja dan menulis di layarnya: 'Pulang sebelum hujan.' Ia menghanyutkannya tiap sore untuk ayahnya, nelayan yang sudah sebulan tak pulang. Tetangga tertawa — sungai itu bermuara ke got, bukan laut. Bima tetap melipat, kini dari kertas minyak bekas gorengan agar tak cepat tenggelam. Sore keempat puluh, hujan turun deras; perahu-perahu kecil itu berjejer di arus, layarnya menyala diterpa lampu pasar. Dari seberang, seorang pria basah kuyup memungut satu perahu, membacanya, lalu berlari menyeberangi jembatan bambu sambil memanggil nama Bima. Ayahnya pulang bukan lewat laut — perahunya karam dan ia terdampar di kampung seberang, menunggu jembatan diperbaiki. Malam itu, perahu terakhir tak dihanyutkan: Bima melipatnya jadi bintang dan menggantungnya di atas pintu.";

const GATE_MAX_CHARS = 1000;

function graphemeCount(text: string): number {
  return [...text].length;
}

function sentenceCount(text: string): number {
  // Count terminators even when a closing quote follows them, so the quoted
  // sail text ('Pulang sebelum hujan.') counts as the sentence it is.
  return (text.match(/[.!?]+(?=['"’”]?\s|['"’”]?$)/g) ?? []).length;
}

function validate(text: string): string[] {
  const errors: string[] = [];
  const chars = graphemeCount(text);
  if (chars < 1 || chars > GATE_MAX_CHARS) {
    errors.push(`char count ${chars} outside 1-${GATE_MAX_CHARS}`);
  }
  const sentences = sentenceCount(text);
  if (sentences < 4) {
    errors.push(`sentence count ${sentences} below minimum 4`);
  }
  // Visual anchors: the concrete, drawable images the animation is built on.
  const anchors: Array<[string, RegExp]> = [
    ["perahu kertas", /perahu kertas/i],
    ["sungai", /sungai/i],
    ["hujan", /hujan/i],
    ["jembatan bambu", /jembatan bambu/i],
    ["bintang", /bintang/i],
  ];
  for (const [name, pattern] of anchors) {
    if (!pattern.test(text)) errors.push(`missing visual anchor: ${name}`);
  }
  return errors;
}

function selfTest(): void {
  const valid = validate(ENTRY);
  if (valid.length > 0) {
    throw new Error(`ENTRY failed validation: ${valid.join("; ")}`);
  }
  const invalidCases: Array<[string, string]> = [
    [
      "over char gate",
      ENTRY + " " + "Bima melipat perahu lagi di tepi sungai saat hujan. ".repeat(12),
    ],
    ["too few sentences", "Bima melipat perahu kertas di sungai. Hujan turun."],
    [
      "anchors but no ending beat",
      "Bima melipat perahu kertas di sungai. Hujan turun deras. Ia menyeberangi jembatan bambu. Lalu ia pulang begitu saja.",
    ],
    [
      "missing anchors",
      "Seorang anak menunggu ayahnya pulang. Ia menunggu setiap hari. Akhirnya ayahnya pulang. Mereka bahagia selamanya.",
    ],
    ["empty", ""],
  ];
  for (const [name, text] of invalidCases) {
    if (validate(text).length === 0) {
      throw new Error(`self-test failed: invalid case "${name}" was accepted`);
    }
  }
}

function main(): void {
  selfTest();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt differs from ENTRY");
  }
  console.log(ENTRY);
  console.log(`chars: ${graphemeCount(ENTRY)} / ${GATE_MAX_CHARS}`);
  console.log(`sentences: ${sentenceCount(ENTRY)}`);
  console.log("self-tests passed; entry.txt verified byte-for-byte");
}

main();

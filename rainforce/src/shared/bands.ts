// Official IELTS overall-band rounding rule (ielts.org, "IELTS scoring in
// detail", verified 2026-12-09): the overall band is the average of the four
// component band scores, rounded to the nearest half band; an average ending
// in .25 rounds UP to the next half band, and an average ending in .75 rounds
// UP to the next whole band. Official worked examples: 6.25→6.5, 3.875→4.0,
// 6.125→6.0. Used display-only: Rainforce never auto-scores.
export function computeSuggestedOverall(listening: number, reading: number, writing: number, speaking: number): number {
  const components = [listening, reading, writing, speaking];
  for (const c of components) {
    if (typeof c !== "number" || !Number.isFinite(c) || c < 0 || c > 9 || !Number.isInteger(c * 2)) {
      throw new Error("Component bands must be numbers from 0 to 9 in half-band steps.");
    }
  }
  // Half-band components sum to a multiple of 0.5, so the average is always a
  // multiple of 0.125. Map its fractional part to the published rule:
  //   .125 → down to the whole band (6.125 → 6.0, official example)
  //   .25  → up to the next half band (6.25 → 6.5, official example)
  //   .375/.5/.625 → nearest half band
  //   .75  → up to the next whole band (.75 rule)
  //   .875 → up to the next whole band (3.875 → 4.0, official example)
  const average = (listening + reading + writing + speaking) / 4;
  const whole = Math.floor(average);
  const frac = Math.round((average - whole) * 1000) / 1000; // guard float dust
  let result: number;
  if (frac <= 0.125) result = whole;
  else if (frac < 0.375) result = whole + 0.5;
  else if (frac <= 0.625) result = whole + 0.5;
  else result = whole + 1;
  return Math.round(Math.min(9, Math.max(0, result)) * 2) / 2;
}


/**
 * Estimate brightness from grayscale pixel data.
 * @param {Uint8Array | number[]} pixels - grayscale values 0..255
 * @returns {number} brightness score 0..100
 */
export const estimateBrightness = (pixels) => {
  if (!pixels || pixels.length === 0) {
    throw new Error("No pixel data provided");
  }

  let sum = 0;
  let max = 0;
  let min = 255;

  for (let i = 0; i < pixels.length; i++) {
    const val = pixels[i];
    sum += val;
    if (val > max) max = val;
    if (val < min) min = val;
  }

  const mean = sum / pixels.length;

  // heuristic: reduce impact of extremely bright pixels (e.g. direct lamps)
  const dynamicRange = max - min || 1;
  const normalizedMean = mean / 255; // 0..1

  // weight for dynamic range: scenes with huge contrast get slightly reduced score
  const contrastFactor = Math.max(0.6, 1 - dynamicRange / 255 / 2);

  const score = normalizedMean * contrastFactor * 100;

  return Number(score.toFixed(1)); // 0..100 with 1 decimal
};

export const classifyBrightness = (score) => {
  if (score < 20) {
    return {
      level: "low",
      label: "Dark Sky",
      color: "blue",
      impact: "Minimal light pollution",
    };
  }

  if (score < 50) {
    return {
      level: "medium",
      label: "Moderate Pollution",
      color: "yellow",
      impact: "Noticeable artificial lighting",
    };
  }

  return {
    level: "high",
    label: "High Pollution ",
    color: "red",
    impact: "Severe light pollution",
  };
};

export const computePollutionScore = ({ brightness, tags, pixels }) => {
  let score = brightness;

  // ---- STEP A: Tag-based boost ----
  if (tags?.includes("streetlight")) score += 20;
  if (tags?.includes("commercial")) score += 20;
  if (tags?.includes("billboard")) score += 25;
  if (tags?.includes("vehicle")) score += 5;

  // ---- STEP B: Bright pixel detection (IMPORTANT AI-LIKE LOGIC) ----
  if (pixels && pixels.length > 0) {
    let brightPixels = 0;

    for (let i = 0; i < pixels.length; i++) {
  if (pixels[i] > 140) brightPixels++;
}

const brightRatio = brightPixels / pixels.length;

// more sensitive detection
if (brightRatio > 0.01) score += 10;
if (brightRatio > 0.03) score += 15;
if (brightRatio > 0.07) score += 20;
  }

  return Math.min(100, score);
};

export const classifyPollution = (score) => {
  if (score < 25) {
    return {
      level: "low",
      label: "Low Pollution",
      color: "blue",
      impact: "Minimal artificial lighting",
    };
  }

  if (score < 45) {
    return {
      level: "medium",
      label: "Moderate Pollution",
      color: "yellow",
      impact: "Noticeable artificial lighting",
    };
  }

  return {
    level: "high",
    label: "High Pollution",
    color: "red",
    impact: "Severe light pollution",
  };
};
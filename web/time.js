// Voice-anchored time warp: maps output frame (0..3610) -> internal scene frame.
// Internal SHOTS/captions/animations stay on the authoring timeline; the warp aligns
// every sentence boundary to a real acoustic pause in voice.mp3 (max drift was 7.6 s).
const OLD = [0,120,247,409,515,587,629,834,1040,1155,1224,1299,1444,1572,1673,1744,2038,2161,2274,2522,2649,2863,2923,3093,3257,3466,3610];
const NEW = [0,186,326,508,624,740,778,1034,1252,1384,1439,1528,1667,1765,1850,1919,2155,2270,2400,2643,2738,2918,2985,3127,3273,3481,3610];
export const timeMap = (f) => {
  if (f <= 0) return 0;
  if (f >= 3610) return 3610;
  let i = 0;
  while (i < NEW.length - 2 && f >= NEW[i + 1]) i++;
  const t = (f - NEW[i]) / (NEW[i + 1] - NEW[i]);
  return OLD[i] + t * (OLD[i + 1] - OLD[i]);
};

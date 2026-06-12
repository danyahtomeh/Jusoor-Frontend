/**
 * Gesture analysis from MediaPipe hand landmarks.
 * Detects 5 basic gestures: HELLO, YES, NO, THANK YOU, HELP
 */

export interface GestureResult {
  gesture: string;
  confidence: number;
}

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

/**
 * Analyzes hand landmarks to detect gestures.
 * Landmark indices follow MediaPipe convention (0=wrist, 4=thumb tip, etc.)
 */
export function analyzeGesture(landmarks: Landmark[]): GestureResult | null {
  if (!landmarks || landmarks.length < 21) return null;

  const thumbTip = landmarks[4];
  const thumbIP = landmarks[3];
  const indexTip = landmarks[8];
  const indexPIP = landmarks[6];
  const middleTip = landmarks[12];
  const middlePIP = landmarks[10];
  const ringTip = landmarks[16];
  const ringPIP = landmarks[14];
  const pinkyTip = landmarks[20];
  const pinkyPIP = landmarks[18];

  const isUp = (tip: Landmark, pip: Landmark) => tip.y < pip.y;

  const indexUp = isUp(indexTip, indexPIP);
  const middleUp = isUp(middleTip, middlePIP);
  const ringUp = isUp(ringTip, ringPIP);
  const pinkyUp = isUp(pinkyTip, pinkyPIP);
  const thumbUp = thumbTip.y < thumbIP.y;

  const extended = [indexUp, middleUp, ringUp, pinkyUp, thumbUp].filter(Boolean).length;

  // HELLO: Open palm — all fingers extended
  if (extended >= 4 && indexUp && middleUp && ringUp && pinkyUp) {
    return { gesture: "HELLO", confidence: 0.85 };
  }

  // YES: Thumbs up only
  if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) {
    return { gesture: "YES", confidence: 0.9 };
  }

  // THANK YOU: Peace sign — index + middle
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return { gesture: "THANK YOU", confidence: 0.8 };
  }

  // NO: Fist — all closed
  if (extended === 0) {
    return { gesture: "NO", confidence: 0.85 };
  }

  // HELP: Index only
  if (indexUp && !middleUp && !ringUp && !pinkyUp && !thumbUp) {
    return { gesture: "HELP", confidence: 0.8 };
  }

  return null;
}

/**
 * Device Haptic Feedback Utility
 * Respects user preferences and device capabilities (navigator.vibrate).
 */

export const HAPTIC_PATTERNS: {
  tap: number;
  success: number;
  error: number[];
  emergency: number[];
} = {
  tap: 8,
  success: 20,
  error: [20, 40, 20],
  emergency: [40, 60, 40],
};

let isHapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean) {
  isHapticsEnabled = enabled;
}

function triggerVibration(pattern: number | number[]) {
  if (!isHapticsEnabled) return;
  if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore vibration errors on unsupported platforms
    }
  }
}

export function hapticTap() {
  triggerVibration(HAPTIC_PATTERNS.tap);
}

export function hapticSuccess() {
  triggerVibration(HAPTIC_PATTERNS.success);
}

export function hapticError() {
  triggerVibration(HAPTIC_PATTERNS.error);
}

export function hapticEmergency() {
  triggerVibration(HAPTIC_PATTERNS.emergency);
}

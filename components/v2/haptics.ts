import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Shared haptic feedback for v2 components. Every component that buzzes goes through here,
 * so one `setHapticsEnabled(false)` (e.g. from a settings toggle) silences them all. Each
 * component also takes its own `haptics` prop. No-op on web.
 */

let enabled = true;

/** Turn every v2 haptic on or off, e.g. from a "Haptics" switch in settings. */
export function setHapticsEnabled(on: boolean) {
  enabled = on;
}

export function hapticsEnabled() {
  return enabled;
}

const isWeb = Platform.OS === 'web';

function run(fire: () => Promise<void>) {
  if (!enabled || isWeb) return;
  // A device without a haptic engine rejects; that's fine to ignore.
  fire().catch(() => {});
}

export const haptic = {
  /** A value was picked: radio rows, tabs, segments, pages. */
  selection: () => run(() => Haptics.selectionAsync()),
  /** A light tap: buttons and keys. */
  light: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Something finished well, e.g. a check mark or a verified code. */
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** Heads-up, e.g. an amount over the limit. */
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  /** Something failed, e.g. a wrong code. */
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};

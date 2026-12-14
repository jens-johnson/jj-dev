/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                 ██        ██                     ▄▄
 *                                 ▀▀        ▀▀                     ██
 *                               ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                 ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                 ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                 ██        ██               ▀██▄▄███  ▀██▄▄▄▄█    ████
 *                                 ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                              ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * ████████████████████████████████████ #components/widgets/home/mycelium/utils.ts █████████████████████████████████████
 *
 * Home touch preview and navigation reveal behavior.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

/** Only consume plain touch activations. Screen reader and keyboard clicks have zero detail. */
export function shouldPreview(
  touch: boolean,
  event: Pick<MouseEvent, 'detail' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>,
): boolean {
  return touch && event.detail > 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
}

/** Keep navigation visible after a pull down until scrolling forward or returning to the top. */
export function keepRevealed(revealed: boolean, previous: number, current: number): boolean {
  return revealed && current <= previous && (current > 0 || previous <= 0);
}

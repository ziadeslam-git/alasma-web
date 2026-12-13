// The share (0 to 99) of the file upload in flight, or null when nothing is uploading. One upload at a time is shown.
type Listener = () => void;

let percent: number | null = null;
const listeners = new Set<Listener>();

export function setUploadProgress(next: number | null): void {
  if (next === percent) return;

  percent = next;
  listeners.forEach((listener) => listener());
}

export const getUploadProgress = (): number | null => percent;

export function subscribeUploadProgress(listener: Listener): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

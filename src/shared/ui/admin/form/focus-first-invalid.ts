// Moves the focus (and with it the scroll) to the first field marked as wrong. The marks appear with the next render, so
// it waits for the next frame: without it a refused save looks like a dead button when the field is off the screen.
export function focusFirstInvalid(form: HTMLElement | null | undefined) {
  if (!form) return;

  requestAnimationFrame(() => {
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  });
}

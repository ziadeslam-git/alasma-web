const FRAME_ATTRIBUTE = 'data-print-frame';
// Modals for the print dialog, same origin to call print() on it. No allow-scripts: the document cannot run anything.
const FRAME_SANDBOX = 'allow-same-origin allow-modals';

function addFrame(html: string): Promise<HTMLIFrameElement> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');

    frame.setAttribute(FRAME_ATTRIBUTE, '');
    frame.setAttribute('sandbox', FRAME_SANDBOX);
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    // Off screen but with a real size, so the page lays out before it is printed.
    frame.style.cssText =
      'position:fixed;inline-size:210mm;block-size:297mm;inset-inline-start:-300mm';
    frame.onload = () => resolve(frame);
    frame.srcdoc = html;
    document.body.append(frame);
  });
}

// Opens the browser's print dialog (which also saves a PDF) for a document that needed the Bearer token. The frame
// stays until the next print: removing it while the dialog is open would empty the printout.
export async function printDocument(load: () => Promise<string>): Promise<void> {
  const html = await load();

  document.querySelectorAll(`iframe[${FRAME_ATTRIBUTE}]`).forEach((old) => old.remove());
  const frame = await addFrame(html);

  frame.contentWindow?.focus();
  frame.contentWindow?.print();
}

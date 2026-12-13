import { setUploadProgress } from './upload-progress';

const MULTIPART = 'multipart/form-data';
const NO_BODY_STATUSES = [204, 205, 304];

function toResponse(xhr: XMLHttpRequest): Response {
  const headers = new Headers();

  for (const line of xhr
    .getAllResponseHeaders()
    .trim()
    .split(/[\r\n]+/)) {
    const at = line.indexOf(':');

    if (at > 0) headers.append(line.slice(0, at), line.slice(at + 1).trim());
  }

  return new Response(NO_BODY_STATUSES.includes(xhr.status) ? null : xhr.responseText, {
    headers,
    status: xhr.status,
  });
}

// fetch cannot report how much of a body was sent, so a file is sent with XMLHttpRequest. Anything that carries no
// file goes through fetch as before.
export async function uploadFetch(input: Request): Promise<Response> {
  const isUpload = input.headers.get('content-type')?.startsWith(MULTIPART) ?? false;

  if (!isUpload || typeof XMLHttpRequest === 'undefined') {
    return globalThis.fetch(input, { cache: input.cache });
  }

  const body = await input.arrayBuffer();

  return new Promise<Response>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    const finish = () => {
      input.signal.removeEventListener('abort', abort);
      setUploadProgress(null);
    };

    xhr.open(input.method, input.url);
    xhr.withCredentials = input.credentials === 'include';
    input.headers.forEach((value, name) => xhr.setRequestHeader(name, value));
    // 99 is the most shown while the server still works on the file.
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setUploadProgress(Math.min(99, Math.floor((event.loaded / event.total) * 100)));
      }
    };
    xhr.onload = () => {
      finish();
      resolve(toResponse(xhr));
    };
    xhr.onerror = () => {
      finish();
      reject(new TypeError('Failed to fetch'));
    };
    xhr.onabort = () => {
      finish();
      reject(input.signal.reason);
    };

    if (input.signal.aborted) {
      reject(input.signal.reason);

      return;
    }

    input.signal.addEventListener('abort', abort, { once: true });
    setUploadProgress(0);
    xhr.send(new Uint8Array(body));
  });
}

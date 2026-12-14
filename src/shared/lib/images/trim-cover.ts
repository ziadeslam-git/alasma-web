// Some uploaded covers are a square picture with the book in the middle and see-through margins around it, so the
// book floated inside its card. Cloudinary cuts those margins when the file is served. Only transparent pixels are
// named for trimming, so a cover that already fills its file is left as it is.
const UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!e_trim)/;

export const trimCover = (url: string) => url.replace(UPLOAD, '$1e_trim:10:00000000/');

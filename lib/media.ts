import { cloudinaryConfig } from "./cloudinary";
export const samplePhotos = [
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1630409346824-4f0e7b080087?auto=format&fit=crop&w=900&q=85",
];
export const gardenPhoto =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=85";
export function cloudImage(publicId: string, width = 1200) {
  return `https://res.cloudinary.com/${cloudinaryConfig().cloudName}/image/upload/f_auto,q_auto,w_${width},c_limit/${publicId.split("/").map(encodeURIComponent).join("/")}`;
}

import {TextureLoader} from 'three';

// Only loaders used by the exterior opening view register here.
const loader=new TextureLoader();
const pending=[];
export function loadOpeningTexture(url){
 let texture;
 pending.push(new Promise((resolve,reject)=>{
  texture=loader.load(url,loaded=>{
   const image=loaded.image;
   Promise.resolve(image.decode?.()).then(()=>resolve(loaded),reject);
  },undefined,()=>reject(new Error('Unable to load the opening texture '+url)));
 }));
 return texture;
}
export async function uploadOpeningTextures(renderer){
 const textures=await Promise.all(pending);
 for(const texture of textures)renderer.initTexture(texture);
 pending.length=0;
}

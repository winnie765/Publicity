import type {PostContent,GalleryImage} from './content-media';
import type {ImagePosition} from './image-position';
type PublicationMedia={imageUrl?:string;imagePosition?:ImagePosition;gallery?:GalleryImage[]};
function matchingImage(image:GalleryImage,index:number,images:GalleryImage[],sources?:GalleryImage[]){
 const occurrence=images.slice(0,index).filter(previous=>previous.url===image.url).length;
 return sources?.filter(source=>source.url===image.url)[occurrence];
}
/** A linked public copy reuses the source post's framing only for matching images. */
export function publicationImagePositions(publication:PublicationMedia,post?:PostContent){
 return {
  imagePosition:publication.imageUrl&&publication.imageUrl===post?.featured_image_url?post.featured_image_position??publication.imagePosition:publication.imagePosition,
  gallery:publication.gallery?.map((image,index,images)=>{const position=matchingImage(image,index,images,post?.gallery_images)?.position;return position?{...image,position}:image;})
 };
}
/** Explicit CMS publishing changes matching positions, never source URLs, order or metrics. */
export function linkedImagePositionPatch(post:PostContent,publication:PublicationMedia):Partial<PostContent>{
 const patch:Partial<PostContent>={};
 if(publication.imageUrl&&publication.imageUrl===post.featured_image_url&&publication.imagePosition!==undefined&&JSON.stringify(publication.imagePosition)!==JSON.stringify(post.featured_image_position))patch.featured_image_position=publication.imagePosition;
 if(post.gallery_images&&publication.gallery){const gallery=post.gallery_images.map((image,index,images)=>{const position=matchingImage(image,index,images,publication.gallery)?.position;return position?{...image,position}:image;});if(JSON.stringify(gallery)!==JSON.stringify(post.gallery_images))patch.gallery_images=gallery;}
 return patch;
}

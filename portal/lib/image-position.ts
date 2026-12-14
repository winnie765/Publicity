export type ImagePosition={x:number;y:number};
export const centeredImagePosition:ImagePosition={x:50,y:50};
export function validateImagePosition(value:unknown):ImagePosition|undefined{
 if(value===undefined)return undefined;
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Choose a valid image position.');
 const {x,y}=value as ImagePosition;
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>100||y<0||y>100)throw Error('Image positions must be between 0 and 100.');
 return {x,y};
}
export function imagePositionStyle(value?:ImagePosition){const position=validateImagePosition(value)||centeredImagePosition;return {objectPosition:position.x+'% '+position.y+'%'};}
/** Overflow in CSS pixels at the minimum cover scale, in a fixed 16:9 frame. */
export function imageOverflow(width:number,height:number,frameWidth:number){
 if(width<=0||height<=0||frameWidth<=0)return {x:0,y:0};
 const frameHeight=frameWidth*9/16,scale=Math.max(frameWidth/width,frameHeight/height);
 return {x:Math.max(0,width*scale-frameWidth),y:Math.max(0,height*scale-frameHeight)};
}
export function dragImagePosition(start:ImagePosition,dx:number,dy:number,overflow:ImagePosition):ImagePosition{
 const move=(value:number,delta:number,space:number)=>space<.5?50:Math.max(0,Math.min(100,value-delta/space*100));
 return {x:move(start.x,dx,overflow.x),y:move(start.y,dy,overflow.y)};
}

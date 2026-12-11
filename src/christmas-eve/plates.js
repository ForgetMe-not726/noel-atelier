// Decode once. Keeping these separate from the JS bundle lets the browser
// show the illustrated cover before the lake and the spruce are needed.
export function sceneArt(){
 const lake=new Image(),spruce=new Image();
 lake.src='winter-lake.webp';spruce.src='nordmann.webp';
 const ready=Promise.all([lake.decode(),spruce.decode()]);
 return {lake,spruce,ready}
}

export function paintSpruce(canvas,image,width,height,d,project,solid){
 canvas.width=solid?Math.round(width*d):1;canvas.height=solid?Math.round(height*d):1;
 if(!solid||!image.naturalWidth)return;
 const p={},ink=canvas.getContext('2d',{willReadFrequently:true});
 ink.setTransform(d,0,0,d,0,0);
 project(0,4.43,0,p);const top=p.y;
 project(0,-.04,0,p);const foot=p.y;
 project(1.87,0,-.375,p);const wide=(p.x-width/2)*2.02;
 const x=(width-wide)/2,tall=foot-top;
 ink.drawImage(image,x,top,wide,tall);
 // A broken dark reflection, cut into short horizontal bands by the ice.
 for(let i=0;i<60;i++){
  const u=i/60,src=image.naturalHeight*(.987-.51*u);
  ink.globalAlpha=.27*(1-u)**2;
  ink.drawImage(image,0,src,image.naturalWidth,image.naturalHeight*.011,
    x+Math.sin(i*.86)*wide*.007,foot-1+i*tall*.004,wide,tall*.004+1)
 }
 ink.globalAlpha=1
}

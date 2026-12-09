'use strict';
// Deterministic, dependency-free 1200x630 social cards. Original geometric
// display lettering, no external font, network, logos or implied data charts.
const zlib=require('node:zlib');
const W=1200,H=630;
const glyphs={
 A:'0,7 3,0 6,7;1,4 5,4',B:'0,7 0,0 4,0 6,1 6,2 4,3 0,3;4,3 6,4 6,6 4,7 0,7',C:'6,1 4,0 2,0 0,2 0,5 2,7 4,7 6,6',D:'0,7 0,0 3,0 6,2 6,5 3,7 0,7',E:'6,0 0,0 0,7 6,7;0,3 5,3',F:'6,0 0,0 0,7;0,3 5,3',G:'6,1 4,0 2,0 0,2 0,5 2,7 6,7 6,4 3,4',H:'0,0 0,7;6,0 6,7;0,3.5 6,3.5',I:'1,0 5,0;3,0 3,7;1,7 5,7',J:'1,0 6,0 6,5 4,7 2,7 0,5',K:'0,0 0,7;6,0 0,4 6,7',L:'0,0 0,7 6,7',M:'0,7 0,0 3,4 6,0 6,7',N:'0,7 0,0 6,7 6,0',O:'2,0 4,0 6,2 6,5 4,7 2,7 0,5 0,2 2,0',P:'0,7 0,0 4,0 6,2 4,4 0,4',Q:'2,0 4,0 6,2 6,5 4,7 2,7 0,5 0,2 2,0;4,5 7,8',R:'0,7 0,0 4,0 6,2 4,4 0,4;3,4 6,7',S:'6,1 4,0 2,0 0,2 2,3.5 4,3.5 6,5 4,7 2,7 0,6',T:'0,0 6,0;3,0 3,7',U:'0,0 0,5 2,7 4,7 6,5 6,0',V:'0,0 3,7 6,0',W:'0,0 1,7 3,4 5,7 6,0',X:'0,0 6,7;6,0 0,7',Y:'0,0 3,3.5 6,0;3,3.5 3,7',Z:'0,0 6,0 0,7 6,7',
 '0':'2,0 4,0 6,2 6,5 4,7 2,7 0,5 0,2 2,0','1':'1,2 3,0 3,7;1,7 5,7','2':'0,1 2,0 4,0 6,2 0,7 6,7','3':'0,0 6,0 3,3 6,4 6,6 4,7 0,7','4':'4,0 0,5 6,5;4,0 4,7','5':'6,0 0,0 0,3 4,3 6,5 4,7 0,7','6':'6,0 2,1 0,3 0,5 2,7 4,7 6,5 4,3 0,3','7':'0,0 6,0 2,7','8':'2,0 4,0 6,2 4,3.5 2,3.5 0,2 2,0;2,3.5 0,5 2,7 4,7 6,5 4,3.5','9':'6,4 2,4 0,2 2,0 4,0 6,2 6,5 4,7 0,7','-':'1,3.5 5,3.5','/':'0,7 6,0','&':'6,7 1,2 2,0 4,0 5,2 0,5 1,7 3,7 6,3','.':'3,6.8 3,7',':':'3,2 3,2.1;3,5.8 3,6','?':'0,1 2,0 4,0 6,2 3,4 3,5;3,7 3,7.1'};
const rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
function crc(b){let c=0xffffffff;for(const byte of b){c^=byte;for(let n=0;n<8;n++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function chunk(type,data){const name=Buffer.from(type),out=Buffer.alloc(data.length+12);out.writeUInt32BE(data.length,0);name.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([name,data])),8+data.length);return out}
function render(title,kicker){
 const raw=Buffer.alloc((W*3+1)*H),stride=W*3+1;
 const pixel=(x,y,c,a=1)=>{if(x<0||y<0||x>=W||y>=H)return;const at=y*stride+1+x*3;for(let i=0;i<3;i++)raw[at+i]=Math.round(raw[at+i]*(1-a)+c[i]*a)};
 const rect=(x,y,w,h,color)=>{const c=rgb(color);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixel(i,j,c)};
 const line=(x1,y1,x2,y2,width,c)=>{const r=width/2,dx=x2-x1,dy=y2-y1,den=dx*dx+dy*dy||1;for(let y=Math.floor(Math.min(y1,y2)-r-1);y<=Math.ceil(Math.max(y1,y2)+r+1);y++)for(let x=Math.floor(Math.min(x1,x2)-r-1);x<=Math.ceil(Math.max(x1,x2)+r+1);x++){const t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/den)),d=Math.hypot(x-(x1+t*dx),y-(y1+t*dy));const a=Math.max(0,Math.min(1,r+.5-d));if(a)pixel(x,y,c,a)}};
 function clean(s){return String(s).normalize('NFKD').replace(/[^\x20-\x7e]/g,'').toUpperCase()}
 function text(s,x,y,scale,color,stroke=.62){const c=rgb(color);for(const ch of clean(s)){const g=glyphs[ch]||glyphs['?'];if(ch!==' ')for(const path of g.split(';')){const points=path.split(' ').map(p=>p.split(',').map(Number));for(let i=1;i<points.length;i++)line(x+points[i-1][0]*scale,y+points[i-1][1]*scale,x+points[i][0]*scale,y+points[i][1]*scale,scale*stroke,c)}x+=scale*8}}
 function wrap(s,max){const rows=[];let current='';for(const word of clean(s).split(/\s+/)){if(current&&(current+' '+word).length>max){rows.push(current);current=''}let remainder=word;while(remainder.length>max){if(current){rows.push(current);current=''}rows.push(remainder.slice(0,max));remainder=remainder.slice(max)}if(remainder)current+=(current?' ':'')+remainder}if(current)rows.push(current);return rows}
 rect(0,0,W,H,'161616');rect(0,0,8,H,'08bdba');rect(924,0,276,H,'262626');rect(955,43,205,205,'005d5d');
 // Original NetKhoj N mark, deliberately no provider logos or misleading charts.
 const white=rgb('ffffff');line(994,198,994,93,13,white);line(994,93,1120,198,13,white);line(1120,198,1120,93,13,white);
 text('NETKHOJ',64,49,5,'f4f4f4',.8);text(kicker,64,113,3,'3ddbd9',.8);
 let scale=8,rows=wrap(title,Math.floor(840/(8*scale)));while((rows.length>4||rows.length*(scale*9+10)>330)&&scale>3){scale--;rows=wrap(title,Math.floor(840/(8*scale)))}rows.forEach((s,i)=>text(s,64,178+i*(scale*9+10),scale,'ffffff',.84));
 rect(64,533,804,2,'525252');text('COMPARE. CHECK SOURCES.',64,559,3.5,'c6c6c6',.8);text('NEPAL',968,559,3.5,'3ddbd9',.8);
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:6})),chunk('IEND',Buffer.alloc(0))]);
}
module.exports={render};

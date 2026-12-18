// Original 44-pixel portraits. Pixel coordinates and hard-edged bands keep the art
// crisp on small cards. Reuse each transparent image throughout a match.
const tavernPortrait = (() => {
 const cache = new Map()
 const ink='#1c1633', white='#fffdec', pink='#ff8290'
 const pal=s=>s.split(' ').map(k=>'#'+k)
 const coal=pal('211938 332944 5f5469 898597 bcc6d6'),
 snow=pal('473862 8473a6 bdc3e2 e6eefc fffdf1'),
 bone=pal('55314b a46356 dda767 ffdf99 fff6cd'),
 gold=pal('672c43 bf592d ff9c18 ffda47 fffaba'),
 fire=pal('691644 ac1843 f94024 ff8b29 ffe648'),
 rose=pal('691a46 a82461 ef4273 ff91aa fff0df'),
 grape=pal('3b255f 602296 9647d5 d188f7 fbdafa'),
 mint=pal('173e55 137881 22c5aa 73ffca eaffbf'),
 sky=pal('302467 334bcb 298bee 56e9ff e3ffff'),
 moss=pal('244542 3a802a 79ba36 cae949 f5ffad'),
 wood=pal('422136 803c3a b75939 e3904d ffc776'),
 skin=pal('762e43 bc534a e38962 ffb78b ffe1ad')
 const sides=[-1,1]
 const N=44
 function portrait(id,isHero,evolved=false){
  const key=(isHero?'h':'c')+id+(evolved?'x':'')
  if(cache.has(key))return cache.get(key)
  const c=document.createElement('canvas')
  c.width=c.height=N
  const g=c.getContext('2d')
  function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function oval(x,y,a,b,col){
   for(let j=-b;j<=b;j++){
    const r=Math.floor((a+.42)*Math.sqrt(1-(j/(b+.32))**2))
    rect(x-r,y+j,2*r+1,1,col)
   }
  }
  function poly(col,...v){
   let low=N,high=0
   for(let j=1;j<v.length;j+=2){low=Math.min(low,v[j]);high=Math.max(high,v[j])}
   for(let y=low;y<high;y++){
    const cuts=[]
    for(let j=0;j<v.length;j+=2){
     let i=(j+2)%v.length,a=v[j+1],b=v[i+1]
     if((a>y)!==(b>y))cuts.push(v[j]+(y+.5-a)*(v[i]-v[j])/(b-a))
    }
    cuts.sort((a,b)=>a-b)
    for(let j=0;j+1<cuts.length;j+=2){
     const x=Math.round(cuts[j])
     rect(x,y,Math.max(1,Math.round(cuts[j+1])-x),1,col)
    }
   }
  }
  function mirror(p,...v){for(let s of sides)poly(p,...v.map((n,i)=>i%2?n:22+s*n))}
  function ball(x,y,a,b,p){
   oval(x,y,a,b,p[0]);oval(x,y,a-1,b-1,p[1])
   oval(x,y-1,a-1,b-2,p[2])
   if(a>=5&&b>=5)oval(x-1,y-2,a-3,b-3,p[3])
   if(a>=4&&b>=4)rect(x-Math.ceil(a/2),y-Math.ceil(b/2),Math.max(2,Math.floor(a/3)),2,p[4])
  }
  function glint(x,y,col,r=2){rect(x-r,y,2*r+1,1,col);rect(x,y-r,1,r*2+1,col);rect(x,y,1,1,white)}
  function gem(x,y,p,r=4){
   poly(p[0],x,y-r-1,x+r+1,y,x,y+r+2,x-r-1,y)
   poly(p[2],x,y-r,x+r,y,x,y+r,x-r,y)
   poly(p[4],x,y-r,x,y+1,x-r+1,y)
   poly(p[3],x,y-r,x+r,y,x,y+1)
  }
  function crown(y,p=gold,jewel=rose){
   poly(p[0],9,y-7,17,y-2,22,y-9,28,y-2,36,y-7,32,y+4,12,y+4)
   poly(p[2],11,y-5,17,y,22,y-7,28,y,34,y-5,31,y+3,13,y+3)
   rect(13,y+1,18,2,p[3]);rect(13,y,4,1,p[4]);gem(22,y,jewel,3)
   for(let s of sides)glint(22+12*s,y-5,p[4],1)
  }
  function eyes(y,gap=6,style='sweet',col=sky){
   for(let s of sides){
    const x=22+s*gap
    if(style==='skull'){
     oval(x,y,4,4,ink);rect(x-2,y-1,4,3,col[2]);rect(x-1,y-1,2,2,col[4])
    }else if(style==='happy'){
     rect(x-2,y,5,2,ink);rect(x-1,y-1,3,1,ink);rect(x+s*2-1,y+3,3,2,pink)
    }else if(style==='angry'){
     rect(x-3,y-1,7,4,ink);rect(x-2,y,5,3,col[3]);rect(x,y,1,2,white)
     poly(ink,x-3*s,y,x-3*s,y-2,x+5*s,y-5,x+4*s,y-2)
    }else{
     oval(x,y,2,3,ink);rect(x-1,y+1,3,1,col[1]);rect(x-1,y-2,2,2,white)
     rect(x+s*2-2,y+4,4,1,pink)
    }
   }
  }
  function smile(y){rect(20,y,5,2,ink);rect(21,y+1,3,2,pink)}
  function ear(p,inner=rose,h=12,w=14){
   mirror(p[0],4,16,w,16-h,w+1,19,9,22)
   mirror(p[2],6,16,w-1,19-h,w,19,9,20)
   mirror(inner[2],7,16,w-2,22-h,w-2,18)
  }
  function horns(p){
   mirror(p[0],7,14,15,8,19,3,18,14,11,20)
   mirror(p[2],9,14,17,7,16,14,11,18)
   mirror(p[4],9,14,17,7,14,13)
  }
  function fins(p){
   mirror(p[0],9,18,20,9,18,17,21,18,18,22,20,26,9,26)
   mirror(p[2],10,18,18,12,16,19,20,19,16,22,18,25,9,24)
   mirror(p[4],10,20,18,13,16,19)
   mirror(p[3],11,21,18,19,14,23)
  }
  function body(p,accent){
   ball(22,33,10,8,p)
   mirror(p[0],6,29,11,31,15,38,10,40,6,36)
   mirror(p[2],6,30,10,32,13,37,10,38,6,35)
   oval(22,31,11,4,accent[0]);oval(22,30,11,4,accent[2])
   rect(15,31,12,1,accent[3]);gem(22,34,accent,3)
  }
  function flame(x,y,p){
   poly(p[0],x-7,y+3,x-8,y-5,x-4,y-3,x-2,y-12,x+2,y-7,x+5,y-10,x+7,y,x+4,y+6,x-3,y+6)
   poly(p[2],x-6,y+2,x-6,y-2,x-3,y-1,x-2,y-9,x+2,y-4,x+4,y-7,x+6,y,x+3,y+5,x-2,y+5)
   poly(p[4],x-3,y+2,x,y-4,x+3,y+2,x,y+5)
  }
  function leaves(x,y,p){
   poly(p[0],x,y+4,x-10,y,x-12,y-5,x-5,y-5,x,y,x+3,y-6,x+11,y-7,x+8,y-1)
   poly(p[2],x,y+3,x-10,y-3,x-6,y-4,x,y+1,x+4,y-5,x+9,y-6,x+7,y-2)
   poly(p[4],x-10,y-3,x-7,y-4,x,y+1)
  }
  function elements(i){
   const p=[fire,sky,moss,wood,gold,sky,fire,mint,grape,moss,gold,grape][i]
   if(i===10||i===11){
    for(let a=0;a<12;a++){
     const x=Math.round(22+15*Math.cos(a*Math.PI/6)),y=Math.round(22+15*Math.sin(a*Math.PI/6))
     gem(x,y,i===10?gold:sky,4)
    }
   }
   if([2,7,9].includes(i))fins(i===9?wood:p)
   if([0,6].includes(i)){flame(20,14,fire);flame(30,20,gold);flame(12,23,fire)}
   if(i===1){poly(sky[0],10,22,25,4,33,20);poly(sky[3],11,22,25,7,32,23);rect(24,10,2,3,white);ball(7,13,3,3,sky)}
   if(i===2||i===9)leaves(22,11,moss)
   if(i===3||i===6||i===9){for(let s of sides)ball(22+s*11,31,7,7,i===6?coal:wood)}
   if(i===4){
    mirror(gold[0],10,25,18,7,19,17,21,16,13,33)
    mirror(gold[3],11,25,17,12,16,20,19,18,13,30)
   }
   if(i===5||i===8||i===11){for(let s of sides){gem(22+s*12,16,p,7);gem(22+s*15,28,p,4)}gem(22,11,p,8)}
   if(i===7){ball(10,16,7,6,snow);ball(23,12,9,7,snow);ball(34,18,6,5,snow)}
   if(i===9){horns(wood);leaves(14,12,moss);leaves(29,11,moss)}
   if(i===11){oval(22,25,20,10,sky[3]);oval(22,24,18,9,sky[0])}
   ball(22,24,13,13,i===6?coal:p)
   if(i===3||i===6||i===9){
    for(let s of sides){
     rect(21+s*10,20,3,7,p[0]);rect(20+s*10,19,3,6,p[2])
     rect(20+s*15,31,3,3,p[3])
    }
   }
   if(i===4){poly(wood[0],21,4,27,4,24,10,29,10,19,21,20,14,16,14);poly(white,22,5,25,5,22,11,26,11,20,18,22,13,18,13)}
   if(i===0||i===10){oval(22,27,10,8,gold[3]);oval(22,28,8,6,gold[4])}
   if(i===7||i===11)for(let x of [8,14,30,36])ball(x,32-Math.abs(x-22)%5,4,4,i===7?snow:grape)
   if(i>=5&&i!==7)gem(22,16,i===6?fire:i===8?rose:sky,4)
   if(i===9){poly(wood[1],13,27,22,32,31,27,22,41);poly(wood[3],17,30,22,33,28,30,22,39)}
   eyes(25,5,[4,6,9].includes(i)?'angry':i===7?'happy':'sweet',i===6?fire:grape)
   smile(29)
   if(i===11){rect(8,31,26,2,sky[3]);glint(29,32,white,3)}
   if(i===1||i===7){for(let [x,y] of [[6,30],[36,10],[30,37]])ball(x,y,2,2,p)}
  }
  function undead(i){
   let a=[sky,bone,mint,grape,gold,rose,grape,sky,mint,gold,rose,grape][i]
   if([0,2,8].includes(i)){
    if(i===8){flame(22,13,mint);flame(13,19,grape);flame(31,18,sky)}
    const p=i===0?snow:a
    poly(p[0],9,21,35,21,36,31,41,34,32,37,18,41,19,37,4,36,8,30)
    poly(p[2],10,23,34,20,35,32,38,34,22,39,23,35,7,35)
    ball(22,22,13,13,p)
    if(i===8){flame(22,16,sky);flame(14,21,mint);flame(30,20,mint)}
    if(i===2||i===8){oval(22,23,11,9,coal[0]);eyes(22,5,'angry',a);gem(22,15,gold,3)}
    else{eyes(22);oval(22,28,2,3,ink)}
    for(let s of sides)ball(22+s*13,29,4,4,p)
    return
   }
   if(i===11||i===10)fins(a)
   body(i===4?bone:coal,a)
   if(i===5)ear(coal,mint,13,16)
   if([3,6,10].includes(i)){
    poly(a[0],5,30,9,10,21,3,33,7,39,31)
    poly(a[2],7,29,11,11,21,5,32,8,37,30)
   }
   if(i===7||i===11)horns(i===7?snow:gold)
   ball(22,20,14,13,i===5||i===10?coal:i===4?bone:snow)
   if(i===4){
    for(let k=0;k<4;k++){
     let y=10+k*5
     poly(wood[1],10,y+2,30,y-2,34,y+1,10,y+6)
     poly(bone[4],10,y+2,30,y-2,34,y,10,y+5)
    }
    oval(23,22,10,4,ink)
   }
   if(i===6||i===10)oval(22,21,12,10,coal[0])
   if(i===7||i===11){
    poly(coal[0],7,21,9,10,22,5,35,10,37,21,22,17)
    poly(coal[2],8,19,11,11,22,7,34,11,36,19,22,15)
    mirror(a[3],0,14,12,14,12,17,0,16)
    if(i===7)gem(22,12,sky,5)
   }
   if(i===3||i===6){
    poly(a[0],6,13,11,11,24,2,33,5,25,6,33,12,39,14,35,17,10,17)
    poly(a[2],8,14,14,11,24,4,28,4,22,7,31,12,36,14,33,16,9,16)
    rect(10,13,23,2,gold[2]);gem(22,13,a,3)
   }
   if(i>=9)crown(10,i===10?grape:gold,a===gold?fire:a)
   eyes(22,6,[4,5,6,7,10,11].includes(i)?'angry':'skull',a)
   if(i===5){rect(20,26,4,2,pink);for(let s of sides)for(let y of [25,28])rect(20+14*s,y,5,1,snow[3])}
   else if(![4,6,10].includes(i)){rect(21,24,2,3,ink);rect(17,28,11,1,ink);for(let x of [18,22,26])rect(x,27,1,4,ink)}
   if(i===3||i===6||i===10){rect(5,20,3,19,wood[0]);rect(6,20,1,18,gold[2]);gem(6,19,a,4);glint(5,18,white)}
   if(i===11){for(let s of sides){ball(22+13*s,32,6,5,coal);gem(22+13*s,32,gold,3)}}
  }
  function beasts(i){
   const p=[bone,gold,wood,gold,wood,wood,coal,wood,sky,gold,gold,fire][i]
   if(i===2){ball(33,24,9,14,wood);ball(35,19,6,7,bone);oval(37,19,3,4,wood[2])}
   if(i===3||i===11){
    for(let s of sides){
     ball(22+s*12,17,7,10,i===3?snow:fire)
     ball(22+s*14,28,5,6,i===3?sky:gold)
    }
   }
   if(i===10)for(const [x,y] of [[11,14],[21,10],[31,14],[10,24],[34,24],[15,32],[29,32],[22,35]])ball(x,y,7,6,wood)
   if(i===11){mirror(gold[0],4,21,19,4,19,17,14,23);mirror(gold[2],5,22,18,7,15,17);flame(22,14,fire)}
   if(i<10){
    ball(22,32,9,8,p);oval(22,34,6,4,i===3?coal[0]:bone[4])
    for(let s of sides)ball(22+s*7,37,4,3,p)
   }
   if(i===0)for(let s of sides){ball(22+s*7,12,5,10,bone);oval(22+s*7,13,2,7,rose[3])}
   if(i===1){ball(21,13,3,6,fire);ball(25,13,3,5,fire)}
   if(i===2||i===5||i===8||i===9)for(let s of sides){
    ball(22+s*10,14,5,6,i===9?coal:p);oval(22+s*10,14,3,4,i===8?sky[4]:rose[3])
   }
   if(i===4||i===6||i===7)ear(p,coal,12,15)
   if(i===3)for(let s of sides){rect(21+s*6,7,2,8,ink);ball(22+s*6,7,2,2,coal)}
   ball(22,22,13,11,p)
   if(i===3){rect(12,15,21,3,ink);rect(16,12,13,2,ink)}
   if(i===2||i===4||i===6||i===8||i===9||i===10){
    for(let s of sides)oval(22+s*5,26,6,5,i===8?snow[3]:bone[4])
    if(i===6||i===4)mirror(p[2],2,23,15,15,13,24,17,25,9,31,12,26)
    if(i===9||i===10)for(let k=0;k<3;k++){
     rect(17+k*4,14,2,k===1?6:4,i===9?ink:fire[1])
     mirror(i===9?ink:wood[1],9,21+k*3,13,20+k*3,13,22+k*3)
    }
   }
   if(i===7||i===11){for(let s of sides){ball(22+s*6,22,6,7,i===7?bone:gold);oval(22+s*6,22,4,5,bone[4])}}
   eyes(22,i===1?5:6,[4,6,9,10,11].includes(i)?'angry':i===3?'happy':'sweet',i===6||i===11?sky:coal)
   if([1,7,11].includes(i)){
    poly(wood[0],17,25,22,23,27,25,22,31)
    poly(gold[2],18,25,22,24,26,25,22,29)
    rect(20,25,4,1,white)
   }else if(i===5){
    ball(22,27,6,4,rose);for(let s of sides)rect(21+s*2,26,2,3,wood[0])
    mirror(bone[4],7,31,11,27,11,23,7,27)
   }else if(![3,0].includes(i)){
    oval(22,26,3,2,ink);rect(21,26,2,1,coal[3]);rect(22,28,1,2,ink);rect(20,30,5,1,wood[1])
   }else smile(26)
   if(i===2){ball(22,34,4,5,wood);oval(22,32,5,3,bone[1]);rect(21,28,2,3,wood[0])}
   if(i===10)crown(10,gold,sky)
   if(i===11)gem(22,14,gold,4)
  }
  function fish(i){
   const p=[moss,sky,fire,fire,grape,mint,bone,gold,sky,sky,mint,sky][i]
   body(p,i===8||i===9?coal:gold)
   if(i===4)for(let s of sides){
    for(let x=0;x<2;x++){ball(22+s*(11+5*x),32-x*4,4,5,grape);rect(21+s*(11+5*x),34-x*4,2,2,rose[3])}
   }
   if(i===1||i===2||i>=7)fins(i===2?snow:i>=10?gold:mint)
   if(i===3)for(let s of sides){
    ball(22+s*15,21,5,8,fire);poly(ink,22+s*10,14,22+s*15,18,22+s*14,12)
   }
   if(i===8||i===1)poly(sky[1],12,15,30,4,28,16)
   if(i===7||i===10){horns(gold);gem(22,11,fire,6)}
   if(i===6){for(let a=0;a<14;a++){
    let x=Math.round(22+14*Math.cos(a*.45)),y=Math.round(22+13*Math.sin(a*.45))
    poly(wood[0],x-3,y-2,Math.round(x+(x-22)*.37),Math.round(y+(y-22)*.37),x+3,y+3)
    gem(x,y,gold,3)
   }}
   if(i===9){rect(27,6,3,8,ink);rect(19,5,10,3,ink)}
   if(i===8){poly(coal[0],14,14,32,8,26,17);poly(snow[2],15,14,29,10,26,16)}
   ball(22,21,i===3||i===7?11:13,i===4?14:11,p)
   if(i===2){rect(19,11,5,16,white);for(let s of sides)rect(21+s*10,15,3,11,snow[3])}
   if(i===6||i===8)oval(22,25,11,7,snow[4])
   if(i===10||i===11){
    mirror(gold[3],6,11,19,6,13,16,6,19)
    crown(11,i===10?mint:gold,sky)
   }
   if(i===5){leaves(22,11,moss);gem(22,14,gold,3)}
   if(i===0||i===3||i===5)for(let s of sides){ball(22+s*7,15,5,6,p);oval(22+s*7,15,4,4,white)}
   if(i===1||i===7||i===4||i===9)for(let s of sides)oval(22+s*7,21,4,5,white)
   eyes([0,3,5].includes(i)?15:21,7,i>=8?'angry':'sweet',i>=8?fire:sky)
   if(i===8){
    poly(ink,8,17,5,9,13,10,18,6,26,6,31,10,39,9,36,17)
    poly(coal[2],9,15,7,11,14,12,19,8,25,8,30,12,37,11,35,15)
    rect(9,15,26,2,gold[3]);gem(22,12,gold,4)
    rect(25,20,8,4,ink);rect(32,18,2,3,ink)
   }
   if(i===9){ball(17,8,5,5,gold);glint(16,7,white)}
   if(i===8||i===9||i===10){
    oval(22,27,8,4,ink);oval(22,29,4,1,rose[2])
    for(let x=16;x<29;x+=4)poly(white,x-1,25,x+2,25,x,28)
   }else if(i===4||i===7){
    ball(22,26,5,5,i===7?gold:rose);oval(22,26,3,2,ink)
   }else{
    oval(22,26,8,4,i===11?sky[0]:wood[1]);oval(22,26,7,3,i===11?sky[2]:gold[2])
    oval(22,26,5,2,ink);rect(19,27,7,1,rose[3])
   }
   if(i===5||i===11){rect(4,19,3,20,ink);rect(5,19,1,18,gold[3]);gem(5,16,i===5?rose:mint,4)}
   if(i===11)mirror(snow[3],0,29,11,27,7,35,5,32,0,39)
   if(i===1||i===7)for(let [x,y] of [[8,10],[5,5],[35,34]])ball(x,y,2,2,sky)
  }
  function people(i,hero){
   let robe=(hero?[fire,sky,grape,rose,coal,wood,sky,mint,grape]:[wood,rose,moss,snow,grape,coal,moss,coal,grape,sky,rose,sky])[i]
   let hair=(hero?[gold,snow,coal,snow,grape,coal,snow,mint,grape]:[gold,wood,wood,wood,rose,coal,gold,snow,grape,sky,gold,snow])[i]
   const accent=hero?[gold,gold,grape,bone,fire,gold,mint,rose,gold][i]:gold
   if(!hero&&i===6){hair=wood;robe=mint}
   const hood=hero?[2,4,8].includes(i):[2,7].includes(i),
    chef=hero?i===3:i===3,helmet=hero?i===6:i===9
   ball(22,23,14,15,hair)
   body(robe,accent)
   for(let s of sides){ball(22+s*12,32,5,6,robe);ball(22+s*11,36,4,4,skin)}
   if(hero&&i===0){flame(22,14,fire);flame(11,20,gold);flame(33,20,fire)}
   if(hood)ball(22,18,16,15,i===8?grape:robe)
   if(helmet||hero&&i===7)fins(hero?snow:gold)
   ball(22,20,13,12,hair)
   oval(22,22,10,8,skin[2]);oval(22,21,10,7,skin[3])
   rect(15,18,11,1,skin[4])
   mirror(hair[1],8,12,12,16,11,26,9,27,8,19)
   mirror(hair[3],9,14,11,16,10,24)
   poly(hair[1],12,12,26,10,33,15,32,21,25,15,18,20,19,16,12,19)
   poly(hair[3],14,12,25,11,31,15,30,18,25,14,19,18,21,15,14,17)
   if(hero&&i===4){oval(22,24,10,7,coal[0]);rect(14,19,16,2,skin[2])}
   if(hero&&i===2){
    oval(22,21,11,10,coal[0]);oval(22,21,9,6,grape[2]);oval(22,21,8,5,grape[4])
    oval(22,21,5,5,gold[2]);oval(22,21,2,4,ink);rect(20,18,2,2,white)
    for(let x of [10,22,34])gem(x,x===22?9:16,gold,3)
   }else{
    eyes(22,5,hero?(i===4?'angry':[3,8].includes(i)?'happy':'sweet'):[3,6].includes(i)?'happy':i===9?'angry':'sweet',robe)
    if(!(hero&&i===4))smile(26)
   }
   if(chef){
    ball(22,8,8,6,snow);ball(13,10,6,5,snow);ball(31,10,6,5,snow)
    rect(11,11,22,5,snow[0]);rect(12,10,20,5,snow[3]);rect(13,9,17,3,white)
    rect(12,14,20,1,fire[3])
   }
   if(!hero&&i===0){
    rect(9,11,26,5,wood[0]);for(let s of sides){ball(22+s*6,13,5,5,gold);ball(22+s*6,13,3,3,sky);rect(21+s*6,11,2,2,white)}
   }
   if(!hero&&(i===1||i===5)||hero&&i===5){
    oval(22,12,14,8,robe[0]);oval(22,11,13,6,robe[2]);rect(9,13,26,3,accent[2]);gem(22,14,gold,3)
    mirror(hair[1],0,25,7,26,10,24,7,29,0,28)
   }
   if(!hero&&[2,6,11].includes(i)||hero&&i===8){
    poly(robe[0],4,17,11,12,18,2,33,4,30,7,37,14,38,17)
    poly(robe[2],7,15,14,12,19,4,31,5,28,7,35,14,34,16)
    rect(9,13,25,2,accent[3])
    if(hero){ball(34,7,3,3,gold);glint(31,12,white)}
    else if(i!==11){poly(fire[2],12,16,5,6,5,2,13,7);rect(11,9,1,6,bone[3])}
    else{mirror(snow[3],0,26,12,25,8,35,6,33,0,40);rect(20,28,4,1,wood[0])}
   }
   if(!hero&&i===8){
    rect(12,3,20,11,ink);rect(13,4,18,9,grape[1]);rect(13,9,18,4,rose[2]);rect(7,13,30,3,ink);gem(25,11,gold,3)
   }
   if(!hero&&i===7){rect(14,8,16,8,white);rect(21,9,3,6,gold[2]);rect(19,11,7,2,gold[2])}
   if(helmet){
    mirror(robe[1],0,6,10,10,14,25,9,17,0,16)
    mirror(robe[3],0,7,9,11,11,17,0,14)
    gem(22,12,gold,5)
   }
   if(!hero&&i===10||hero&&i===7)crown(12,gold,rose)
   if(hero&&(i===1||i===0||i===4)){
    rect(10,13,23,3,accent[1]);rect(11,13,21,1,accent[3]);gem(22,14,accent,4)
   }
   if(hero&&i===0)flame(10,32,fire)
   if(hero&&i===1){ball(10,30,8,8,gold);oval(10,30,6,6,sky[0]);rect(10,25,1,6,white);rect(10,30,4,1,white);glint(6,26,gold[4])}
   if(hero&&i===3){oval(21,36,12,5,coal[0]);oval(21,34,12,3,coal[2]);oval(21,34,10,2,fire[3]);rect(26,26,2,9,wood[1]);ball(27,26,3,3,wood)}
   if(hero&&i===4){mirror(coal[2],0,26,10,24,6,30,0,32);rect(15,22,4,1,fire[3]);rect(25,22,4,1,fire[3])}
   if(hero&&i===7){ball(9,31,6,6,mint);oval(9,31,4,3,coal[0]);rect(7,30,1,2,white);rect(11,30,1,2,white)}
   if(!hero&&i===4){ball(8,31,6,6,sky);oval(8,33,4,2,mint[3]);rect(6,24,5,5,sky[3]);rect(5,23,7,2,wood[1])}
   if(!hero&&i===5){rect(8,24,3,15,wood[0]);rect(3,20,13,8,ink);rect(4,21,11,5,coal[3]);rect(8,21,3,5,gold[2])}
   if(!hero&&i===6){ball(10,33,6,6,wood);oval(10,33,3,3,ink);rect(9,21,2,12,gold[3])}
   if((!hero&&[9,11].includes(i))||(hero&&[2,6].includes(i))){
    rect(5,20,3,19,ink);rect(6,22,1,16,gold[3]);gem(6,22,robe,5);glint(5,21,white)
   }
   if(hero&&i===5||!hero&&i===1){ball(9,32,6,6,gold);rect(8,29,3,7,gold[1]);rect(7,31,5,2,gold[4])}
   if(hero&&i===8){oval(11,32,7,7,gold[2]);oval(14,30,6,6,grape[1]);glint(15,29,white)}
  }
  // Each recipe is keyed by card name, independent of tier and pool order.
  function wild(name){
   const classic={'松果鼠':2,'啸月狼':6,'寻食狐':4,'群鸣鸟':1,'裂牙虎':9,'唤魂鸮':7}
   if(name==='百兽之王'){
    // 墩布 yawning, in a cream ruff and a seal-point mask.
    const fur=pal('211923 392b30 59413c 82665b ad9080 d4bc9f eedcca fff9ea')
    mirror(fur[0],5,13,17,3,16,19)
    mirror(fur[2],7,14,16,6,15,19)
    mirror(fur[4],9,14,14,9,13,18)
    oval(22,28,18,13,fur[5])
    mirror(fur[5],7,16,20,22,17,24,21,29,16,29,18,35,9,34)
    mirror(fur[7],0,24,12,22,18,27,14,27,18,32,12,31,14,37,8,36,9,40,0,42)
    oval(22,19,15,11,fur[4])
    oval(22,18,12,10,fur[3])
    oval(22,17,9,9,fur[2])
    mirror(fur[2],0,12,12,17,14,23,7,26,0,22)
    oval(22,18,6,8,fur[1])
    for(const s of sides){
     const x=22+s*7
     rect(x-3,20,7,2,fur[0]);rect(x+s*3,19,2,2,fur[0])
     rect(x-2,22,4,1,fur[3])
    }
    oval(22,30,7,9,fur[6]);oval(22,29,6,8,fur[0])
    oval(22,31,4,5,'#832b44');oval(22,34,4,2,'#ea7e86')
    mirror(white,3,26,6,26,4,31)
    for(const s of sides){
     oval(22+s*4,25,5,3,fur[7])
     rect(22+s*8,25,7*s,1,fur[6]);rect(22+s*9,27,8*s,1,fur[7])
    }
    poly(fur[0],18,22,26,22,22,26)
    poly(gold[1],13,1,18,6,22,0,26,6,31,1,29,11,15,11)
    poly(gold[3],14,2,18,7,22,1,26,7,30,2,28,9,16,9)
    rect(16,9,13,1,gold[4]);gem(22,8,rose,3)
    return
   }
   if(name in classic){beasts(classic[name]);return}
   if(name==='双首奇美拉'){
    body(grape,gold);horns(gold)
    for(const s of sides){
     const x=22+9*s,p=s<0?fire:sky
     poly(p[0],x-7,17,x-5,3,x,10,x+6,4,x+8,18)
     ball(x,21,9,10,p);oval(x,26,6,3,bone[4])
     for(const t of sides){oval(x+4*t,20,2,2,ink);rect(x+4*t,19,1,2,white)}
     oval(x,24,2,1,ink);rect(x-4,27,2,4,white)
    }
    return
   }
   if(name==='狩猎首领'){
    people(3,false);ear(wood,bone,13,15)
    mirror(wood[0],0,5,12,9,15,21,7,14,0,17)
    mirror(wood[3],0,7,11,10,13,17,7,12,0,15)
    gem(22,11,moss,4);return
   }
   if(name==='猎隼'||name==='拟声鹦鹉'){
    const hawk=name==='猎隼',p=hawk?snow:fire
    body(hawk?coal:mint,gold)
    mirror(hawk?coal[1]:sky[2],7,24,20,16,17,31,11,38)
    if(!hawk)poly(fire[2],12,13,13,3,20,8,26,2,31,14)
    ball(22,19,13,12,p)
    mirror(hawk?coal[2]:bone[4],2,21,13,14,11,26,6,29)
    eyes(20,6,hawk?'angry':'sweet',gold)
    poly(ink,16,25,22,22,29,25,27,31,21,35)
    poly(gold[2],17,25,22,23,28,25,26,30,22,32)
    rect(20,25,5,2,gold[4]);return
   }
   if(name==='巨岩象'||name==='铁背犀'){
    const elephant=name==='巨岩象',p=elephant?snow:coal
    body(coal,gold)
    for(const s of sides){
     ball(22+14*s,19,7,elephant?13:7,p)
     if(elephant)oval(22+15*s,19,4,8,grape[3])
    }
    ball(22,20,13,14,p);eyes(21,7,'angry',sky)
    if(elephant){
     mirror(white,4,27,9,30,13,27,10,35,5,35)
     ball(22,31,4,10,p);ball(25,38,5,3,p);rect(20,31,5,1,coal[2])
     gem(22,12,coal,6)
    }else{
     ball(22,30,10,6,coal)
     poly(bone[0],16,29,22,8,28,29)
     poly(bone[4],18,28,22,11,26,28)
     for(let x of [16,26])rect(x,30,3,2,ink)
    }
    return
   }
   const pup=name==='护幼犬',bear=name==='岩甲熊',lynx=name==='雪原猞猁',lion=name==='领群狮'
   const p=pup?bone:bear?wood:lynx?snow:gold
   body(bear?coal:p,bear?sky:gold)
   if(lion)for(let a=0;a<12;a++)ball(22+Math.round(13*Math.cos(a*.524)),22+Math.round(13*Math.sin(a*.524)),6,7,fire)
   if(lynx){ear(snow,coal,14,14);mirror(coal[1],9,12,16,1,14,16)}
   else for(const s of sides)ball(22+12*s,pup?20:12,5,pup?11:5,pup?wood:p)
   ball(22,22,14,12,p)
   if(pup)oval(16,21,5,6,wood[3])
   if(bear){mirror(coal[1],0,5,11,10,13,19,0,16);gem(22,12,snow,5)}
   if(!pup&&!bear&&!lion){
    mirror(lynx?coal[2]:ink,7,22,10,30,5,25)
    for(const s of sides)for(const [x,y] of [[3,15],[7,17],[10,14],[12,24],[2,12]])rect(21+s*x,y,2,2,coal[1])
   }
   for(const s of sides)oval(22+4*s,28,5,4,bone[4])
   eyes(21,6,pup?'sweet':'angry',lynx?sky:mint)
   oval(22,26,3,2,ink);rect(21,25,2,1,coal[3])
   if(pup)smile(30)
   else mirror(white,4,30,7,30,5,35)
  }
  function faction(name){
   if(id>=36&&id<54)return wild(name)
   if(name==='旋流之眼'){
    for(let k=0;k<42;k++){
     const a=k*.15
     ball(22+Math.round(16*Math.cos(a)),22+Math.round(15*Math.sin(a)),4,4,k%7<3?sky:mint)
    }
    oval(22,22,13,9,sky[4]);ball(22,22,8,8,grape);oval(22,22,3,7,ink);rect(19,18,3,3,white);return
   }
   if(name==='奔流气团'){beasts(11);return}
   if(name==='深海巨兽'){
    fins(sky);horns(mint);ball(22,21,15,15,sky);eyes(16,7,'angry',mint)
    oval(22,29,14,11,ink);oval(22,31,8,5,grape[1])
    for(let x=12;x<=32;x+=4){
     const d=Math.round(Math.abs(x-22)*.35)
     poly(white,x-2,19+d,x+2,19+d,x,26+d)
     poly(sky[4],x-2,38-d,x+2,38-d,x,33-d)
    }
    gem(22,10,mint,4);return
   }
   if(id<18){
    elements([0,1,2,8,5,6,0,7,0,10,7,3,8,5,10,4,11,11][id])
    if(id===10)fins(snow)
    if(id===12)gem(22,12,mint,6)
    if(id===13)horns(sky)
    if(id===14)flame(22,12,fire)
    if(id===17)crown(10,sky,snow)
   }else if(id<36){
    undead([1,3,4,7,9,0,6,7,8,4,6,2,3,5,9,2,10,11][id-18])
    if([20,27,31].includes(id))for(let x=12;x<33;x+=4)rect(x,13,2,5,coal[0])
    if(id===27)horns(mint)
    if([21,28,30,32,33].includes(id))gem(22,12,[fire,sky,mint,rose,gold][[21,28,30,32,33].indexOf(id)],5)
   }else{
    fish([0,1,2,4,7,6,9,3,5,8,7,0,3,2,10,0,11,5][id-54])
    if(id===54)ball(26,27,4,3,gold)
    if(id===64)horns(snow)
    if(id===65){ball(22,34,10,6,wood);oval(22,31,10,3,bone[4])}
    if(id===66)poly(wood[2],4,16,22,3,40,16)
    if(id===67)fins(fire)
    if(id===71)crown(10,grape,sky)
   }
  }
  function duskStar(){
   // Pearl faceplate, articulated side locks and a dark titanium underframe.
   const metal=pal('221942 454176 706bb4 b6bcfa f4f8ff')
   for(const s of sides){
    const x=22+s*13
    ball(x,20,6,14,metal)
    poly(metal[3],x,11,x+6*s,25,x+7*s,32,x+2*s,29)
    rect(x-1,20,2,7,sky[3])
   }
   ball(22,34,16,9,coal)
   mirror(metal[3],1,41,4,28,15,26,19,35,12,41)
   rect(18,18,8,10,ink);rect(19,21,6,3,sky[2])
   oval(22,13,13,12,metal[1])
   oval(22,12,12,11,metal[3])
   oval(22,14,10,10,'#e2d9f5')
   oval(22,15,9,8,'#fff2eb')
   for(const s of sides){
    const x=22+s*5
    rect(x-2,13,5,2,ink);rect(x+s*3,12,2,2,ink)
    rect(x-1,14,3,3,sky[1]);rect(x,15,2,2,sky[3]);rect(x,14,1,1,white)
    rect(x-1,18,4,1,'#faafbd')
    ball(22+s*12,15,3,5,coal);rect(21+s*12,13,3,5,mint[3])
   }
   rect(21,20,3,1,rose[1])
   mirror(metal[2],0,2,9,4,12,7,10,15,6,9,1,8,0,11)
   mirror(metal[4],0,2,7,3,10,6,11,12,6,7,1,6,0,10)
   mirror(gold[3],9,10,17,2,15,10,12,12)
   gem(22,6,sky,3)
   // Reuse the actual 百兽之王 pixel drawing at half size in her arms.
   const back=g.getImageData(0,0,N,N)
   g.clearRect(0,0,N,N);wild('百兽之王')
   const cat=document.createElement('canvas')
   cat.width=cat.height=N
   cat.getContext('2d').drawImage(c,0,0)
   g.putImageData(back,0,0)
   g.imageSmoothingEnabled=false
   g.drawImage(cat,11,21,22,22)
   for(const s of sides){
    ball(22+s*15,31,5,6,metal)
    gem(22+s*16,31,mint,2)
    ball(22+s*12,37,5,4,coal)
    for(let j=0;j<3;j++){
     const x=22+s*(12-j)
     rect(x-3,34+j*2,7,2,metal[1]);rect(x-2,34+j*2,5,1,metal[4])
    }
   }
  }
  function robot(i){
   if(i===17)return duskStar()
   const p=[mint,bone,sky,fire,moss,grape,gold,coal,mint,sky,grape,fire,rose,snow,sky,rose,gold][i]
   const accent=[gold,sky,mint,gold,fire,mint,rose,fire,gold,mint,sky,gold,snow,sky,gold,mint,fire][i]
   const y=i===7?24:20
   const w=[11,10,14,10,13,15,10,11,14,12,15,12,10,13,14,10,15][i]
   if(i>=14)mirror(accent[2],8,21,20,9,18,22,21,20,16,32,7,35)
   ball(22,34,13,8,coal)
   for(const s of sides){
    ball(22+s*13,34,i===16?7:5,6,p)
    ball(22+s*w,y,4,6,coal);rect(21+s*w,y-3,3,6,accent[3])
   }
   if([0,1,3,5,7,11].includes(i))for(const s of i===5?sides:[1]){
    const x=22+s*6
    rect(x-1,5,3,10,coal[2]);ball(x,i===7?10:5,3,3,accent)
   }
   if(i===3||i===11)mirror(p[3],8,23,20,12,17,21,21,20,13,26)
   if(i%3===0)ball(22,y,w,12,p)
   else{
    rect(22-w,y-10,w*2+1,21,p[0]);rect(23-w,y-9,w*2-1,18,p[2])
    rect(24-w,y-9,w*2-3,3,p[3]);rect(25-w,y-9,6,2,p[4])
   }
   rect(24-w,y-4,2*w-3,10,ink)
   if([1,4,6,8,14].includes(i)){
    ball(22,y,6,6,coal);gem(22,y,accent,4)
   }else if(i===10){
    for(const x of [14,22,30])gem(x,y,accent,3)
   }else for(const s of sides){
    const x=22+s*5
    if(i===7&&s===1){rect(x-2,y-1,5,1,fire[2]);continue}
    rect(x-2,y-2,4,6,accent[3]);rect(x-2,y-2,3,2,white)
    if(i===16||i===11)poly(ink,x-3*s,y+1,x+4*s,y-3,x-3*s,y-4)
   }
   for(let x=18;x<=26;x+=4)rect(x,y+7,2,2,coal[1])
   if(i===2||i===8){ball(32,27,6,6,gold);ball(32,27,4,4,sky);rect(35,31,3,8,wood[2])}
   if(i===4)mirror(bone[2],16,38,20,29,18,24,14,31,12,29,12,35)
   if(i===9||i===12){rect(9,8,27,5,p[1]);rect(13,4,19,6,p[3]);gem(22,9,gold,3)}
   if(i===13)for(const s of sides)for(let j=0;j<3;j++)rect(20+s*14,12+5*j,5,3,mint[3])
   if(i>=14)crown(10,gold,accent)
   gem(22,36,accent,4)
  }
  if(evolved){
   fish(1);crown(10,gold,sky);ball(32,30,9,10,gold);gem(32,30,sky,5)
  }else if(!isHero&&id>=93){robot(id-93)
  }else if(!isHero&&id>=91){
   fish(id===91?10:3)
   if(id===91){horns(grape);gem(22,12,mint,4)}
   else{ball(22,34,12,4,grape);gem(22,9,rose,3)}
  }else if(!isHero&&id>=72){
   const n=id-72
   if(n===18){
    fins(mint);ear(grape,rose,6,11);ball(22,23,15,14,grape)
    mirror(sky[3],7,23,2,13,11,18,9,9,17,18)
    eyes(24,6,'angry',mint);oval(22,31,6,3,ink)
    for(let x of [17,24])poly(white,x,29,x+3,29,x+1,33)
    crown(11,gold,mint);gem(22,16,sky,4)
   }else{
    people([6,1,11,9,3,5,0,8,4,7,2,10,9,0,7,5,11,4][n],false)
    if(n>=12){
     const p=[sky,mint,rose,grape,gold,fire][n-12]
     crown(10,p,gold);gem(22,12,p,3)
     for(const s of sides){ball(22+s*13,33,6,5,p);gem(22+s*13,33,gold,2)}
    }
   }
  }
  else if(isHero)people(id,true)
  else faction(names[id])
  if(isHero||defs[id].l===5){
   glint(6,8,gold[4]);glint(37,6,snow[4],1);glint(37,35,gold[3])
  }
  // Four-neighbor silhouette border.
  const src=g.getImageData(0,0,N,N),pix=src.data
  for(let i=3;i<pix.length;i+=4)if(pix[i]){
   const x=(i>>2)%N,y=Math.floor((i>>2)/N)
   for(let [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])if(!pix[i+4*(dy*N+dx)])rect(x+dx,y+dy,1,1,ink)
  }
  const img='<img alt="" src="'+c.toDataURL()+'">'
  cache.set(key,img)
  return img
 }
 return portrait
})()
function cardArt(id,evolved=false){return tavernPortrait(id,false,evolved)}
function heroArt(i){return tavernPortrait(i%9,true)}

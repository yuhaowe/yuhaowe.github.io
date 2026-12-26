// Yuhao Wei | The house. Y is up. Positive Z faces the front garden.
(function(root){
'use strict';
function source(T){
 const rigs=[],portals=[];
 let openRig;
 function beginRig(id,seq,frame){
   if(openRig)throw Error('Unexpected overlap');
   openRig={id,seq,frame:frame.clone(),inv:frame.clone().invert(),a:(usedVertices*3)};
 }
 function endRig(){openRig.b=(usedVertices*3);rigs.push(openRig);openRig=null}
 let revealIndex;
 function opening(){revealIndex=usedFaces}
 function closeOpening(side){portals.push([side,revealIndex,usedFaces])}
  const V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI, tau=2*PI;
  const ink=0x1e3150,slate=0x465574,blue=0x365b55,sky=0x86d4ec,teal=0x079999,foam=0x809b97,
    porcelain=0xf6f9fc,stone=0xc3d1df,white=0xfffdf6,black=0x192234,wood=0xe5ac77,oak=0xd5a577,
    orange=0xd06b32,sun=0xffb326,leaf=0x39966b,red=0xe85247;
  const VCOUNT=1406320,FCOUNT=2002410;
  const p=new Float32Array(VCOUNT*3),n=new Float32Array(VCOUNT*3),rgb=new Float32Array(VCOUNT*3),ix=new Uint32Array(FCOUNT*3),
    emission=new Float32Array(VCOUNT),tags=new Uint8Array(FCOUNT),parts=new Uint8Array(VCOUNT),kinds=new Uint8Array(VCOUNT);
  let kind=0,usedVertices=0,usedFaces=0;
  const vehicleRanges=[];
  function lensRange(id,head,start){
   vehicleRanges.push({id,head,start,end:usedVertices});
   for(let i=start;i<usedVertices;i++)emission[i]=0
  }
  let seed=92301, group=new T.Matrix4(),tag=0;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Local transforms allow the scanner, robot links and furniture to be authored in any orientation.
  function local(x,y,z,angle,fn,part=tag){
    const old=group,prev=tag;tag=part;
    group=group.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
    fn();group=old;tag=prev
  }
  function add(g,c,x,y,z,q,glow=0){
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);g.applyMatrix4(group);
    const k=(usedVertices*3)/3,col=new T.Color(c),a=g.attributes.position,b=g.attributes.normal;
    for(let i=0;i<a.count;i++){
      const v=usedVertices++,j=v*3;
      p[j]=a.getX(i);p[j+1]=a.getY(i);p[j+2]=a.getZ(i);n[j]=b.getX(i);n[j+1]=b.getY(i);n[j+2]=b.getZ(i);
      rgb[j]=col.r;rgb[j+1]=col.g;rgb[j+2]=col.b;emission[v]=glow;parts[v]=tag;kinds[v]=kind||(tag===13?13:tag===2?6:[6,7,16,17,18].includes(tag)?(col.r<.027&&col.b<.045?7:5):tag===9||[0xffd399,0xba754d,0x81543d,0xa97b54,0xd49b6b,0x755348,0xbc7752].includes(c)?2:tag===1&&c!==0x538391?5:0);
    }
    const count=g.index?g.index.count:a.count;
    for(let i=0;i<count;i++)ix[3*usedFaces+i]=k+(g.index?g.index.array[i]:i);
    tags.fill(tag,usedFaces,usedFaces+count/3);usedFaces+=count/3;
  }
  function euler(rot){return rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):null}
  function box(c,x,y,z,w,h,d,r=0,rot=null,glow=0,step=.22){
    const dims=[w,h,d];r=Math.min(r,w*.48,h*.48,d*.48);
    const seg=dims.map(a=>Math.max(1,Math.ceil((a-2*r)/step)));
    let geom=new T.BoxGeometry(w,h,d,...seg.map(s=>s+(r?4:0)));
    if(r){
      const a=geom.attributes.position,b=geom.attributes.normal,vec=V(),cl=V(),dir=V();
      for(let i=0;i<a.count;i++){
        for(let j=0;j<3;j++){
          const size=dims[j],m=seg[j],k=Math.round((a.getComponent(i,j)/size+.5)*(m+4));
          const half=size/2-r;
          let v=k<2?-half-(2-k)*r*.5:k>m+2?half+(k-m-2)*r*.5:half*(2*(k-2)/m-1);
          vec.setComponent(j,v);cl.setComponent(j,Math.max(-half,Math.min(half,v)))
        }
        dir.copy(vec).sub(cl).normalize();vec.copy(cl).addScaledVector(dir,r);
        a.setXYZ(i,vec.x,vec.y,vec.z);b.setXYZ(i,dir.x,dir.y,dir.z)
      }
    }
if(kind===20||kind===21){
     const pos=geom.attributes.position;
     for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)*2/w,v=pos.getY(i)*2/h;
      const su=1-u*u,sv=1-v*v;
      pos.setXYZ(i,.5*w*u*(1-.055*sv),.5*h*v*(kind===20?1.133:1)*(1-.055*su),
        pos.getZ(i)*(.69+.7*su*sv))
     }
     geom.computeVertexNormals()
    }

    add(geom,c,x,y,z,euler(rot),glow)
  }
  function orb(c,x,y,z,a,b=a,d=a,rot=null,glow=0,segments=16){
    add(new T.SphereGeometry(1,segments,Math.max(6,segments*0.625|0)).scale(a,b,d),c,x,y,z,euler(rot),glow)
  }
  function cyl(c,x,y,z,r,h,rt=r,rot=null,glow=0,N=24){
    add(new T.CylinderGeometry(rt,r,h,N,Math.max(1,Math.ceil(h/.19))),c,x,y,z,euler(rot),glow)
  }
  function link(c,a,b,r,rt=r,glow=0,N=16){
    const d=V(...b).sub(V(...a)),len=d.length();if(!len)return;
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());
    add(new T.CylinderGeometry(rt,r,len,N,Math.max(1,Math.ceil(len/.31))),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,q,glow)
  }
  function chain(c,pts,r,g=0){for(let i=1;i<pts.length;i++)link(c,pts[i-1],pts[i],r,r,g,10)}
  function ring(c,x,y,z,r,t,rot=null,g=0){
    add(new T.TorusGeometry(r,t,10,Math.max(24,Math.ceil(r*64))),c,x,y,z,euler(rot),g)
  }
  const books=[0xa74e37,0xb28c56,0x486571,0x717d60,0xfaf7ec,0x203661,0x95bfb7];
  function library(x,y,z,count){
    for(let i=0;i<count;i++){
      let w=.055+random()*.085,h=.23+random()*.23;
      box(books[Math.floor(random()*books.length)],x+w/2,y+h/2,z,w,h,.24);
      box(white,x+w/2,y+.08,z+.123,w*.79,.017,.006);
      if(i%2===1)box(white,x+w/2,y+.115,z+.123,w*.79,.009,.006);
      x+=w+.008
    }
  }
  function plant(x,y,z,s,pot=white){
 const {sin,cos,pow,max,abs}=Math,small=s<1;
 const old=kind,base=new T.Color(pot);
 // Revolved ceramic with a recessed foot, rolled lip, darker glaze inside.
 function panel(col,nu,nv,map,shade){
  const g=new T.BufferGeometry(),pts=[],idx=[],offset=(usedVertices*3);
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const a=i+(nu+1)*j;
   pts.push(...map(i/nu,j/nv).map(v=>s*v));
   if(i&&j)idx.push(a-nu-2,a-nu-1,a,a-nu-2,a,a-1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();add(g,col,x,y,z);
  if(shade)for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   let k=offset+3*(i+j*(nu+1)),c=shade(i/nu,j/nv);rgb[k]=c.r;rgb[k+1]=c.g;rgb[k+2]=c.b;
  }
 }
 kind=5;
 const profile=[[.144,0],[.144,.02],[.157,.021],[.174,.039],[.186,.073],[.214,.267],[.217,.318],[.213,.333],[.206,.337],[.194,.334],[.191,.319],[.19,.291]];
 panel(pot,36,profile.length-1,(u,v)=>{
   let [r,h]=profile[Math.round(v*(profile.length-1))];
   return [r*sin(u*tau),h,r*cos(u*tau)]
 },(u,v)=>base.clone().multiplyScalar((v<.15?.52:v>.83?.65:1)*(v>.21&&v<.55?.96+.04*cos(18*u*tau):1)));
 kind=7;
 cyl(0x463729,x,y+.304*s,z,.19*s,.024*s,.19*s,null,0,24);
 for(let i=0;i<13;i++){
   let a=i*2.4,r=.061+i*.009;
   orb([0x796047,0x38251a,0x9a8366,0x543d2b][i%4],x+r*cos(a)*s,y+.316*s,z+r*sin(a)*s,.024*s,.009*s,.015*s,[0,a,0],0,6)
 }
 kind=0;
 // The leaf's centre line curves downward. A folded cross section rolls around it.
 for(let i=0;i<14;i++){
  const f=random(),q=random(),t=i/13,a=2.39996*i+x+q*.49,sa=sin(a),ca=cos(a),tilt=(q-.5)*1.2;
  if(small&&i%4===1)continue;
  const reachLimit=x<-3&&sa<0?.69:ca<0&&z<-2.4?(small?.53:.74):1,
   length=(.38+.159*q-.24*t)*(small?.83:1)*reachLimit,
   height=(.111+.607*t+.143*f)*(small?.81:1),
   reach=(.092+.104*(1-t))*reachLimit,span=(.075+.047*f)*(1-.38*t),curl=.11+.085*q-.139*t,
   stemH=.31+height*.55,C=V(sa,0,ca),N=V(ca,0,-sa);
  const world=(r,h)=>[x+sa*r*s,y+h*s,z+ca*r*s];
  link(0x638144,world(.045,.31),world(reach,stemH),.009*s,.0055*s,0,6);
  const path=(w,u,off=0)=>{
    const sinU=sin(u*PI),r=reach+length*u,
     b=span*(.013+pow(max(0,sinU),.67))*(1.13-.28*u),
     l=tilt*u+.057*sin(PI*3*u+a),
     h=stemH+height*.514*u+(.061+curl)*sin(u*2.56)-curl*1.37*u*u+
      b*(.26*abs(w)+w*l-.19*w*w*w*w+.056*sin(17*u+a)*w)+off;
    return C.clone().multiplyScalar(r).addScaledVector(N,b*w+sinU*.061*tilt).setY(h).toArray()
  };
  const color=new T.Color([0x3e794a,0x587b3b,0x305f3c,0x678b44,0x447743][i%5]).multiplyScalar(.74+t*.44);
  panel(color,6,11,(u,v)=>path(1-2*u,v),(u,v)=>color.clone().multiplyScalar((u>.5?.88:1.12)*(.71+.45*v)*(u===.5?.87:1)));
  panel(0x97a957,1,11,(u,v)=>path((1-2*u)*.028,v,.002));
  for(let j=0;j<3;j++)for(let dir of [-1,1]){
   panel(color.clone().multiplyScalar(1.39),1,3,(u,v)=>path(dir*v*.83,.168+.156*j+.126*v+.008*u,.002))
  }
 }
 kind=old
}

// 2023 CFMOTO Ruiying No. 46. Body stations and livery traced in local coordinates from the owner's race photograph.
  function formula(){
    const Q=Math.PI,tw=Q*2,front=-.91,rear=1.58;
    const body=0x00b4c5,navy=0x101e33,coal=0x1d2637,carb=0x273349,edge=0x405268,
      red=0xdf4336,foam=0x5ee7dc,black=0x0e182b,ink=0x192a42,
      silver=0xc0cbd8,billet=0x8395a9,rubber=0x202530,side=0x303441,white=0xf8fbfe,
      hot=0xff6542,brass=0xf8ad44,shade=0x0b1323,strut=0x344153;
    const v=(...args)=>new T.Vector3(...args);
    const beam=(c,a,b,r=.014,m=8)=>link(c,a,b,r,r,0,m);
    const strip=(c,pts,r=.014,m=8)=>{
      for(let i=1;i<pts.length;i++)beam(c,pts[i-1],pts[i],r,m)
    };
    function surf(c,vertices,indices,glow=0){
      const mesh=new T.BufferGeometry();
      mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      mesh.setIndex(indices);mesh.computeVertexNormals();add(mesh,c,0,0,0,null,glow)
    }
    function polyZ(c,poly,z,thickness=0,glow=0) {
      const area=poly.reduce((a,[x,y],i)=>a+x*poly[(i+1)%poly.length][1]-y*poly[(i+1)%poly.length][0],0);
      if(area<0)poly=poly.slice().reverse();
      const n=poly.length,face=T.ShapeUtils.triangulateShape(poly.map(([x,y])=>new T.Vector2(x,y)),[]).flat();
      surf(c,poly.flatMap(([x,y])=>[x,y,z+thickness*.5]),face,glow);
      surf(c,poly.flatMap(([x,y])=>[x,y,z-thickness*.5]),face.slice().reverse(),glow);
      if(thickness)for(let j=0;j<n;j++){
        const a=poly[j],b=poly[(j+1)%n];surf(c,[...a,z-thickness*.5,...b,z-thickness*.5,...b,z+thickness*.5,...a,z+thickness*.5],[0,1,2,0,2,3])
      }
    }
    // Cross section loft. Sections are x, keel height, crown, half breadth.
    function hull(c,sections,w=0,facets=16){
      const a=[],idx=[],expo=.55,sg=t=>Math.sign(t)*Math.pow(Math.abs(t),expo);
      for(let j=0;j<sections.length;j++){
        const [x,lo,hi,rad]=sections[j];
        for(let i=0;i<facets;i++){
          const y=sg(Math.cos(tw*i/facets)),z=sg(Math.sin(tw*i/facets));
          a.push(x,(lo+hi)/2+(hi-lo)/2*y,w+rad*z);
          if(!j)continue;const t=(j-1)*facets+i,o=(j-1)*facets+(i+1)%facets;
          idx.push(t,o,o+facets,t,o+facets,t+facets);
        }
      }
      surf(c,a,idx);
      const o=a.length/3-facets;
      for(const [start,flip] of [[0,true],[o,false]]){
        let tri=[];for(let i=2;i<facets;i++)tri.push(0,i-1,i);
        surf(c,a.slice(start*3,(start+facets)*3),flip?tri.reverse():tri);
      }
    }
    function airfoil(c,x,y,span,chord,rise){
      const poly=[];
      for(let i=0;i<=12;i++){
        const t=(1-Math.cos(Q*i/12))*.5;
        const b=chord*.33*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1015*t**4);
        poly.push([x+chord*t,y+rise*t*t+b+.008]);
        if(i>0&&i<12)poly.unshift([x+chord*t,y+rise*t*t-b-.008]);
      }
      polyZ(c,poly,0,span)
    }
    // Swept tire profile, annular rim and ventilated brakes
    function barrel(c,x,y,z,pr,N=40){
      const g=new T.LatheGeometry(pr.map(([r,d])=>new T.Vector2(r,d)),N);
      g.rotateX(Q/2);add(g,c,x,y,z)
    }
    const tube=(c,x,y,z,r,t,axis=null,seg=32)=>add(new T.TorusGeometry(r,t,5,seg),c,x,y,z,euler(axis));
    function disc(c,x,y,z,r,d,N=24){cyl(c,x,y,z,r,d,r,[Q/2,0,0],0,N)}
    function wheels(x,z,s){
      const y=.345;
      barrel(rubber,x,y,z,[[.191,-.133],[.243,-.141],[.301,-.139],[.328,-.13],[.342,-.117],[.345,-.094],[.345,.094],[.342,.117],[.328,.13],[.301,.139],[.243,.141],[.191,.133],[.191,-.133]]);
      barrel(edge,x,y,z,[[.173,-.134],[.188,-.14],[.196,-.129],[.196,.129],[.188,.14],[.173,.134],[.173,-.134]],32);
      disc(0x677384,x,y,z,.144,.035);disc(shade,x,y,z+s*.019,.092,.01);
      for(let j=0;j<12;j++){
        const a=tw*j/12;disc(coal,x+.118*Math.cos(a),y+.118*Math.sin(a),z+s*.02,.008,.009,6)
      }
      box(hot,x+.103,y+.042,z+s*.042,.051,.105,.039);
      tube(coal,x,y,z+s*.138,.185,.007);
      tube(side,x,y,z+s*.141,.268,.004);
      tube(0x3d4149,x,y,z+s*.139,.319,.0022);
      for(let k=0;k<7;k++){
        const a=(k+.5)*tw/7;
        disc(billet,x+.053*Math.cos(a),y+.053*Math.sin(a),z+s*.143,.006,.008,6)
      }
      for(let j=0;j<7;j++){
        const a=j*tw/7,dx=Math.cos(a),dy=Math.sin(a);
        const axis=s*.098;
        box(0x131c25,x+.112*dx,y+.112*dy,z+axis,.145,.032,.04,0,[0,0,a]);
        beam(0x202d33,[x+.049*dx,y+.049*dy,z+axis],[x+.18*dx-.023*dy,y+.18*dy+.023*dx,z+s*.131],.009,6)
      }
      disc(carb,x,y,z+s*.102,.064,.074,12);
      disc(billet,x,y,z+s*.149,.064,.042,6);
      disc(shade,x,y,z+s*.173,.024,.01,12);
      for(const [a,b] of [[.38,.98],[1.029,1.609],[3.55,4.10],[4.15,4.54]]){
        const g=new T.TorusGeometry(.286,.008,4,14,b-a);g.rotateZ(a);add(g,0x353942,x,y,z+s*.14)
      }
    }
    function damper(a,b){
      const axis=v(...b).sub(v(...a)),len=axis.length(),unit=axis.clone().normalize();
      const nrm=v(0,1,0).cross(unit).normalize(),bin=unit.clone().cross(nrm);
      const pos=t=>v(...a).addScaledVector(axis,t);
      beam(silver,a,b,.019);beam(edge,pos(.24).toArray(),pos(.82).toArray(),.031);
      for(let t of [.13,.88])beam(brass,pos(t-.042).toArray(),pos(t+.042).toArray(),.049,12);
      const arr=[];
      for(let j=0;j<=48;j++){
        const t=j/48,ang=t*tw*6;
        arr.push(pos(.18+t*.66).addScaledVector(nrm,.041*Math.cos(ang)).addScaledVector(bin,.041*Math.sin(ang)))
      }
      add(new T.TubeGeometry(new T.CatmullRomCurve3(arr),60,.009,5,false),hot,0,0,0)
    }
    const font={
      A:'004C80|2464',B:'000C798B878654067638342000',C:'8A6C2C0A02206082',
      D:'000C5C8A825000',E:'8C0C0080|0676',F:'000C8C|0676',G:'8A6C2C0A022060828646',
      H:'000C|808C|0686',I:'2050|3C30|2C5C',J:'3C8C82701002',K:'000C|8C06|3780',
      L:'0C0080',M:'000C458C80',N:'000C808C',O:'2060828A6C2C0A0220',
      P:'000C6C8A886606',R:'000C6C8A886606|4680',S:'8B6C2C0A0826668482602001',
      T:'0C8C|4C40',U:'0C022060828C',V:'0C408C',W:'0C2047608C',X:'0C80|008C',
      Y:'0C468C|4640',Z:'0C8C0080',2:'0A2C6C8A88020080',3:'0B2C6C8A886636|668482602001'
    };
    const face=(s,z)=>(x,y,e)=>[x*s,y,s*(z+e)];
    function paint(c,xy,fn,e=0){
      const vtx=xy.flatMap(([x,y])=>fn(x,y,e)),tri=T.ShapeUtils.triangulateShape(xy.map(([x,y])=>new T.Vector2(x,y)),[]).flat();
      if(tri.length)surf(c,vtx,tri,.018)
    }
    function patch(c,x,y,w,h,fn,e=0){
      paint(c,[[x-w*.5,y-h*.5],[x+w*.5,y-h*.5],[x+w*.5,y+h*.5],[x-w*.5,y+h*.5]],fn,e)
    }
    function print(txt,x,y,w,h,c,fn,heavy=.068,italic=.035){
      const a=w/(txt.length*11-3),b=h/12,r=heavy*h,points=[],faces=[];
      for(let i=0;i<txt.length;i++){
        const path=font[txt[i]];if(!path)continue;
        for(const str of path.split('|')){
          let prev;
          for(let k=0;k<str.length;k+=2){
            const v=parseInt(str[k+1],16)*b-h*.5,u=(parseInt(str[k],16)+i*11)*a+v*italic-w*.5;
            if(prev){
              const [o,t]=prev,dx=u-o,dy=v-t,len=Math.hypot(dx,dy);
              if(len>.00001){
                const nx=dx*r/len,ny=dy*r/len,j=points.length/3;
                for(let [X,Y] of [[o-nx*.93+ny,t-ny*.93-nx],[u+nx*.93+ny,v+ny*.93-nx],[u+nx*.93-ny,v+ny*.93+nx],[o-nx*.93-ny,t-ny*.93+nx]]){
                  points.push(...fn(x+X,y+Y,.003))
                }
                faces.push(j,j+1,j+2,j,j+2,j+3)
              }
            }
            prev=[u,v]
          }
        }
      }
      if(faces.length)surf(c,points,faces,.026)
    }
    function digits(x,y,h,w,fn){
      function shape(cx,outer,hole){
        const v=p=>p.map(([u,t])=>new T.Vector2(x+(cx+(u-.5)*.428+(t-.5)*.088)*w,y+(t-.5)*h));
        const a=v(outer),b=v(hole),tri=T.ShapeUtils.triangulateShape(a,[b]).flat();
        surf(navy,[...a,...b].flatMap(t=>fn(t.x,t.y,.004)),tri)
      }
      shape(-.236,[[.492,1],[.88,1],[.88,.39],[1,.39],[1,.203],[.88,.203],[.88,0],[.62,0],[.62,.203],[0,.203],[0,.387]],[[.245,.39],[.62,.39],[.62,.837]]);
      shape(.246,[[.203,1],[.968,1],[.968,.823],[.313,.823],[.264,.793],[.264,.605],[.826,.605],[.995,.496],[.995,.114],[.806,0],[.171,0],[.004,.111],[.004,.875]],[[.264,.429],[.264,.209],[.314,.177],[.692,.177],[.737,.206],[.737,.399],[.687,.429]]);
    }
    // Wheel centres determine the station grid. Four ten-inch wheels, flush centres.
    const turquoise=body, fire=0xf2542a, stripe=0xba3724, deep=0x0d1828, rim=0x18232c, ice=0xe4f0f3;
    box(deep,-.12,.14,0,3.267,.058,.776);
    for(const s of [-1,1]){
      for(const [x,track] of [[front,.9],[rear,.88]]){
        const z=s*track;
        local(x,0,z,0,()=>{scaled(.375/.345,.375/.345,1.03);wheels(0,0,s)});
        // Deep dished dark wheel with a bright machined hub and central nut.
        barrel(rim,x,.375,z,[[.082,.146*s],[.106,.149*s],[.139,.152*s],[.174,.155*s],[.187,.14*s],[.187,.083*s]],36);
        tube(0x384249,x,.375,z+.154*s,.16,.0045);
        disc(billet,x,.375,z+.156*s,.099,.013,24);
        tube(silver,x,.375,z+.165*s,.082,.008);
        disc(0x414c52,x,.375,z+.17*s,.064,.022,8);
        disc(0x10171e,x,.375,z+.182*s,.037,.008,18);
        for(let j=0;j<6;j++)disc(0x41474e,x+.07*Math.cos(tw*j/6),.375+.07*Math.sin(tw*j/6),z+s*.166,.008,.006,8);
        for(const h of [.224,.49]){
          const upright=[x+(h>.3?.025:0),h,z-.116*s];
          for(const d of [-1,1])beam(0x181e28,[x+d*.365,h+.012,s*(x<0?.275:.23)],upright,.016);
          beam(billet,upright,[x,.375,z-.134*s],.029)
        }
        beam(0x1b2633,[x+.082,.348,z-.11*s],[x+.134,.407,.25*s],.012);
        beam(billet,[x,.206,z-.13*s],[x-.033,x<0?.72:.791,s*.284],.016);
        if(x===rear){
          beam(0x4c565d,[x,.375,z-.145*s],[x,.375,s*.19],.024);
          damper([x-.116,.626,s*.277],[1.07,.88,s*.274]);
        }
      }
    }
    // The nose is a wedge, with a wide shoulder and a short chamfer along the keel.
    // x, undercut, shoulder, half-width, crown rise
    const cuts=[[-2.745,.706,.776,.107,.014],[-2.69,.662,.791,.166,.018],[-2.52,.508,.821,.202,.023],[-2.10,.219,.912,.263,.042],[-1.96,.168,.947,.277,.044],[-1.52,.148,1.038,.313,.058],[-1.032,.145,1.124,.361,.071],[-.737,.147,1.165,.395,.066],[-.592,.152,1.139,.415,.045],[-.479,.156,1.093,.429,.032]];
    function skin(col,grid,reverse=false){
      const tris=[],span=grid[0].length;
      for(let i=0;i<grid.length-1;i++)for(let j=0;j<span-1;j++){
        const a=i*span+j,b=a+span;
        tris.push(a,b,b+1,a,b+1,a+1)
      }
      surf(col,grid.flat(2),reverse?tris.reverse():tris)
    }
    skin(turquoise,cuts.map(([x,l,h,r,b])=>[-1,-.93,-.8,-.45,0,.45,.8,.93,1].map(t=>[x,h+b*Math.pow(1-t*t,.52),t*r])),true);
    skin(deep,cuts.map(([x,l,h,r])=>[[x,l,-r*.65],[x,l,r*.65]]));
    for(const index of [0,cuts.length-1]){
      const [x,l,h,r,b]=cuts[index];
      const mask=[[x,l,-r*.65],[x,l,r*.65],[x,l+.04,r],[x,h,r],[x,h+b,.62*r],[x,h+b,0],[x,h+b,-.62*r],[x,h,-r],[x,l+.04,-r]];
      const tris=[];for(let j=1;j<mask.length-1;j++)tris.push(0,j,j+1);
      surf(index===0?turquoise:deep,mask.flat(),index?tris:tris.reverse())
    }
    // Artwork is drawn directly on the changing breadth of the nose.
    const range=x=>{let hi=cuts.findIndex(r=>r[0]>x);if(hi<0)hi=cuts.length-1;hi=Math.max(hi,1);
      const a=cuts[hi-1],b=cuts[hi];return a.map((v,i)=>v+(b[i]-v)*(x-a[0])/(b[0]-a[0]))};
    function ribbon(col,path,thick,fn,layer){
      skin(col,path.map(([x,y])=>[fn(x,y-thick*.5,layer),fn(x,y+thick*.5,layer)]))
    }
    for(const s of [-1,1]){
      skin(deep,cuts.map(([x,l,h,r])=>[[x,l,r*.65*s],[x,l+(h-l)*.09,r*.86*s],[x,l+(h-l)*.224,r*s],[x,h,r*s]]),s<0);
      const f=(x,y,e=0)=>[x,y,s*(range(x)[3]+e)];
      skin(turquoise,cuts.map(([x,l,h,r],j)=>[[x,j<2?h-.042:h-.095,s*(r+.002)],[x,h,s*(r+.002)]]),s<0);
      ribbon(fire,[[-2.556,.735],[-2.1,.814],[-1.96,.838],[-1.52,.924],[-1.032,1.014],[-.737,1.063],[-.595,1.022],[-.48,.969]],.042,f,.007);
      ribbon(stripe,[[-2.524,.692],[-2.10,.766],[-1.96,.790],[-1.52,.878],[-1.03,.972],[-.74,1.02],[-.48,.919]],.018,f,.009);
      ribbon(fire,[[-2.544,.723],[-2.12,.424],[-1.96,.311],[-1.903,.277]],.061,f,.008);
      ribbon(0x007788,[[-2.39,.697],[-2.1,.681],[-1.96,.687],[-1.515,.713],[-1.25,.813]],.027,f,.011);
      // The large, pale italic factory wordmark straddles the front axle.
      const logo=(u,t,e=0)=>{
        const x=-1.394+(u-.78+(t-.1)*.065)*s, Y=.747+(x+1.39)*.059+t-.103;
        return f(x,Y,.019+e)
      };
      // Radiused, compact CFMOTO lettering on both sides of the fairing.
      const letter=0xb9d0d9;
      const arc=(x,y,r,k)=>Array.from({length:6},(_,i)=>[x+r*Math.cos(k+i*Q/10),y+r*Math.sin(k+i*Q/10)]);
      const round=(x,y,w,h,r)=>[...arc(x+r,y+r,r,Q),...arc(x+w-r,y+r,r,1.5*Q),...arc(x+w-r,y+h-r,r,0),...arc(x+r,y+h-r,r,.5*Q)];
      for(const x of [0,.818,1.317]){
        const a=round(x,0,.243,.206,.051),b=round(x+.056,.046,.131,.114,.019);
        const pairs=a.map(([u,t],i)=>[logo(u,t),logo(...b[i])]);
        if(!x){
          const slit=(u,t)=>[logo(u,t),logo(u-.056,t)];
          skin(letter,[slit(.243,.148),...pairs.slice(12),...pairs.slice(0,12),slit(.243,.058)],true)
        }else skin(letter,[...pairs,pairs[0]],true)
      }
      paint(letter,[[.263,0],[.32,0],[.32,.077],[.466,.077],[.466,.12],[.32,.12],[.32,.158],[.472,.158],[.472,.206],[.263,.206]],logo);
      paint(letter,[[.495,0],[.551,0],[.551,.159],[.618,.159],[.618,0],[.674,0],[.674,.159],[.739,.159],[.739,0],[.796,0],[.796,.16],[.781,.193],[.75,.206],[.495,.206]],logo);
      paint(letter,[[1.072,.206],[1.301,.206],[1.301,.159],[1.215,.159],[1.215,0],[1.158,0],[1.158,.159],[1.072,.159]],logo);
      // Upper side sill dropping down to the seat
      const profile=[[-.501,.152],[.639,.174],[.621,.989],[.416,.985],[.06,.815],[-.48,1.09]];
      polyZ(navy,profile,.4*s,.052);
      const lip=[[-.493,1.055],[.052,.79],[.425,.945],[.623,.948]];
      const S=face(s,.434);
      ribbon(turquoise,lip,.09,S,.003);
      strip(turquoise,lip.map(([x,y])=>[x,y+.037,.401*s]),.035);
      ribbon(fire,[[-.49,.961],[-.322,.879],[-.18,.817]],.041,S,.004);
      polyZ(turquoise,[[.022,.757],[.325,.904],[.624,.956],[.618,.755]],.438*s,.008);
      // Duct and dark sidepod with tapered tail and an unbranded flank
      const pod=[[-.466,.507,.662,.14],[-.346,.313,.704,.181],[-.234,.167,.709,.211],[.57,.165,.695,.205],[.749,.214,.674,.19],[.915,.332,.561,.10]];
      hull(0x142337,pod,.609*s,20);
      polyZ(0x101a2b,[[-.459,.653],[-.195,.161],[.584,.17],[.742,.223],[.744,.657],[.188,.705]],.809*s,.038);
      polyZ(fire,[[-.468,.651],[-.417,.661],[-.152,.174],[-.216,.176]],.832*s,.008);
      const intake=[[.502,.671],[.568,.686],[.754,.661],[.765,.478],[.608,.498],[.517,.541]];
      paint(0x0d121b,intake,(z,y)=>[-.469+( .676-y)*.427,y,s*z]);
      for(let i=0;i<6;i++)beam(0x314050,[-.463+i*.009,.66-i*.021,.535*s],[-.463+i*.009,.66-i*.021,.746*s],.005);
      strip(0x222e38,[[-.91,1.186,.341*s],[-.881,1.153,.389*s],[-.86,.958,.438*s],[-.83,.695,.476*s]],.012);
      box(silver,-.908,1.137,s*.37,.046,.041,.042);
      // Exposed rear bay and diagonally braced engine cradle
      const A=[.56,.185,.327*s],B=[.554,.845,.34*s],C=[1.214,.233,.222*s],D=[1.332,.775,.275*s],E=[1.602,.274,.19*s],F=[.573,1.533,.206*s];
      for(const [a,b] of [[A,B],[A,C],[B,C],[B,D],[C,D],[C,E],[D,E],[D,F],[B,F]])beam(coal,a,b,.021);
      beam(0x637883,[.587,.741,.364*s],[.969,.369,.39*s],.019);
      for(const [x,y,z] of [A,B,C,D])disc(billet,x,y,z+s*.015,.026,.019,8);
      const pipes=[[.65,.788,.403*s],[.847,.928,.395*s],[1.093,.862,.348*s],[1.372,.588,.303*s],[1.224,.397,.362*s]];
      add(new T.TubeGeometry(new T.CatmullRomCurve3(pipes.map(p=>v(...p))),22,.014,6),0x166260,0,0,0);
      beam(0x8298a3,[1.16,.277,.323*s],[1.372,.578,.34*s],.014);
      cyl(billet,1.11,.804,.299*s,.067,.258,.062,[0,0,-1.12],0,12);
      box(0x283748,.586,1.053,.305*s,.079,.236,.059,.009);
    }
    // Open driving position and the curved bronze main hoop, no driver in the garage.
    box(0x121824,.107,.302,0,.76,.205,.663,.057);
    box(0x192031,.302,.646,0,.171,.813,.641,.062,[0,0,-.21]);
    box(0x202931,.407,1.073,0,.133,.254,.404,.044);
    box(0x1d2535,.483,1.389,0,.164,.453,.298,.052);
    for(const s of [-1,1]){
      const path=[[.466,.221,s*.32],[.53,.857,s*.333],[.532,1.324,s*.199],[.541,1.735,s*.148],[.544,1.806,s*.127],[.544,1.849,s*.085],[.544,1.863,0]];
      add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>v(...p))),30,.023,10),0x754436,0,0,0);
      beam(0x2e3945,[.521,.953,.294*s],[.533,1.461,.195*s],.038);
      beam(0xdf4027,[.368,1.042,.155*s],[.224,.611,.096*s],.039);
      box(billet,.223,.613,.096*s,.06,.074,.069,.006);
      strip(0x2f3a45,[[-.45,.588,.246*s],[-.444,.807,.215*s],[-.466,1.08,.267*s]],.019);
    }
    beam(silver,[.545,1.843,0],[.545,2.01,0],.014);
    box(0x1d2631,.545,2.028,0,.052,.087,.055,.009);
    box(silver,.507,2.038,0,.024,.055,.043,.006);
    beam(billet,[-.675,.723,0],[-.29,.866,0],.036);
    tube(black,-.279,.888,0,.155,.022,[0,Math.PI/2,0],22);
    box(coal,-.251,.871,0,.055,.123,.213,.016);
    box(0x43b7aa,-.216,.893,0,.01,.063,.129,0,null,.45);
    for(const s of [-1,1])box(fire,-.219,.91,.083*s,.013,.024,.021);
    // Body-colour front aero package. Centre plane, staggered flaps and swept endplates.
    airfoil(turquoise,-2.794,.153,1.99,.46,.053);
    for(const s of [-1,1]){
      local(0,0,.632*s,0,()=>{
        airfoil(turquoise,-2.475,.229,.719,.219,.084);
        airfoil(turquoise,-2.317,.322,.719,.194,.095)
      });
      polyZ(turquoise,[[-2.808,.096],[-2.808,.197],[-2.747,.241],[-2.439,.314],[-2.204,.428],[-2.044,.447],[-2.064,.133],[-2.265,.095]],.993*s,.027);
      polyZ(turquoise,[[-2.804,.1],[-2.794,.125],[-2.298,.121],[-2.112,.156],[-2.084,.112],[-2.288,.089]],1.022*s,.042);
      print('CFMOTO',-2.305*s,.224,.395,.077,ice,face(s,1.009),.105,.18);
      polyZ(0x087984,[[-2.602,.174],[-2.492,.473],[-2.361,.397],[-2.46,.176]],.113*s,.022);
      for(const x of [-2.713,-2.177])disc(0x7ecfce,x,.17,s*1.01,.009,.01,10);
    }

    // Rear-mounted three-cylinder silhouette and exposed headers
    box(carb,.94,.501,0,.508,.455,.435,.036);
    box(silver,.914,.66,0,.347,.328,.477,.026,[0,0,.212]);
    box(carb,.875,.858,0,.407,.142,.503,.015,[0,0,.179]);
    for(let i=0;i<3;i++){
      const z=(i-1)*.144;
      const pipe=[[1.084,.687,z],[1.178,.726,z],[1.282,.772,z],[1.365,.735,z],[1.46,.552,z],[1.497,.453,z*.531]].map(a=>v(...a));
      add(new T.TubeGeometry(new T.CatmullRomCurve3(pipe),24,.032,8),0xc08657,0,0,0);
      cyl(ink,.791,.952,z,.049,.208,.062,null,0,12)
    }
    hull(navy,[[.534,.892,1.048,.133],[.689,.909,1.224,.245],[.875,.91,1.172,.249],[1.132,.909,1.005,.097]]);
    // Differential, chain drive, axle boots and three-into-one exhaust.
    disc(strut,rear,.375,0,.111,.306);
    for(let s of [-1,1]){
      disc(ink,rear,.375,.181*s,.073,.079);
      for(let i=0;i<4;i++)disc(shade,rear,.375,s*(.229+.029*i),.059-.006*i,.021,12)
    }
    for(const [x,y,r] of [[rear,.375,.143],[1.014,.412,.051]]){
      disc(billet,x,y,-.221,r,.024);
      disc(carb,x,y,-.239,r*.75,.017);
      tube(brass,x,y,-.219,r,.011);
      for(let j=0;j<6;j++)disc(silver,x+.516*r*Math.cos(j*Q/3),y+.516*r*Math.sin(j*Q/3),-.25,.011,.012,6)
    }
    for(const s of [-1,1])beam(brass,[1.014,.412+s*.051,-.219],[rear,.35+s*.143,-.219],.012);
    strip(0xc08657,[[1.497,.453,-.075],[1.525,.44,.056],[1.518,.449,.199],[1.507,.45,.284]],.041);
    beam(silver,[1.414,.43,.28],[1.846,.544,.293],.077,16);
    beam(shade,[1.835,.541,.293],[1.878,.552,.295],.059,16);
    for(let a of [.19,.86])beam(edge,[1.414+.432*a,.43+.114*a,.28+.013*a],[1.435+.432*a,.436+.114*a,.28+.013*a],.081,18);

    // Rear multi-element wing. The two side faces carry independent, upright
    // numerals so the number reads correctly from either side.
    {
      const cap=0x13191f,graphite=0x20242a,verm=0xee3d20,alloy=0xcbd1d3;
      const plate=[[.84,1.77],[1.02,2.01],[2.135,2.08],[1.983,1.142],[1.805,.99],[1.278,1.019]];
      const bluefield=[[.853,1.771],[1.022,1.979],[2.103,2.044],[2.012,1.474],[1.392,1.665],[1.077,1.377]];
      // Spanwise airfoils with round noses, concave undersides and thin
      // trailing edges. Separate surfaces allow different upper and lower paint.
      function vane(a,b,c,r,upper,lower,lip){
        for(const side of [-1,1]){
          const xyz=[],tri=[],trim=[];
          for(let i=0;i<=18;i++){
            const t=(1-Math.cos(i*Q/18))*.5,u=1-t;
            const h=r*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t*t*t-.1036*t**4)/.1;
            const x=a[0]*u*u+2*b[0]*u*t+c[0]*t*t;
            const y=a[1]*u*u+2*b[1]*u*t+c[1]*t*t;
            const dx=u*(b[0]-a[0])+t*(c[0]-b[0]),dy=u*(b[1]-a[1])+t*(c[1]-b[1]);
            const k=side*h/Math.hypot(dx,dy);
            for(const z of [-.742,0,.742])xyz.push(x-k*dy,y+k*dx,z);
            if(i)for(const j of [i*3-3,i*3-2])(i<=3?trim:tri).push(j,j+1,j+3,j+3,j+1,j+4);
          }
          surf(side>0?upper:lower,xyz.slice(27),(side>0?tri:tri.reverse()).map(k=>k-9));
          surf(lip,xyz.slice(0,36),side>0?trim:trim.reverse())
        }
      }
      vane([.90,1.782],[1.179,1.373],[1.674,1.572],.049,body,body,cap);
      vane([1.497,1.589],[1.764,1.623],[1.862,1.777],.026,body,body,body);
      vane([1.772,1.797],[1.941,1.881],[1.997,1.97],.019,body,body,cap);
      vane([1.919,1.978],[2.032,2.027],[2.122,2.071],.014,cap,cap,cap);
      for(const s of [-1,1]){
        const A=[.545,1.81,s*.14],B=[1.332,.775,s*.275];
        const C=[1.278,1.484,s*.255],D=[1.598,1.513,s*.308];
        // Tubular stays and clevises to the two rear bulkhead pickups.
        const E=B.map((v,i)=>v+(C[i]-v)*.69);
        beam(alloy,A,B,.019,10);beam(alloy,A,E,.013,9);
        disc(strut,...E,.024,.054,9);disc(alloy,...E,.012,.06,8);
        beam(strut,B,C,.022,9);beam(graphite,B,D,.024,9);
        beam(alloy,B,[1.788,1.045,s*.74],.011,8);
        beam(strut,[1.788,1.045,s*.74],D,.011,8);
        for(const P of [C,D]){
          box(graphite,P[0],P[1]+.016,P[2],.101,.047,.039,0,[0,0,P===C?-.083:.286]);
          disc(alloy,P[0],P[1]+.01,P[2],.012,.046,8)
        }
        for(const P of [B,A]){
          disc(strut,P[0],P[1],P[2],.032,.051,12);
          disc(alloy,P[0],P[1],P[2],.017,.062,8)
        }
        polyZ(graphite,plate,.748*s,.016);
        const vinyl=(color,P,d=.758)=>paint(color,P.map(([x,y])=>[x*s,y]),face(s,d));
        vinyl(body,bluefield);
        vinyl(body,bluefield,.738);
        vinyl(cap,[[1.02,2.01],[2.135,2.08],[2.129,2.043],[1.003,1.978]]);
        // Tone-on-tone chequered flag runs out towards the centre.
        const knot=(i,j)=>[1.044+i*.102-j*.043+.013*Math.sin(.92*i+.5*j),1.975+.006*i-.089*j+.009*Math.sin(i*.96)];
        for(let j=0;j<3;j++)for(let i=0;i<6;i++){
          if((i+j)%2||j===2&&(i===0||i>4))continue;
          vinyl([0x0298a7,0x06a4af,0x07afb9][Math.floor(i/2)],[knot(i,j),knot(i+1,j),knot(i+1,j+1),knot(i,j+1)],.760)
        }
        vinyl(verm,[[1.072,1.372],[1.39,1.675],[2.033,1.478],[2.028,1.443],[1.397,1.625],[1.092,1.337]],.762);
        vinyl(0xff702d,[[1.078,1.365],[1.393,1.654],[2.03,1.454],[1.396,1.641]],.764);
        patch(white,1.74*s,1.285,.335,.318,face(s,.760));
        // Compact black racing numerals with open counters.
        function figure(offset,outline,hole){
          const path=P=>P.map(([u,v])=>new T.Vector2(1.74*s+offset+(u-.5)*.134+.006*(v-.5),1.285+(v-.5)*.275));
          const a=path(outline),b=path(hole);
          const f=T.ShapeUtils.triangulateShape(a,[b]).flat();
          surf(0x0e1114,[...a,...b].flatMap(p=>face(s,.764)(p.x,p.y,0)),f)
        }
        figure(-.081,[[.5,1],[.88,1],[.88,.374],[1,.374],[1,.204],[.88,.204],[.88,0],[.604,0],[.604,.204],[0,.204],[0,.373]],[[.261,.374],[.604,.374],[.604,.791]]);
        figure(.084,[[.235,1],[.789,1],[.963,.913],[.963,.749],[.697,.749],[.697,.809],[.65,.834],[.33,.834],[.277,.804],[.277,.603],[.802,.603],[.995,.505],[.995,.11],[.801,0],[.204,0],[0,.115],[0,.869]],[[.277,.436],[.277,.205],[.334,.172],[.659,.172],[.715,.203],[.715,.405],[.654,.436]]);
        for(const [x,y] of [[.907,1.785],[1.27,1.541],[1.591,1.595],[1.81,1.819],[1.947,2.006],[1.788,1.045]]){
          disc(cap,x,y,s*.764,.012,.003,8);disc(alloy,x,y,s*.767,.0065,.004,6)
        }
      }
      beam(strut,[1.332,.775,-.275],[1.332,.775,.275],.018,10)
    }

  }

  // Kawasaki Z900, 2022. Dimensions in studio units. Front +X, exhaust +Z.
  function motorbike(){
    const silver=0xb9bcc1, pearl=0xe5e6e9, steel=0x778492, ali=0xa8acb2, inox=0xd1d8dd,
          pinRed=0xf63a32, frameRed=0xce252d, tyre=0x191a1e, rim=0x232429, carbon=0x1f2229,
          panel=0x424448, graphite=0x303338, rubber=0x111825, blackhole=0x050d15,
          bronze=0x977255, amber=0xff841b, led=0xeff8ff, seat=0x262832;
    const rear=-1.072,front=1.094,ry=.468,fy=.446, track=[-1,1],sin=Math.sin,cos=Math.cos;
    const finish=value=>{if(typeof kind!=='undefined')kind=value};
    // Small tubing is built as a continuous bend so it looks smooth from above.
    function tube(c,pts,r,k=12,d=7,g=0){
      const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
      add(new T.TubeGeometry(path,k,r,d,false),c,0,0,0,null,g)
    }
    function shaft(c,x,y,z,r,length,k=16,g=0){cyl(c,x,y,z,r,length,r,[PI/2,0,0],g,k)}
    function bolt(c,x,y,z,r=.012,h=.009){shaft(c,x,y,z,r,h,6)}
    function shell(c,vertices,indices,glow=0){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
      geo.setIndex(indices);geo.computeVertexNormals();
      add(geo,c,0,0,0,null,glow)
    }
    function face(c,points,dir,glow=0){
      const a=V(...points[0]),b=V(...points[1]),d=V(...points[2]),ixs=[];
      const flip=b.sub(a).cross(d.sub(a)).dot(V(...dir))<0;
      for(let i=1;i<points.length-1;i++)ixs.push(0,flip?i+1:i,flip?i:i+1);
      shell(c,points,ixs,glow)
    }
    // Body station = x, lower edge, upper edge, half-width. Squared edges along the knee scallops.
    function formed(c,stations,m=.72,k=16){
      // Interpolate the tank and seat stations with monotonic cubic tangents.
      if(stations.length>=5){
        let nodes=stations,curve=[nodes[0]];
        k=Math.max(k,24);
        for(let i=0;i<nodes.length-1;i++){
          let a=nodes[i],b=nodes[i+1],A=nodes[Math.max(0,i-1)],B=nodes[Math.min(nodes.length-1,i+2)];
          let mid=a.map((p,j)=>{
            const d=b[j]-p,g=p-A[j],h=B[j]-b[j];
            const slope=(s,t)=>s*t<=0?0:2*s*t/(s+t);
            return (p+b[j])*.5+((i===0?d:slope(g,d))-(i+2===nodes.length?d:slope(d,h)))*.125
          });
          curve.push(mid,b)
        }
        stations=curve
      }
      const verts=[],inds=[];
      let pow=t=>Math.sign(t)*Math.pow(Math.abs(t),m);
      for(let i=0;i<stations.length;i++){
        const [x,y0,y1,w]=stations[i];
        for(let j=0;j<k;j++){
          const a=j*tau/k;
          verts.push([x,(y1+y0)*.5-(y1-y0)*.5*pow(cos(a)),w*pow(sin(a))]);
          if(i){
            const A=(i-1)*k+j,B=(i-1)*k+(j+1)%k;
            inds.push(A,A+k,B,B,A+k,B+k)
          }
        }
      }
      shell(c,verts,inds);
      face(c,verts.slice(0,k),[-1,0,0]);face(c,verts.slice(-k),[1,0,0]);
    }
    function disk(c,x,y,profile,segments=48){
      const g=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),segments);
      g.rotateX(PI/2); add(g,c,x,y,0)
    }
    function loop(c,x,y,z,r,t,segments=42,k=6){
      add(new T.TorusGeometry(r,t,k,segments),c,x,y,z)
    }
    function wheel(x,y,f){
      let w=f?.089:.134,R=y;
      const side=w*.82;
      finish(7);
      disk(tyre,x,y,[[.307,-side*.78],[.322,-side],[.353,-w*.98],[.371,-w],[R-.035,-w*.84],[R-.012,-w*.53],[R,-w*.19],[R,w*.19],[R-.012,w*.53],[R-.035,w*.84],[.371,w],[.353,w*.98],[.322,side],[.307,side*.78],[.307,-side*.78]],52);
      finish(5);
      disk(rim,x,y,[[.295,-side],[.324,-side],[.327,-side*.81],[.315,-side*.76],[.315,side*.76],[.327,side*.81],[.324,side],[.295,side],[.286,0],[.295,-side]],48);
      for(let s of track){
        loop(pinRed,x,y,s*side,.318,.0049,46,5);
        loop(0x373944,x,y,s*w*.993,.362,.0026,44,4);
      }
      finish(7);
      // Offset herringbone tread wraps over the rounded contact surface.
      for(let j=0;j<18;j++){
        for(let s of track){
          let a=(j+s*.18)*tau/18;
          let q=(d,t,z)=>[x+d*cos(a+t),y+d*sin(a+t),s*z*w];
          tube(0x10121a,[q(R-.0042,.092,.12),q(R-.013,.071,.53),q(R-.035,.001,.84),q(.377,-.071,.989)],.0039,8,5)
        }
      }
      finish(5);
      link(steel,[x+.253,y-.086,0],[x+.288,y-.098,0],.009,.009,0,6);
      for(let j=0;j<5;j++){
        const a=j*tau/5+.11;
        function point(d,da=0,z=0){return [x+d*cos(a+da),y+d*sin(a+da),z]}
        link(panel,point(.038),point(.178,.145),.032,.022,0,7);
        for(let s of track)link(rim,point(.143,.091),point(.302,.124+s*.216),.022,.018,0,7)
      }
      shaft(carbon,x,y,0,.074,f?.18:.263);
      shaft(steel,x,y,0,.045,f?.272:.386);
      // Floating disc rotors and cross-drilled tracks
      for(let s of f?track:[1]){
        const z=f?s*.1:.141,r=f?.223:.186,b=r-.056;
        disk(ali,x,y,[[b,z-.006],[r,z-.006],[r,z+.006],[b,z+.006],[b,z-.006]],40);
        loop(inox,x,y,z+s*.006,r-.008,.003,38,4);
        for(let j=0;j<9;j++){
          const a=j*tau/9;
          const point=(d,t,off=0)=>[x+d*cos(a+t),y+d*sin(a+t),z+s*off];
          face(graphite,[point(.036,-.31),point(.036,.24),point(b+.003,.31),point(b+.003,.117)],[0,0,s]);
          shaft(bronze,...point(b+.005,.205,.007),.011,.014,8);
          for(let n=0;n<4;n++)shaft(0x313644,...point(r-.018-.015*(n%2),n*.174,.006),.0056,.004,6);
        }
        shaft(panel,x,y,z,.055,.037,14);
        bolt(ali,x,y,z+s*.022,.041,.019);
        for(let j=0;j<6;j++)bolt(inox,x+.042*cos(tau*j/6),y+.042*sin(tau*j/6),z+s*.024,.006,.005)
      }
      // Sculpted brake calipers
      for(let s of f?track:[1]){
        const cx=x+(f?-.165:.042),cy=y+(f?.102:.168),cz=f?.109*s:.135;
        const a=f?-.62:1.27;
        box(0x56606d,cx,cy,cz,.095,.169,.07,.02,[0,0,a]);
        for(let j of [-1,1]){
          const px=cx-j*.044*sin(a),py=cy+j*.044*cos(a);
          shaft(0x3b4355,px,py,cz+.034*s,.036,.035,12);
          bolt(inox,px,py,cz+s*.054,.017);
        }
      }
    }
    wheel(front,fy,true);wheel(rear,ry,false);
    // Box-section swingarm, adjustable axle blocks and chain drive.
    for(let s of track){
      const z=s*.166;
      const arm=[[rear-.047,.422,z],[rear+.021,.525,z],[-.53,.664,z],[-.24,.721,z],[-.222,.535,z],[-.952,.413,z]];
      face(graphite,arm.map(([x,y])=>[x,y,z+s*.03]),[0,0,s]);
      face(0x161b24,arm.map(([x,y])=>[x,y,z-s*.025]),[0,0,-s]);
      for(let j=0;j<arm.length;j++){
        let a=arm[j],b=arm[(j+1)%arm.length],off=(p,d)=>[p[0],p[1],p[2]+d*s];
        face(j<3?steel:rim,[off(a,-.025),off(a,.03),off(b,.03),off(b,-.025)],[0,j<3?1:-1,0])
      }
      face(0x121924,[[-.941,.46,z+s*.031],[-.336,.55,z+s*.031],[-.36,.637,z+s*.031]],[0,0,s]);
      box(steel,rear,ry,.202*s,.147,.055,.019);
      bolt(inox,rear,ry,s*.219,.031,.027);
      bolt(panel,rear,ry,s*.236,.018);
    }
    shaft(steel,rear,ry,-.129,.151,.016,26);
    shaft(graphite,rear,ry,-.141,.126,.012,24);
    for(let j=0;j<7;j++)bolt(ali,rear+.09*cos(tau*j/7),ry+.09*sin(tau*j/7),-.15,.014);
    for(let j of [-1,1])link(0x997a53,[rear,ry+j*.157,-.145],[-.207,.588+j*.062,-.145],.012,.012,0,7);
    loop(bronze,rear,ry,-.145,.154,.011,32,5);
    // Linkage and shock
    link(ali,[-.613,.673,0],[-.15,1.029,0],.041);
    let coil=[];
    for(let j=0;j<=84;j++)coil.push([-.519+.316*j/84+.039*cos(j*PI/6),.744+.246*j/84-.05*cos(j*PI/6),.061*sin(j*PI/6)]);
    tube(pinRed,coil,.013,81,6);
    link(panel,[-.665,.534,.021],[-.552,.728,0],.035,.021,0,8);
    link(steel,[-.576,.697,-.148],[-.576,.697,.146],.026,.026,0,10);
    link(graphite,[-.576,.697,.122],[-.58,.563,.122],.026,.03,0,10);
    finish(0);
    // Inline-four cylinder block with covers, radiator and downpipes.
    box(rubber,.017,.593,0,.545,.467,.567,.083,[0,0,-.094]);
    box(graphite,.161,.904,0,.439,.448,.573,.044,[0,0,-.275]);
    for(let k=0;k<5;k++)box(panel,.125+k*.018,.801+k*.055,0,.442,.022,.594,0,[0,0,-.275]);
    box(steel,.223,1.087,0,.394,.058,.604,.019,[0,0,-.275]);
    box(rim,.215,1.138,0,.434,.087,.637,.033,[0,0,-.275]);
    for(let s of track){
      tube(0x161924,[[.443,1.042,.225*s],[.324,.974,.293*s],[.193,.859,.314*s],[.239,.696,.305*s],[.201,.562,.291*s]],.022,15,8);
      link(ali,[.213,.759,.31*s],[.207,.788,.313*s],.025,.025,0,8);
      link(graphite,[-.236,.574,.251*s],[-.124,.977,.249*s],.044,.066,0,10);
      shaft(panel,.044,.602,.285*s,.194,.093,24);
      shaft(carbon,.044,.602,.344*s,.166,.045,26);
      shaft(0x383e49,.044,.602,.371*s,.111,.023,22);
      loop(0x5d6574,.044,.602,.384*s,.108,.004,30,4);
      shaft(rubber,-.17,.622,.278*s,.116,.076,20);
      shaft(steel,-.17,.622,.313*s,.073,.023,20);
      shaft(carbon,-.17,.622,.328*s,.061,.015,18);
      for(let j=0;j<9;j++)bolt(ali,.044+.176*cos(j*tau/9),.602+.176*sin(j*tau/9),s*.336,.012,.019);
      for(let j=0;j<3;j++)box(ali,.033+j*.026,.602,.387*s,.013,.037,.006,0,[0,0,-.45])
    }
    finish(5);
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.135;
      tube(bronze,[[.336,.888,z],[.452,.817,z],[.494,.639,z],[.466,.466,z*.84],[.341,.325,z*.75],[.057,.294,z*.57],[-.22,.313,.15+z*.3]],.037,18,9);
      link(inox,[.341,.878,z],[.404,.841,z],.048,.045,0,10)
    }
    box(0x635f59,.021,.297,.009,.564,.138,.371,.055,[0,0,-.011]);
    box(blackhole,.559,.977,0,.106,.444,.659,.036,[0,0,-.285]);
    for(let i=0;i<16;i++)box(panel,.557+i*.0066,.783+i*.0233,0,.013,.009,.601,0,[0,0,-.285]);
    // Silencer, links and heat shield on the right
    tube(bronze,[[-.046,.291,.136],[-.205,.299,.239],[-.358,.334,.345],[-.434,.372,.374]],.047,12,9);

    // Upswept Akrapovic slip-on. Build the sleeve, clamp bands, offset bevel and hollow carbon end cap in a local axial frame.
    {
      const small=false, inlet=V(...(small?[-.426,.376,.313]:[-.401,.355,.371])), end=V(...(small?[-1.058,.75,.4]:[-1.121,.746,.449]));
      const axis=end.clone().sub(inlet), len=axis.length(), up=axis.clone().cross(V(0,0,1)).normalize(), out=up.clone().cross(axis).normalize();
      const at=(t,u=0,v=0)=>inlet.clone().addScaledVector(axis,t).addScaledVector(up,u).addScaledVector(out,v).toArray();
      const radius=t=>small?.092+t*.025:.075+t*.067;
      const section=(t,a,r=radius(t),k=.78,bias=0,cut=0)=>{
        const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),k),y=pow(sin(a));
        return at(t+cut*y,r*(1.065*y+bias),r*.91*pow(cos(a)))
      };
      function wrap(c,profile,count=24){
        let v=[],f=[];
        for(let i=0;i<profile.length;i++){
          let [t,r,k,y,b]=profile[i];
          for(let j=0;j<count;j++){
            v.push(section(t,j*tau/count,r,k,y,b));
            if(i){let a=count*(i-1)+j,e=count*(i-1)+(j+1)%count;f.push(a,e,a+count,e,e+count,a+count)}
          }
        }
        shell(c,v,f)
      }
      finish(5);
      // Stainless entry, heat-tinted welds, pressed shoulder and riveted strap.
      const heat=small?[0xb88856,0xb17767,0x94669a,0x6267aa,0x4784b3,0x7cb5cb,0xa3a7a9]:[0x846846,0xac865c,0xa18064,0x796b6d,0x777681,0x938f89,0x9c9993];
      for(let j=0;j<7;j++){
        const h=j*.016;
        wrap(heat[j],[[h,.047+j*.001,1],[h+.0163,.048+j*.001,1]],16)
      }
      wrap(0x9d9b97,[[.11,.054,1],[.133,.059,.94],[.174,radius(.174)-.008,.8],[.196,radius(.196),.78]]);
      for(const t of [.012,.084])wrap(0xc4b5a5,[[t-.004,.047+t*.065,1],[t,.051+t*.065,1],[t+.004,.047+t*.065,1]],16);
      const start=.186,stop=.801;
      // Woven carbon shell and the heat tint on the smaller bike.
      if(!small){
        finish(7);
        wrap(0x26292d,[[start],[.238],[.385],[.621],[.75],[stop]]);
        for(let k=0;k<21;k++)for(let j=-11;j<20;j++){
          let stripe=((j+Math.floor(k*.5))%4+4)%4;
          if(stripe>=2)continue;
          const point=(a,b)=>{
            const t=.238+(.509/21)*(k+a);
            return section(t,(j+b+1.343*(k+a))*tau/54,radius(t)+.0014)
          };
          face(stripe===0?0x3f4346:0x32363b,[point(0,0),point(1,0),point(1,1),point(0,1)],[0,.3,1])
        }
        finish(5)
      }else{
        const oxide=[0x78889c,0x6895ac,0x5995bd,0x5377a7,0x786b96,0x926c84,0xae8370,0xc49965,0xd0ac74,0xc8ac86,0xbfab95,0xb2aaa3,0xa5a5ab,0x9193a2,0x857593,0x666da0,0x5a83ad];
        for(let i=0;i<oxide.length;i++){
          let a=start+(stop-start)*i/oxide.length,b=start+(stop-start)*(i+1)/oxide.length;
          const first=(usedVertices*3);
          wrap(oxide[i],[[a],[b]]);
          const c=new T.Color(oxide[Math.min(oxide.length-1,i+1)]);
          for(let j=first+72;j<(usedVertices*3);j+=3){rgb[j]=c.r;rgb[j+1]=c.g;rgb[j+2]=c.b}
        }
      }
      for(let t of [.211,.776]){
        const r=radius(t);
        wrap(0x45464a,[[t-.024,r-.002],[t-.022,r+.002],[t+.022,r+.004],[t+.024,r]]);
        wrap(0xc6c6c5,[[t-.018,r+.001],[t-.016,r+.004],[t+.016,r+.006],[t+.018,r+.003]]);
        for(let j=0;j<6;j++){
          const a=tau*j/6;
          link(0x4b5059,section(t,a,r+.004),section(t,a,r+.01),.009,.008,0,8);
          link(inox,section(t,a,r+.01),section(t,a,r+.012),.005,.005,0,7)
        }
      }
      // A welded hanger supports the upper shell from the passenger footrest.
      let held=small?[-.72,.854,.267]:[-.738,.898,.295];
      link(panel,held,at(.635,.102,-.012),.021,.03,0,8);
      face(steel,[held,at(.558,.075,.023),at(.724,.089,.028)],[0,0,1]);
      const rt=radius(.8);
      finish(7);
      wrap(0x191d23,[[.794,rt],[.822,rt+.001],[.89,rt-.005,.78,.005,.016],[.954,rt-.018,.81,.045,.039],[.993,rt-.036,.865,.069,.053]]);
      // Low-contrast twill across the cap, following the slash-cut outlet.
      for(let i=0;i<10;i++){
        const curve=(j,p)=>{
          const t=(i+p)/10,a=(j+t*2.41)*tau/54;
          if(t<.48)return section(.823+.14*t,a,rt+.002-.012*t,.78,.005,.033*t);
          const b=(t-.48)/.52;
          return section(.89+.063*b,a,rt-.004-.013*b,.78+.03*b,.005+.04*b,.016+.023*b)
        };
        for(let j=-15;j<22;j++){
          if((j+i)%2)continue;
          face((j+i)%4?0x242933:0x2b3039,[curve(j,0),curve(j+1,0),curve(j+1,1),curve(j,1)],[0,1,1])
        }
      }
      const bore=small?.058:.064,off=.011/bore;
      wrap(0x3a414b,[[.992,rt-.036,.865,.069,.053],[1,rt-.046,.934,.103,.05],[1,bore+.003,1,off,.041]]);
      finish(5);
      wrap(0x97989a,[[.989,bore+.004,1,off,.041],[1.005,bore+.002,1,off,.041],[1.006,bore-.003,1,off,.041]]);
      finish(7);
      wrap(0x0a0d12,[[1.005,bore-.003,1,off,.041],[.899,bore-.003,1,off]]);
      link(blackhole,at(.893,.011),at(.899,.011),bore-.001,bore-.001,0,18);
      finish(5);
      // Black enamel badge, angular scorpion mark and italic gold lettering, all cut from polygons.
      const w=small?.324:.303,H=w*.286,base=.518;
      const decal=(x,y,z)=>{
        let t=base-(x-.5)*w/len;
        return at(t,(y-.47)*H,radius(t)*.91+.003+z)
      };
      const patch=(c,points,z=.002)=>face(c,points.map(([x,y])=>decal(x,y,z)),out.toArray());
      patch(0x191b1f,[[.011,.069],[.94,.069],[.994,.941],[.064,.941]],0);
      const ember=0xed2226,gold=0xfdd553;
      patch(ember,[[.038,.134],[.109,.139],[.215,.869],[.167,.841]]);
      patch(ember,[[.085,.823],[.142,.809],[.204,.143],[.153,.188]]);
      patch(ember,[[.164,.444],[.198,.645],[.246,.656],[.208,.479]]);
      patch(ember,[[.066,.321],[.092,.459],[.139,.478],[.115,.338]]);
      const glyphs={A:[[0,0,.4,1],[.4,1,.8,0],[.22,.39,.58,.39]],K:[[0,0,0,1],[0,.43,.73,1],[.28,.64,.75,0]],
        R:[[0,0,0,1],[0,1,.62,1],[.62,1,.7,.85],[.7,.85,.7,.58],[.7,.58,.55,.49],[.55,.49,0,.49],[.37,.49,.69,0]],
        P:[[0,0,0,1],[0,1,.61,1],[.61,1,.73,.84],[.73,.84,.73,.59],[.73,.59,.55,.42],[.55,.42,0,.42]],
        O:[[.11,1,.62,1],[.62,1,.73,.82],[.73,.82,.73,.15],[.73,.15,.61,0],[.61,0,.1,0],[.1,0,0,.14],[0,.14,0,.85],[0,.85,.11,1]],
        V:[[0,1,.37,0],[.37,0,.76,1]],I:[[0,0,0,1]],
        C:[[.69,1,.11,1],[.11,1,0,.84],[0,.84,0,.14],[0,.14,.12,0],[.12,0,.68,0],[.21,1.12,.47,1.31]]};
      let pen=.244;
      for(let ch of 'AKRAPOVIC'){
        for(let [x,y,u,v] of glyphs[ch]){
          let a=pen+(x+.23*y)*.078,b=.294+y*.415,c=pen+(u+.23*v)*.078,d=.294+v*.415;
          let A=(c-a)/.078,B=(d-b)/.415,F=.105/Math.hypot(A,B),X=F*A,Y=F*B;
          patch(gold,[[a-.078*(Y+X*.5),b+.415*(X-Y*.5)],[c+.078*(X*.5-Y),d+.415*(X+Y*.5)],[c+.078*(Y+X*.5),d+.415*(Y*.5-X)],[a+.078*(Y-X*.5),b-.415*(X+Y*.5)]])
        }
        pen+=ch==='I'?.028:.084
      }
    }
    // Tubular trellis, rearsets and pegs.
    for(let s of track){
      let L=(a,b,r=.027,c=frameRed)=>link(c,a,b,r,r,0,10),z=s*.286;
      const A=[-.296,.603,z],B=[-.264,.986,z],C=[.024,1.197,.327*s],D=[-.471,1.105,.181*s],E=[-.054,.889,.312*s];
      L(A,B,.035);L(A,E);L(B,E);L(B,C);L(D,B,.025);L(D,C,.025);L(E,C);L(C,[.605,1.374,.111*s],.031);L(E,[.392,1.078,.316*s]);
      L(D,[-1.114,1.39,.142*s],.023,carbon);L(B,[-.987,1.314,.158*s],.019,panel);
      L(B,[-.577,1.206,.161*s],.021,carbon);
      shaft(carbon,A[0],A[1],z,.062,.062,12);
      bolt(steel,A[0],A[1],.323*s,.038,.018);bolt(inox,A[0],A[1],.338*s,.018,.028);
      face(panel,[[-.26,.765,.298*s],[-.294,.564,.329*s],[-.452,.541,.321*s],[-.463,.616,.323*s]],[0,0,s]);
      L([-.37,.552,.331*s],[-.241,.502,.338*s],.011,steel);
      L([-.241,.502,.338*s],[-.24,.502,.42*s],.015,rubber);
      L([-.369,.552,.293*s],[-.369,.552,.413*s],.025,rubber);
      bolt(ali,-.369,.552,.419*s,.024);
      L([-.502,1.141,.167*s],[-.739,.91,.287*s],.019,steel);
      L([-.869,1.26,.15*s],[-.739,.91,.287*s],.021,steel);
      L([-.739,.91,.287*s],[-.739,.91,.396*s],.019,carbon);
      bolt(ali,-.739,.91,.398*s,.018)
    }
    link(carbon,[-.237,.531,-.226],[-.43,0.06135756,-.503],.021,.014);
    box(panel,-.428,0.05824517,-.502,.067,.018,.057,0,[.0977,0,0]);
    // Two-level seat, compact tail section, number plate and tail lamp.
    formed(carbon,[[-1.284,1.375,1.406,.109],[-1.113,1.277,1.399,.184],[-.713,1.153,1.272,.191],[-.341,1.052,1.149,.179],[-.086,1.057,1.213,.157]],.5);
    formed(silver,[[-1.28,1.4,1.437,.104],[-1.116,1.34,1.439,.19],[-.763,1.192,1.352,.229],[-.589,1.176,1.229,.171]],.47);
    finish(7);
    formed(seat,[[-1.214,1.417,1.453,.121],[-1.14,1.406,1.486,.144],[-.909,1.359,1.443,.183],[-.768,1.336,1.389,.185],[-.695,1.291,1.349,.15]],.68);
    formed(seat,[[-.793,1.256,1.379,.132],[-.696,1.211,1.358,.201],[-.561,1.139,1.253,.207],[-.442,1.121,1.222,.191],[-.284,1.143,1.225,.165],[-.11,1.155,1.274,.142]],.63);
    finish(0);
    {const firstLens=usedVertices;box(0xff3424,-1.278,1.389,0,.027,.047,.223,.012,[0,0,.21],.94);lensRange("z900",false,firstLens)}
    link(carbon,[-1.066,1.297,0],[-1.376,1.113,0],.039,.02);
    box(carbon,-1.389,1.075,0,.032,.172,.304,.011,[0,0,-.446]);
    box(ali,-1.413,1.078,0,.007,.124,.262,0,[0,0,-.446]);
    shaft(carbon,-1.392,1.146,0,.012,.415);
    for(let s of track){
      orb(amber,-1.397,1.146,.216*s,.024,.016,.048,null,.41,10);
      face(carbon,[[-1.226,1.408,.157*s],[-.855,1.313,.228*s],[-.728,1.246,.231*s],[-.928,1.299,.215*s]],[0,0,s]);
      link(pinRed,[-1.204,1.401,.167*s],[-.824,1.3,.237*s],.008,.003,0,6);
      face(panel,[[-.715,1.248,.229*s],[-.346,1.136,.195*s],[-.281,1.019,.271*s],[-.48,1.063,.208*s]],[0,0,s])
    }
    finish(5);
    // Tank, knee recesses, side shrouds. Narrow rear and deep front shoulders.
    formed(silver,[[-.209,1.18,1.244,.144],[-.116,1.143,1.352,.162],[.043,1.125,1.467,.217],[.188,1.117,1.53,.309],[.363,1.143,1.537,.344],[.487,1.212,1.516,.296],[.592,1.322,1.433,.154],[.612,1.332,1.389,.076]],.758,24);
    cyl(carbon,.255,1.535,0,.096,.012,.096,null,0,24);
    cyl(inox,.255,1.543,0,.084,.009,.084,null,0,24);
    cyl(panel,.255,1.55,0,.054,.006,.054,null,0,16);
    box(carbon,.255,1.554,0,.055,.005,.018);
    for(let s of track){
      let F=(c,a,d=[0,0,s])=>face(c,a.map(([x,y,z])=>[x,y,z*s]),d);
      F(graphite,[[-.307,1.128,.198],[-.117,1.19,.207],[.246,1.226,.335],[.043,1.126,.301],[-.193,1.05,.247]]);
      F(panel,[[-.194,1.05,.247],[.041,1.127,.304],[-.067,.981,.315]]);
      F(0x131a23,[[.042,1.24,.296],[.363,1.318,.351],[.656,1.269,.347],[.502,1.043,.359],[.308,1.039,.359]]);
      F(ali,[[.072,1.305,.258],[.271,1.398,.352],[.453,1.416,.333],[.341,1.342,.366],[.192,1.28,.344]]);
      F(silver,[[.072,1.305,.258],[.271,1.398,.352],[.453,1.416,.333],[.359,1.464,.296],[.192,1.437,.291]],[0,.71,s]);
      F(ali,[[.165,1.273,.336],[.341,1.342,.366],[.675,1.306,.356],[.615,1.267,.375],[.412,1.26,.374]]);
      F(pearl,[[.341,1.342,.366],[.453,1.416,.333],[.675,1.306,.356]],[0,1,s]);
      F(steel,[[.453,1.416,.333],[.475,1.393,.188],[.675,1.306,.286],[.675,1.306,.356]],[0,1,s]);
      F(silver,[[.656,1.294,.379],[.706,1.213,.37],[.595,.91,.365],[.453,.96,.382],[.397,1.077,.39],[.432,1.187,.395]]);
      F(steel,[[.595,.91,.365],[.706,1.213,.37],[.678,1.194,.307],[.575,.9,.291]],[1,.12,s]);
      F(graphite,[[.678,1.194,.307],[.575,.9,.291],[.586,.872,.305],[.618,1.183,.204],[.612,1.306,.187]],[1,.01,s]);
      F(panel,[[.706,1.213,.37],[.678,1.194,.307],[.675,1.306,.286],[.675,1.306,.356]],[1,0,s]);
      F(carbon,[[.343,1.311,.27],[.626,1.308,.25],[.595,.91,.284],[.224,1.051,.258]],[0,0,-s]);
      F(carbon,[[.239,1.18,.36],[.482,1.21,.402],[.372,.957,.391],[.342,.996,.381]]);
      F(pinRed,[[.104,1.24,.341],[.587,1.269,.392],[.478,1.237,.403],[.276,1.218,.387]]);
      F(pinRed,[[.384,1.197,.407],[.458,1.201,.407],[.388,1.106,.409]]);
      let emblem=vs=>F(0x222d35,vs.map(([x,y,z])=>[s>0?x:1.11-x,y,z]));
      emblem([[.516,1.186,.411],[.631,1.194,.409],[.624,1.178,.409],[.482,1.155,.411]]);
      emblem([[.624,1.188,.409],[.603,1.186,.409],[.495,1.083,.411],[.526,1.092,.411]]);
      emblem([[.505,1.092,.411],[.624,1.124,.409],[.601,1.099,.409],[.476,1.07,.411]]);
      bolt(carbon,.581,.998,.38*s,.012)
    }

    // Front hugger built across the tyre rather than a flat mudguard.
    for(let s of track){
      let slices=[];
      for(let i=0;i<=15;i++){
        let a=.864+i*1.717/15,r=.491;
        const p=(r,w,b=0)=>[front+r*cos(a+b),fy+r*sin(a+b),s*w];
        slices.push([p(r,0),p(r-.01,.072),p(r-.033,.104,i===0?.19:i===15?-.087:0)])
      }
      for(let i=1;i<slices.length;i++){
        let a=.864+(i-.5)*1.717/15;
        for(let j=0;j<2;j++)face(j?graphite:carbon,[slices[i-1][j],slices[i][j],slices[i][j+1],slices[i-1][j+1]],[cos(a),sin(a),s*.5])
      }
      face(silver,[[.933,.846,.124*s],[1.099,.89,.123*s],[1.007,.65,.134*s],[.968,.652,.136*s]],[0,0,s]);
      face(pinRed,[[1.042,.867,.129*s],[1.096,.886,.128*s],[1.034,.788,.133*s]],[0,0,s]);
      let P=h=>[front-.498*(h-fy),h,.131*s];
      let fork=(c,a,b,r1,r2=r1)=>link(c,P(a),P(b),r1,r2,0,14);
      fork(panel,.417,.621,.05,.044);
      fork(inox,.613,.917,.032);
      fork(rubber,.893,.941,.058);
      fork(graphite,.931,1.482,.049,.042);
      fork(steel,.977,.997,.0495);
      fork(steel,1.43,1.491,.05);
      fork(inox,1.491,1.506,.036);
      fork(carbon,1.503,1.524,.025);
      bolt(steel,front,fy,s*.173,.042,.031);
      bolt(ali,front,fy,s*.192,.027);
      bolt(rubber,front,fy,s*.198,.013);
      tube(rubber,[[.934,.585,.137*s],[.852,.784,.19*s],[.82,.997,.19*s],[.661,1.322,.157*s]],.011,10,6)
    }
    for(let y of [1.17,1.444])box(panel,front-.498*(y-fy),y,0,.14,.052,.35,.016,[0,0,.46]);
    finish(0);
    // Compact wedge headlight with paired, recessed lenses and LED running lights.
    formed(carbon,[[.703,1.174,1.365,.121],[.788,1.054,1.35,.159],[.921,1.008,1.275,.169],[1.01,1.042,1.171,.116],[1.055,1.061,1.141,.061]],.52);
    for(let s of track){
      let F=(c,vs,normal=[0,0,s],g=0)=>face(c,vs.map(([x,y,z])=>[x,y,z*s]),normal,g);
      F(steel,[[.707,1.329,.167],[.802,1.379,.202],[1.016,1.239,.217],[.934,1.09,.205],[.745,1.164,.186]]);
      F(silver,[[.695,1.267,.164],[.772,1.337,.222],[1.011,1.239,.219],[.861,1.14,.221],[.736,1.141,.208]]);
      F(carbon,[[.754,1.234,.225],[.891,1.233,.229],[1.013,1.232,.223],[.891,1.152,.227]]);
      finish(8);
      const lens=(c,pts,offset,light)=>F(c,pts.map(([z,y])=>[1.099-.378*z+offset,y,z]),[1,0,s*.4],light);
      lens(blackhole,[[0,1.028],[0,1.189],[.218,1.248],[.218,1.112],[.142,1.048]],0,0);
      {const firstLens=usedVertices;
lens(0x85b7ce,[[.021,1.062],[.021,1.151],[.193,1.2],[.167,1.12],[.085,1.062]],.004,.44);
      lens(led,[[.026,1.086],[.026,1.141],[.149,1.16],[.111,1.111]],.009,1.02);
      lens(led,[[.02,1.161],[.03,1.184],[.212,1.236],[.188,1.206]],.009,1.08);
    lensRange("z900",true,firstLens)}
      finish(0);
      F(graphite,[[1.017,1.248,.218],[1.099,1.189,0],[.843,1.463,0],[.827,1.445,.165]],[1,.51,s*.12]);
      F(0x142235,[[1.028,1.296,0],[.999,1.309,.168],[.827,1.495,.156],[.828,1.508,0]],[1,.65,s*.13]);
      F(carbon,[[1.017,1.248,.218],[1.017,1.112,.218],[.934,1.09,.205],[.745,1.164,.186],[.787,1.397,.17]]);
      F(panel,[[1.017,1.112,.218],[1.045,1.048,.142],[.923,1.041,.168],[.934,1.09,.205]]);
      F(carbon,[[1.045,1.048,.142],[1.099,1.028,0],[.923,1.016,0],[.923,1.041,.168]],[.3,-1,.1*s]);
      link(carbon,[.798,1.303,.17*s],[.785,1.301,.297*s],.014,.018,0,7);
      orb(amber,.786,1.303,.305*s,.023,.018,.05,null,.48,10);
    }
    box(0x233047,.816,1.442,0,.037,.11,.268,0,[0,0,.77]);
    // Gauge, handlebars, cables, brake reservoirs and mirrors.
    box(carbon,.699,1.497,0,.081,.151,.291,.019,[0,0,.584]);
    box(0x505d6b,.663,1.475,0,.009,.112,.248,0,[0,0,.584],.45);
    box(led,.648,1.494,0,.009,.013,.174,0,[0,0,.584],.72);
    for(let s of track){
      let p=[.539,1.516,.081*s];
      link(ali,[.564,1.431,.081*s],p,.032,.028,0,10);
      tube(panel,[[.549,1.516,0],p,[.52,1.536,.229*s],[.482,1.592,.351*s],[.411,1.609,.566*s]],.022,11,8);
      link(rubber,[.479,1.597,.385*s],[.403,1.61,.593*s],.028,.029,0,10);
      link(steel,[.404,1.609,.576*s],[.394,1.615,.612*s],.031,.025,0,10);
      box(carbon,.477,1.597,.389*s,.074,.074,.07,.011,[0,-.33*s,0]);
      box(0xd83c24,.453,1.63,.385*s,.029,.019,.037);
      tube(ali,[[.514,1.597,.37*s],[.586,1.596,.409*s],[.585,1.601,.479*s],[.531,1.61,.582*s]],.01,9,6);
      orb(ali,.531,1.61,.58*s,.016,.016,.016,null,0,8);
      tube(rubber,[[.486,1.61,.365*s],[.608,1.606,.294*s],[.616,1.54,.138*s],[.581,1.438,.06*s]],.01,9,6);
      chain(graphite,[[.51,1.6,.347*s],[.531,1.67,.372*s],[.549,1.789,.497*s]],.011);
      orb(carbon,.544,1.809,.53*s,.034,.059,.122,[.26*s,-.371*s,-.124],0,12);
      orb(ali,.526,1.816,.533*s,.024,.048,.104,[.26*s,-.371*s,-.124],0,12)
    }
    cyl(steel,.553,1.661,.324,.037,.052,.037,null,0,10);
    cyl(carbon,.553,1.692,.324,.04,.014,.04,null,0,10);
    finish(0)
  }

  // Kawasaki Z500, 2024. Wheelbase 1375 mm. Front +X, exhaust +Z.
  function z500(){
    const silver=0xb9bcc1, pearl=0xe5e6e9, steel=0x778492, ali=0xa8acb2, inox=0xd1d8dd,
          acid=0x8fe324, green=0x52bb23, tyre=0x191a1e, rim=0x282c35, carbon=0x191c24,
          panel=0x464c55, graphite=0x303441, rubber=0x111825, blackhole=0x050d15,
          bronze=0x977255, amber=0xff841b, led=0xeff8ff, seat=0x262832;
    const rear=-.995,front=1.045,ry=.454,fy=.435, track=[-1,1],sin=Math.sin,cos=Math.cos;
    const finish=value=>{if(typeof kind!=='undefined')kind=value};
    // Small tubing is built as a continuous bend so it looks smooth from above.
    function tube(c,pts,r,k=12,d=7,g=0){
      const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
      add(new T.TubeGeometry(path,k,r,d,false),c,0,0,0,null,g)
    }
    function shaft(c,x,y,z,r,length,k=14,g=0){cyl(c,x,y,z,r,length,r,[PI/2,0,0],g,k)}
    function bolt(c,x,y,z,r=.012,h=.009){shaft(c,x,y,z,r,h,6)}
    function shell(c,vertices,indices,glow=0){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
      geo.setIndex(indices);geo.computeVertexNormals();
      add(geo,c,0,0,0,null,glow)
    }
    function face(c,points,dir,glow=0){
      const a=V(...points[0]),b=V(...points[1]),d=V(...points[2]),ixs=[];
      const flip=b.sub(a).cross(d.sub(a)).dot(V(...dir))<0;
      for(let i=1;i<points.length-1;i++)ixs.push(0,flip?i+1:i,flip?i:i+1);
      shell(c,points,ixs,glow)
    }
    // Body station = x, lower edge, upper edge, half-width. Squared edges along the knee scallops.
    function formed(c,stations,m=.72,k=16){
      // Interpolate the tank and seat stations with monotonic cubic tangents.
      if(stations.length>=5){
        let nodes=stations,curve=[nodes[0]];
        k=Math.max(k,24);
        for(let i=0;i<nodes.length-1;i++){
          let a=nodes[i],b=nodes[i+1],A=nodes[Math.max(0,i-1)],B=nodes[Math.min(nodes.length-1,i+2)];
          let mid=a.map((p,j)=>{
            const d=b[j]-p,g=p-A[j],h=B[j]-b[j];
            const slope=(s,t)=>s*t<=0?0:2*s*t/(s+t);
            return (p+b[j])*.5+((i===0?d:slope(g,d))-(i+2===nodes.length?d:slope(d,h)))*.125
          });
          curve.push(mid,b)
        }
        stations=curve
      }
      const verts=[],inds=[];
      let pow=t=>Math.sign(t)*Math.pow(Math.abs(t),m);
      for(let i=0;i<stations.length;i++){
        const [x,y0,y1,w]=stations[i];
        for(let j=0;j<k;j++){
          const a=j*tau/k;
          verts.push([x,(y1+y0)*.5-(y1-y0)*.5*pow(cos(a)),w*pow(sin(a))]);
          if(i){
            const A=(i-1)*k+j,B=(i-1)*k+(j+1)%k;
            inds.push(A,A+k,B,B,A+k,B+k)
          }
        }
      }
      shell(c,verts,inds);
      face(c,verts.slice(0,k),[-1,0,0]);face(c,verts.slice(-k),[1,0,0]);
    }
    function disk(c,x,y,profile,segments=48){
      const g=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),segments);
      g.rotateX(PI/2); add(g,c,x,y,0)
    }
    function loop(c,x,y,z,r,t,segments=42,k=6){
      add(new T.TorusGeometry(r,t,k,segments),c,x,y,z)
    }
    const paint=0x1d212a, gunmetal=0x595d66;
    function spot(c,x,y,z,r,s=1,k=7){
      add(new T.CircleGeometry(r,k),c,x,y,z,s===1?null:euler([0,PI,0]))
    }
    // Thin five-arm cast wheels, a single front disc and a smaller rear rotor.
    function wheel(x,y,f){
      const w=f?.082:.111, lip=w*.8, R=y, s=f?-1:1, z=f?-.093:.118;
      finish(7);
      disk(tyre,x,y,[[.305,-lip],[.33,-w*.9],[.355,-w],[R-.036,-w*.86],[R-.009,-w*.52],[R,-w*.17],[R,w*.17],[R-.009,w*.52],[R-.036,w*.86],[.355,w],[.33,w*.9],[.305,lip],[.305,-lip]],48);
      for(let i=0;i<16;i++)for(let side of track){
        let a=tau*(i+side*.22)/16;
        let q=(r,t,b)=>[x+r*cos(a+t),y+r*sin(a+t),side*w*b];
        tube(0x0f1117,[q(R-.004,.11,.16),q(R-.011,.09,.52),q(R-.036,.011,.86),q(.359,-.064,.976)],.0035,6,4)
      }
      finish(5);
      disk(rim,x,y,[[.291,-lip],[.322,-lip],[.326,-lip*.8],[.317,-lip*.77],[.317,lip*.77],[.326,lip*.8],[.322,lip],[.291,lip],[.287,0],[.291,-lip]],48);
      shaft(graphite,x,y,0,.061,f?.17:.222);
      shaft(steel,x,y,0,.037,f?.283:.339);
      for(let side of track){
        loop(0x81db31,x,y,side*(lip+.005),.311,.005,46,5);
        loop(0x31333a,x,y,side*w,.353,.0024,40,4)
      }
      for(let j=0;j<5;j++){
        const a=tau*j/5-.117;
        let P=(u,v,h)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),h];
        const blade=[[.026,-.038],[.28,-.079],[.298,-.111],[.299,-.012],[.22,-.021],[.054,.027]];
        for(const side of track){
          const edge=blade.map(([u,v])=>P(u,v,side*(.041-u*.054)));
          face(graphite,edge,[0,0,side]);
          face(gunmetal,[P(.061,-.031,.039*side),P(.281,-.076,.028*side),P(.241,-.057,.031*side)],[0,0,side])
        }
        for(let t=0;t<blade.length;t++){
          let m=blade[t],n=blade[(t+1)%blade.length],s=(v,h)=>P(v[0],v[1],h*(.041-v[0]*.054));
          face(t?rim:panel,[s(m,1),s(n,1),s(n,-1),s(m,-1)],[(n[1]-m[1])*cos(a)+(n[0]-m[0])*sin(a),(n[1]-m[1])*sin(a)-(n[0]-m[0])*cos(a),0])
        }
      }
      const r=f?.23:.163,inner=r-.053;
      disk(ali,x,y,[[inner,z-.006],[r,z-.006],[r,z+.006],[inner,z+.006],[inner,z-.006]],44);
      loop(inox,x,y,z+s*.006,r-.008,.0029,34,4);
      for(let j=0;j<8;j++){
        const a=j*tau/8, p=(d,t,b)=>[x+d*cos(a+t),y+d*sin(a+t),z+s*b];
        face(steel,[p(.048,-.19,0),p(.047,.36,0),p(inner+.003,.27,0),p(inner+.004,.094,0)],[0,0,s]);
        shaft(bronze,...p(inner+.005,.167,.006),.011,.014,8);
        spot(graphite,...p(inner+.005,.167,.014),.005,s);
        for(let k=0;k<5;k++)for(let side of track)spot(0x333945,...p(r-.015-(k%2)*.017,k*.157,.0068*side),.0056,s*side)
      }
      shaft(panel,x,y,z,.061,.025);
      for(let j=0;j<6;j++)bolt(inox,x+.049*cos(tau*j/6),y+.049*sin(tau*j/6),z+s*.014,.007,.006);
      const px=x+(f?-.181:.056),py=y+(f?.088:.126),pz=z+.01*s;
      box(gunmetal,px,py,pz,.087,.156,.063,.021,[0,0,f?-.49:1.17]);
      for(let i of track){
        let u=px+(f?.016:.033)*i,v=py+(f?.034:-.017)*i;
        shaft(graphite,u,v,pz+s*.032,.034,.033,10);
        bolt(ali,u,v,pz+s*.051,.014)
      }
    }
    wheel(front,fy,true);wheel(rear,ry,false);
    // Extruded rectangular swingarm, chain, rear sprocket and offset spring.
    for(const s of track){
      const z=.142*s,end=[-.265,.571,z];
      box(graphite,-.633,.511,z,.826,.106,.071,.012,[0,0,.152]);
      box(rubber,-.644,.513,z+.036*s,.578,.034,.006,0,[0,0,.152]);
      box(steel,rear,ry,.183*s,.128,.053,.024,0,[0,0,.152]);
      bolt(inox,rear,ry,.204*s,.027,.019);
      bolt(panel,rear,ry,.216*s,.016);
      link(panel,[-.831,.539,z],[-.305,.714,z],.019,.028,0,8);
      link(panel,[-.305,.714,z],end,.029,.029,0,8)
    }
    shaft(steel,rear,ry,-.119,.147,.016,24);
    shaft(carbon,rear,ry,-.132,.116,.012,24);
    loop(bronze,rear,ry,-.128,.15,.01,32,5);
    for(let j of track)link(bronze,[rear,ry+.148*j,-.128],[-.213,.583+.063*j,-.128],.009,.009,0,6);
    for(let j=0;j<6;j++)bolt(ali,rear+.087*cos(j*tau/6),ry+.087*sin(j*tau/6),-.148,.012);
    link(ali,[-.617,.622,0],[-.171,.998,0],.036,.037,0,10);
    const coil=[];
    for(let i=0;i<=70;i++)coil.push([-.51+.288*i/70+.03*cos(i*PI/5),.712+.243*i/70-.04*cos(i*PI/5),.049*sin(i*PI/5)]);
    tube(silver,coil,.011,66,5);
    link(panel,[-.581,.481,0],[-.581,.661,0],.051,.037,0,8);
    // Parallel twin with exposed intake, radiator and 2-into-1 headers.
    finish(0);
    box(carbon,-.024,.57,0,.476,.446,.43,.065,[0,0,-.111]);
    box(graphite,.096,.836,0,.367,.408,.43,.047,[0,0,-.26]);
    box(rim,.151,1.039,0,.388,.107,.461,.028,[0,0,-.26]);
    for(let j=0;j<5;j++)box(panel,.086+.014*j,.816+.05*j,0,.381,.015,.445,0,[0,0,-.26]);
    for(let s of track){
      shaft(panel,-.036,.558,.209*s,.176,.082,24);
      shaft(rim,-.036,.558,.255*s,.151,.056,24);
      shaft(graphite,-.036,.558,.283*s,.107,.018,24);
      loop(gunmetal,-.036,.558,.294*s,.091,.004,24,4);
      shaft(panel,.149,.563,.214*s,.097,.051,16);
      shaft(carbon,.149,.563,.241*s,.073,.014);
      for(let j=0;j<8;j++)bolt(ali,-.036+.159*cos(j*tau/8),.558+.16*sin(j*tau/8),s*.255,.011,.016);
      box(steel,-.036,.558,.294*s,.102,.017,.004);
      tube(rubber,[[.399,.98,.201*s],[.236,.91,.24*s],[.155,.735,.226*s],[.201,.642,.214*s]],.019,11,6);
      finish(5);
      tube(0x9e795c,[[.266,.874,.101*s],[.395,.799,.119*s],[.46,.587,.104*s],[.417,.389,.078*s],[.29,.284,.048*s],[.037,.266,0]],.038,17,9);
      link(ali,[.293,.864,.108*s],[.349,.838,.111*s],.045,.046,0,10);
      finish(0)
    }
    box(blackhole,.477,.934,0,.097,.381,.556,.024,[0,0,-.261]);
    for(let i=0;i<14;i++)box(panel,.49+i*.006,.773+i*.023,0,.013,.009,.528,0,[0,0,-.261]);
    box(0x615d58,.008,.288,0,.509,.133,.241,.033,[0,0,-.085]);
    finish(5);
    tube(bronze,[[-.089,.277,.022],[-.219,.285,.126],[-.332,.317,.281],[-.469,.401,.32]],.043,11,8);

    // Upswept Akrapovic slip-on. Build the sleeve, clamp bands, offset bevel and hollow carbon end cap in a local axial frame.
    {
      const small=true, inlet=V(...(small?[-.426,.376,.313]:[-.401,.355,.371])), end=V(...(small?[-1.058,.75,.4]:[-1.121,.746,.449]));
      const axis=end.clone().sub(inlet), len=axis.length(), up=axis.clone().cross(V(0,0,1)).normalize(), out=up.clone().cross(axis).normalize();
      const at=(t,u=0,v=0)=>inlet.clone().addScaledVector(axis,t).addScaledVector(up,u).addScaledVector(out,v).toArray();
      const radius=t=>small?.092+t*.025:.075+t*.067;
      const section=(t,a,r=radius(t),k=.78,bias=0,cut=0)=>{
        const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),k),y=pow(sin(a));
        return at(t+cut*y,r*(1.065*y+bias),r*.91*pow(cos(a)))
      };
      function wrap(c,profile,count=24){
        let v=[],f=[];
        for(let i=0;i<profile.length;i++){
          let [t,r,k,y,b]=profile[i];
          for(let j=0;j<count;j++){
            v.push(section(t,j*tau/count,r,k,y,b));
            if(i){let a=count*(i-1)+j,e=count*(i-1)+(j+1)%count;f.push(a,e,a+count,e,e+count,a+count)}
          }
        }
        shell(c,v,f)
      }
      finish(5);
      // Stainless entry, heat-tinted welds, pressed shoulder and riveted strap.
      const heat=small?[0xb88856,0xb17767,0x94669a,0x6267aa,0x4784b3,0x7cb5cb,0xa3a7a9]:[0x846846,0xac865c,0xa18064,0x796b6d,0x777681,0x938f89,0x9c9993];
      for(let j=0;j<7;j++){
        const h=j*.016;
        wrap(heat[j],[[h,.047+j*.001,1],[h+.0163,.048+j*.001,1]],16)
      }
      wrap(0x9d9b97,[[.11,.054,1],[.133,.059,.94],[.174,radius(.174)-.008,.8],[.196,radius(.196),.78]]);
      for(const t of [.012,.084])wrap(0xc4b5a5,[[t-.004,.047+t*.065,1],[t,.051+t*.065,1],[t+.004,.047+t*.065,1]],16);
      const start=.186,stop=.801;
      // Woven carbon shell and the heat tint on the smaller bike.
      if(!small){
        finish(7);
        wrap(0x26292d,[[start],[.238],[.385],[.621],[.75],[stop]]);
        for(let k=0;k<21;k++)for(let j=-11;j<20;j++){
          let stripe=((j+Math.floor(k*.5))%4+4)%4;
          if(stripe>=2)continue;
          const point=(a,b)=>{
            const t=.238+(.509/21)*(k+a);
            return section(t,(j+b+1.343*(k+a))*tau/54,radius(t)+.0014)
          };
          face(stripe===0?0x3f4346:0x32363b,[point(0,0),point(1,0),point(1,1),point(0,1)],[0,.3,1])
        }
        finish(5)
      }else{
        const oxide=[0x78889c,0x6895ac,0x5995bd,0x5377a7,0x786b96,0x926c84,0xae8370,0xc49965,0xd0ac74,0xc8ac86,0xbfab95,0xb2aaa3,0xa5a5ab,0x9193a2,0x857593,0x666da0,0x5a83ad];
        for(let i=0;i<oxide.length;i++){
          let a=start+(stop-start)*i/oxide.length,b=start+(stop-start)*(i+1)/oxide.length;
          const first=(usedVertices*3);
          wrap(oxide[i],[[a],[b]]);
          const c=new T.Color(oxide[Math.min(oxide.length-1,i+1)]);
          for(let j=first+72;j<(usedVertices*3);j+=3){rgb[j]=c.r;rgb[j+1]=c.g;rgb[j+2]=c.b}
        }
      }
      for(let t of [.211,.776]){
        const r=radius(t);
        wrap(0x45464a,[[t-.024,r-.002],[t-.022,r+.002],[t+.022,r+.004],[t+.024,r]]);
        wrap(0xc6c6c5,[[t-.018,r+.001],[t-.016,r+.004],[t+.016,r+.006],[t+.018,r+.003]]);
        for(let j=0;j<6;j++){
          const a=tau*j/6;
          link(0x4b5059,section(t,a,r+.004),section(t,a,r+.01),.009,.008,0,8);
          link(inox,section(t,a,r+.01),section(t,a,r+.012),.005,.005,0,7)
        }
      }
      // A welded hanger supports the upper shell from the passenger footrest.
      let held=small?[-.72,.854,.267]:[-.738,.898,.295];
      link(panel,held,at(.635,.102,-.012),.021,.03,0,8);
      face(steel,[held,at(.558,.075,.023),at(.724,.089,.028)],[0,0,1]);
      const rt=radius(.8);
      finish(7);
      wrap(0x191d23,[[.794,rt],[.822,rt+.001],[.89,rt-.005,.78,.005,.016],[.954,rt-.018,.81,.045,.039],[.993,rt-.036,.865,.069,.053]]);
      // Low-contrast twill across the cap, following the slash-cut outlet.
      for(let i=0;i<10;i++){
        const curve=(j,p)=>{
          const t=(i+p)/10,a=(j+t*2.41)*tau/54;
          if(t<.48)return section(.823+.14*t,a,rt+.002-.012*t,.78,.005,.033*t);
          const b=(t-.48)/.52;
          return section(.89+.063*b,a,rt-.004-.013*b,.78+.03*b,.005+.04*b,.016+.023*b)
        };
        for(let j=-15;j<22;j++){
          if((j+i)%2)continue;
          face((j+i)%4?0x242933:0x2b3039,[curve(j,0),curve(j+1,0),curve(j+1,1),curve(j,1)],[0,1,1])
        }
      }
      const bore=small?.058:.064,off=.011/bore;
      wrap(0x3a414b,[[.992,rt-.036,.865,.069,.053],[1,rt-.046,.934,.103,.05],[1,bore+.003,1,off,.041]]);
      finish(5);
      wrap(0x97989a,[[.989,bore+.004,1,off,.041],[1.005,bore+.002,1,off,.041],[1.006,bore-.003,1,off,.041]]);
      finish(7);
      wrap(0x0a0d12,[[1.005,bore-.003,1,off,.041],[.899,bore-.003,1,off]]);
      link(blackhole,at(.893,.011),at(.899,.011),bore-.001,bore-.001,0,18);
      finish(5);
      // Black enamel badge, angular scorpion mark and italic gold lettering, all cut from polygons.
      const w=small?.324:.303,H=w*.286,base=.518;
      const decal=(x,y,z)=>{
        let t=base-(x-.5)*w/len;
        return at(t,(y-.47)*H,radius(t)*.91+.003+z)
      };
      const patch=(c,points,z=.002)=>face(c,points.map(([x,y])=>decal(x,y,z)),out.toArray());
      patch(0x191b1f,[[.011,.069],[.94,.069],[.994,.941],[.064,.941]],0);
      const ember=0xed2226,gold=0xfdd553;
      patch(ember,[[.038,.134],[.109,.139],[.215,.869],[.167,.841]]);
      patch(ember,[[.085,.823],[.142,.809],[.204,.143],[.153,.188]]);
      patch(ember,[[.164,.444],[.198,.645],[.246,.656],[.208,.479]]);
      patch(ember,[[.066,.321],[.092,.459],[.139,.478],[.115,.338]]);
      const glyphs={A:[[0,0,.4,1],[.4,1,.8,0],[.22,.39,.58,.39]],K:[[0,0,0,1],[0,.43,.73,1],[.28,.64,.75,0]],
        R:[[0,0,0,1],[0,1,.62,1],[.62,1,.7,.85],[.7,.85,.7,.58],[.7,.58,.55,.49],[.55,.49,0,.49],[.37,.49,.69,0]],
        P:[[0,0,0,1],[0,1,.61,1],[.61,1,.73,.84],[.73,.84,.73,.59],[.73,.59,.55,.42],[.55,.42,0,.42]],
        O:[[.11,1,.62,1],[.62,1,.73,.82],[.73,.82,.73,.15],[.73,.15,.61,0],[.61,0,.1,0],[.1,0,0,.14],[0,.14,0,.85],[0,.85,.11,1]],
        V:[[0,1,.37,0],[.37,0,.76,1]],I:[[0,0,0,1]],
        C:[[.69,1,.11,1],[.11,1,0,.84],[0,.84,0,.14],[0,.14,.12,0],[.12,0,.68,0],[.21,1.12,.47,1.31]]};
      let pen=.244;
      for(let ch of 'AKRAPOVIC'){
        for(let [x,y,u,v] of glyphs[ch]){
          let a=pen+(x+.23*y)*.078,b=.294+y*.415,c=pen+(u+.23*v)*.078,d=.294+v*.415;
          let A=(c-a)/.078,B=(d-b)/.415,F=.105/Math.hypot(A,B),X=F*A,Y=F*B;
          patch(gold,[[a-.078*(Y+X*.5),b+.415*(X-Y*.5)],[c+.078*(X*.5-Y),d+.415*(X+Y*.5)],[c+.078*(Y+X*.5),d+.415*(Y*.5-X)],[a+.078*(Y-X*.5),b-.415*(X+Y*.5)]])
        }
        pen+=ch==='I'?.028:.084
      }
    }
    // Black trellis with two main spars around the narrow cylinder block.
    for(let s of track){
      const a=[-.271,.572,s*.232],b=[-.341,.887,s*.231],c=[-.105,1.025,s*.233],d=[.172,1.114,s*.239],e=[.228,.88,s*.26];
      const bar=(u,v,r=.025,col=graphite)=>link(col,u,v,r,r,0,9);
      bar(a,b,.031);bar(a,c);bar(b,c);bar(c,d,.034);bar(c,e);bar(e,d);bar(d,[.551,1.321,s*.102],.035);
      bar(b,[-1.024,1.255,.122*s],.018,carbon);bar(b,[-.63,1.155,.161*s],.021);
      bar([-.629,1.156,.162*s],c,.024);
      shaft(rim,a[0],a[1],s*.23,.062,.074,14);
      bolt(steel,a[0],a[1],s*.27,.034,.013);
      bolt(inox,a[0],a[1],s*.281,.017);
      face(steel,[[-.236,.763,.256*s],[-.285,.578,.284*s],[-.456,.501,.285*s],[-.471,.568,.271*s]],[0,0,s]);
      face(carbon,[[-.298,.676,.276*s],[-.327,.587,.293*s],[-.427,.553,.289*s]],[0,0,s]);
      bar([-.419,.529,.269*s],[-.419,.529,.376*s],.019,rubber);
      bar([-.419,.53,.314*s],[-.254,.492,.321*s],.011,ali);
      bar([-.254,.492,.321*s],[-.254,.492,.374*s],.014,rubber);
      bar([-.507,1.058,.153*s],[-.718,.864,.259*s],.017,steel);
      bar([-.858,1.223,.16*s],[-.718,.864,.259*s],.018,steel);
      bar([-.718,.864,.259*s],[-.718,.864,.354*s],.017,carbon);

    }
    link(carbon,[-.263,.529,-.201],[-.457,0.04872357,-.411],.022,.015,0,9);
    box(panel,-.453,0.04671562,-.411,.075,.02,.059,0,[.089,0,0]);
    // Stepped sport seat and short tail cowl with an extended plate carrier.
    finish(5);
    formed(paint,[[-1.238,1.32,1.358,.096],[-1.113,1.226,1.38,.149],[-.861,1.143,1.353,.187],[-.535,1.021,1.133,.174],[-.233,.988,1.108,.152],[-.092,1.057,1.19,.134]],.53);
    finish(7);
    formed(seat,[[-1.151,1.339,1.373,.112],[-1.063,1.336,1.414,.145],[-.853,1.305,1.389,.174],[-.717,1.241,1.339,.171],[-.689,1.223,1.299,.15]],.62);
    formed(0x262933,[[-.733,1.196,1.318,.153],[-.629,1.126,1.25,.187],[-.486,1.069,1.178,.196],[-.323,1.075,1.164,.168],[-.193,1.096,1.204,.127],[-.133,1.151,1.233,.112]],.7);
    {const firstLens=usedVertices;box(0xf7382b,-1.231,1.327,0,.035,.049,.184,.014,[0,0,.381],.86);lensRange("z500",false,firstLens)}
    link(carbon,[-1.073,1.23,0],[-1.389,.997,0],.036,.019,0,10);
    box(carbon,-1.409,.961,0,.031,.205,.286,.013,[0,0,-.521]);
    box(ali,-1.432,.974,0,.006,.171,.249,0,[0,0,-.521]);
    shaft(carbon,-1.335,1.063,0,.011,.411);
    for(let s of track){
      orb(amber,-1.34,1.063,.222*s,.021,.015,.044,null,.43,10);
      face(graphite,[[-1.203,1.33,.134*s],[-.845,1.334,.201*s],[-.618,1.189,.199*s],[-.891,1.18,.194*s]],[0,0,s]);
      face(acid,[[-1.171,1.314,.162*s],[-.852,1.31,.207*s],[-.623,1.191,.207*s],[-.886,1.27,.208*s]],[0,0,s]);
      face(green,[[-1.188,1.304,.159*s],[-.857,1.244,.21*s],[-.616,1.182,.207*s]],[0,0,s]);
      face(panel,[[-.669,1.171,.199*s],[-.477,1.07,.201*s],[-.256,1.093,.222*s],[-.352,.926,.232*s],[-.537,1.013,.209*s]],[0,0,s]);
      face(carbon,[[-.461,1.021,.229*s],[-.264,1.063,.227*s],[-.29,.974,.243*s]],[0,0,s]);
      // 500 tail marks read upright on both sides.
      const dash=(digit,x0,y0,x1,y1)=>{
        const loc=(x,y)=>[-.809+s*(.037*(digit-1)+.023*(x-.5)),1.292+.037*(y-.5)-s*.01*(digit-1),.214*s];
        link(pearl,loc(x0,y0),loc(x1,y1),.003,.003,0,5)
      };
      for(let j=0;j<3;j++){
        dash(j,0,1,1,1);dash(j,0,0,1,0);
        if(!j){dash(j,0,1,0,.5);dash(j,0,.5,1,.5);dash(j,1,.5,1,0)}
        else{dash(j,0,0,0,1);dash(j,1,0,1,1)}
      }
    }
    // Sculpted glossy tank, angular side covers and asymmetric green ribbons.
    finish(5);
    formed(paint,[[-.211,1.123,1.172,.133],[-.153,1.101,1.24,.14],[-.017,1.073,1.356,.191],[.129,1.084,1.434,.267],[.291,1.117,1.469,.314],[.417,1.203,1.462,.268],[.517,1.267,1.401,.147],[.566,1.305,1.339,.093]],.716,22);
    cyl(gunmetal,.291,1.467,0,.085,.009,.085,null,0,18);
    cyl(ali,.291,1.473,0,.071,.006,.071,null,0,18);
    cyl(graphite,.291,1.479,0,.046,.006,.046,null,0,14);
    box(steel,.292,1.484,0,.041,.005,.011);
    for(let s of track){
      const F=(c,arr,n=[0,0,s])=>face(c,arr.map(([x,y,z])=>[x,y,s*z]),n);
      F(carbon,[[-.312,1.1,.179],[-.113,1.199,.177],[.225,1.203,.303],[-.044,.982,.253],[-.237,.995,.236]]);
      F(panel,[[-.18,1.078,.219],[.211,1.177,.293],[-.026,1.026,.259]]);
      F(green,[[-.177,1.124,.225],[.073,1.178,.277],[.191,1.156,.301],[.036,1.151,.292]]);
      F(0x343941,[[.022,1.268,.223],[.247,1.367,.328],[.445,1.358,.302],[.528,1.255,.29],[.223,1.168,.327],[.059,1.191,.275]]);
      F(0x333842,[[.109,1.306,.28],[.244,1.419,.289],[.393,1.409,.251],[.445,1.358,.302],[.247,1.367,.328]],[0,.65,s]);
      F(acid,[[.013,1.264,.23],[.26,1.362,.345],[.459,1.341,.33],[.257,1.332,.345]]);
      F(panel,[[.129,1.226,.32],[.43,1.334,.345],[.639,1.291,.331],[.565,1.257,.34],[.286,1.197,.352]]);
      F(0x282e38,[[.43,1.334,.345],[.445,1.385,.231],[.639,1.291,.331]],[0,1,s]);
      F(graphite,[[.247,1.172,.332],[.638,1.284,.315],[.637,1.192,.29],[.508,.914,.311],[.385,.978,.326]]);
      F(paint,[[.135,1.192,.323],[.588,1.237,.341],[.428,.923,.343],[.303,.988,.331]]);
      F(carbon,[[.638,1.284,.315],[.615,1.235,.253],[.546,.94,.254],[.508,.914,.311]],[1,0,s]);
      F(carbon,[[.395,.98,.325],[.508,.914,.311],[.546,.94,.254],[.354,1.112,.241]],[1,-1,s]);
      F(acid,[[.059,1.21,.318],[.645,1.286,.349],[.531,1.221,.358],[.263,1.168,.36]]);
      F(graphite,[[.645,1.286,.34],[.635,1.296,.294],[.468,1.342,.177],[.448,1.181,.24],[.397,1.088,.323]],[1,.3,s*.4]);
      F(carbon,[[.623,1.236,.318],[.479,1.029,.341],[.432,.934,.342],[.523,.916,.267],[.615,1.235,.253]],[1,.1,s*.4]);
      F(green,[[.263,1.168,.36],[.531,1.221,.358],[.372,1.168,.358],[.341,1.132,.356]]);
      F(acid,[[.53,1.216,.352],[.633,1.271,.342],[.479,1.029,.353],[.453,1.033,.355]]);
      F(acid,[[.432,.934,.352],[.484,.96,.351],[.574,1.109,.349]]);
      const Z=vs=>F(pearl,vs.map(([x,y])=>[s>0?x:.726-x,y,.36]));
      Z([[.295,1.116],[.442,1.144],[.411,1.119],[.272,1.094]]);
      Z([[.388,1.127],[.433,1.135],[.331,1.025],[.299,1.02]]);
      Z([[.309,1.036],[.442,1.061],[.417,1.039],[.29,1.014]]);
      bolt(steel,.461,.99,.342*s,.009)
    }

    // Right-side-up telescopic forks and an arched compact mudguard.
    for(let s of track){
      let arch=[];
      for(let i=0;i<14;i++){
        const a=.741+i*1.734/13,p=(r,v,b=0)=>[front+r*cos(a+b),fy+r*sin(a+b),s*v];
        arch.push([p(.476,0),p(.463,.074),p(.436,.101,i===0?.223:0)]);
        if(i)for(let j=0;j<2;j++)face(j?graphite:paint,[arch[i-1][j],arch[i][j],arch[i][j+1],arch[i-1][j+1]],[cos(a),sin(a),s*.5])
      }
      face(graphite,[[.901,.837,.109*s],[1.105,.867,.104*s],[.997,.659,.113*s],[.934,.687,.111*s]],[0,0,s]);
      face(acid,[[1.002,.836,.115*s],[1.107,.868,.11*s],[1.04,.782,.116*s]],[0,0,s]);
      let P=y=>[front-.459*(y-fy),y,.123*s];
      const post=(c,y,h,r,t=r)=>link(c,P(y),P(h),r,t,0,12);
      post(rim,.401,.536,.047,.042);
      post(graphite,.534,.891,.04,.046);
      post(rubber,.873,.915,.05);
      post(inox,.911,1.428,.031);
      post(steel,1.397,1.445,.039);
      post(ali,1.443,1.465,.029);
      bolt(steel,front,fy,.167*s,.037,.021);
      bolt(inox,front,fy,.181*s,.026);
      bolt(graphite,front,fy,.19*s,.014);
      if(s<0)tube(rubber,[[.878,.53,-.123],[.802,.781,-.159],[.743,.962,-.163],[.643,1.291,-.124]],.009,10,6)
    }
    for(let y of [1.15,1.403])box(graphite,front-.459*(y-fy),y,0,.116,.048,.328,.014,[0,0,.43]);
    // Three-element LED headlamp, lateral DRLs and dark flyscreen.
    finish(0);
    formed(carbon,[[.672,1.143,1.311,.101],[.747,1.055,1.336,.147],[.856,1.012,1.302,.175],[.922,.997,1.19,.138],[.977,1.045,1.147,.069]],.58);
    for(let s of track){
      const F=(c,vs,n=[0,0,s],g=0)=>face(c,vs.map(([x,y,z])=>[x,y,z*s]),n,g);
      F(graphite,[[.703,1.24,.151],[.77,1.344,.179],[.988,1.216,.201],[.942,1.101,.181],[.799,1.1,.18]]);
      F(paint,[[.753,1.29,.18],[.969,1.233,.205],[.866,1.124,.192],[.761,1.152,.189]]);
      F(acid,[[.753,1.287,.189],[.977,1.219,.219],[.918,1.206,.207],[.806,1.249,.194]]);
      F(panel,[[.923,1.11,.177],[.961,1.219,.205],[.998,1.179,.094],[.985,1.03,.056]]);
      const bezel=(c,pts,d,g)=>F(c,pts.map(([z,y])=>[1.052-.45*z+d,y,z]),[1,0,.44*s],g);
      finish(8);
      bezel(blackhole,[[0,1.009],[0,1.202],[.209,1.234],[.177,1.109],[.087,1.041]],0,0);
      {const firstLens=usedVertices;
bezel(0x9edaff,[[.043,1.111],[.047,1.161],[.178,1.192],[.139,1.126]],.006,.48);
      bezel(led,[[.063,1.126],[.069,1.157],[.157,1.174],[.134,1.138]],.009,1.08);
      bezel(led,[[.016,1.175],[.018,1.19],[.193,1.225],[.158,1.202]],.009,.96);
      bezel(0xa5dfff,[[0,1.037],[0,1.093],[.073,1.092],[.046,1.047]],.007,.69);
      bezel(led,[[0,1.048],[0,1.083],[.056,1.081],[.037,1.056]],.009,1.07);
    lensRange("z500",true,firstLens)}
      finish(0);
      F(paint,[[.958,1.234,.209],[1.052,1.202,0],[.804,1.44,0],[.789,1.397,.132]],[1,.67,s*.18]);
      F(0x101926,[[1.025,1.249,0],[.968,1.27,.157],[.778,1.463,.135],[.78,1.481,0]],[1,.69,s*.22]);
      F(carbon,[[.958,1.234,.209],[.972,1.109,.177],[.807,1.098,.18],[.77,1.344,.179],[.789,1.397,.132]]);
      F(graphite,[[1.052,1.009,0],[1.013,1.041,.087],[.923,1.016,.137],[.917,.997,0]],[.7,-1,s*.4]);
      link(rim,[.762,1.247,.173*s],[.786,1.256,.278*s],.014,.013,0,7);
      orb(amber,.79,1.257,.279*s,.024,.014,.044,null,.36,10);
    }
    box(graphite,.681,1.428,0,.068,.142,.264,.018,[0,0,.632]);
    box(0x547280,.649,1.406,0,.009,.113,.217,0,[0,0,.632],.28);
    box(led,.628,1.423,0,.011,.012,.151,0,[0,0,.632],.43);
    for(let s of track){
      const p=[.553,1.471,.078*s];
      link(ali,[.586,1.4,.077*s],p,.03,.026,0,8);
      tube(panel,[[.554,1.471,0],p,[.526,1.498,.207*s],[.496,1.514,.342*s],[.423,1.51,.566*s]],.02,10,7);
      link(rubber,[.49,1.515,.374*s],[.416,1.51,.581*s],.023,.026,0,10);
      link(steel,[.423,1.51,.563*s],[.412,1.51,.595*s],.029,.027,0,10);
      box(graphite,.49,1.516,.379*s,.065,.068,.066,.012,[0,-.34*s,0]);
      box(0xe83e2f,.474,1.548,.372*s,.027,.016,.02);
      tube(ali,[[.519,1.507,.364*s],[.593,1.507,.405*s],[.592,1.508,.478*s],[.541,1.501,.565*s]],.009,8,6);
      orb(ali,.541,1.501,.565*s,.015,.015,.015,null,0,8);
      tube(rubber,[[.495,1.538,.351*s],[.613,1.514,.29*s],[.657,1.459,.13*s],[.592,1.399,.053*s]],.009,9,5);
      chain(graphite,[[.528,1.522,.341*s],[.546,1.573,.378*s],[.541,1.605,.534*s]],.012);
      orb(paint,.542,1.601,.547*s,.031,.051,.103,[.19*s,-.277*s,-.13],0,14);
      orb(ali,.526,1.605,.55*s,.019,.041,.091,[.19*s,-.277*s,-.13],0,12);
    }
    cyl(steel,.554,1.569,.321,.031,.048,.031,null,0,10);
    cyl(carbon,.554,1.595,.321,.034,.011,.034,null,0,10);
    finish(0)
  }

  // 2009 A4 Avant, type 8K. The axes are longitudinal, up and transverse.
  function like(){
 const hasBox=true;
 const C=0xffffff,W=0xf9fcff,H=0xcbd2dc,D=0x22232a,B=0x121318,S=0xbfc6cd,
       P=0xe3e9ea,G=0x747e89,M=0x414952,L=0x25252a,R=0xad191d,A=0xff8c20;
 const {sin,cos,abs,pow}=Math,both=[-1,1],pc=(x,f)=>Math.sign(x)*pow(abs(x),f);
 function bend(c,points,r,N=10,K=5){
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),N,r,K,false),c,0,0,0)
 }
 function mesh(c,m,k,F,flip=false,g=0){
   const a=[],idx=[];
   for(let i=0;i<=m;i++) for(let j=0;j<k;j++){
     a.push(...F(i,j*tau/k));
     if(!i)continue;
     const u=(i-1)*k+j,v=(i-1)*k+(j+1)%k;
     if(flip)idx.push(u,v,u+k,v,v+k,u+k);else idx.push(u,u+k,v,v,u+k,v+k)
   }
   for(let t of [0,m]){
     const u=t*k;
     for(let j=1;j<k-1;j++)if((t===0)===flip)idx.push(u,u+j+1,u+j);else idx.push(u,u+j,u+j+1)
   }
   const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(a,3));b.setIndex(idx);b.computeVertexNormals();
   add(b,c,0,0,0,null,g)
 }
 // Interpolated cross-sections. In a rising section, the outer wings of the shield sweep back.
 function body(c,path,power=.79,up=false,z=0,N=24,sub=2,g=0){
   const A=path.length-1;
   mesh(c,A*sub,N,(i,a)=>{
     let q=Math.min(Math.floor(i/sub),A-1),t=i/sub-q;
     let [x,y,h,w,back=0,rise=0]=path[q].map((b,k)=>{
       let a=path[Math.max(0,q-1)][k]||0,d=path[Math.min(A,q+2)][k]||0,c=path[q+1][k]||0;
       return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
     });
     const u=pc(cos(a),power),v=pc(sin(a),power);
     return [x+(up?h*u:0)-back*v*v,y+(up?0:h*u)+rise*v*v,z+w*v]
   },!up,g)
 }
 const axis=(c,x,y,z,r,len,n=12)=>cyl(c,x,y,z,r,len,r,[PI/2,0,0],0,n);
 const loop=(c,x,y,z,r,b,k=36)=>add(new T.TorusGeometry(r,b,5,k),c,x,y,z);
  // Profile sections taken in reference-image coordinates. Remove the slope of the ground between axle centres.
 const scale=1.933/505, X=u=>(u-263)*scale-.9,Y=(v,u)=>(542-v-(u-263)*14/505)*scale;
 const pt=(u,v,z=0)=>[X(u),Y(v,u),z], edge=(c,a,r,k=14)=>bend(c,a.map(p=>pt(...p)),r,k,6);
 const strip=(c,cells,z=0,p=.72,n=28)=>body(c,cells.map(([x,a,b,w])=>[X(x),Y((a+b)/2,x),(b-a)*scale*.5,w]),p,false,z,n,3);
 function wheel(x,r,front){
   const width=front?.088:.096;
   function lathe(c,profile,k=40){
     add(new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),k).rotateX(PI/2),c,x,r,0)
   }
   kind=7;
   lathe(0x202126,[[.222,-.059],[.238,-.075],[.266,-width],[r-.044,-width*.965],[r-.018,-width*.74],[r-.002,-.031],[r,.001],[r-.002,.031],[r-.018,width*.74],[r-.044,width*.965],[.266,width],[.238,.075],[.222,.059],[.222,-.059]],48);
   for(let s of both){
     loop(0x313137,x,r,s*(width-.0003),.273,.0032,40);
     for(let i=0;i<18;i++){
       const at=(d,t,z)=>[x+d*cos(i*tau/18+t),r+d*sin(i*tau/18+t),s*z];
       bend(B,[at(r-.001,.092,.012),at(r-.014,.039,width*.67),at(r-.043,-.043,width*.96)],.0032,4,4)
     }
   }
   kind=5;
   lathe(G,[[.196,-.06],[.223,-.071],[.236,-.068],[.232,.064],[.222,.071],[.196,.06],[.196,-.06]]);
   for(let s of both)loop(P,x,r,s*.066,.219,.007);
   for(let i=0;i<5;i++){
     let q=i*tau/5+.26;
     const at=(d,t,z=0)=>[x+d*cos(q+t),r+d*sin(q+t),z];
     link(G,at(.033,0),at(.109,.096),.029,.02,0,8);
     for(let s of both){
       const ray=at(.095,.079),rim=at(.21,.182+s*.162);
       link(S,ray,rim,.021,.013,0,7);
       link(P,at(.101,.078,.019),at(.204,.182+s*.162,.012),.006,.005,0,5)
     }
   }
   axis(M,x,r,0,.063,.185);
   const z=front?.081:-.086,h=front?.157:.137;
   lathe(S,[[h-.043,z-.006],[h,z-.006],[h,z+.006],[h-.043,z+.006],[h-.043,z-.006]],32);
   for(let i=0;i<6;i++){
     let a=i*tau/6;
     link(G,[x,r,z],[x+(h-.03)*cos(a),r+(h-.03)*sin(a),z],.017,.012,0,5);
     for(let j=0;j<3;j++){
       let b=a+j*.344;axis(D,x+(h-.014)*cos(b),r+(h-.014)*sin(b),z+(front?.006:-.006),.0065,.002,5)
     }
   }
   axis(S,x,r,0,.036,.277,12);
   if(front){
    for(let i=0;i<5;i++){let a=i*tau/5;axis(P,x+.052*cos(a),r+.052*sin(a),.084,.008,.018,6)}
    loop(0x7d858e,x,r,.088,.122,.003)
   }
   for(let s of both)axis(G,x,r,s*.146,.021,.017,6);
   if(front)box(M,x-.11,r+.074,.092,.076,.106,.051,.014,[0,0,-.56])
 }
 wheel(-.9,.323,false);wheel(1.033,.323,true);
 // Arched leading mudguard and telescopic fork.
 kind=6;
 body(C,[[.687,.446,.006,.043],[.693,.49,.026,.114],[.715,.583,.047,.137],[.812,.647,.059,.142],[.973,.696,.055,.143],[1.119,.694,.052,.141],[1.27,.637,.048,.124],[1.342,.571,.023,.092],[1.353,.564,.001,.001]],.91);
 for(const s of both){
   kind=5;
   bend(S,[[.706,.488,.119*s],[.783,.6,.143*s],[.981,.654,.134*s],[1.16,.648,.12*s],[1.317,.569,.082*s]],.0065,17);
   link(P,[1.024,.356,.113*s],[.833,.9,.113*s],.024,.025,0,10);
   link(G,[1.033,.307,.113*s],[.95,.589,.113*s],.035,.037,0,12);
   link(D,[.95,.59,.113*s],[.939,.617,.113*s],.04,.038,0,9);
   axis(P,1.033,.323,.151*s,.017,.01,6)
 }
 // Transmission on the left, muffler with a curved steel heat shield to the right.
 kind=7;
 body(D,[[-1.13,.38,.01,.02],[-1.02,.38,.117,.088],[-.84,.387,.148,.096],[-.48,.354,.124,.098],[-.28,.346,.121,.095],[-.19,.342,.021,.056]],.71,false,-.148,16);
 axis(M,-.888,.376,-.229,.118,.044,22);axis(G,-.888,.376,-.249,.084,.008);
 axis(D,-.888,.376,-.255,.062,.008);
 box(D,-.398,.4,0,.41,.299,.357,.055);
 kind=5;
 strip(B,[[145,469,477,.027],[151,456,496,.078],[161,449,503,.099],[194,449,511,.107],[289,461,527,.099],[333,469,519,.081],[357,488,506,.052],[362,497,499,.022]],.217,.654);
 strip(0xafb7bc,[[139,471,473,.018],[144,461,489,.06],[157,452,501,.089],[167,449,505,.1],[176,452,504,.094]],.217);
 link(D,pt(148,475,.217),pt(132,473,.217),.043,.034);
 link(B,pt(134,473,.217),pt(130,472,.217),.03,.028);
 strip(0xb8bdc4,[[179,462,465,.009],[187,454,482,.027],[199,452,488,.033],[281,463,502,.032],[312,468,506,.031],[335,482,505,.023],[347,496,500,.01]],.313,.671,18);
 edge(0x45494b,[[231,483,.347],[266,488,.347],[297,492,.347]],.016);
 for(let [u,v] of [[205,461],[299,473]]){
   axis(0x333539,X(u),Y(v,u),.345,.015,.008,10);
   axis(S,X(u),Y(v,u),.351,.009,.005,6)
 }
 bend(0x59534b,[pt(349,497,.21),pt(380,500,.223),pt(398,485,.193),pt(393,461,.09)],.024);
 for(let s of both){
   link(M,[-.233,.365,.124*s],[-.357,.018,.163*s],.018,.018,0,8);
   box(D,-.354,.011,.162*s,.083,.022,.051);
   link(D,[-.9,.352,.149*s],[-1.055,.796,.165*s],.036,.036,0,9);
   bend(0x606870,Array.from({length:70},(_,j)=>{let t=j/69;return[-.939-.101*t+.044*cos(t*tau*7),.436+.285*t-.014*cos(t*tau*7),(.167+.044*sin(t*tau*7))*s]}),.009,72,5);
   link(P,[-.928,.397,.159*s],[-1.039,.721,.165*s],.019,.022,0,8);
   axis(P,-.95,.398,.181*s,.021,.022,6)
 }
 kind=0;
 body(D,[[-1.342,.419,.015,.101],[-1.298,.54,.032,.116],[-1.19,.69,.064,.136],[-1.064,.734,.058,.123]],.6,false,0,12);
 box(B,-1.316,.511,0,.021,.167,.216,0,[0,0,-.33]);
 box(0x33343a,-1.333,.514,0,.009,.118,.187,0,[0,0,-.33]);
  kind=7;
 strip(B,[[330,403,411,.177],[389,401,447,.241],[440,407,461,.272],[527,419,470,.286],[619,409,469,.291],[657,373,455,.279],[685,362,398,.244]],0,.498);
 strip(D,[[402,396,401,.188],[443,390,434,.268],[468,366,441,.29],[497,350,446,.301],[521,360,448,.3],[532,373,449,.293],[617,373,457,.29],[641,344,453,.284],[656,307,440,.275],[679,333,417,.273],[703,373,392,.129]],0,.534);
 kind=6;
 strip(C,[[395,426,433,.214],[420,428,446,.245],[440,433,458,.286],[510,429,460,.304],[610,439,470,.301],[646,443,465,.285],[669,409,441,.264],[701,372,389,.208]],0,.438);
 for(let s of both){
   for(let j=0;j<5;j++)edge(0x46474b,[[532,373,s*(.024+j*.052)],[574,373,s*(.024+j*.052)],[613,373,s*(.024+j*.052)],[635,356,s*(.024+j*.052)]],.0048);
   edge(0x57595d,[[474,427,.295*s],[514,417,.302*s],[526,404,.299*s],[533,383,.29*s],[564,381,.29*s],[617,381,.29*s],[638,368,.295*s]],.008);
   edge(B,[[464,435,.303*s],[497,428,.306*s],[591,436,.301*s],[637,443,.298*s],[657,428,.277*s]],.009);
   edge(P,[[427,434,.296*s],[464,438,.304*s],[509,432,.309*s],[570,438,.305*s]],.005)
 }
 // Rear shell, deep black saddle and sloping grab rail.
 kind=6;
 strip(C,[[160,369,381,.108],[172,351,396,.199],[187,320,400,.246],[209,308,405,.283],[268,315,414,.339],[324,322,421,.35],[372,327,430,.345],[405,332,443,.341],[443,340,448,.332],[458,342,446,.312],[472,348,399,.295],[485,365,383,.232],[494,369,378,.146]],0,.595,44);
 strip(0xeff0f1,[[451,343,358,.199],[473,343,371,.263],[505,346,376,.254],[532,351,376,.195],[542,359,377,.131],[546,371,375,.039]],0,.595);
 function lettering(map,size){
   const stroke=(points,r=1)=>bend(0x53606a,points.map(([x,y])=>map(x,y)),size*r,Math.max(7,points.length*2),5);
   stroke([[.01,.703],[.114,1.035],[.197,.97],[.165,.521],[.027,.009],[.164,.06],[.294,.004],[.366,.156]],1.18);
   stroke([[.292,.132],[.373,.594],[.335,.093],[.43,.149],[.586,1.062],[.491,.096]]);
   stroke([[.386,.823],[.401,.895]]);
   stroke([[.514,.248],[.69,.609],[.618,.388],[.552,.301],[.663,.073],[.844,.362],[.825,.582],[.725,.426],[.753,.149],[.95,.273]]);
 }
 for(let s of both){
  kind=5;
  edge(0xe3e4e7,[[198,347,.268*s],[236,344,.317*s],[293,348,.347*s],[372,358,.34*s],[426,369,.335*s],[447,377,.33*s]],.0056,19);
  const paint=(u,v)=>{
    const a=404+s*(u-.5)*52,b=410+(a-377)*.165-v*15;
    return pt(a,b,s*(.346-.0000023*(a-386)**2-.000008*(b-392)**2))
  };
  lettering(paint,.0047);
  for(const [j,pts] of [[0,[[0,.71],[.6,1],[.6,0]]],[1,[[0,.82],[.52,1],[.96,.68],[.03,.023],[.98,.023]]],[2,[[.96,1],[.1,1],[.07,.57],[.75,.59],[1,.29],[.76,0],[0,.05]]]]){
    bend(0x454953,pts.map(([x,y])=>paint(1.035+j*.118+x*.078,y*.421+.165)),.0029,8,4)
  }

  for(let j=0;j<3;j++){
   let u=200+j*1.3,z=(.269-j*.002)*s;
   edge(0x797f87,[[u,366+j*6,z],[u+15,370+j*6,.023*s+z],[u+33,372+j*6,.032*s+z]],.0069,6);
   edge(P,[[u+1,368+j*6,z+s*.006],[u+15,372+j*6,.026*s+z],[u+33,374+j*6,.036*s+z]],.0045,6)
  }
 }
 kind=4;
 strip(0x222225,[[211,286,288,.091],[218,271,301,.208],[235,254,310,.265],[256,248,312,.292],[303,244,320,.314],[368,244,329,.321],[385,246,331,.318],[431,259,341,.305],[465,260,360,.281],[496,258,365,.265],[514,263,362,.248],[531,280,356,.225],[543,305,347,.184],[548,331,336,.038]],0,.689,40);
 strip(0x14151a,[[224,302,304,.204],[239,304,313,.265],[328,315,327,.306],[420,333,342,.288],[454,341,356,.263],[478,354,365,.251],[519,348,359,.224],[543,339,346,.127]],0,.487);
 for(let s of both){
   edge(0x525357,[[401,309,.316*s],[401,279,.31*s],[401,261,.263*s],[401,253,.185*s],[401,249,0]],.0038,13);
   kind=5;
   edge(S,[[357,333,.29*s],[358,329,.316*s],[334,320,.348*s],[300,309,.353*s],[232,296,.306*s],[178,287,.254*s],[151,282,.192*s],[139,279,0]],.023,20);
   edge(P,[[358,326,.325*s],[335,316,.361*s],[301,305,.365*s],[231,292,.32*s],[178,283,.27*s],[150,279,.198*s]],.0085,16);
   edge(S,[[198,327,.248*s],[177,308,.25*s],[166,286,.225*s]],.023,8);
   axis(G,X(342),Y(323,342),.341*s,.013,.013,6)
 }
 // Two-part white touring case: the seam slopes forwards over the latch tray.
 if(hasBox){
 kind=7;
 strip(D,[[111,278,282,.107],[135,279,292,.212],[165,285,299,.228],[202,291,298,.211],[211,292,295,.168]],0,.49,24);
 strip(0x242529,[[54,207,211,.105],[61,197,236,.231],[78,196,269,.289],[101,197,284,.31],[159,211,299,.327],[199,221,294,.307],[209,228,285,.295],[218,235,258,.242],[224,238,247,.226]],0,.519,36);
 kind=6;
 strip(C,[[54,205,210,.144],[61,187,212,.223],[83,158,217,.304],[109,142,223,.323],[148,139,232,.341],[194,140,242,.347],[220,149,247,.334],[245,175,239,.301],[257,197,232,.251],[262,216,224,.133]],0,.537,36);
 for(let s of both){
  edge(B,[[61,209,.193*s],[81,214,.25*s],[108,221,.275*s],[161,233,.275*s],[207,244,.25*s],[220,247,.138*s]],.0085);
 }
 kind=5;
 strip(0xb4b7ba,[[52,211,213,.073],[55,206,222,.127],[62,203,222,.191],[75,212,217,.224]],0,.784,20);
 box(B,X(57),Y(229,57),0,.023,.047,.101,.009);link(S,pt(51,229),pt(54,229),.013)
 }
 kind=5;
 strip(0xc2c7cb,[[143,365,378,.089],[149,349,385,.151],[162,332,377,.21],[185,322,353,.246],[199,325,332,.214]],0,.706);
 kind=8;
 {const firstLens=usedVertices;
strip(0xb61820,[[139,368,375,.096],[145,357,382,.137],[157,336,374,.207],[172,326,355,.224],[187,325,335,.239],[191,327,330,.223]],0,.712);
 for(let s of both){
   edge(0xdf3635,[[149,374,.163*s],[159,358,.212*s],[172,338,.234*s],[186,329,.237*s]],.013,12);
   edge(0xff9892,[[153,370,.179*s],[162,356,.218*s],[178,334,.236*s]],.0038,9)
 }
    lensRange("like",false,firstLens)}
  kind=6;
  for(let s of both){
  local(X(698),Y(352,698),.34*s,s*.482,()=>{
  axis(0x49494c,0,0,-.018*s,.061,.034,28);
  axis(P,0,0,s*.001,.056,.008,28);
  axis(0xf88b0b,0,0,s*.008,.052,.008,28);
  for(let t=-2;t<=2;t++){
   let z=.012*s;
   bend(0xffad2e,[[-.033,t*.012,z],[.033,t*.012,z]],.002,3,5)
  }
  })
 }
 local(.354,-.315,0,0,()=>{
 group=group.clone().multiply(new T.Matrix4().makeRotationZ(.407));
 // Swept fairing wraps around the rider, including the inner glovebox.
 kind=6;
 body(C,[[.726,.555,.038,.188,.068],[.748,.586,.093,.281,.083],[.793,.672,.123,.324,.088],[.819,.768,.145,.354,.112],[.845,.846,.124,.374,.173],[.877,.991,.136,.398,.207],[.876,1.133,.128,.402,.203],[.838,1.236,.126,.383,.172],[.791,1.295,.129,.332,.116],[.752,1.331,.117,.231,.078],[.729,1.353,.103,.146,.038],[.72,1.367,.061,.097,.019]],.737,true,0,40,4);
 body(0xe8ebf0,[[.622,.681,.032,.147],[.633,.706,.064,.24],[.644,.76,.074,.262],[.631,.852,.102,.287],[.632,.977,.108,.296],[.664,1.109,.102,.288],[.706,1.213,.049,.192],[.712,1.242,.019,.11]],.61,true,0,24,2);
 bend(G,[[.562,.815,-.212],[.549,.944,-.214],[.571,1.043,-.21],[.546,1.054,0],[.571,1.043,.21],[.549,.944,.214],[.562,.815,.212]],.0039,28);
 box(D,.522,.956,0,.021,.044,.083,.006,[0,0,-.144]);
 link(S,[.518,.953,0],[.509,.953,0],.012,.012,0,9);
 box(B,.577,1.121,0,.059,.042,.062,.01);
 kind=5;
 for(let s of both){
   // Rubber bead, bright outer moulding and turn signal recess.
   let bead=[[.664,.608,.294*s],[.699,.675,.329*s],[.69,.733,.344*s],[.645,.833,.374*s],[.673,.991,.399*s],[.676,1.131,.405*s],[.673,1.235,.386*s],[.673,1.295,.333*s],[.678,1.331,.234*s],[.686,1.355,.152*s]];
   bend(0x77818e,bead,.0154,32,7);
   bend(P,bead.map(([x,y,z])=>[x+.005,y+.002,z+.009*s]),.0094,32,7);
   const indicator=(c,k,dx,dz,glow=0)=>{
     const cells=[[.823,.79,.005,.003,.213],[.856,.844,.014,.021,.235],[.872,.926,.025,.043,.259],[.879,1.014,.026,.052,.274],[.874,1.091,.026,.056,.286],[.866,1.145,.022,.052,.293],[.86,1.179,.016,.031,.293],[.857,1.189,.005,.006,.287]];
     mesh(c,cells.length-1,20,(j,a)=>{
       const [x,y,h,w,z]=cells[j],v=k*w*pc(sin(a),.696);
       return [x+dx+k*h*pc(cos(a),.759)-v*1.22,y,s*(z+dz+v)]
     },s<0,glow)
   };
   kind=5;indicator(0x626971,1.16,0,0);indicator(P,1.021,.009,.005);
   kind=8;indicator(0xadbec8,.917,.017,.009,.07);indicator(0xe4eff3,.816,.021,.012,.132);
   for(let j=0;j<5;j++){
    const y=.927+.042*j,x=.915+.009*sin(j*.82),z=.278+.007*j;
    link(0x778895,[x+.034,y,(z-.036)*s],[x-.032,y+.02,(z+.026)*s],.003,.003,.08,5)
   }
   orb(0xffb345,.922,1.066,.302*s,.012,.035,.017,[.18*s,-.671*s,-.147],.24,12);
   bend(0xf7ffff,[[.874,.845,.262*s],[.88,.956,.313*s],[.884,1.082,.348*s],[.882,1.145,.34*s]],.0056,10)
 }
 // Inset central grille with a cast chrome perimeter and the red oval K.
 kind=5;
 body(0xadb3ba,[[.922,.733,.011,.026],[.96,.817,.024,.05],[.99,.901,.026,.069],[1.013,1.028,.035,.083],[1.006,1.117,.038,.093],[.989,1.178,.033,.096],[.975,1.206,.021,.071],[.963,1.217,.011,.023]],.759,true,0,24,3);
 body(0x484d55,[[.941,.766,.009,.019],[.982,.834,.009,.044],[1.016,.929,.014,.061],[1.036,1.025,.014,.066],[1.038,1.056,.009,.056]],.662,true,0,16,2);
 for(let j=0;j<7;j++){
  let y=.792+j*.041,x=1.051-1.414*(1.047-y)**2,w=.026+.0064*j;
  bend(P,[[x-.01,y+.008,-w],[x+.004,y,0],[x-.01,y+.008,w]],.008,9,5)
 }
 orb(P,1.033,1.122,0,.02,.056,.071,null,0,20);
 orb(0xb61721,1.05,1.122,0,.009,.045,.061,null,.088,20);
 for(let [a,b,c,d] of [[-.017,.029,-.029,-.028],[-.023,0,.039,.026],[-.016,0,.021,-.028]]) link(W,[1.06,1.122+b,-a],[1.06,1.122+d,-c],.0058,.0053,0,6);
 lettering((u,v)=>{const z=.106+.131*u,y=1.171+.046*v+.018*u;return [1.015-.75*(y-1.17)-1.46*z*z-10*(y-1.215)**2,y,-z]},.0042);
 });
 local(-.133,-.069,0,0,()=>{
 // Black gasket between the steering column and the pearl headlight housing.
 kind=6;
 body(C,[[.714,1.298,.116,.156],[.71,1.335,.111,.135],[.703,1.355,.109,.126]],.771,true,0,20);
 kind=7;
 link(D,[.688,1.348,0],[.681,1.405,0],.112,.107,0,28);
 kind=6;
 body(C,[[.469,1.475,.019,.101],[.496,1.487,.065,.18],[.548,1.493,.109,.266],[.613,1.499,.144,.329],[.688,1.507,.158,.342],[.763,1.507,.144,.284],[.829,1.507,.111,.197],[.846,1.511,.06,.146]],.79,false,0,36,3);
 kind=5;
 body(S,[[.704,1.498,.101,.173],[.766,1.503,.152,.193],[.808,1.504,.157,.201],[.847,1.505,.149,.195],[.871,1.506,.137,.184]],.789,false,0,36);
 body(P,[[.85,1.505,.148,.195],[.866,1.505,.147,.193],[.882,1.505,.132,.177]],.789,false,0,36);
 body(0x525a62,[[.865,1.505,.136,.18],[.883,1.505,.132,.173],[.887,1.505,.123,.167]],.8,false,0,36);
 kind=8;
 {const firstLens=usedVertices;
body(0xb7c6d2,[[.885,1.505,.121,.166],[.89,1.505,.119,.164],[.895,1.505,.107,.149],[.899,1.505,.079,.116],[.903,1.505,.013,.021]],.817,false,0,36,2,.184);
 function reflector(col,w,h,t,x){
  add(new T.TorusGeometry(1,t/h,6,32).scale(w,h,h).rotateY(PI/2),col,x,1.504,0,null,.176)
 }
 reflector(0xf2f8ff,.153,.106,.006,.896);
 for(let j=-5;j<=5;j++){
  let z=j*.0261,x=.906-z*z*.394,h=.096-z*z*2.61;
  bend(j%2?0xeef7ff:0x8d9ca7,[[x-.004,1.507-h,z],[x,1.507,z],[x-.004,1.507+h,z]],.0038,5,5)
 }
 for(let j of [-1,1]){
  bend(0xf0fbff,[[.892,1.505+j*.02,-.157],[.907,1.505+j*.025,0],[.892,1.505+j*.02,.157]],.006,16);
 }
 orb(0x667581,.905,1.505,0,.012,.033,.041,null,.06,16);
 orb(0xffffff,.912,1.506,0,.009,.023,.033,null,.59,12);
    lensRange("like",true,firstLens)}
 for(let s of both){
   kind=7;link(B,[.679,1.498,.291*s],[.598,1.47,.539*s],.032,.029,0,12);
   link(D,[.678,1.501,.307*s],[.66,1.492,.361*s],.048,.042,0,10);
   for(let k=0;k<6;k++){
     let z=.382+.023*k;
     link(0x35383c,[.776-.33*z,1.532-.117*z,s*z],[.773-.33*z,1.531-.117*z,s*(z+.007)],.032,.032,0,9)
   }
   kind=5;
   link(P,[.605,1.47,.522*s],[.595,1.47,.55*s],.033,.03,0,12);
   bend(S,[[.719,1.48,.296*s],[.775,1.467,.352*s],[.758,1.459,.429*s],[.712,1.452,.535*s]],.011,11,6);
   orb(P,.711,1.452,.533*s,.017,.017,.017,null,0,8);
   // Round chrome-bar mirrors, stalks and black weather collars.
   bend(S,[[.662,1.523,.296*s],[.682,1.603,.314*s],[.675-s*.026,1.663,.369*s],[.638-s*.065,1.77,.461*s]],.011,11,7);
   link(D,[.662,1.523,.296*s],[.681,1.57,.304*s],.024,.017,0,8);
   local(-s*.069,.042+.017*s,0,0,()=>{const rot=[0,-s*.33,-.17];
   orb(S,.632,1.758,.488*s,.048,.101,.103,rot,0,20);
   orb(0x8d9aa5,.647,1.743,.494*s,.034,.08,.087,rot,0,16);
   orb(0xf7ffff,.656,1.778,.496*s,.022,.035,.074,rot,.096,18);
   orb(D,.612,1.762,.481*s,.035,.091,.095,rot,0,14);
   kind=8;orb(0x9bbed1,.596,1.765,.475*s,.022,.082,.086,rot,.1,14)})
 }
 // Instrument binnacle seen from the rider's position.
 kind=5;
 const dial=[0,0,.75];
 orb(S,.545,1.602,0,.064,.034,.139,dial,0,14);
 orb(D,.537,1.611,0,.055,.028,.126,dial,0,14);
 orb(0xf3ebd1,.531,1.618,0,.046,.023,.101,dial,0,14);
 bend(R,[[.514,1.636,0],[.529,1.646,-.052]],.004,3,4);
 });
 kind=0
}



// Small motor workshop — powder coated cabinets, perforated steel, cordless tools and hardwood.
function workbench(){
 const prior=kind,red=0xe62532,rim=0xf4383e,ox=0xa21e27,darkRed=0x781a24,handle=0x2d2c31,
       gum=0x171820,black=0x101114,slate=0x47484c,gun=0x636668,steel=0xa0a9ae,alu=0xd4dadd,
       chrome=0xf0f5f3,ivory=0xfffaf2,tan=0xd6a265,yellow=0xefa21e;
 const board=.107,deck=1.491;
 const block=(c,x,y,z,w,h,d,r=0,a=0,step=.22)=>box(c,x,y,z,w,h,d,r,a?[0,0,a]:null,0,step);
 const knob=(c,x,y,z,r,d=.008,N=10)=>cyl(c,x,y,z,r,d,r,[PI/2,0,0],0,N);
 const rod=(c,x1,y1,x2,y2,z,r,R=r,m=8)=>link(c,[x1,y1,z],[x2,y2,z],r,R,0,m);
 const ferrule=(c,x,y,z,r1,r2,h,N=12)=>cyl(c,x,y,z,r1,h,r2,null,0,N);
 function patch(c,x,y,z,pts){
   const a=pts.map(([u,v])=>new T.Vector2(u,v)),faces=T.ShapeUtils.triangulateShape(a,[]).flat();
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([u,v])=>[u,v,0]),3));g.setIndex(faces);g.computeVertexNormals();add(g,c,x,y,z);
 }
 function stroke(c,x,y,z,pts,w){
   const q=new T.BufferGeometry(),a=[],k=[];
   pts.forEach(([u,v],i)=>{
    const b=pts[i-1]||pts[i],d=pts[i+1]||pts[i],s=w/Math.max(.000001,2*Math.hypot(d[0]-b[0],d[1]-b[1]));
    const r=-(d[1]-b[1])*s,t=(d[0]-b[0])*s;
    a.push(u+r,v+t,0,u-r,v-t,0);const j=i*2;if(i)k.push(j-2,j-1,j,j,j-1,j+1)
   });
   q.setAttribute('position',new T.Float32BufferAttribute(a,3));q.setIndex(k);q.computeVertexNormals();add(q,c,x,y,z)
 }
 // Hand-lettered connected script and zig-zag underline. Height is 24 % of width.
 function brand(x,y,z,width){
   const prev=kind;kind=6;
   const s=width/82,pt=([u,v])=>[(u-40+v*.31)*s,(v-8+(u-40)*.053)*s];
   const ink=(pts,t=1.91)=>stroke(ivory,x,y,z,pts.map(pt),s*t);
   ink([[0,1],[1.7,16.4],[4,16],[4.5,5],[10,15.4],[11.4,15],[10.6,1]],2.24);
   ink([[11,1],[15,10],[14,2],[16,2.9],[20,13.9],[20.6,11.9],[18.6,2],[20.6,3.5],[23,9.8],[22.7,2],[24.1,2],[27.4,9],[27.5,2.5],[29.3,2.5],[32.1,9.9],[31.5,6.9],[33.3,7]]);
   ink([[15.4,11.5],[15.8,13.6]],2.31);
   ink([[39.1,8.2],[38.1,9.9],[35.9,9.4],[33.5,6.1],[33.4,2.8],[34.8,2],[37.2,3.3],[39.8,9.6],[39.1,2],[42,4.6],[44.9,9.1],[44.1,2],[45.5,2.1],[48,4.2],[50.3,9.5],[49.5,2],[51,3.2],[54.1,7.7],[56.2,14.4],[54,1.2]]);
   ink([[54.6,5.6],[61.5,10.2]],1.81);ink([[57.4,7.2],[60.7,2],[63.8,4.1]]);
   for(let i of [63,71])ink([[i+.3,5.1],[i+4.4,6.6],[i+6.1,8.8],[i+5,10.1],[i+2.4,9.4],[i,6.2],[i-.3,3.2],[i+1,2],[i+3.5,2.3],[i+7,5.1]],1.8);
   patch(ivory,x,y,z+.00013,[[2,-4],[28,.7],[28,-.9],[52,.7],[51.6,-1.2],[82,1.5],[66,-1.6],[66,-.5],[45,-3.7],[45,-1.8],[20,-3.76],[20,-2.3]].map(pt));
   kind=prev
 }
 kind=5;
 // Recessed toe kick and black corner extrusion.
 block(gum,0,.145,.46,4.62,.213,.777,0,0,.331);
 for(let x of [-2.142,0,2.142])for(let z of [.16,.781]){
   ferrule(black,x,.052,z,.076,.076,.104);
   ferrule(steel,x,.119,z,.061,.052,.049)
 }
 block(ox,0,.784,.496,4.731,1.179,.869,.027,0,.303);
 block(gum,0,.783,.933,4.612,1.135,.028,0,0,.438);
 for(let x of [-2.328,2.328]){
   block(handle,x,.792,.957,.079,1.235,.108,.018);
   block(slate,x+.018,.78,1.012,.01,1.134,.01)
 }
 for(let [cx,w] of [[-1.59,1.326],[0,1.802],[1.59,1.326]]){
   const rows=cx===0?[.318,.263,.172,.154,.151]:[.42,.287,.197,.154];
   let foot=.251;
   for(let i=0;i<rows.length;i++){
    let h=rows[i],y=foot+h;
    block(red,cx,foot+h/2,.963,w,h-.012,.05,0,0,.24);
    block(rim,cx,foot+.014,.991,w-.022,.012,.009);
    block(ox,cx,foot+.036,.993,w-.064,.01,.009);
    block(gum,cx,y-.047,.998,w-.048,.063,.037);
    block(handle,cx,y-.035,1.023,w-.065,.032,.046);
    block(steel,cx,y-.022,1.044,w-.085,.014,.017);
    block(chrome,cx,y-.019,1.053,w-.09,.006,.007);
    foot=y;
   }
   if(cx!==0){
     knob(black,cx+w*.42,1.199,1.002,.031);
     knob(alu,cx+w*.42,1.199,1.011,.026);
     block(slate,cx+w*.42,1.199,1.019,.006,.029,.006)
   }
 }
 brand(-1.629,.454,.991,.862);
 block(red,0,.21,.96,4.581,.063,.089);
 block(darkRed,0,1.347,.942,4.593,.072,.09);
 kind=2;
 block(0xbf8551,0,1.424,.553,4.851,.134,1.081,.019,0,.127);
 for(let j=0;j<5;j++)block([0xdfb178,0xe1b17c,0xd8a76e,0xd9a772,0xe4b47a][j],0,1.49,.135+j*.202,4.814,.011,.2,0,0,.14);
 block(tan,0,1.473,1.094,4.789,.019,.003);
 block(0x936138,0,1.384,1.094,4.788,.013,.004);
 // A perforated panel with an aligned grid of machined holes.
 kind=7;
 block(0x3a3a3b,0,2.263,.052,4.741,1.626,.11,0,0,.077);
 for(let x of [-2.344,2.344])block(ox,x,2.213,.124,.075,1.638,.079);
 const holes=[],tri=[];
 for(let i=-20;i<=20;i++)for(let j=0;j<13;j++){
   const k=holes.length/3;
   for(let a=0;a<8;a++)holes.push(i*.111+.0128*Math.cos(a*PI/4),1.568+.1141*j+.0128*Math.sin(a*PI/4),board+.0012);
   for(let a=1;a<7;a++)tri.push(k,k+a,k+a+1)
 }
 const gp=new T.BufferGeometry();
 gp.setAttribute('position',new T.Float32BufferAttribute(holes,3));gp.setIndex(tri);gp.computeVertexNormals();add(gp,0x111214,0,0,0);
 kind=5;
 block(darkRed,0,3.117,.355,4.808,.223,.66,.022,0,.267);
 block(red,0,3.131,.684,4.783,.247,.046,.014,0,.215);
 block(handle,0,2.997,.365,4.739,.042,.652);
 block(rim,0,3.245,.711,4.75,.012,.006);
 brand(-.013,3.131,.713,.946);
 for(let x of [-1.563,0,1.563]){
   ferrule(slate,x,2.969,.584,.119,.119,.036,20);
   cyl(0xffedc9,x,2.947,.584,.093,.013,.093,null,3,16);
   light(2,x,2.921,.585,[1,.831,.652],2.756,2.478,[0,-1,-.282],.427,.884,.089)
 }
 // Cordless impact driver and drill on their packs.
 function pack(x,y,z,angle=0){
  local(x,y,z,angle,()=>{
   kind=7;
   block(black,0,.055,0,.298,.11,.203,.02);
   block(slate,0,.079,.101,.292,.023,.006);
   block(gum,0,.124,0,.271,.054,.181,.012);
   block(handle,-.036,.152,0,.177,.019,.135);
   block(red,.083,.125,.091,.07,.038,.013,.005);
   block(red,-.127,.099,0,.017,.058,.133);
   block(black,0,.048,.104,.254,.071,.007);
   patch(red,-.064,.041,.109,[[-.055,-.022],[-.037,.031],[.057,.031],[.039,-.022]]);
   for(let i=0;i<4;i++)block(i<3?red:handle,.028+i*.021,.059,.111,.01,.023,.004);
   block(alu,.046,.034,.111,.048,.008,.004);
   stroke(white,-.086,.043,.112,[[-.021,-.018],[-.014,.018],[-.008,.018],[-.005,-.005],[.011,.018],[.015,.018],[.008,-.018]],.005);
   stroke(white,-.052,.043,.112,[[-.009,.01],[0,.017],[-.006,-.017]],.006);
   stroke(white,-.032,.043,.112,[[0,0],[.007,.007],[.006,.016],[-.006,.017],[-.009,.005],[.006,-.009],[.003,-.017],[-.009,-.017],[-.012,-.011],[-.01,-.006],[0,0]],.005);
  })
 }
 function tool(x,y,z,angle,impact){
  local(x,y,z,angle,()=>{
   pack(.006,0,0);
   const h=impact?.528:.597;
   kind=6;
   block(red,.004,.188,0,.208,.057,.145,.015);
   rod(red,.043,.194,-.033,h-.057,0,.071,.083,12);
   kind=7;rod(handle,.036,.232,-.016,h-.108,0,.075,.077,12);
   for(let i=0;i<4;i++)rod(gum,-.015-i*.006,.264+i*.032,.065-i*.006,.258+i*.032,.071,.006,.006,6);
   block(black,-.095,h-.131,0,.067,.066,.073,.011,.081);
   block(slate,-.066,h-.088,.064,.06,.022,.045);
   kind=6;
   rod(red,-.156,h,.128,h,0,.102,.093,20);
   rod(handle,.119,h,.158,h,0,.095,.081,16);
   rod(gum,.158,h,.167,h,0,.081,.054,16);
   block(red,-.018,h-.039,0,.236,.12,.157,.024);
   rod(red,-.133,h-.034,.098,h-.032,.078,.024,.022,10);
   brand(-.037,h+.002,.109,.182);
   for(let i=0;i<3;i++)block(gum,.066+i*.016,h+.026,.095,.009,.05,.01,0,-.168);
   for(let i=0;i<2;i++)knob(steel,-.116+i*.179,h-.053,.101,.007,.008,7);
   knob(black,.028,.192,.073,.012);
   box(0xffdfbd,-.099,.193,0,.016,.031,.061,0,null,.227);
   kind=5;
   if(impact){
    rod(steel,-.159,h,-.201,h,0,.104,.085,16);
    rod(alu,-.201,h,-.258,h,0,.085,.054,12);
    rod(black,-.258,h,-.309,h,0,.055,.043,14);
    rod(steel,-.302,h,-.315,h,0,.043,.038,14);
    rod(gum,-.315,h,-.33,h,0,.036,.036,12);
    rod(alu,-.33,h,-.379,h,0,.017,.017,6);
    rod(gun,-.379,h,-.408,h,0,.017,.008,6)
   }else{
    rod(gum,-.146,h,-.17,h,0,.105,.105,16);
    rod(steel,-.171,h,-.223,h,0,.103,.103,16);
    rod(handle,-.219,h,-.288,h,0,.106,.099,18);
    for(let i=0;i<9;i++){
     let q=(i-4)*.302;
     block(alu,-.26,h+.1*Math.sin(q),.105*Math.cos(q),.015,.006,.006)
    }
    rod(gun,-.288,h,-.31,h,0,.084,.08,16);
    rod(gum,-.307,h,-.386,h,0,.081,.073,16);
    rod(gun,-.387,h,-.411,h,0,.073,.055,16);
    rod(alu,-.411,h,-.432,h,0,.054,.047,16);
    rod(steel,-.432,h,-.651,h,0,.014,.013,9);
    for(let i=0;i<8;i++)rod(gun,-.484-i*.021,h-.012,-.496-i*.021,h+.011,.009,.0036,.0036,5)
   }
  })
 }
 kind=7;
 block(handle,-1.419,deck+.013,.658,1.73,.027,.602,.011,0,.27);
 tool(-1.622,deck+.0265,.632,.084,false);
 tool(-.848,deck+.0265,.612,-.096,true);
 // Steel screwdriver rack with six differently sized drivers.
 kind=5;
 block(slate,-1.424,2.491,.196,1.551,.066,.164);
 block(alu,-1.424,2.489,.282,1.543,.044,.016);
 for(let j=0;j<7;j++){
  let x=-2.031+j*.202,h=2.247+.011*j;
  rod(steel,x,h,x,2.546,.206,.013,.013);
  rod(gun,x,h+.024,x,h-.027,.206,.012,.006,6);
  kind=7;
  ferrule(gum,x,2.551,.206,.061,.052,.054);
  ferrule(black,x,2.658,.206,.049,.061,.174);
  kind=6;
  ferrule(red,x,2.696,.206,.055,.058,.113);
  ferrule(red,x,2.775,.206,.062,.048,.056);
  block(gum,x,2.689,.268,.038,.115,.012);
  ferrule(j<3?0xf3d7a9:steel,x,2.809,.206,.041,.042,.011)
 }
 // M12 extended-reach ratchet with chrome anvil, resting in two clips.
 local(-.239,1.706,.244,.12,()=>{
  kind=7;
  ferrule(gum,0,.091,0,.084,.071,.159);
  block(handle,0,.066,0,.177,.118,.158,.021);
  block(red,0,.126,.084,.117,.028,.012);
  ferrule(red,0,.182,0,.073,.085,.078);
  ferrule(handle,0,.343,0,.088,.073,.256);
  for(let i=0;i<5;i++)block(gum,0,.264+.032*i,.073,.091,.012,.018,0,.118);
  kind=6;
  ferrule(red,0,.537,0,.08,.092,.154);
  ferrule(red,0,.636,0,.096,.078,.053);
  brand(-.01,.55,.097,.141);
  kind=5;
  ferrule(gum,0,.683,0,.082,.07,.047);
  ferrule(steel,0,.751,0,.068,.041,.106);
  rod(steel,0,.777,0,.947,0,.047,.044,12);
  rod(chrome,0,.79,0,.944,.044,.012);
  knob(alu,0,.957,0,.074,.098,16);knob(black,0,.957,.054,.052,.024,16);
  block(steel,0,.957,.087,.049,.049,.055);
  for(let y of [.211,.737]){block(gun,0,y,-.083,.169,.049,.113);block(gum,0,y,.001,.179,.045,.164,.009)}
 });
 // Six graduated combination spanners, with ring ends and fork-shaped jaws.
 kind=5;
 for(let j=0;j<6;j++){
  let x=.165+j*.201,l=.729-j*.048,y=2.718-l,r=.077-j*.0046;
  const hook=y+l;
  knob(slate,x,hook,.161,.026,.113);
  const hoop=new T.TorusGeometry(r*.716,r*.241,5,12);
  add(hoop,alu,x,hook,.231);
  block(steel,x,y+l*.514,.231,r*.781,l-.106,.045);
  block(chrome,x-r*.297,y+l*.522,.257,.014,l-.146,.006);
  block(gun,x+r*.041,y+l*.544,.258,.018,l-.227,.005);
  rod(alu,x,y+l-.065,x,hook-r*.696,.231,.03,r*.45);
  rod(alu,x,y+.099,x,y+.025,.231,.031,r*.676);
  for(let s of [-1,1]){
    rod(alu,x,y+.039,x+r*.796*s,y+.006,.231,r*.47,r*.323);
    rod(alu,x+r*.796*s,y+.006,x+r*.841*s,y-r*.648,.231,r*.323,r*.249)
  }
 }
 // Two pairs of red dipped pliers.
 for(let j=0;j<2;j++){
  const x=1.547+j*.492,y=2.519;
  for(let s of [-1,1]){
   kind=5;
   rod(steel,x,y,x+s*.036,y+.114,.218,.049,.036);
   rod(alu,x+s*.036,y+.11,x+s*.011,y+(j?.281:.207),.218,.036,j?.009:.024);
   rod(slate,x,y,x+s*.072,y-.138,.218,.026,.031);
   kind=6;
   rod(red,x+s*.068,y-.123,x+s*.115,y-.356,.218,.045,.038);
   rod(red,x+s*.115,y-.356,x+s*.127,y-.407,.218,.038,.031);
   rod(gum,x+s*.079,y-.167,x+s*.105,y-.323,.254,.014,.012)
  }
  knob(gun,x,y,.255,.056,.025);knob(alu,x,y,.275,.038,.029);
  knob(gun,x,y-.029,.156,.021,.107)
 }
 // Chrome sockets and a compact red latched bit case.
 kind=5;
 block(ox,.491,deck+.037,.709,.935,.068,.239,.013);
 for(let j=0;j<8;j++){
   let x=.114+.104*j,r=.05-j*.0031,h=.171-j*.009;
   ferrule(steel,x,deck+.065+h/2,.705,r,r,h,10);
   ferrule(chrome,x,deck+.055+h,.705,r+.001,r+.001,.023,10);
   ferrule(black,x,deck+.067+h,.705,r*.66,r*.66,.006,6)
 }
 kind=7;
 block(black,1.625,deck+.049,.67,1.009,.091,.513,.026);
 block(red,1.625,deck+.141,.67,1.033,.147,.533,.031);
 block(gum,1.625,deck+.226,.67,1.041,.041,.544,.015);
 block(red,1.625,deck+.293,.67,1.036,.099,.531,.03);
 block(rim,1.625,deck+.349,.67,.764,.018,.394);
 brand(1.625,deck+.145,.94,.457);
 for(let s of [-1,1]){
  block(handle,1.625+s*.361,deck+.212,.941,.155,.181,.051,.01);
  block(alu,1.625+s*.361,deck+.239,.979,.106,.109,.031);
  block(steel,1.625+s*.361,deck+.253,.999,.08,.028,.011)
 }
 kind=prior
}

// Five distinct shells displayed on a single illuminated oak shelf.
function helmets(){
 const dark=0x11151a,trim=0x2e3337,chrome=0x909ba5,bronze=0xbb905a,
   navy=0x132844,red=0xd62b28,cream=0xfffbf1,black=0x0f1418,
   walnut=0x855436,oak=0xaa7149,edge=0x292929;
 const mix=(a,b,t)=>a+(b-a)*t,{sin,cos,pow,abs,max,min}=Math;
 const lathe=(c,nx,ny,pt,grad=null,rev=false)=>{
  const g=new T.BufferGeometry(),P=[],index=[];
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   const j=x+y*(nx+1);
   P.push(...pt(x/nx,y/ny));
   if(x*y)rev?index.push(j-nx-2,j-1,j,j-nx-2,j,j-nx-1):index.push(j-nx-2,j-nx-1,j,j-nx-2,j,j-1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(index);g.computeVertexNormals();
  const offset=(usedVertices*3);add(g,c,0,0,0);
  if(grad)for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   const k=offset+3*(x+y*(nx+1)),t=grad(x/nx,y/ny);
   rgb[k]=t.r;rgb[k+1]=t.g;rgb[k+2]=t.b
  }
 };
 // The doors sit slightly ahead of a shadow gap and a recessed plinth.
 kind=5;
 box(edge,0,.836,.408,4.69,1.48,.74,.018);
 box(0x181a1b,0,.057,.375,4.48,.114,.622);
 for(let i=-2;i<=2;i++){
   const x=i*.929;
   box(i%2===0?0x404345:0x45494c,x,.831,.79,.916,1.343,.062,.012);
   box(0x282926,x,1.416,.832,.381,.053,.025);
   box(0xbda37e,x,1.434,.858,.37,.017,.062);
 }
 kind=2;
 box(oak,0,1.63,.483,4.758,.145,.956,.022,null,0,.193);
 box(walnut,0,2.288,.031,4.731,1.37,.061,0,null,0,.136);
 for(let i=-11;i<=11;i++)box(0x593b2d,i*.203,2.304,.068,.012,1.271,.013);
 for(let side of [-1,1])box(walnut,side*2.33,2.301,.494,.089,1.196,.942,.009);
 box(oak,0,2.942,.486,4.754,.113,.963,.015);
 kind=5;
 box(0x383934,0,2.878,.884,4.584,.055,.14);
 box(0x56524c,0,1.717,.517,4.543,.029,.786);
 // The downlights hide behind the oak lip when viewed from above.
 for(let j=-2;j<=2;j++){
  let x=j*.904;
  cyl(0x413b38,x,2.849,.867,.09,.023,.091,null,0,14);
  cyl(0xffecc6,x,2.835,.867,.072,.01,.072,null,3,14);
  light(2,x,2.82,.899,[1,.842,.659],1.236,1.608,[0,-1,-.454],.467,.885,.081)
 }
 const specs=[
  [cream,navy,red,0x0e1825,0x758ca4,-.43],
  [0x24292f,0xc79f5c,0x57412a,0x28130a,0xce7631,-.12],
  [0xe51e21,0x941519,cream,0x0c1119,0x465564,.286],
  [0xfbf9f5,0x454a50,0xbab8b4,0x101723,0x435967,.55],
  [0xeee2c9,0x704127,0x242629,0x221911,0x776048,.007]
 ];
 function shell(id){
  const [paint,stripe,detail,low,high]=specs[id],jet=id===4;
  const profile=[
   [0,.262,.385,.312],[.048,.283,.405,.338],[.129,.307,.419,.352],
   [.238,.323,.417,.371],[.334,.335,.409,.385],[.46,.347,.396,.397],
   [.566,.346,.383,.399],[.63,.339,.366,.394],[.71,.321,.342,.373],
   [.782,.296,.315,.346],[.848,.269,.277,.310],[.907,.227,.227,.264],
   [.946,.185,.179,.212],[.975,.133,.129,.153],[.993,.076,.063,.081],[1,0,0,0]
  ];
  // A projecting jaw, swept lower rim and a rounded, slightly rearward crown.
  function point(a,t,r=0){
   let i=1;while(profile[i][0]<t&&i<profile.length-1)i++;
   const l=profile[i-1],h=profile[i],f=(t-l[0])/(h[0]-l[0]),R=k=>mix(l[k],h[k],f);
   let c=cos(a),s=sin(a),jaw=jet?0:pow(max(c,0),4)*max(0,1-t/.55),
     x=(R(1)+r)*s*(1-.111*jaw),z=c*((c>0?R(2):R(3))+r)+jaw*.015-.026*t,
     y=.708*t+(.039*(1-c)+.035*s*s)*(1-t)*(1-t);
   return [x,y,z]
  }
  function rift(t){return jet?1.103*min(1,Math.sqrt(max(0,(.638-t)/.086))):0}
  function surface(c,lo,hi,a0,a1,off,nx=20,ny=5){
   lathe(c,nx,ny,(u,v)=>{let t=mix(lo,hi,v);return point(mix(a0(t),a1(t),u),t,off)})
  }
  const curve=(color,start,end,left,right,z,nx,ny,s=1)=>surface(color,start,end,t=>(s===1?left(t):-right(t)),t=>(s===1?right(t):-left(t)),z,nx,ny);
  kind=5;
  lathe(paint,64,38,(u,v)=>{const t=1-pow(1-v,1.41);return point(mix(rift(t),tau-rift(t),u),t)});
  // Roll the rubber lower gasket under the shell.
  kind=7;
  const start=jet?1.102:0;
  lathe(dark,46,3,(u,v)=>point(mix(start,tau-start,u),-.014+v*.053,v<.25?-.021:.003));
  lathe(black,46,2,(u,v)=>point(mix(start,tau-start,u),-.014,-.09+v*.07),null,true);
  if(jet){
    lathe(0x33251c,34,14,(u,v)=>{let t=v*.72;return point(mix(rift(t),tau-rift(t),u),t,-.06)},null,true);
    for(let s of [-1,1]){
     lathe(0x513727,6,21,(u,v)=>{let t=v*.64;return point(s*(rift(t)-.019+.029*sin(u*PI)),t,-.054+.06*u)},null,s===1);
     kind=4;orb(0x382720,s*.214,.202,.019,.079,.166,.134,[.025,0,-s*.128],0,12)
    }
    kind=4;
    for(let side of [-1,1]){
      box(0x211914,side*.197,.106,.096,.031,.171,.058,.009,[0,0,-side*.24]);
      box(0x6f4530,side*.187,.055,.124,.029,.062,.008,.003,[0,0,-side*.24]);
    }
    box(0xbe4131,-.184,.045,.131,.022,.032,.008,.003,[0,0,.24]);
    kind=7;orb(0x17181a,0,.384,-.119,.266,.232,.206,null,0,12)
  }else{
    kind=5;
    // Race graphics follow the curved surface instead of floating rectangles.
    for(let s of [-1,1]){
     if(id===0||id===2){
      const cut=t=>.27+1.413*(1-t);
      curve(stripe,.237,.955,t=>cut(t),t=>cut(t)+.434,.0056,9,39,s);
      curve(detail,.237,.955,t=>cut(t)-.13,t=>cut(t)-.039,.0056,4,39,s);
      const jaw=t=>.113+(t-.074)*2.75,tail=t=>1.89+1.42*(t-.1);
      curve(stripe,.074,.309,jaw,tail,.008,29,10,s);
      curve(detail,.1,.19,t=>jaw(t)+.432,t=>tail(t)+.026,.0113,26,6,s);
      curve(paint,.231,.309,t=>.746+(t-.2)*1.92,t=>1.372+(t-.18)*3.2,.0113,19,5,s);
     }
     if(id===1){
      curve(stripe,.059,.412,t=>.063+2.23*t,t=>.11+2.43*t,.004,3,13,s);
      curve(stripe,.71,.953,t=>.756-.799*(t-.71),t=>.825-.79*(t-.71),.004,2,13,s)
     }
     // Air intake scoops and ridge on either side of the crown.
     curve(id===1?stripe:trim,.76,.938,t=>.487+(t-.76),t=>.653+(t-.76),.009,5,8,s);
     curve(black,.784,.921,t=>.513+(t-.76),t=>.627+(t-.76),.011,4,7,s);
     for(let j=0;j<2;j++){
       const t=.169+j*.048;
       curve(dark,t,t+.027,t=>.299+2.11*t,t=>.559+1.72*t,.0135,5,2,s)
     }
    }
    kind=7;
    // Separate chin vent, central catch and lower valance.
    surface(trim,.081,.255,t=>-.174-.519*t,t=>.174+.519*t,.008,10,5);
    for(let j=0;j<3;j++){
      const t=.116+j*.049;
      surface(0x0a0c0e,t,t+.027,t=>-.121-.455*t,t=>.121+.455*t,.014,8,1)
    }
    surface(0x26292e,.041,.056,()=>-1.51,()=>1.51,.006,24,1);
   }
  // Fitted eyeport, visor and two reflection bands formed in lens space.
  const screen=jet?1.117:1.516;
  function shield(u,v,g=0){
    const a=(u*2-1)*screen*(1-.051*pow(abs(2*v-1),5));
    const k=abs(2*u-1),b=jet?.315+.044*pow(max(0,1-4.9*k),2)+.109*pow(k,4):.328+.031*k+.119*pow(k,3);
    const h=.641-.063*pow(k,5),f=mix(b,h,v);
    const lift=(jet?.053:.031)*sin(PI*v)*cos((2*u-1)*1.269);
    return point(a,f,.023+lift+g)
  }
  kind=7;
  lathe(dark,40,11,(u,v)=>shield(u,1.073*v-.037));
  const under=new T.Color(low),top=new T.Color(high);
  kind=8;
  lathe(low,40,14,(u,v)=>shield(.014+.972*u,v,.004),(u,v)=>{
    const edge=.41+.24*sin(u*5.45),q=pow(max(0,1-abs(v-edge)*3.94),3),k=.047+.51*pow(v,2.5)+.15*cos(u*7.24)+.261*q;
    return under.clone().lerp(top,max(.013,k))
  });
  lathe(id===1?0xefd191:0x90abb6,23,1,(u,v)=>shield(.135+.39*u,.79+.078*u+v*(.078-.065*u),.0069));
  lathe(id===1?0xb2744b:0x4c5c70,19,1,(u,v)=>shield(.569+.267*u,.885-.119*u+v*.034,.0069));
  if(!jet){
    kind=7;box(dark,0,.232,.442,.073,.038,.023,.006,[.025,0,0]);
    kind=5;box(0xa1a7a9,0,.243,.458,.036,.008,.008);
  }
  for(let s of [-1,1]){
    const a=s*(jet?1.286:1.386),[x,y,z]=point(a,jet?.49:.534,jet?.001:.021);
    kind=5;
    const axis=[0,0,PI/2];
    for(let [r,d,c,off] of (jet?[[.025,.013,bronze,0],[.015,.005,0xd8b993,.008]]:[[.055,.015,trim,0],[.043,.016,0x51565d,.009],[.034,.01,0x14171c,.021],[.014,.008,chrome,.028]])){
      cyl(c,x+s*off,y,z,r,d,r,axis,0,16)
    }
    if(!jet){
      const b=point(s*1.192,.551,.032);
      orb(0xb7bfc6,...b,.011,.011,.011,null,0,7)
    }
  }
  // Hexagonal decal with geometric SHOEI lettering. The ink follows the dome.
  kind=7;
  const badge=(u,v,r)=>point((u-.5)*.868,.658+.166*v,r);
  for(let [s,c,r] of [[1,cream,.012],[.945,0x0d1015,.014],[.862,cream,.016]]){
    lathe(c,24,7,(u,v)=>{let h=.506-.181*abs(2*u-1);return badge(.5+(u-.5)*s,.5+(v*2-1)*h*s,r)})
  }
  const ink=0x07090d;
  function glyph(x,r,y,h){
    lathe(ink,3,3,(a,b)=>badge(x+r*a,.313+(y+h*b)*.376,.0186))
  }
  // S
  for(let y of [0,.376,.755])glyph(.124,.153,y,.245);
  glyph(.124,.055,.591,.191);glyph(.222,.055,.23,.162);
  // H
  glyph(.299,.059,0,1);glyph(.399,.059,0,1);glyph(.349,.057,.366,.271);
  // O
  glyph(.478,.056,.101,.802);glyph(.581,.055,.101,.802);glyph(.488,.14,0,.23);glyph(.488,.14,.77,.23);
  // E, I
  glyph(.656,.057,0,1);for(let y of [0,.377,.755])glyph(.71,y===.377?.068:.083,y,.245);
  glyph(.816,.062,0,1);kind=0
 }
 for(let i=0;i<5;i++){
   const x=(i-2)*.893;
   kind=7;cyl(black,x,1.752,.496,.211,.043,.219,null,0,24);
   kind=5;cyl(0x6e6457,x,1.778,.496,.197,.014,.197,null,0,24);
   // A tapered mounting post and soft cap support the crown, visible in the open helmet.
   kind=5;
   if(i===4)cyl(0x2b2b28,x,1.875,.458,.037,.201,.048,null,0,20);
   else add(new T.CylinderGeometry(.048,.037,.646,20,2),0x2b2b28,x,2.099,.458);
   cyl(0x8d6b42,x,1.807,.458,.046,.022,.048,null,0,20);
   kind=4;orb(0x1e1915,x,i===4?2:2.432,.452,.116,.079,.157,null,0,14);
   local(x,1.805,.503,specs[i][5],()=>shell(i));
 }
 kind=0
}

// Entertainment alcove. All surfaces and artwork are drawn in place.
function mediaStation(){
 const blk=0x17181f,port=0x090d12,iv=0xf7faff,soft=0xd2d7df,gray=0x858d9a,rim=0x51525a,
  deep=0x282731,copper=0xc9a570,rot=[PI/2,0,0];
 function panel(c,a,b,F,invert=false,glow=0){
  const pts=[],idx=[];
  for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
   const k=pts.length/3;pts.push(...F(i/a,j/b));
   if(i*j)idx.push(k-a-2,k-a-1,k,k,k-1,k-a-2)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(invert?idx.reverse():idx);g.computeVertexNormals();
  add(g,c,0,0,0,null,glow)
 }
 const wire=(c,pts,r=.012)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),22,r,7,false),c,0,0,0);
 const dot=(c,x,y,z,r,d=.01,g=0)=>cyl(c,x,y,z,r,d,r,rot,g,18);
 const sc=(v,t=.47)=>Math.sign(v)*Math.pow(Math.abs(v),t);
 function cushion(c,x,y,z,w,h,d,f=.44,g=.6){
  panel(c,36,16,(a,b)=>{
   let t=a*tau,v=(b-.5)*PI,cv=sc(Math.cos(v),g);
   return [x+w*cv*sc(Math.sin(t),f),y+h*sc(Math.sin(v),g),z+d*cv*sc(Math.cos(t),f)]
  })
 }
 const woodA=0x975c37,woodB=0xab7249,woodC=0x68442f;
 kind=2;
 box(woodC,0,.534,.644,3.957,.593,1.055,.028);
 for(let s of [-1,1]){
  for(let z of [.228,1.062]){
   kind=5;link(0x43342a,[s*1.763,.242,z],[s*1.818,.017,z],.051,.035);
   cyl(copper,s*1.818,.024,z,.04,.048)
  }
  kind=2;
  const x=1.234*s;
  box(woodA,x,.53,1.179,1.392,.532,.054,.013);
  kind=12;
  for(let i=-10;i<=10;i++)box(woodB,x+.0656*i,.531,1.212,.043,.504,.036,.008);
  kind=5;
  box(copper,x-s*.449,.693,1.244,.316,.018,.045,.007);
 }
 kind=2;
 box(woodB,0,.863,.676,4.048,.086,1.207,.024,null,0,.053);
 box(woodA,0,.249,.64,4,.067,1.162,.018);
 kind=4;
 box(blk,0,.524,1.179,1.043,.521,.037,.013);
 local(0,0,-.185,0,()=>{
  box(0x424248,0,.525,1.209,.981,.435,.039,.019);
 for(let i=-7;i<=7;i++)box(deep,0,.523+.026*i,1.232,.899,.009,.008);
 kind=5;
 dot(blk,.336,.542,1.252,.074,.038);
 dot(rim,.336,.542,1.275,.057);
  dot(0xffbc78,-.362,.558,1.241,.012,.012,.83);
 });
 // Walnut end stiles and a recessed plaster back.
 kind=12;
 for(let s of [-1,1]){
  box(woodC,2.012*s,1.936,.03,.365,3.879,.092);
  for(let i=0;i<4;i++)box(woodB,s*(1.868+i*.093),1.939,.099,.055,3.887,.069,.009);
 }
 kind=2;box(woodA,0,3.884,.152,4.413,.099,.366,.02);
 kind=5;
 local(.103,0,0,0,()=>{box(0x252326,0,2.471,.071,1.781,.863,.182,.023);
 box(0x55585d,0,2.404,.166,3.154,1.804,.072,.025);
 box(0x101116,0,2.404,.199,3.144,1.792,.074,.023);
 dot(0xffb974,1.397,1.531,.24,.007,.008,.67);
 kind=15;
 panel(0x888888,6,4,(u,v)=>[(u-.5)*3.07,1.555+1.723*v,.243],false,1);});
 kind=0;
// Two short adjustable brass heads light the shelf, not the screen.
 for(let s of [-1,1]){
  kind=5;
  link(0x47352a,[1.72*s,3.816,.056],[1.72*s,3.823,1.137],.021);
  cyl(0x27272b,1.72*s,3.722,1.131,.106,.218,.084,[.18,0,-.15*s]);
  cyl(0xcca879,1.704*s,3.627,1.113,.105,.039,.105,[.18,0,-.15*s]);
  cyl(0xffe8c7,1.701*s,3.596,1.109,.089,.016,.089,[.18,0,-.15*s],2);
  light(1,1.688*s,3.533,1.099,pearl,6.13,4.19,[-.182*s,-1,-.33],.776,.959,.098);
 }
 light(1,0,1.942,.29,[1,.619,.433],.45,1.79,[0,-.835,.642],.225,.821,.217);
 light(1,0,2.875,2.302,[1,.942,.877],1.825,3.76,[0,-1,-.7],.379,.824,.279);
 kind=6;
 local(-1.735,.906,.556,-.108,()=>{scaled(.732);
  kind=7;cyl(blk,0,.029,0,.302,.057,.277,null,0,40);
  // Waved side blades and a curved central spine.
  let spread=t=>.104+.062*(2*t-1)**2+.033*t**10;
  let Z=(t,u)=>(u-.5)*(.617+.052*t)-.017*Math.cos(t*PI);
  kind=8;
  panel(blk,40,30,(u,t)=>{
    let a=u*tau;
    return [(spread(t)-.029)*sc(Math.sin(a),.38),.056+1.052*t,Z(t,.5+.497*sc(Math.cos(a),.32))]
  });
  kind=7;
  box(port,0,1.108,.012,.24,.032,.619,.013);
  for(let i=0;i<17;i++)box(0x38373c,0,1.131,.017+(.034*(i-8)),.246,.026,.013,0,[0,.125,0]);
  for(let s of [-1,1]){
   function fin(u,t,th){
    return [s*(spread(t)+th+.018*(.5-u)+.029*t**5*(.5-u)),.056+t*(1.166+.105*(1-u)**2-.041*u+.024*s),Z(t,-.061+1.112*u)+.017*t*t]
   }
   kind=6;
   for(let h of [0,.023])panel(h?iv:soft,13,32,(u,t)=>fin(u,t,h),h?s>0:s<0);
   for(let end of [0,1]){
    panel(iv,1,32,(u,t)=>fin(end,t,u*.023),end?s<0:s>0);
    panel(iv,13,1,(u,t)=>fin(u,end,t*.023),end?s<0:s>0);
   }
   kind=5;
   wire(0xb9e5ff,Array.from({length:13},(_,i)=>[s*(spread(i/12)-.042),.06+i/12*1.033,Z(i/12,.992)]),.006)
  }
  kind=7;
  for(let y of [.563,.712])box(0x83888e,0,y,Z(y,1)+.004,.038,.079,.012,.006);
  for(let y of [.563,.712])box(port,0,y,Z(y,1)+.012,.023,.069,.006);
  for(let y of [.163,.241])box(0x737780,0,y,Z(y,1)+.011,.01,.046,.009);
  kind=6;
  cushion(iv,.147,.381,.082,.078,.347,.255,.39,.6);
  box(port,.158,.39,.338,.013,.414,.012,.005);
 },27);
 // DualSense on its angled charging cradle, with the two low thumb sticks.
 local(-.864,.906,.799,.054,()=>{scaled(.79);
  kind=7;
  box(blk,0,.033,0,.464,.066,.242,.027);
  box(rim,0,.094,-.022,.346,.132,.125,.047);
  cushion(blk,0,.215,0,.27,.133,.088);
  kind=6;
  cushion(iv,0,.305,.035,.18,.065,.042,.5,.51);
  box(soft,0,.297,.079,.241,.105,.026,.012);
  dot(gray,0,.156,.089,.015,.018);
  for(let s of [-1,1]){
   orb(iv,s*.245,.191,.018,.09,.199,.094,[.025,.017,s*.33]);
   orb(blk,s*.201,.336,-.016,.083,.035,.063);
   dot(blk,s*.095,.186,.096,.05,.03);dot(rim,s*.095,.186,.121,.033,.022);
   dot(deep,s*.095,.186,.14,.045,.022);
   ring(blk,s*.095,.186,.147,.041,.007);
   dot(0xb3c2cf,s*.147,.297,.102,.009,.016);
  }
  for(let j=0;j<4;j++){
   let x=.049*Math.cos(j*PI/2),y=.263+.048*Math.sin(j*PI/2);
   dot(0x87909e,.218+x,y,.111,.021,.012);dot(0xdee4eb,.218+x,y,.121,.017,.009);
   box(0x545b65,-.218+x*.758,.263+(y-.263)*.751,.116,.03,.038,.019,.006,[0,0,(j-1)*PI/2]);
  }
 },27);
 // Quest 3. Continuous soft rear strap, top webbing, facial interface and three recessed sensor windows.
 local(.956,.906,.671,-.14,()=>{scaled(.889);
  kind=1;
  panel(0xe8e4dd,42,5,(u,v)=>{
   let t=(u-.5)*PI*1.28;
   return [.34*Math.sin(t),.103+v*.136+.034*Math.cos(t),-.089-.363*Math.cos(t)]
  },true);
  panel(0xe8e4dd,42,5,(u,v)=>{
   let t=(u-.5)*PI*1.28;
   return [.354*Math.sin(t),.103+v*.136+.034*Math.cos(t),-.089-.377*Math.cos(t)]
  });
  panel(0xe8e4dd,42,1,(u,v)=>{
   let t=(u-.5)*PI*1.28;
   return [(.34+v*.014)*Math.sin(t),.239+.034*Math.cos(t),-.089-(.363+v*.014)*Math.cos(t)]
  });
  for(let s of [-1,1]){
   box(0xd3d3d4,s*.336,.17,.051,.039,.108,.32,.015);
   box(soft,s*.074,.193,-.444,.077,.092,.035,.014,[0,-s*.17,0]);
  }
  panel(0xefefed,8,36,(u,v)=>[(u-.5)*.109,.257+.215*Math.sin(v*PI*.884),-.456+.681*v],true);
  box(0xbfc1c5,0,.461,-.146,.128,.018,.065,.006,[-.102,0,0]);
  kind=7;
  cushion(0x2a292e,0,.177,.137,.349,.168,.125,.62,.65);
  kind=6;
  cushion(iv,0,.178,.243,.379,.178,.149,.63,.63);
  cushion(soft,0,.179,.295,.372,.169,.121,.64,.64);
  cushion(iv,0,.181,.306,.375,.171,.122,.635,.65);
  for(let i=-1;i<=1;i++){
   let x=.232*i;
   local(x,.182,.427-.018*Math.abs(i),.229*i,()=>{
    kind=5;cushion(0x9da4a9,0,0,0,.049,.118,.013,.528,.73);
    kind=8;cushion(port,0,0,.009,.042,.112,.014,.532,.73);
    for(let y of [-.051,.051]){
     dot(0x30343d,0,y,.023,.032,.005);
     dot(0x171728,0,y,.028,.026,.008);
     dot(0x29405a,0,y,.033,.014,.004);
     dot(0xbdd0ed,-.006,y+.005,.036,.005,.003,.76)
    }
   });
   if(i)dot(blk,i*.141,.254,.422,.008)
  }
  for(let s of [-1,1])orb(blk,s*.31,.107,.371,.019,.036,.018,[.14,.56*s,0]);
 },28);
 for(let s of [-1,1])local(s===-1?.301:1.608,.906,.792,s*.31,()=>{scaled(.889);
  kind=6;
  link(iv,[0,.061,.234],[.019*s,.119,-.07],.058,.09,0,24);
  orb(iv,0,.061,.234,.058,.059,.059);
  cyl(iv,.025*s,.123,-.079,.089,.116,.119,[.206,0,0]);
  cyl(blk,.025*s,.201,-.068,.108,.021,.105,[.206,0,0]);
  cyl(rim,-.021*s,.229,-.085,.024,.059,.032);
  cyl(blk,-.021*s,.257,-.085,.04,.016);
  for(let i of [-1,1])cyl(0x404149,s*.067,.216,-.064+i*.031,.021,.016);
  wire(0xb8b4af,[[0,.061,.25],[s*.065,.009,.308],[s*.146,.008,.287],[s*.127,.007,.15],[s*.032,.016,.231]],.006)
 },28);
 kind=0;
}

function windowDress(){
 const old=kind,gold=0xd6a358,aged=0x9a6538,axis=.111,dark=0x49382c;
 kind=5;
 link(dark,[-3.36,3.852,-2.796],[3.58,3.852,-2.796],.026,.026,0,12);
 for(let yy of [.862,3.619]) box(aged,axis,yy,-2.931,6.097,.012,.025);
 box(gold,axis,.792,-2.661,6.525,.012,.009);
 for(let side of [-1,1]){
  let X=v=>axis+v*side;
  for(let v of [3.37,3.452])link(gold,[X(v-.021),3.852,-2.796],[X(v+.021),3.852,-2.796],.045,.045,0,10);
  orb(gold,X(3.504),3.852,-2.796,.062,.049,.049,null,0,10);
  link(aged,[X(3.366),3.852,-3.353],[X(3.366),3.852,-2.796],.024,.024,0,10);
  cyl(gold,X(3.366),3.852,-3.3,.07,.097,.07,[PI/2,0,0],0,12);
  // Small brass casement lever on each sliding light
  const bar=side<0?-1.49:1.6;
  box(aged,axis+bar,1.836,-2.934,.05,.212,.047);
  for(let y of [1.751,1.921])orb(gold,axis+bar,y,-2.908,.01,.01,.006,null,0,8);
  link(gold,[axis+bar,1.871,-2.91],[axis+bar,1.871,-2.84],.022,.021,0,10);
  link(gold,[axis+bar,1.871,-2.84],[axis+bar+side*.016,1.708,-2.832],.021,.016,0,10);
  for(let i=0;i<6;i++){
   let x=X(2.901+.083*i);
   add(new T.TorusGeometry(.049,.011,6,14),gold,x,3.852,-2.796,euler([0,PI*.5,0]));
   box(aged,x,3.789,-2.796,.022,.055,.034)
  }
  // Drape sewn in one continuous panel. The folds compress at the belt and fall loose beneath it.
  kind=1;
  const geom=new T.PlaneGeometry(1,1,60,36),a=geom.attributes.position;
  for(let i=0;i<a.count;i++){
   const u=.5+side*a.getX(i),v=.5-a.getY(i),t=v-.635;
   const spread=t>0?Math.pow(t/.365,.76):Math.pow(-t/.635,1.42);
   const wave=tau*(5*u+.093*Math.sin(9*v+3*u+side)*Math.sin(PI*v)+.12*v);
   const crest=Math.sin(wave)+.128*Math.sin(wave*2+.6);
   let x=3.237-(t>0?.062:.128)*spread+(u-.5)*(.163+.252*spread)+.009*Math.sin(7*v+u*4)*Math.sin(v*PI);
   let y=3.772-v*2.895-.022*Math.sin(PI*u)**2-.019*v*crest-.012*Math.sin(v*PI)*Math.cos(3*u);
   let z=-2.797+(.032+.03*spread)*crest+.039*Math.sin(PI*v*1.63)+.037*v;
   a.setXYZ(i,X(x),y,z)
  }
  geom.computeVertexNormals();
  const hem=geom.clone(),b=hem.attributes.position;
  add(geom,0xeed6af,0,0,0);
  for(let i=0;i<b.count;i++)b.setZ(i,b.getZ(i)+.003);
  const idx=geom.index.array,trim=[];
  for(let j=0;j<36;j++)for(let k=0;k<60;k++)if(j===35||j===0||k===0||k===59){
   const off=(j*60+k)*6;trim.push(...idx.slice(off,off+6))
  }
  hem.setIndex(trim);
  // Only keep the perimeter vertices for the piping.
  const used=[...new Set(trim)],map=new Map(used.map((i,j)=>[i,j])),edge=new T.BufferGeometry();
  for(let name of ['position','normal']){
   const a=hem.attributes[name];edge.setAttribute(name,new T.Float32BufferAttribute(used.flatMap(i=>[a.getX(i),a.getY(i),a.getZ(i)]),3))
  }
  edge.setIndex(trim.map(i=>map.get(i)));add(edge,0xcaa678,0,0,0);
  const xc=X(3.237);
  kind=5;
  for(let dy of [-.036,.036,0])add(new T.TorusGeometry(1,.106,6,18).scale(.111,.066,.112),dy?gold:aged,xc,1.906+dy,-2.775,euler([PI*.5,side*.127,0]));
  kind=1;
  link(aged,[xc,1.903,-2.713],[xc-side*.032,1.697,-2.68],.01,.01,0,8);
  orb(gold,xc-side*.032,1.688,-2.68,.032,.036,.032,null,0,10);
  cyl(aged,xc-side*.032,1.593,-2.68,.043,.135,.019,null,0,12);
  kind=5
 }
 kind=old
}

  function zeno(){
    const priorG=group,priorK=kind;
    group=group.clone().multiply(new T.Matrix4().makeScale(1.061,1.061,1.061));
    const shell=0xfffcf2,edge=0xd3dae0,shade=0x89939c,carbon=0x333b45,gunmetal=0x545e67,
      gasket=0x1c232c,metal=0x707d87,obsidian=0x0d1015,lens=0x24313b;
    const pair=[-1,1];
    // Rounded horizontal cross sections for the shell and moulded bumpers.
    function hull(col,rings,shape=.62,steps=32){
      const vertices=[],faces=[],sp=t=>Math.sign(t)*Math.pow(Math.abs(t),shape);
      for(let i=0;i<rings.length;i++){
        const [y,rx,rz,z=0]=rings[i];
        for(let j=0;j<steps;j++){
          const a=j*tau/steps;
          vertices.push(rx*sp(Math.sin(a)),y,z+rz*sp(Math.cos(a)));
          if(i){
            let k=(i-1)*steps+j,l=(i-1)*steps+(j+1)%steps;
            faces.push(k,l,k+steps,l,l+steps,k+steps)
          }
        }
      }
      for(let i=1,j=(rings.length-1)*steps;i<steps-1;i++)faces.push(0,i+1,i,j,j+i,j+i+1);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.setIndex(faces);g.computeVertexNormals();add(g,col,0,0,0)
    }
    function assembly(center,q,fn){
      const saved=group;
      group=group.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(q).setPosition(...center));
      fn();group=saved
    }
    function spindle(a,b,fn){
      const v=V(...b).sub(V(...a)),d=v.length();
      assembly(a,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),()=>fn(d))
    }
    function cap(c,x,y,z,r,h,rot,g=0,k=16){cyl(c,x,y,z,r,h,r,rot,g,k)}
    function front(c,x,y,z,r,h,g=0,k=16){cap(c,x,y,z,r,h,[PI/2,0,0],g,k)}
    function flank(c,x,y,z,r,h,g=0,k=16){cap(c,x,y,z,r,h,[0,0,PI/2],g,k)}

    const aluminium=0xb6c3c8;
    // Anti-reflection coated optics with a pair of subtle reflection highlights.
    function optic(x,y,z,r){
      kind=5;front(shade,x,y,z,r,r*.35,0,18);
      kind=7;front(obsidian,x,y,z+r*.21,r*.88,r*.19,0,18);
      kind=8;front(0x28404d,x,y,z+r*.32,r*.71,r*.1,.035,18);
      orb(0x0d1823,x,y,z+r*.37,r*.54,r*.54,r*.18,null,0,12);
      orb(0xb8d6e5,x-r*.27,y+r*.24,z+r*.535,r*.17,r*.104,r*.048,null,.45,8);
    }
    // Compact charcoal plinth, recessed casters, rubber seam and upper deck.
    for(const s of pair){
      for(const z of [.246,-.246]){
        kind=7;flank(obsidian,.257*s,.083,z,.083,.088,0,24);
        kind=5;flank(gunmetal,.302*s,.083,z,.05,.012,0,20);
        flank(gasket,.309*s,.083,z,.024,.009,0,16);
        flank(metal,.315*s,.083,z,.012,.007,0,8)
      }
    }
    kind=7;
    hull(obsidian,[[.066,.266,.269],[.079,.321,.313],[.103,.341,.338],[.124,.349,.345]],.5,36);
    kind=0;
    hull(carbon,[[.101,.323,.321],[.108,.359,.352],[.127,.385,.376],[.157,.401,.39],[.183,.405,.395],[.205,.402,.393],[.216,.397,.388]],.49,40);
    kind=7;hull(obsidian,[[.209,.396,.39],[.223,.402,.395],[.273,.403,.394],[.28,.396,.389]],.49,40);
    kind=0;
    hull(carbon,[[.276,.394,.386],[.28,.404,.395],[.317,.404,.395],[.352,.396,.387],[.381,.373,.366],[.4,.339,.334],[.407,.286,.28],[.408,.17,.17]],.49,40);
    kind=8;
    box(0x10151c,0,.245,.394,.294,.061,.016,.007);
    kind=5;
    hull(gunmetal,[[.274,.399,.392],[.277,.403,.394],[.281,.404,.395]],.49,40);
    box(0x75818a,0,.347,.385,.112,.008,.006,0,null,.10);
    for(const s of pair){
      kind=8;
      box(obsidian,.401*s,.245,0,.01,.052,.158,.004);
      for(const z of [-.041,.041]){
        flank(metal,.407*s,.245,z,.016,.007);
        flank(0x13252d,.412*s,.245,z,.011,.005,0,10)
      }
      kind=5;
      for(const z of [-.228,.228]){
        cap(metal,s*.225,.404,z,.014,.01,null,0,12);
        cap(gasket,s*.225,.41,z,.006,.006,null,0,6)
      }
    }
    for(let s of pair){
      optic(s*.095,.245,.403,.021);
      kind=7;for(let j=0;j<7;j++)box(gasket,.26*s,.408,-.167+j*.039,.073,.005,.012)
    }
    kind=8;front(0x99dcee,0,.245,.405,.005,.006,.63,10);
    // Lifting column with twin longitudinal seams and a stiffened rear rail.
    kind=5;
    hull(gasket,[[.405,.151,.15],[.415,.142,.141],[.427,.121,.119],[.429,.107,.104]],.6,28);
    hull(carbon,[[.427,.098,.096],[.441,.098,.096],[.452,.095,.093],[.951,.095,.093],[.96,.094,.092]],.45,32);
    hull(gunmetal,[[.955,.096,.094],[.966,.097,.095],[.978,.096,.094]],.45,32);
    hull(carbon,[[.977,.087,.085],[1.439,.087,.085]],.45,32);
    for(let s of pair){
      box(0x171c23,.094*s,.699,.016,.005,.496,.024);
      box(gunmetal,.087*s,1.201,.016,.004,.442,.021);
      box(0x12161c,.047*s,.695,.093,.009,.487,.009);
      box(metal,.036*s,1.191,.084,.004,.419,.003);
      box(gasket,.052*s,1.191,.080,.006,.419,.008)
    }
    box(gunmetal,0,.696,-.092,.082,.508,.012,.004);
    box(gasket,0,1.2,-.085,.034,.442,.009,.004);
    hull(gasket,[[1.401,.094,.091],[1.414,.1,.099],[1.444,.11,.106]],.66,32);
    kind=7;cap(obsidian,0,1.443,0,.108,.019,null,0,28);
    for(let s of pair){
      kind=5;
      box(shade,.146*s,.421,0,.069,.034,.139,.011);
      for(let z of [-.038,.038])cap(gasket,.146*s,.439,z,.012,.005,null,0,8)
    }
    kind=0;
    hull(gunmetal,[[.437,.11,.106],[.444,.111,.107],[.449,.108,.104]],.54,32);
    hull(gunmetal,[[1.420,.107,.106],[1.427,.110,.108]],.57,32);
beginRig('zeno',{part:'body'},group);
    // Tailored shirt insert fitted to the curved front of the torso.
    const stations=[
      [1.448,.106,.096,.049],[1.466,.118,.109,.06],[1.5,.125,.12,.068],
      [1.58,.136,.13,.076],[1.68,.154,.141,.09],[1.77,.174,.145,.109],
      [1.848,.189,.141,.13],[1.89,.19,.134,.136],[1.911,.182,.126,.129],
      [1.931,.163,.114,.113],[1.944,.124,.099,.081],[1.948,.093,.084,.068]
    ];
    kind=0;hull(carbon,stations.map(([y,x,d])=>[y,x,d]),.73,48);
    const shirt=[],tri=[];
    for(let i=0;i<stations.length;i++){
      let [y,w,d,half]=stations[i];
      for(let j=0;j<=16;j++){
        let x=(j/8-1)*half,z=d*(1-Math.abs(x/w)**(2/.73))**(.73/2);
        shirt.push(x,y,z+.0036);
        if(i&&j){
          let p=i*17+j;
          tri.push(p-18,p-17,p,p-18,p,p-1)
        }
      }
    }
    const shirtGeo=new T.BufferGeometry();
    shirtGeo.setAttribute('position',new T.Float32BufferAttribute(shirt,3));
    shirtGeo.setIndex(tri);shirtGeo.computeVertexNormals();
    kind=6;add(shirtGeo,shell,0,0,0);
    // Satin trim in the seam between the graphite shell and ivory insert.
    for(let s of pair){
      kind=5;
      chain(0x828d96,stations.map(([y,w,d,half])=>[
        s*half,y,d*(1-Math.abs(half/w)**(2/.73))**(.73/2)+.0036]),.0035);
      for(const [y,z] of [[1.84,-.142],[1.811,-.143],[1.782,-.145],[1.753,-.144]]){
        kind=7;box(gasket,.048*s,y,z,.066,.009,.008)
      }
    }
    // Bow tie and two small buttons.
    kind=7;
    for(const s of pair){
      let shape=new T.Shape();
      shape.moveTo(0,0);
      shape.lineTo(s*.05,.024);
      shape.quadraticCurveTo(s*.066,.03,s*.065,.017);
      shape.lineTo(s*.065,-.018);
      shape.quadraticCurveTo(s*.064,-.028,s*.053,-.024);
      shape.lineTo(0,0);
      add(new T.ExtrudeGeometry(shape,{depth:.008,bevelSegments:2,bevelSize:.002,bevelThickness:.002,curveSegments:4}),obsidian,0,1.837,.148);
    }
    box(0x252b35,0,1.837,.16,.032,.033,.022,.005);
    for(const [y,z] of [[1.707,.149],[1.63,.142]]){
      front(obsidian,0,y,z,.011,.011);
      orb(gasket,0,y,z+.005,.009,.009,.003,null,0,10)
    }
    // The four letters are individually drawn so no fonts or textures are required.
    kind=0;
    const stroke=pts=>{
      for(let j=1;j<pts.length;j++){
        const [u,v]=pts[j-1],[x,y]=pts[j];
        box(gasket,(u+x)*.0005,1.77+(v+y)*.0005,.150,Math.hypot(u-x,v-y)*.001+.0017,.003,.003,0,[0,0,Math.atan2(y-v,x-u)])
      }
    };
    stroke([[-44,10],[-28,10],[-44,-10],[-28,-10]]);
    stroke([[-6,10],[-20,10],[-20,-10],[-6,-10]]);stroke([[-20,0],[-9,0]]);
    stroke([[3,-10],[3,10],[19,-10],[19,10]]);
    add(new T.TorusGeometry(.0098,.00165,6,18),gasket,.036,1.77,.15);
    kind=7;
    cap(obsidian,0,1.97,0,.075,.056,null,0,24);
    kind=5;
    cap(gunmetal,0,1.988,0,.073,.011,null,0,24);
    cap(shade,0,1.995,0,.062,.013,null,0,24);
    kind=7;cap(gasket,0,2.022,0,.067,.042,null,0,24);
endRig();beginRig('zeno',{part:'head'},group);
    // A small pitch and roll adjustment points the stereo sensors up towards the visitor.
    assembly([0,2.184,0],euler([-.114,.05,-.061]),()=>{
    group=group.clone().multiply(new T.Matrix4().makeScale(1.206,1.206,1.14)).multiply(new T.Matrix4().makeTranslation(0,-2.141,0));
    assembly([0,2.141,0],euler([PI/2,0,0]),()=>{
      kind=0;
      hull(gasket,[[-.126,.07,.073],[-.124,.093,.091],[-.116,.11,.109],[-.1,.125,.124],[-.073,.137,.135],[-.04,.14,.139],[.053,.14,.139],[.087,.135,.134],[.102,.126,.125],[.11,.115,.114],[.113,.091,.09]],.57,40);
      kind=7;
      hull(obsidian,[[.096,.129,.128],[.107,.127,.126],[.115,.12,.119],[.117,.11,.109]],.58,40);
      kind=6;
      hull(shell,[[.115,.111,.11],[.118,.109,.108],[.121,.103,.102],[.124,.091,.09],[.126,.072,.07],[.127,.046,.046]],.64,40)
    });
    for(let s of pair){
      kind=8;
      orb(0x101722,.046*s,2.14,.128,.013,.024,.0045,null,0,20);
      orb(0x526476,.046*s,2.148,.132,.01,.008,.001,null,.067,10);
      orb(0xdbe4ea,.046*s-.003,2.151,.133,.003,.003,.001,null,.54,8);
      kind=5;
      flank(metal,s*.14,2.139,0,.045,.008,0,24);
      flank(gasket,s*.146,2.139,0,.04,.009,0,24);
      flank(shade,s*.151,2.139,0,.022,.004,0,18);
      for(let i=0;i<3;i++)box(obsidian,s*.138,2.094+i*.044,.05,.008,.023,.006)
    }
    kind=7;
    box(gasket,0,2.256,.103,.119,.026,.032,.009);
    optic(0,2.256,.119,.0115);
    for(const s of pair)front(0x49535a,s*.04,2.256,.119,.0048,.003,0,10);
    for(let i=0;i<4;i++)box(obsidian,0,2.107+i*.024,-.126,.109,.008,.007);
    });
endRig();beginRig('zeno',{part:'body'},group);
    for(let s of pair){
      kind=0;
      flank(carbon,.238*s,1.852,0,.085,.188,0,28);
      kind=5;flank(gunmetal,.212*s,1.852,0,.086,.015,0,28);
      kind=7;flank(obsidian,.32*s,1.852,0,.084,.043,0,28);
      kind=5;flank(metal,.342*s,1.852,0,.078,.012,0,28);
      flank(shade,.296*s,1.852,0,.086,.008,0,28);
      for(let i=-1;i<=1;i++){
        kind=7;box(obsidian,.261*s,1.852+.024*i,.082-.004*i*i,.041,.008,.008)
      }
    }

endRig();
    // The visitor-facing arm bends upward, leaving the face clear.
    for(let s of pair){
      const raised=s===1;
      const shoulder=[s*.397,1.852,0];
      const elbow=raised?[.626,1.471,.051]:[-.488,1.417,-.024];
      const wrist=raised?[.813,1.859,.258]:[-.452,1.152,.376];
      const tip=raised?[.775,2.12,.359]:[-.365,.967,.57];
beginRig('zeno',{part:'body'},group);
      kind=6;orb(shell,...shoulder,.092,.1,.104,null,0,20);
      flank(edge,.48*s,1.852,0,.058,.023,0,24);
      flank(shell,.491*s,1.852,0,.053,.013,0,24);
      kind=5;flank(shade,.497*s,1.852,0,.017,.003,0,12);
      for(let i=0;i<3;i++){
        const t=PI*2*i/3;flank(gunmetal,.497*s,1.852+.036*Math.cos(t),.036*Math.sin(t),.004,.003,0,6)
      }
endRig();beginRig('zeno',{part:'upper',s,shoulder,elbow,wrist},group);
      spindle(shoulder,elbow,d=>{
        kind=7;cap(gasket,0,.167,0,.071,.106,null,0,18);
        kind=6;
        hull(shell,[[.051,.08,.084],[.085,.085,.089],[.122,.081,.087],[.152,.074,.078],[.157,.072,.074]],.88,24);
        kind=5;cap(metal,0,.175,0,.072,.009,null,0,20);
        kind=6;
        hull(shell,[[.191,.071,.073],[.204,.075,.081],[.252,.076,.08],[d-.069,.067,.073],[d-.045,.064,.069]],.89,24);
      });
      const [x,y,z]=elbow;
      kind=7;orb(gasket,x,y,z,.081,.086,.086,null,0,18);
      kind=6;flank(edge,x+.051*s,y,z,.076,.061,0,22);
      flank(shell,x+.083*s,y,z,.071,.014,0,22);
      kind=5;flank(shade,x+.091*s,y,z,.033,.008,0,20);
      kind=7;flank(gasket,x+.096*s,y,z,.025,.006);
endRig();beginRig('zeno',{part:'fore',s,shoulder,elbow,wrist},group);
      spindle(elbow,wrist,d=>{
        kind=7;cap(gasket,0,.094,0,.065,.108,null,0,20);
        kind=6;
        hull(shell,[[.068,.064,.066],[.08,.075,.079],[.118,.078,.081],[.22,.074,.075],[d-.124,.061,.069],[d-.098,.058,.062]],.9,24);
        kind=5;cap(shade,0,d-.095,0,.059,.01,null,0,20);
        cap(gunmetal,0,.091,0,.078,.0065,null,0,24);
        kind=7;cap(obsidian,0,d-.091,0,.057,.018,null,0,20);
        kind=5;cap(gunmetal,0,d-.064,0,.053,.044,null,0,18);
        kind=7;cap(gasket,0,d-.026,0,.05,.059,null,0,18)
      });
      kind=7;orb(obsidian,...wrist,.06,.06,.06,null,0,16);
endRig();beginRig('zeno',{part:'hand',s,shoulder,elbow,wrist},group);
      spindle(wrist,tip,d=>{
        if(!raised)group=group.clone().multiply(new T.Matrix4().makeRotationY(-.596));
        kind=5;cap(gunmetal,0,.043,0,.056,.034,null,0,18);
        kind=7;
        box(carbon,0,.083,0,.156,.085,.099,.023);
        box(obsidian,0,.132,0,.149,.023,.084,.009);
        const palm=openRig.frame;
        for(let j of pair){
          endRig();
          const hinge=palm.clone().invert().multiply(group).multiply(new T.Matrix4().makeTranslation(.043*j,.132,0));
          beginRig('zeno',{part:'hand',s,shoulder,elbow,wrist,j,hinge,back:hinge.clone().invert()},palm);
          kind=5;
          link(metal,[.043*j,.132,0],[.074*j,.171,0],.019,.018,0,12);
          link(shade,[.025*j,.132,0],[.051*j,.172,0],.009,.008,0,8);
          kind=7;
          box(gasket,.072*j,.188,0,.038,.067,.062,.009);
          box(obsidian,.066*j,d-.041,0,.034,.091,.057,.009,[0,0,j*.194]);
          box(metal,.046*j,d-.031,0,.01,.06,.047,0,[0,0,j*.194]);
          for(let i=1;i<=4;i++)box(gasket,(.035+i*.0025)*j,d-.012*i,0,.006,.006,.041);
          kind=5;front(metal,.071*j,.181,.031,.012,.006,0,10)
        }
        endRig();beginRig('zeno',{part:'hand',s,shoulder,elbow,wrist},palm);
        optic(0,.084,.053,.026)
      })
      endRig();
    }
    group=priorG;kind=priorK;
  }

function equipment(){
  // CT gantry with a genuine central bore, illuminated rim and sliding bed
  local(1.413,0,-1.684,.572,()=>{
    box(slate,0,.1,0,1.63,.185,.98,.071);
    box(porcelain,0,.34,0,1.79,.49,.92,.132);
    const cy=1.17, profile=[
      [.68,-.46],[.585,-.39],[.57,-.23],[.57,.23],[.585,.39],[.67,.48],[.82,.495],[.985,.458],
      [1.049,.393],[1.082,.297],[1.082,-.297],[1.049,-.393],[.987,-.46],[.68,-.46]];
    let g=new T.LatheGeometry(profile.reverse().map(k=>new T.Vector2(...k)),64);
    g.rotateX(PI/2);add(g,porcelain,0,cy,0);
    ring(0x2c647a,0,cy,.464,.677,.066);
    ring(foam,0,cy,.516,.668,.022,null,.12);
    ring(0xc1cddb,0,cy,.472,.939,.017);
    ring(0x64738a,0,cy,-.42,.642,.052);
    box(0x26516c,0,2.033,.468,.398,.125,.06,.02);
    box(0xa3ffea,-.017,2.039,.501,.25,.042,.009,0,null,1);
    for(let s of [-1,1]){
      box(ink,s*.834,1.24,.482,.163,.333,.045,.017);
      box(0x65cec8,s*.834,1.295,.51,.114,.112,.018,0,null,.7);
      for(let i=0;i<3;i++)orb(i===1?sun:porcelain,s*.834+(i-1)*.045,1.147,.51,.017);
    }
    
    // Flush service joints, rear moulding and four captive fasteners.
    kind=6;
    ring(0xb8c9d1,0,cy,.461,.807,.008);
    ring(0x93acb5,0,cy,-.46,.713,.025);
    for(const s of [-1,1]){
     for(let i=0;i<4;i++){
      const a=(.24+i*.175)*PI;
      cyl(0x95aab8,s*.868*Math.sin(a),cy+.868*Math.cos(a),.464,.013,.009,.013,[PI/2,0,0],0,10)
     }
     for(let i=0;i<9;i++)box(0x5f7f8d,s*.786,.546+i*.021,.464,.098,.008,.009);
     box(0xc0d1d6,s*.594,.143,.504,.201,.105,.036,.014);
     box(0x687882,s*.594,.054,.515,.188,.079,.021,.008);
     for(let i=0;i<3;i++)box(i===0?0x42a29b:0xaccbd3,s*.834,1.324-i*.021,.522,.075-.015*i,.007,.004,0,null,.63);
     box(0x193749,s*.834,1.169,.518,.112,.042,.008,.003);
     for(let i=-1;i<=1;i++)box(i?0x7698ae:0x94dbc9,s*.834+.031*i,1.17,.525,.021,.013,.005,0,null,.61)
    }
    for(let i=-6;i<=6;i++)box(0x43706d,.019*i,2.038,.508,.009,.017+.009*Math.cos(.55*i),.005,0,null,.19);
    kind=0;
    box(0x546d86,0,.078,1.38,.609,.156,1.42,.064);
    box(porcelain,0,.422,1.38,.532,.642,1.285,.072);
    box(0x95b4c6,0,.669,1.3,.62,.098,1.73,.025);
    
    // Fixed telescoping ways and a sliding tabletop.
    for(let s of [-1,1]){
      box(0x728990,.244*s,.708,1.305,.051,.037,1.288,.008);
      box(0x4a777a,.266*s,.408,1.35,.011,.023,1.055,.004);
      box(0xe0e8ec,.265*s,.293,1.35,.021,.141,.821,.007);
    }
    group=group.clone().multiply(new T.Matrix4().makeTranslation(0,.052,0));beginRig('bed',{},group);
    box(white,0,.728,1.14,.721,.118,2.31,.054);
    box(0x54908b,0,.807,1.117,.63,.079,2.215,.035);
    
    box(0xe9fcff,0,.893,.362,.535,.099,.36,.044);
    for(const s of [-1,1]){
     box(0xb3cacf,s*.205,.724,2.293,.113,.044,.011,.005);
     for(let i=0;i<20;i++)box(0x6e8b99,s*.361,.723,.188+i*.101,.004,i%5===0?.028:.013,.007);
     box(0xa0c9ca,s*.314,.813,1.204,.005,.008,1.836);
    }
    box(0xb9c4cd,0,.722,2.296,.229,.051,.012,.005);
    box(0x546c7b,0,.72,2.304,.183,.032,.009,.003);
    endRig();
  },2);
  // Paired manipulation stations, with the sensing hardware on the end effectors.
  local(11.753,0,-.984,-.139,()=>{
    const wasKind=kind,polymer=0x253040,alu=0xafbac7,rubber=0x151a22,titanium=0x647385,
      gasket=0x161c26,ice=0xc0e7fd,spacer=0x435062,front=[PI/2,0,0];
    function screw(x,y,z,r,c=alu){
      cyl(c,x,y,z,r,.006,r,front,0,10);
      cyl(gasket,x,y,z+.0039,r*.51,.002,r*.51,front,0,6)
    }
    function loop(c,path,r){
      const curve=new T.CatmullRomCurve3(path.map(a=>V(...a)));
      add(new T.TubeGeometry(curve,path.length*3,r,6,false),c,0,0,0)
    }
    function stationCam(s,D){
      // Two-prong hinge on a side clamp. The inward lens covers the jaws.
      const x=D[0]-.138*s,y=D[1]+.031,z=D[2]+.286;
      kind=5;
      box(alu,D[0],D[1]+.003,D[2]+.119,.079,.083,.12,.012);
      link(polymer,[D[0],y-.016,D[2]+.135],[x,y,z],.035,.035,0,8);
      for(let i=-1;i<=1;i++)box(i===0?alu:gasket,x+i*.032,y+.009,z,.024,.069,.072,.007);
      link(alu,[x-.065,y,z],[x+.065,y,z],.018,.018,0,12);
      link(rubber,[x+s*.058,y,z],[x+s*.086,y,z],.032,.026,0,10);
      local(x,y,z,.20-.08*s,()=>{
        group=group.clone().multiply(new T.Matrix4().makeRotationX(-.478));
        // Compact Insta360-style action camera. A slight chamfer separates the
        // machined bezel from the camera shell even at the study-wide view.
        kind=7;
        box(gasket,0,.047,0,.135,.044,.079,.013);
        box(0x272c31,0,.251,0,.217,.387,.102,.042);
        kind=6;
        box(0x46515a,0,.247,.038,.208,.375,.047,.023);
        box(0x171b21,0,.247,.047,.197,.367,.045,.021);
        for(let f of [-1,1]){
          const ax=f>0?.069:-.051;
          kind=5;
          cyl(0x11171f,0,.349,ax,.093,.025,.093,front,0,22);
          cyl(0x95a5b1,0,.349,ax+f*.014,.083,.012,.083,front,0,22);
          cyl(0x151a22,0,.349,ax+f*.026,.078,.015,.078,front,0,22);
          kind=8;
          orb(0x263d55,0,.349,ax+f*.031,.070,.070,.044,null,.13,18);
          orb(0x0a1323,0,.349,ax+f*.055,.047,.047,.024,null,.105,14);
          orb(ice,-.025,.383,ax+f*.066,.019,.011,.005,[0,0,.42],.91,9);
          orb(0x579fc5,.029,.324,ax+f*.070,.011,.006,.004,[0,0,.312],.65,7)
        }
        kind=8;
        box(0x102637,0,.178,.072,.169,.125,.01,.004,null,.31);
        box(0x365768,0,.177,.078,.146,.084,.003,0,null,.29);
        // The viewer sees a tiny live view of the reddish and yellow blocks.
        box(s<0?red:sun,-.013,.165,.08,.052,.046,.003,0,null,.5);
        for(let i of [-1,1])box(stone,i*.048,.179,.082,.008,.051,.003,0,null,.52);
        box(ice,-.041,.232,.079,.049,.007,.003,0,null,.79);
        box(0x82e1b3,.05,.232,.079,.029,.008,.003,0,null,.77);
        for(let i of [-1,1])cyl(i===1?0xff6247:0xcbd1d2,i*.047,.089,.071,.012,.005,.012,front,.25,9);
        box(0xfb773b,.11,.258,.007,.009,.06,.034,.004);
        kind=6;box(0xc1b389,-.11,.21,.007,.009,.06,.028,.003);
        cyl(0xfbc638,0,.448,0,.011,.007,.011,null,.83,8)
      })
    }
    // Slotted aluminium extrusion legs on levelling pads.
    kind=5;
    for(let x of [-1.299,1.299])for(let z of [-.657,.657]){
      box(titanium,x,.467,z,.111,.786,.111,.011);
      box(ink,x,.461,z+.055,.027,.768,.004);
      box(ink,x+.055,.461,z,.004,.768,.027);
      cyl(rubber,x,.031,z,.094,.061,.084,null,0,16);
      cyl(alu,x,.077,z,.038,.042,.038,null,0,10)
    }
    box(0x748ba2,0,.29,0,2.61,.066,1.286,.021);
    box(ink,0,.283,.651,2.63,.028,.013);
    for(let i=0;i<3;i++){
      const x=(i-1)*.748,b=[0x527ac8,0xf5f8ff,0xf6ac43][i];
      kind=6;
      box(b,x,.491,.074,.641,.33,.937,.047);
      box(ink,x,.527,.544,.235,.059,.032,.014);
      box(b,x,.653,.074,.68,.048,.968,.016);
      box(stone,x,.43,.545,.178,.059,.009);
      for(let j=0;j<4;j++)box(spacer,x-.061+.014*j,.43,.552,j===2?.011:.006,.031,.006);
      box(spacer,x+.028,.43,.552,.061,.012,.005);
    }
    kind=5;
    box(ink,0,.843,0,2.99,.121,1.685,.039);
    box(titanium,0,.839,.844,2.861,.058,.019,.007);
    box(polymer,0,.839,.855,2.8,.018,.005);
    for(let x of [-1.369,-1.257,1.257,1.369])screw(x,.84,.862,.021);
    kind=2;
    box(oak,0,.934,0,3.049,.132,1.724,.038,null,0,.063);
    box(0x9b6840,0,.937,.862,2.974,.012,.006);
    kind=6;
    box(0x41737e,.014,1.012,.053,1.696,.025,1.275,.008);
    for(let i=-4;i<=4;i++)box(0x7e948f,i*.179,1.026,.053,.007,.003,1.274);
    for(let i=-3;i<=3;i++)box(0x86b1b5,.014,1.026,.053+i*.179,1.69,.003,.007);
    for(let i=-20;i<=20;i++)box(0xaec7c1,i*.038,1.027,.667,.004,.003,i%5?.019:.04);
    for(let s of [-1,1]){
      const x=1.147*s,z=-.23,body=s===1?orange:porcelain;
      kind=5;
      box(titanium,x,1.027,z,.584,.054,.58,.023);
      for(let a of [-1,1])for(let b of [-1,1]){
        cyl(alu,x+a*.225,1.059,z+b*.225,.031,.012,.031,null,0,10);
        cyl(polymer,x+a*.225,1.066,z+b*.225,.014,.003,.014,null,0,6)
      }
      cyl(ink,x,1.105,z,.242,.099,.229);
      cyl(alu,x,1.157,z,.228,.024,.222);
      cyl(body,x,1.235,z,.207,.145,.176);
      cyl(black,x,1.322,z,.182,.046);
      cyl(body,x,1.408,z,.165,.157,.15);
      cyl(titanium,x,1.357,z,.171,.017);
      const A=[x,1.494,z],B=[s*(s===1?1.271:1.453),s===1?2.456:2.298,z-.105],
            C=[s*.55,s===1?2.138:1.997,.118],D=[s*.36,s===1?1.809:1.612,.193];
      function joint(p,r){
        kind=6;
        cyl(0x323e50,...p,r,r*2.3,r,front);
        for(let f of [-1,1]){
          const k=[p[0],p[1],p[2]+f*r*1.155];
          kind=5;
          cyl(body,...k,r*.977,r*.4,r*.977,front);
          cyl(gasket,...k,r*.667,r*.448,r*.667,front);
          cyl(titanium,...k,r*.52,r*.475,r*.52,front);
          cyl(alu,...k,r*.423,r*.503,r*.423,front);
          cyl(spacer,...k,r*.245,r*.532,r*.245,front);
          if(f===1)for(let j=0;j<5;j++){
            let t=j*tau/5;
            cyl(rubber,k[0]+r*.815*Math.cos(t),k[1]+r*.815*Math.sin(t),k[2]+r*.207,.011,.006,.011,front,0,6)
          }
        }
      }
      const segment=(part,j=0)=>beginRig('umi',{s,part,j,A,B,C,D},group);
      segment('upper');joint(A,.169);endRig();
      segment('lower');joint(B,.164);endRig();
      segment('wrist');joint(C,.13);endRig();
      function arm(a,b,r){
        const along=t=>a.map((v,i)=>v*(1-t)+b[i]*t);
        kind=5;
        link(body,a,b,r,r*.86);
        link(gasket,along(.209),along(.28),r*.992,r*.991);
        link(alu,along(.221),along(.239),r*1.008,r*1.005);
        link(slate,along(.71),along(.786),r*.937,r*.934);
        link(alu,along(.71),along(.734),r*.958,r*.95);
        const aux=t=>{const p=along(t);p[2]+=r*(1-.14*t);return p};
        link(spacer,aux(.342),aux(.594),.016,.016,0,8);
        link(alu,aux(.591),aux(.65),.016,.016,0,8);
      }
      segment('upper');arm(A,B,.141);endRig();
      segment('lower');arm(B,C,.137);endRig();
      segment('wrist');arm(C,D,.104);endRig();
      segment('grip');
      kind=6;
      cyl(ink,...D,.123,.113);
      kind=5;
      cyl(0x8596ae,D[0],D[1]-.087,D[2],.101,.067);
      cyl(gasket,D[0],D[1]-.116,D[2],.111,.031);
      box(ink,D[0],D[1]-.178,D[2],.308,.107,.171,.016);
      box(titanium,D[0],D[1]-.193,D[2]+.088,.283,.032,.011);
      box(alu,D[0],D[1]-.243,D[2],.286,.028,.095,.005);
      endRig();
      for(let j of [-1,1]){
        segment('finger',j);
        const u=D[0]+j*.116;
        box(polymer,u,D[1]-.285,D[2],.061,.093,.12,.009);
        screw(u,D[1]-.288,D[2]+.061,.017);
        box(alu,u,D[1]-.375,D[2],.032,.137,.1,.006);
        box(rubber,u-j*.022,D[1]-.393,D[2],.016,.103,.094,.003);
        for(let k=0;k<3;k++)box(spacer,u,D[1]-.355-k*.025,D[2]+.051,.029,.007,.004);endRig()
      }
      segment('grip');stationCam(s,D);endRig();
      kind=7;
      segment('lead');
      loop(black,[[s*1.304,1.274,-.3],[s*1.537,1.612,-.308],[s*(s===1?1.487:1.686),B[1]-.07,-.361],[B[0],B[1]+.188,-.392],[B[0]*.738,B[1]+.114,-.26],[C[0],C[1]+.14,-.031],[D[0],D[1]+.04,.029],[D[0],D[1]-.131,.13]],.019);endRig()
    }
    kind=6;
    beginRig('umi',{s:1,part:'block'},group);box(sun,.36,1.413,.193,.179,.183,.187,.019);endRig()
    beginRig('umi',{s:-1,part:'block'},group);box(red,-.36,1.119,.193,.179,.183,.187,.019);endRig()
    cyl(foam,-.101,1.102,-.318,.089,.139);
    ring(orange,.271,1.064,-.276,.108,.034,[PI/2,0,0]);
    kind=wasKind;
  },1);
}


// Swept limestone hood, clay brick firebox, oak shelf and dark iron flue.
function fireplace(){
 const old=kind, {cos,sin}=Math;
 let seed=737;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const limestone=[0xe0caa9,0xdbc4a5,0xd5b99b,0xe7d0ae,0xdac4a7];
 const coal=0x241e1a,ash=0x4a3328,oak=0x936040;
 function panel(c,m,h,F,reverse=false,g=0,shade=null){
  const b=new T.BufferGeometry(),points=[],id=[],o=(usedVertices*3);
  for(let j=0;j<=h;j++)for(let i=0;i<=m;i++){
   const k=points.length/3;
   points.push(...F(i/m,j/h));
   if(i&&j)id.push(k-m-2,k-m-1,k,k,k-1,k-m-2);
  }
  b.setAttribute('position',new T.Float32BufferAttribute(points,3));
  b.setIndex(reverse?id.reverse():id);b.computeVertexNormals();add(b,c,0,0,0,null,g);
  if(shade)for(let j=0;j<=h;j++)for(let i=0;i<=m;i++){
   let off=o+3*(j*(m+1)+i),col=shade(i/m,j/h);
   rgb[off]=col.r;rgb[off+1]=col.g;rgb[off+2]=col.b
  }
 }
 const gem=(c,x,y,z,r,em=0)=>add(new T.IcosahedronGeometry(r,0),c,x,y,z,null,em);
 // Each side course has a fine, recessed joint. The arch's keystone extends beyond its neighbours.
 kind=9;
 box(0x9a7c60,0,.063,.558,3.26,.126,1.108,.016);
 box(0xe7d2b8,0,.172,.59,3.368,.114,1.177,.022,null,0,.11);
 box(0x392d29,0,1.115,.057,2.982,1.771,.112,0,null,0,.139);
 box(0x2b201b,0,.973,.125,2.154,1.492,.025);
 box(0x201a19,0,1.765,.478,2.124,.144,.722);
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)box(limestone[(j*2+2+s)%5],s*1.278,.449+.438*j,.502,.458,.431,.985,0,null,0,.10);
  for(let t of [-.112,0,.112])box(0xeed8b6,s*1.278+t,.821,1.002,.042,.766,.037,.015);
  box(0xe9d2ae,s*1.283,.327,.544,.557,.196,1.079,.013);
  box(0xe2c9a7,s*1.271,1.269,.538,.553,.09,1.055,.012);
  box(0x372a23,s*1.013,.805,.472,.09,1.161,.827);
 }
 // Uneven brick returns at the jambs. Soot deepens towards the top of the throat.
 kind=9;
 const ceramic=[0x784535,0x734d3d,0x8a503b,0x684330,0x804c34,0x71432e,0x623525];
 function courses(w){
  for(let j=0;j<9;j++){
   const y=.288+j*.165;
   let left=-w/2;
   while(left<w/2-.022){
    let right=Math.min(w/2,left+.337+(rnd()-.5)*.046-(j%2&&left===-w/2?.159:0));
    if(right+.087>w/2)right=w/2;
    const lo=left+.004,span=right-left-.009,h=.155+rnd()*.0035,z=.007+rnd()*.004;
    const clay=new T.Color(ceramic[Math.floor(rnd()*ceramic.length)]);
    panel(0xffe2b5,8,4,(u,v)=>{
     const edge=Math.min(u*2,v,(1-u)*2,1-v);
     return [lo+u*span,y+h*v,edge<.05?.0006+rnd()*.0015:z+.003*rnd()]
    },false,0,(u,v)=>{
     const soot=Math.min(1,Math.max(0,(j+v-2)/6));
     return clay.clone().multiplyScalar((.778+.326*rnd())*(1-.813*soot));
    });
    left=right
   }
  }
 }
 local(0,0,.138,0,()=>courses(2.042));
 for(let s of [-1,1])local(s*.964,0,.52,-s*PI/2,()=>courses(.812));
 box(0x261e19,0,1.824,.801,2.11,.344,.287);
 // Radial voussoirs. An elliptical rise over a square hearth.
 function arch(t,lift=0){return [-1.013*cos(t),1.281+.398*sin(t)+lift]}
 for(let k=0;k<11;k++){
  const a=PI*k/11+.004,b=PI*(k+1)/11-.004,z=k===5?1.034:1.002;
  const face=(u,v)=>{
   const ang=a+(b-a)*u,[x,y]=arch(ang,k===5?-.045:0);
   return [x*(1+.037*Math.pow(Math.abs(x)/1.013,9))*(1-v)+v*(k+u-5.5)*.191,y*(1-v)+v*1.979,z]
  };
  const c=limestone[(k*3+1)%5];
  panel(c,4,6,face);
  panel(c,4,4,(u,v)=>[...face(u,0).slice(0,2),.733+(z-.733)*v],false);
  for(let s of [0,1])panel(c,2,4,(u,v)=>[...face(s,v).slice(0,2),.748+(z-.748)*u],s===1);
 }
 // Arch lining. Each part overlaps the inner firebrick, leaving no light leaks.
 kind=5;
 panel(0x2a211d,36,9,(u,v)=>[...arch(u*PI,-.042),.146+.81*v]);
 panel(0x211917,48,4,(u,v)=>[...arch(u*PI,-.045+.095*v),.825]);
 panel(0x392820,36,4,(u,v)=>[...arch(u*PI,-.057+.072*v),.954]);
 for(let s of [-1,1])box(coal,.988*s,.801,.942,.048,1.148,.031);
 box(0x291f1b,0,.261,.624,1.986,.072,.942);
 kind=9;
 box(0xe5cfae,0,1.996,.509,3.086,.092,1.013,.013);
 kind=2;
 box(0x493324,0,2.054,.507,3.114,.062,1.013);
 box(oak,0,2.163,.56,3.313,.195,1.114,.024,null,0,.14);
 box(0xc99055,0,2.096,1.117,3.256,.023,.013,.005);
 box(0xb37a4f,0,2.251,.57,3.344,.057,1.131,.014);
 // Limestone hood with rounded shoulders. Corners turn from a wide surround into a slim flue.
 kind=9;
 const clay=0xe7d3af;
 const profile=[
  [2.256,1.38,.629],[2.324,1.36,.627],[2.443,1.285,.617],[2.653,1.235,.616],
  [2.846,1.202,.614],[3.564,1.171,.611],[3.948,1.144,.602],[4.258,1.085,.584],
  [4.478,1.016,.568],[4.665,.898,.542],[4.89,.67,.503],[5.115,.479,.46],
  [5.275,.414,.441],[5.383,.404,.437]
 ];
 // Superelliptical section eases from a square rear into a softly curved stone face.
 function radius(v){
  let j=0,y=profile[0][0]+v*(profile.at(-1)[0]-profile[0][0]);while(j<profile.length-2&&profile[j+1][0]<y)j++;
  const [y0,w0,z0]=profile[j], [y1,w1,z1]=profile[j+1],t=(y-y0)/(y1-y0);
  return [y,w0+t*(w1-w0),z0+t*(z1-z0)]
 }
 const hood=(u,v,bias=0)=>{
  let [y,w,z]=radius(v),a=(u-.5)*PI,c=Math.max(0,cos(a)),s=sin(a);
  return [(w+bias)*Math.sign(s)*Math.abs(s)**.357,y,(z+bias)*c**.357]
 };
 panel(clay,100,52,hood);
 // Shallow reveal at the edge of the swept returns.
 for(let s of [-1,1]){
  panel(0xba9870,3,52,(u,v)=>hood(.5+s*(.209+u*.012),v,.009),s<0);
  panel(0xf3dfbc,3,52,(u,v)=>hood(.5+s*(.22+u*.011),v,.018),s<0);
 }
 box(0xddbf99,0,5.36,.216,.82,.084,.438,.03);
 box(0xe3ccaa,0,5.436,.226,.921,.09,.47,.031);
 kind=5;
 const dark=0x423d36,bronz=0xb5874c;
 // A blackened iron neck bends back into the wall rather than running up to the rafters.
 const bend=(a)=>[0,6.819+.365*sin(a),.365*cos(a)-.083];
 const pipe=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,5.436,.282),V(0,6.697,.282),...Array.from({length:16},(_,i)=>V(...bend(PI*i/30))) ]),64,.185,30,false);
 add(pipe,dark,0,0,0);
 for(let [y,r,h] of [[5.498,.276,.063],[5.56,.208,.074],[6.343,.2,.056],[6.803,.205,.055]]){
  cyl(dark,0,y,.282,r,h,r,null,0,32);ring(bronz,0,y+h*.375,.282,r,.009,[PI/2,0,0])
 }
 for(let [c,r,z] of [[0x655447,.375,.017],[0x292623,.326,.05],[0x594932,.246,.09]]){
  cyl(c,0,7.182,z,r,.067,r,[PI/2,0,0],0,36);
  ring(0xb98b55,0,7.182,z+.031,r,.012)
 }
 // Brass picture light and its turned end caps.
 for(let s of [-1,1]){
  const x=.242*s;
  link(0x946540,[x,4.744,.493],[x,4.792,1.111],.022,.022,0,10);
  cyl(0x875737,x,4.747,.547,.066,.097,.066,[PI/2,0,0],0,12);
  link(0xdca45d,[s*.611,4.792,1.106],[s*.641,4.792,1.106],.083,.083,0,16);
 }
 link(0xc79d69,[-.63,4.792,1.106],[.63,4.792,1.106],.068,.068,0,24);
 box(0xffe5ae,0,4.725,1.106,1.157,.018,.06,0,null,2);
 light(1,0,4.67,1.117,[1,.758,.49],3.704,3.04,[0,-1,-.357],.532,.946,.12);
 light(1,0,4.873,1.146,[1,.649,.327],1.437,3.65,[0,1,-.505],.355,.898,.135);
 // Oak mantel with a pair of turned brass candlesticks at one end.
 for(let [x,h] of [[-1.264,.408],[-1.011,.29]]){
  let z=.811,base=2.282;
  let prof=[[.119,0],[.119,.027],[.1,.039],[.068,.043],[.043,.09],[.031,h-.081],[.063,h-.047],[.095,h-.023],[.096,h],[.055,h+.014]];
  add(new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(r,y)),22),0xb28449,x,base,z);
  cyl(0xf9deb2,x,base+h+.121,z,.048,.244,.045,null,.093,20);
  cyl(coal,x,base+h+.262,z,.007,.046,.005,null,0,8);
  orb(0xffc452,x,base+h+.321,z,.032,.064,.028,[0,0,.15],2);
  orb(0xfff4a0,x,base+h+.297,z+.014,.018,.033,.018,null,2);
 }
 light(1,-1.138,2.948,.88,[1,.59,.211],.94,1.282,[-.12,-.5,-1],-.768,.71,.085);
 kind=4;
 for(let [y,c,w] of [[2.316,0x5a3e2b,.536],[2.398,0x45543b,.453]]){
  box(c,1.161,y,.856,w,.073,.328,.006);box(0xc59260,1.161,y,1.025,.141,.012,.004);
  for(let s of [-1,1])box(0xc59260,1.161+w*.395*s,y,1.025,.016,.057,.004)
 }
 kind=5;
 const vessel=[[.088,0],[.109,.017],[.14,.072],[.142,.145],[.115,.212],[.074,.24],[.063,.278],[.075,.292],[.075,.311],[.058,.316],[.049,.307],[.051,.288],[.047,.266]];
 add(new T.LatheGeometry(vessel.map(([r,y])=>new T.Vector2(r,y)),28),0x83a391,1.153,2.435,.864);
 ring(0xdbb679,1.153,2.724,.864,.071,.009,[PI/2,0,0]);
 cyl(0x393126,1.153,2.693,.864,.044,.018);
 // Forged feet support a shallow grate. Ember bed and wood surround the flame layers.
 kind=5;
 const ironwork=0x38302b,blueSteel=0x322e2c,scale=0x181716;
 for(let s of [-1,1]){
  const x=s*.69;
  for(let z of [.414,1.044]){
   box(scale,x,.346,z,.057,.121,.056);
   box(ironwork,x,.302,z,.083,.016,.074,.005);
  }
  box(blueSteel,x,.375,.711,.062,.054,.701);
  link(blueSteel,[x,.351,1.045],[x,.571,1.038],.029,.024,0,8);
  cyl(0x5b4534,x,.55,1.038,.033,.021,.032,null,0,10);
  orb(0x433429,x,.598,1.038,.036,.057,.036,null,0,10);
 }
 box(scale,0,.371,.445,1.576,.044,.042);
 box(blueSteel,0,.38,1.039,1.552,.032,.046);
 for(let j=0;j<11;j++){
  let x=(j-5)*.146;
  box(scale,x,.406,.723,.026,.03,.629);
  link(ironwork,[x,.403,1.015],[x,.465,1.037],.015,.012,0,5)
 }
 // Charcoal fragments. The dark crests sit just above a hotter core, flecked with white ash.
 kind=0;
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const coalGrey=[0x4d4039,0x736158,0x281f1d,0x352b27,0x3a302e,0x322927,0x756962];
 const heat=[0x9c2105,0x7c1704,0xb62a06,0xde4406,0xf07814,0xffae3e];
 panel(0x7c1305,40,14,(u,v)=>[(u-.5)*1.463,.335+.031*rnd(),.357+v*.678],true,2,
   (u,v)=>new T.Color(pick(heat)).multiplyScalar((.326+rnd()*.753)*Math.sin(PI*u)**.56));
 for(let j=0;j<147;j++){
  const x=(rnd()-.5)*1.728,z=.36+.702*rnd(),a=.023+rnd()*.069,y=.324+.031*rnd(),burn=rnd()<.516-Math.abs(x)*.31;
  const g=new T.IcosahedronGeometry(a,0);
  g.scale(.622+rnd(),.424+rnd()*.3,.54+rnd()*.7);g.rotateY(rnd()*tau);
  add(g,burn?pick(heat):pick(coalGrey),x,y,z,null,burn?2:0);
  if(!burn&&a>.042)gem(rnd()<.36?0xe18943:0x94867d,x,y+a*.56,z,.009+rnd()*.013,.163);
 }
 // Split oak. Each cracked strand covers a warm concave core, with narrow glow at its edges.
 function billet(from,to,r,sid){
  const A=V(...from),B=V(...to),axis=B.clone().sub(A).normalize(),Y=V(0,1,0);
  const L=axis.clone().cross(Y).normalize(),H=L.clone().cross(axis).normalize();
  const section=(t,v,d)=>{
   const a=v*tau+sid+.056*sin(11*t+3*v)+.014*sin(35*t+7*v);
   const w=1.019+.059*cos(7*a)+.041*sin(5*a+.842)+.021*cos(23*a);
   const h=r*d*w*(.985+.042*sin(9*t+.31)+.019*cos(33*t));
   return A.clone().lerp(B,t).addScaledVector(L,h*sin(a)).addScaledVector(H,h*Math.min(.754,cos(a))).toArray()
  };
  const ash=[0x291f1d,0x342724,0x4d3b32,0x422d25,0x51453c,0x29241f,0x584336];
  panel(0x872007,26,24,(u,v)=>section(u,v,.906),true,2,(u,v)=>{
   const hot=Math.max(.02,Math.sin(u*PI)**.7);
   return new T.Color(pick(heat)).multiplyScalar(.093+hot*(.476+.572*sin(v*tau+sid-.348)**2)*(.46+.843*rnd()))
  });
  for(let j=0;j<13;j++){
   let t=0,phase=rnd()*5;
   while(t<.992){
    let end=Math.min(1,t+.079+rnd()*.229);
    if(end>.947)end=1;
    const base=new T.Color(pick(ash));
    const v0=j/13+.004,v1=(j+1)/13-.004;
    const chip=.963+rnd()*.048;
    panel(0x332a24,4,3,(a,b)=>{
     const w=b*v1+(1-b)*v0,time=t+.002+a*(end-t-.004);
     const lift=(a===0||a===1||b===0||b===1)?.927:chip+.065*rnd();
     return section(time+.0015*sin(w*88+phase),w+.002*sin(21*time+phase),lift)
    },true,.042,(a,b)=>base.clone().multiplyScalar(.55+1.03*rnd()));
    t=end
   }
  }
  for(let t of [0,1]){
   panel(0x5f3926,28,6,(u,v)=>section(t,u,v*.917),!!t,.064,(u,v)=>{
    const ring=.51+.35*cos(v*27+.39*sin(u*tau));
    return new T.Color(0xa8693c).multiplyScalar(ring*(v<.884?1:.266))
   });
  }
 }
 billet([-.686,.504,.436],[.665,.503,.508],.097,.932);
 billet([-.67,.485,.806],[.602,.49,.92],.097,.598);
 billet([-.615,.631,.561],[.348,.625,.824],.086,1.163);
 billet([.648,.58,.69],[-.088,.728,.57],.072,1.933);
 // Small trapped sparks and ambient illumination from the firelight.
 for(let j=0;j<21;j++){
  const x=(rnd()-.5)*1.319;
  gem(j%3?0xf57222:0xffbc55,x,.376+.099*rnd(),1.014+rnd()*.038,.004+.006*rnd(),2)
 }
 light(1,-.085,.781,1.089,[1,.298,.068],4.307,4.351,[0,-.54,1],-.911,.683,.204);
 light(1,.138,.829,.652,[1,.317,.081],2.761,1.639,[.17,.552,-.916],-.785,.606,.164);
 light(1,-.283,.728,.83,[1,.207,.026],1.846,1.607,[-.451,-.703,-.459],-.797,.637,.122);
 // Evergreen wreath. Individual folded leaves are interleaved around a twisted ring.
 function wreath(){
  kind=6;
  ring(0x193b29,0,0,.121,.616,.111);
  const foliage=[0x395735,0x26432d,0x376241,0x608055,0x4e6f47,0x2c5130];
  for(let j=0;j<61;j++){
   const a=j*tau/61,t=rnd()*.035;
   for(let k=-2;k<=2;k++){
    const origin=.594+.041*k+.03*rnd(),length=.139+rnd()*.095,width=.043+.022*rnd();
    panel(foliage[Math.floor(rnd()*foliage.length)],2,3,(u,v)=>{
     const angle=a+length*v+(u-.5)*width*.824;
     const rho=origin+.065*v*k+.023*sin(PI*v)+(u-.5)*.12*sin(v*PI+.025);
     return [rho*cos(angle),rho*sin(angle),.209+t+v*.073-.042*Math.abs(k)+(.017-.032*Math.abs(u-.5))*sin(PI*v)]
    });
   }
   if(j%3===0){
    const r=.626+.079*sin(j*1.934);
    gem(j%2?0xb01f22:0xfac057,r*cos(a),r*sin(a),.283,.034+rnd()*.013);
    gem(0xffdda0,(r-.049)*cos(a-.118),(r-.049)*sin(a-.118),.286,.016,2);
   }
  }
  kind=1;
  for(let s of [-1,1]){
   panel(0xb3232b,11,9,(u,v)=>[s*(.037+.257*sin(u*PI)),.613+.083*sin(u*PI)+(v-.5)*(.09+.164*sin(u*PI)),.351-.064*cos(u*PI)+.032*sin(PI*v)],s<0);
   panel(0xbd2025,5,11,(u,v)=>[s*(.029+.124*v+.073*sin(v*PI))+(u-.5)*.13,.622-.593*v+.065*Math.sin(u*PI)*v**10,.343+.042*sin(v*PI*3)+.024*cos(u*PI)],true)
  }
  orb(0x9b1724,0,.617,.412,.098,.092,.064,null,0,12);
 }
 local(0,3.507,.644,0,wreath,36);
 // The everyday clock occupies exactly the wreath's hook.
 local(0,3.508,.649,0,()=>{
  kind=5;
  cyl(0x754126,0,0,.074,.654,.193,.654,[PI/2,0,0],0,64);
  ring(0xc69451,0,0,.165,.611,.035);
  cyl(0xefe3c6,0,0,.18,.586,.021,.586,[PI/2,0,0],.106,64);
  ring(0xb48b61,0,0,.198,.445,.007);
  for(let j=0;j<60;j++){
   let a=tau*j/60,t=j%5!==0,s=t?.516:.455;
   link(0x463933,[sin(a)*s,cos(a)*s,.205],[sin(a)*.546,cos(a)*.546,.205],t?.006:.015,t?.006:.013,0,6)
  }
  link(0x383227,[.045,-.039,.221],[-.271,.203,.221],.031,.012,0,9);
  link(0x383227,[-.057,-.035,.23],[.416,.234,.23],.021,.008,0,9);
  link(0xb85730,[.019,.116,.248],[-.101,-.476,.248],.008,.006,0,7);
  orb(0xad7a40,0,0,.251,.052,.052,.028,null,0,16)
 },37);
 kind=old;
}





function christmasTree(){
 const prior=kind,{sin,cos,pow}=Math;let st=200491;
 const rn=()=>((st=(Math.imul(st,1664525)+1013904223)>>>0)/4294967296);
 const pi=Math.PI,two=pi*2,gold=0xd9a057,berry=0xbb2f30;
 const geom=(verts,idx,col,glow=0)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setIndex(idx);g.computeVertexNormals();add(g,col,0,0,0,null,glow)
 };
 const ball=(c,x,y,z,r,h=r,l=r,e=0,m=9)=>orb(c,x,y,z,r,h,l,null,e,m);
 // A ribbed basket with a dark inner trunk.
 kind=2;
 cyl(0x70462b,0,.209,0,.263,.405,.346,null,0,24);
 cyl(0x483423,0,.421,0,.332,.029,.332,null,0,24);
 cyl(0x6d4931,0,1.97,0,.083,3.18,.018,null,0,10);
 kind=1;
 for(let k=0;k<15;k++){let y=.021+k*.027,r=.269+y*.20;
   add(new T.TorusGeometry(r,.015,4,24).rotateX(pi/2),k%3?0xba864e:0x966637,0,y,0)
 }
 // Rich dark centre. Flattening each bough lets light through to the layer below it.
 const rad=y=>.053+.985*pow(Math.max(0,(3.57-y)/3.035),.88);
 const shades=[0x18543f,0x2b6348,0x3c714c,0x204c38,0x2f634b,0x4c7c59];
 const pins=[];
 function spruce(X,Y,Z,a,R,fall,lift,W,color,small=false){
  const sn=sin(a),cs=cos(a),m=small?2:4,arr=[],idx=[];
  for(let j=0;j<=m;j++){
   const u=j/m,d=R*u,x=X+d*sn,z=Z+d*cs,y=Y-fall*u+lift*u*u;
   const w=W*(j===0?.24:j===m?.015:(1-u)*.89+.33),h=w*.55;
   arr.push(x-w*cs,y-h*.56,z+w*sn,x,y+h,z,x+w*cs,y-.3*h,z-w*sn,x,y-h*.97,z);
   if(j)for(let k=0;k<4;k++){
    const p=4*(j-1)+k,q=4*(j-1)+(k+1)%4;idx.push(p,p+4,q,q,p+4,q+4)
   }
  }
  geom(arr,idx,color)
 }
 kind=0;
 for(let k=0;k<15;k++){
  const t=k/14,y=.561+t*2.802,count=Math.round(12.7-6.82*t),baseAngle=k*2.39997+.12*rn();
  for(let j=0;j<count;j++){
   const a=baseAngle+(j+.38*rn())*two/count,f=sin(a),g=cos(a);
   const yy=y+.088*(rn()-.45),r=rad(yy)*(.905+.158*rn())*(g<-.3?.947:1);
   const high=.125+.137*r+.04*rn(),sag=.04+r*.378,uptick=.074+r*.042;
   const h=yy+high,tip=h-sag+uptick;
   spruce(0,h,0,a,r,sag,uptick,.22*r+.036,shades[(rn()*5)|0]);
   for(let s of [-1,1])for(let u=0;u<5;u++){
    const d=.125+u*.157+.06*rn(),ch=h-sag*d+uptick*d*d;
    const x=f*d*r,z=g*d*r,dist=(1-d)*r*(.68+.36*rn())+.038;
    const al=a+s*(.346+.48*rn()),drop=.011+.226*dist+(rn()-.5)*.102;
    const w=(.035+.102*dist)*(.53+.53*r),up=rn()*.032+.021;
    spruce(x,ch,z,al,dist,drop,up,w,shades[rn()*5.99|0],g<-.6);
    if(u===0||r<.2||(g<-.55&&u<4))continue;
    let v=.448+.243*rn();
    for(let dir of [s]){
     const leaf=dist*(1-v)*(.733+.441*rn()),b=al+dir*(.393+.386*rn());
     spruce(x+sin(al)*v*dist,ch-v*drop+v*v*up,z+cos(al)*v*dist,b,leaf,drop*.52+.023*rn(),.035*rn(),w*.493,shades[rn()*6|0],true)
    }
   }
   if((j+k)%3===0&&r>.158&&k>0)pins.push([a,tip,r,k,j])
  }
 }
 for(let i=0;i<14;i++)spruce(0,3.32,0,2.399*i,.07+.059*rn(),-.15-.071*rn(),.016,.044,shades[i%5]);
 // A falling spiral of brass light wire and translucent warm bulbs.
 kind=5;
 const wire=[],pearl=[];
 for(let i=0;i<=300;i++){
  let t=i/300,a=two*5.4*t+.936,y=.528+2.986*t+.051*sin(5*a)+.016*cos(7*a);
  let r=(rad(y)+.026)*(cos(a)<-.3?.954:1)+.013*cos(a*11);
  const x=r*sin(a),z=r*cos(a);wire.push(V(x,y,z));
  if(i%3===1)pearl.push([x,y-.009,z,.019+.012*rn()])
 }
 add(new T.TubeGeometry(new T.CatmullRomCurve3(wire),307,.006,4,false),0xbb873d,0,0,0,null,.196);
 for(let [x,y,z,r] of pearl){
  const c=rn()<.24?0xffc16c:0xffecb4;
  add(new T.IcosahedronGeometry(r,0),c,x,y,z,null,2)
 }
 for(let [a,y,r,k,j] of pins){
  const size=(.042+.041*rn())*(.78+.32*r),x=sin(a)*(r+.013),z=cos(a)*(r+.013),h=y-.019-size;
  const col=[0xc7282b,0xe2b15f,0x9b1825,0xe1c18b,0xc1241d,0xf4dca4][(k+2*j)%6];
  kind=5;
  link(0xb78542,[x,y-.01,z],[x*.926,y+.055,z*.926],.004,.005,.13,5);
  cyl(gold,x,y-.014,z,size*.259,.042,size*.272,null,0,6);
  kind=8;
  ball(col,x,h,z,size,size*1.06,size,.12,9);
  add(new T.IcosahedronGeometry(.012,0),0xffdbad,x-.013,h+size*.463,z+size*.87,null,.776)
 }
 // Faceted two-sided star with a small turned brass socket.
 kind=5;
 cyl(0xa77630,0,3.557,0,.027,.18,.025,null,.31,10);
 local(0,3.762,0,.275,()=>{
  const edge=i=>{let a=i*pi/5,r=i%2?.103:.234;return [r*sin(a),r*cos(a),0]};
  for(let s of [-1,1])for(let i=0;i<10;i++){
   const v=[0,0,s*.072,...edge(i),...edge(i+1)];
   geom(v,s>0?[0,2,1]:[0,1,2],i%2?0xffca67:0xffe190,i%2?.62:.93)
  }
 });
 // Wrapped boxes and curved double ribbon loops.
 function gift(X,Z,W,H,D,A,wrap,band){
  local(X,0,Z,A,()=>{
   kind=1;box(wrap,0,H*.455,0,W,H*.909,D,.008,null,0,.51);
   box(wrap,0,H*.933,0,W+.023,H*.134,D+.023,.007,null,0,.52);
   kind=5;
   const bw=W*.132;
   box(band,0,H*.506,0,bw,H*1.012,D+.028);
   box(band,0,H*.507,0,W+.028,H*1.013,bw);
   for(let i=0;i<4;i++){
    let a=.22+pi*i*.5,f=sin(a),g=cos(a),verts=[],idx=[];
    for(let j=0;j<=12;j++){
     let t=j/12,l=W*(.021+.234*sin(pi*t)),y=H+.018+W*(.074*sin(two*t)+.091*sin(pi*t));
     for(let s of [-1,1])verts.push(f*l+s*g*bw*.31,y,g*l-s*f*bw*.31);
     if(j){const k=2*j;idx.push(k-2,k-1,k,k,k-1,k+1)}
    }
    geom(verts,idx,band,.136)
   }
   ball(band,0,H+.025,0,.049,.038,.043,.072)
  })
 }
 gift(-.544,.824,.591,.341,.465,-.287,0x982335,0xe1b259);
 gift(.078,1.018,.412,.248,.36,.13,0xf0dbc1,0xb33337);
 gift(.559,.736,.471,.418,.448,-.145,0x235a48,0xeab961);
 light(4,.524,3.153,.673,[1,.722,.393],1.483,2.016,[-.36,-.522,-.686],-.763,.321,.149);
 light(4,-.699,1.937,1.037,[1,.723,.437],1.745,2.532,[.21,-.721,-.632],-.813,.354,.153);
 light(4,.724,1.149,.935,[1,.628,.311],1.424,2.086,[-.13,-.661,-.649],-.866,.351,.161);
 kind=prior
}


// Walnut study and three original scientific prints. Paper and monitors use
// small vector layers, so detail stays clear in an oblique or close-up view.
function studyWall(){
 const saved=kind,birch=0xe8d6af,oakwood=0xa36a42,bark=0x764830,edge=0xc89561,
   shade=0x392c29,night=0x172432,celadon=0x9fd7cc,blueGrey=0x607888,navy=0x203b49,
   parchment=0xfff5d8,amberGold=0xf9ac58,green=0x315247,ironwork=0x2d3132,inkWell=0x1a1b20,metal=0xb8bfbb,gilt=0xd8ae65;
 const flip=[PI/2,0,0],hori=[0,0,PI/2],sin=Math.sin,cos=Math.cos;
 const rod=(c,a,b,r,r1=r)=>link(c,a,b,r,r1,0,10);
 function tube(c,P,r,count=16){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(v=>V(...v))),count,r,7,false),c,0,0,0)
 }
 function spun(c,x,y,z,profile,N=24){
  add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),N),c,x,y,z)
 }
 function artwork(x,y,z,magnification,em){
  let layer=0;
  const poly=(c,Q)=>{
   const pts=Q.map(([u,v])=>new T.Vector2(u,v)),tri=T.ShapeUtils.triangulateShape(pts,[]).flat();
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q.flatMap(([u,v])=>[u*magnification,v*magnification,0]),3));
   g.setIndex(tri);g.computeVertexNormals();add(g,c,x,y,z+layer*.00032,null,em);layer++;
  };
  const oval=(c,u,v,a,b=a,theta=0,N=28)=>poly(c,Array.from({length:N},(_,i)=>{
    let t=i*tau/N;return [u+a*cos(t)*cos(theta)-b*sin(t)*sin(theta),v+b*sin(t)*cos(theta)+a*cos(t)*sin(theta)]
  }));
  const stroke=(c,Q,w=.012)=>{
   const A=[],B=[];for(let i=0;i<Q.length;i++){
    const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],X=b[0]-a[0],Y=b[1]-a[1],r=w*.5/Math.max(.0001,Math.hypot(X,Y));
    A.push([Q[i][0]+Y*r,Q[i][1]-X*r]);B.push([Q[i][0]-Y*r,Q[i][1]+X*r])
   }
   poly(c,A.concat(B.reverse()))
  };
  const line=(c,x,y,u,v,w)=>stroke(c,[[x,y],[u,v]],w);
  const arc=(c,u,v,a,b,from,to,w,steps=28)=>stroke(c,Array.from({length:steps+1},(_,i)=>[u+cos(from+(to-from)*i/steps)*a,v+sin(from+(to-from)*i/steps)*b]),w);
  return {oval,line,poly,stroke,arc}
 }
 function chest(a,phase=0){
   const {oval,line,arc}=a;
   oval(0x718490,0,0,.538,.423);oval(0xe3f3f4,0,0,.505,.397);oval(0x98b5be,0,0,.488,.379);oval(0x546a76,0,0,.444,.334);
   for(let s of [-1,1]){
    oval(0x17232c,s*.227,.008,.177,.268,-.26*s);
    for(let i=0;i<5;i++){
     let t=-.37+i*.7;
     oval(parchment,s*(.424*cos(t)+.019),.326*sin(t),.044,.019,1.55*s+s*t,12)
    }
    for(let i=0;i<8;i++){
     let t=.27+i*.79;
     line(0x77979e,.18*s,.028,s*(.215+.121*cos(t)),.028+.161*sin(t),.011)
    }
    oval(0xa4b9bf,s*.417,.261,.086,.026,-s*.6,16);
   }
   oval(0xaac3c5,.025,.007,.109,.152,-.61);oval(0x748b9a,.064,-.051,.074,.09,-.51);
   oval(0xf9e8cd,.001,-.262,.057,.073);oval(0x88989c,0,-.277,.031,.043);
   let u=phase?.296:-.24,v=phase?.049:.103;
   arc(0xffaf59,u,v,.099,.098,0,6.27,.023);
   line(0xffaf59,u,v+.064,u,v+.163,.012);line(0xffaf59,u-.135,v,u-.06,v,.012)
 }
 function torso(a,dark=true){
   const {oval,line,arc,poly,stroke}=a,rad=[.272,.293,.336,.369,.362,.322,.298,.295,.31,.33,.367,.386,.408,.452,.433,.362,.156,.113,.105],
      color=dark?0x96dfdc:0x42677c;
   const grid=(i,t)=>[rad[i]*sin(t)+.029*sin(PI*i/9),-.57+i*.058+.139*rad[i]*sin(t)-.249*rad[i]*cos(t)];
   poly(dark?0x2b5361:0xc6d7cd,rad.map((r,i)=>grid(i,-PI/2)).concat(rad.map((r,i)=>grid(i,PI/2)).reverse()));
   for(let i=0;i<rad.length;i++)stroke(i===6||i===12?amberGold:color,Array.from({length:21},(_,j)=>grid(i,PI*(j/20-.5))),i===6||i===12?.023:.009);
   for(let j=0;j<12;j++)stroke(color,rad.map((r,i)=>grid(i,PI*(j/11-.5))),.008);
   oval(color,.003,.586,.133,.155,-.083);
   for(let i=0;i<4;i++)arc(dark?navy:parchment,0,.545+i*.031,.124,.042,PI+.033,2*PI-.033,.008,12);
   for(let j of [-1,1])line(amberGold,j*.466,.118,j*.466,-.229,.011)
 }
 function arm(a){
   const {line,arc,oval,poly}=a;
   for(let j=-4;j<=4;j++){line(0x607a79,-.557,.151*j,.557,.151*j,.006);line(0x607a79,j*.122,-.703,j*.122,.694,.006)}
   arc(0xf6b466,-.165,-.059,.53,.53,-.18,2.51,.014);
   arc(0xf6b466,-.165,-.059,.63,.63,.43,2.06,.009);
   let points=[[-.168,-.447],[-.17,-.104],[-.334,.313],[.159,.172],[.346,-.16]];
   poly(0x96baba,[[-.432,-.558],[.123,-.558],[.08,-.446],[-.397,-.446]]);
   for(let i=1;i<5;i++){
    let [x,y]=points[i-1],[u,v]=points[i];
    line(parchment,x,y,u,v,.223-i*.022);line(i%2?0xd16e40:0xd79d50,x,y,u,v,.148-i*.018)
   }
   for(let [i,[x,y]] of points.entries()){
    oval(parchment,x,y,.13-i*.014);oval(night,x,y,.092-i*.01);oval(amberGold,x,y,.049-i*.007)
   }
   for(let s of [-1,1]){line(parchment,.346,-.213,.346+s*.065,-.288,.037);line(parchment,.346+s*.065,-.282,.346+s*.045,-.37,.026)}
   poly(amberGold,[[.29,-.518],[.395,-.518],[.395,-.41],[.29,-.41]])
 }
 // Three individual prints from the public paper PDFs.
 for(let j=0;j<3;j++)local(-.721+1.86*(j-1),3.493,.008,0,()=>{
   kind=2;box(0x563522,0,0,.052,1.596,1.997,.097,.021);
   kind=5;box(0xb88c5b,0,0,.106,1.518,1.912,.017,.005);
   kind=4;box(0xe1d8bd,0,0,.128,1.484,1.88,.026,.007, null,.036);
   box(0x544735,0,0,.15,1.346,1.759,.011);
   kind=16+j;add(new T.PlaneGeometry(1.314,1.73,11,14),0xf5f0ea,0,0,.16,null,.218);
   kind=5;spot(0,1.256,.002,3,[1,.83,.628],3.61,.719,.865)
 },42+j);
 

// Dual displays on VESA arms. A linked pair of axial views and a surface reconstruction.
 for(let s of [-1,1])local(-.72+s*.818,1.963,.668,-s*.116,()=>{
   kind=5;
   box(ironwork,0,-.715,-.051,.585,.045,.372,.021);
   box(metal,0,-.434,-.122,.104,.544,.083,.021);
   box(inkWell,0,.001,-.068,1.039,.546,.172,.047);
   box(ironwork,0,0,.025,1.602,.912,.088,.023);
   kind=14;box(0x132339,0,0,.074,1.552,.839,.016,0,null,.892);
   kind=5;
   // Small status indicator and a bezel catch the light along the lower edge.
   box(0xa7afaa,0,-.441,.069,1.498,.009,.004);
   cyl(0x8bc5bc,.71,-.437,.071,.009,.009,.009,flip,.83,10);
   tube(inkWell,[[0,-.25,-.149],[.18*s,-.403,-.15],[.227*s,-.654,-.156],[.111*s,-.728,-.293],[.039*s,-.746,-.328]],.012);
   kind=14;
   const a=artwork(0,0,.083,1,.981);
   a.line(0x64828f,-.74,.341,.742,.341,.013);
   for(let j=0;j<3;j++)a.oval([0xe5784e,0xffcc70,0x8acab4][j],-.714+j*.048,.379,.012,.012,0,8);
   for(let j=0;j<=10;j++)a.line(j===6?amberGold:0x76a0ad,-.632+j*.126,-.36,-.632+j*.126,-.329,.012);
   if(s<0){
     for(let k of [-1,1])chest(artwork(k*.36,-.006,.09,.619,.914),k===1);
     a.line(blueGrey,0,.297,0,-.304,.01)
   }else{
     torso(artwork(-.183,-.031,.089,.447,.973));
     for(let j=0;j<11;j++){
      let y=.266-j*.05,c=[0x569197,0xdcb376,0xffe2bb][j%3];a.line(c,.155,y,.423+.113*sin(j*1.36),y,.011);
      a.oval(c,.101,y,.013,.013,0,7)
     }
     for(let j=0;j<6;j++)a.line([0x62b5be,0x496e92,0xe18367][j%3],-.689,.248-j*.045,-.504,.248-j*.045,.025)
   }
 })
 // A shadow-line under the thin oiled worktop conceals the cable trough.
 kind=2;
 box(oakwood,-.72,1.154,.933,5.956,.142,1.549,.047,null,0,.115);
 box(bark,-.72,1.079,.908,5.79,.063,1.433,.021);
 box(shade,-.72,.994,.318,5.635,.132,.24,.017);
 for(let s of [-1,1]){
  let x=-.72+s*2.76;kind=5;
  for(let z of [.372,1.432]){
   rod(ironwork,[x,1.079,z],[x+s*.05,.063,z],.064,.044);
   cyl(gilt,x+s*.05,.048,z,.051,.09,.046,null,0,14)
  }
  rod(ironwork,[x,.204,.368],[x,.204,1.446],.037)
 }
 kind=12;box(bark,1.312,.562,.919,1.015,1.022,1.242,.032);
 for(let j=0;j<3;j++){
  const y=.244+.32*j;
  kind=2;box([oakwood,0x95603e,0xa26944][j],1.312,y,1.553,.969,.304,.059,.018);
  kind=5;box(gilt,1.312,y+.043,1.617,.327,.021,.043);
  for(let i of [-1,1])rod(gilt,[1.312+.127*i,y+.043,1.581],[1.312+.127*i,y+.043,1.612],.013)
 }
 kind=4;box(0x2b3e39,-.742,1.24,1.219,2.482,.031,.805,.014);
 kind=6;
 box(0x9ca1a1,-.921,1.285,1.264,1.12,.05,.367,.017);
 for(let j=0;j<5;j++){
  for(let i=0;i<15;i++){
   if(j===4&&i>3&&i<10)continue;
   box(j===0?0x484c4c:i===0||i===14?0x827a71:0xe4e4db,-1.413+i*.07,1.32,1.128+j*.068,.063,.022,.059);
  }
 }
 box(0xc4c2bb,-.962,1.319,1.4,.404,.022,.059);
 orb(0xd4d5cc,.062,1.279,1.238,.087,.059,.141,null,0,14);
 rod(ironwork,[.062,1.337,1.163],[.062,1.337,1.21],.012);
 // Rolled edge around the desk mat, with small topstitches.
 kind=4;
 for(let side of [-1,1]){
   const X=-.742+side*1.22;
   box(0x926742,X,1.256,1.219,.009,.002,.747);
   for(let j=0;j<45;j++){
    box(0xbb9d71,-1.92+j*.054,1.256,1.219+side*.376,.023,.002,.007)
   }
 }
 // A brass-edged ceramic pen cup behind the journal.
 local(1.132,1.225,.531,.25,()=>{
   kind=6;
   spun(0x295553,0,0,0,[[0,0],[.12,0],[.117,.012],[.121,.233],[.12,.253],[.1,.253],[.095,.042],[0,.042]],20);
   cyl(0x1b1b22,0,.237,0,.105,.006,.105,null,0,16);
   kind=5;cyl(gilt,0,.248,0,.122,.014,.122,null,0,22);
   cyl(0x1f1e1c,0,.256,0,.106,.004,.106,null,0,22);
   for(let i=0;i<4;i++){
    let a=.51+1.6*i,dx=sin(a),dz=cos(a);
    const P=t=>[dx*.097*t,.11+.321*t,dz*.097*t],k=1-.119*sin(i*1.85),c=[0xaf552d,0xe8aa45,0xb8b3a5,0x202329][i];
    rod(c,P(.18),P(k),.016);rod(gilt,P(k-.135),P(k-.083),.017);
    if(i===1)rod(birch,P(k),P(k+.16),.016,.002);else rod(gilt,P(k),P(k+.038),.016,.014)
   }
 });
 // Brass ferrules inset on the angled legs and a narrow contrasting bead under the desk.
 kind=2;box(0xd5a265,-.72,1.116,1.697,5.841,.018,.013);
 kind=5;
 for(let s of [-1,1]){
  let x=-.72+s*2.76;
  for(let z of [.372,1.432])cyl(gilt,x+s*.008,.937,z,.065,.033,.065,null,0,14)
 }
 // Notebook, bookmark ribbon and pencil
 local(1.02,1.225,1.245,-.276,()=>{
   kind=4;box(0x985739,0,.026,0,.571,.052,.675,.014);
   kind=6;box(birch,0,.063,0,.554,.054,.657);
   box(0xfff7df,0,.095,0,.552,.01,.653);
   for(let i=0;i<13;i++)box(0x9fa6a4,0,.102,.282-.047*i,.498,.003,.003);
   box(0xa56434,.168,.104,.051,.023,.007,.755);
  for(let n=0;n<6;n++){
   const z=-.204+n*.047;
   box(0x526b7c,-.141,.106,z,.135+.031*sin(2*n),.004,.009);
   box(0x37576c,-.014,.106,z,.077+.037*cos(n),.004,.009)
  }
  for(let i=0;i<7;i++)cyl(gilt,-.263,.093,.252-.079*i,.021,.013,.021,flip,0,10);
   rod(0xd9954e,[-.223,.123,-.167],[.068,.123,.263],.016);
   rod(gilt,[.068,.123,.263],[.094,.123,.302],.016,.003)
 });
 local(1.727,1.225,.741,-.161,()=>{
  kind=2;cyl(bark,0,.019,0,.197,.037);
  kind=6;
  spun(0xf6e4c9,0,.037,0,[[.084,0],[.116,.023],[.133,.106],[.136,.273],[.132,.279],[.118,.279],[.113,.09],[.088,.061],[0,.051]]);
  tube(0xf7e4c2,[[.127,.265,0],[.216,.257,0],[.226,.187,0],[.19,.143,0],[.123,.114,0]],.019,18);
  cyl(0x392517,0,.278,0,.118,.011,.117);
  kind=5;
  spun(0x42625f,0,.037,0,[[.086,0],[.119,.023],[.134,.093],[.134,.101]],24);
  ring(0xb98d4b,0,.14,0,.133,.005,[PI/2,0,0]);
  ring(0x375457,0,.316,0,.128,.005,[PI/2,0,0]);
  ring(0x86532d,0,.286,0,.106,.004,[PI/2,0,0])
 });
 // Cantilevered green lamp with enamel shade, oak handle and brass knuckles.
 local(-3.293,1.225,.801,.085,()=>{
   kind=5;
   cyl(ironwork,0,.025,0,.222,.047,.214);
   cyl(green,0,.069,0,.22,.041,.16);cyl(gilt,0,.093,0,.056,.044);
   const pivot=[[-.008,.161,0],[-.195,.696,.043],[.414,1.052,.208],[.522,.984,.213]];
   for(let j=0;j<3;j++){
    for(let s of [-1,1]){
     const x=pivot[j].slice(),y=pivot[j+1].slice();x[2]+=.033*s;y[2]+=.033*s;
     rod(j>1?gilt:green,x,y,j===2?.026:.021)
    }
   }
   for(let v of pivot){cyl(green,...v,.058,.097,.058,flip,0,14);cyl(gilt,v[0],v[1],v[2]+.048,.029,.015,.028,flip,0,14)}
   cyl(gilt,0,.109,0,.031,.105);wireLamp();
   function wireLamp(){
    tube(inkWell,[[-.143,.069,0],[-.199,.13,.013],[-.193,.627,.067],[-.116,.787,.13],[.35,1.057,.222],[.437,1.049,.235]],.009)
   }
   const prev=group;
   group=group.clone().multiply(new T.Matrix4().makeRotationZ(.399).setPosition(.522,.984,.213));
   cyl(green,0,-.033,0,.076,.158,.062);
   spun(green,0,0,0,[[.069,-.069],[.124,-.106],[.163,-.159],[.234,-.306],[.254,-.324],[.254,-.336],[.239,-.336]],30);
   cyl(gilt,0,-.332,0,.252,.014);
   cyl(gilt,0,-.091,0,.11,.014,.103,null,0,22);
   for(let j=0;j<13;j++){
     let a=j*tau/13;
     orb(ironwork,.148*sin(a),-.126,.148*cos(a),.011,.012,.011,null,0,6)
   }
   cyl(0xffe1a2,0,-.345,0,.233,.016,.236,null,4);
   orb(0xfff2d4,0,-.353,0,.085,.044,.082,null,4);
   light(3,0,-.424,0,[1,.638,.339],4.91,2.68,[0,-1,.121],.216,.859,.123);
   light(3,.022,-.354,.012,[1,.572,.289],.739,2.09,[0,-.1,-1],-.996,.192,.122);
   group=prev
 },40);
 local(-2.426,1.225,1.313,.112,()=>{
  kind=4;box(green,0,.048,0,.541,.095,.424,.009);
  box(birch,.007,.052,.001,.532,.071,.428);
  box(0xa94b38,.031,.144,.022,.481,.094,.37,.009);
  box(0xf6dca9,.035,.145,.024,.479,.07,.372);
 });
 // Frame-and-panel cabinetry, naturally dyed book cloth, and gold tooling.
 local(3.164,0,.02,0,()=>{
  const foil=0xebbc6c,blackOak=0x472c24,patina=0x96703f;
  kind=12;
  box(0x694732,0,2.211,.039,1.334,4.411,.075);
  for(let s of [-1,1]){
    box(oakwood,s*.646,2.214,.331,.088,4.426,.664,.013);
    box(0xb67943,s*.646,2.609,.671,.041,3.509,.017);
  }
  kind=2;box(oakwood,0,4.422,.342,1.456,.109,.683,.018);
  box(bark,0,4.341,.365,1.32,.054,.562,.009);
  box(bark,0,.478,.35,1.263,.936,.628,.021);
  box(blackOak,0,.051,.365,1.23,.087,.648);
  for(let s of [-1,1]){
   let X=s*.301;
   kind=12;box(0x905c40,X,.492,.68,.588,.849,.066,.013);
   for(let k of [-1,1]){
     box(0xab7148,X+k*.253,.491,.725,.065,.828,.043,.01);
     box(0x955937,X,.491+k*.377,.725,.441,.074,.043,.01)
   }
   kind=5;cyl(patina,s*.075,.609,.749,.049,.016,.049,flip,0,14);
   cyl(gilt,s*.075,.609,.781,.025,.06,.029,flip,0,12);
   orb(gilt,s*.075,.609,.812,.035,.035,.025,null,0,12)
  }
  function volume(x,y,w,h,index,lean=0){
   const d=.356+.02*sin(index*.82),cloth=[0x334954,0x576459,0x9a4833,0xb69262,0xc4b693,0x314150,0x753629,0x687b74,0x4a3532][index%9],
      band=index%9===4?0x8a5b35:foil,title=index%3===0?0x61382d:0x27373a;
   local(x,y,.537+.028*sin(index*1.5),0,()=>{
    group=group.clone().multiply(new T.Matrix4().makeRotationZ(lean));
    kind=4;
    box(cloth,0,h/2,-d/2,w,h,d);
    kind=6;
    box(birch,0,h/2,-d*.51,w-.024,h+.001,d-.029);
    const g=new T.CylinderGeometry(1,1,h,14,3,true,-PI/2,PI);g.scale(w*.5,1,.036);
    kind=4;add(g,cloth,0,h/2,0);
    const mask=(a,b,c,span=.91)=>{
     const mesh=new T.CylinderGeometry(1,1,b,11,1,true,-span,2*span);
     mesh.scale(w*.5+.001,1,.037);add(mesh,c,0,a,0)
    };
    kind=5;
    mask(.039,.014,band,1.22);mask(h-.047,.009,band,1.24);
    if(index%4!==1){
     const m=h*.684;
     mask(m,.098,title,1.16);
     mask(m-.054,.008,band,1.19);mask(m+.054,.008,band,1.19);
     for(let i=0;i<3;i++)box(i>1?foil:parchment,0,m+.027-i*.024,.037,w*(i===2?.37:.62),.008,.004);
    }else{
     box(birch,0,h-.136,.037,w*.57,.074,.004);
     box(blackOak,0,h-.128,.04,w*.456,.009,.003);
     box(patina,0,h-.15,.04,w*.313,.007,.003)
    }
    if(index%3===0)mask(.087,.009,band,1.24);
    if(w>.107)cyl(band,0,.143,.038,.019,.005,.019,flip,0,6)
   })
  }
  for(let i=0;i<4;i++){
   const y=.983+i*.859;
   kind=2;box(oakwood,0,y,.34,1.217,.069,.659,.012);
   box(0xc18655,0,y+.007,.672,1.198,.018,.01);
   if(i===2){
    kind=6;
    // Hand-thrown celadon bottle, subtly fluted below its neck.
    local(-.286,y+.035,.394,0,()=>{
     const P=[[.093,0],[.096,.019],[.153,.071],[.181,.203],[.164,.295],[.14,.355],[.086,.408],[.064,.446],[.063,.514],[.075,.525],[.075,.544],[.055,.55],[.049,.523],[.046,.438]];
     const g=new T.LatheGeometry(P.map(([r,h])=>new T.Vector2(r,h)),48);
     const a=g.attributes.position;let start=(usedVertices*3);
     for(let i=0;i<a.count;i++){
      let h=a.getY(i),f=h>.045&&h<.444?1+.033*cos(PI*Math.floor(i/P.length)):1;
      a.setXYZ(i,a.getX(i)*f,h,a.getZ(i)*f)
     }
     g.computeVertexNormals();add(g,0x90b2a6,0,0,0);
     for(let i=0;i<a.count;i++){
      let v=a.getY(i),f=new T.Color(0x537870).lerp(new T.Color(0xc7e1d6),Math.min(1,v*2.3));
      rgb[start+i*3]=f.r;rgb[start+i*3+1]=f.g;rgb[start+i*3+2]=f.b
     }
     kind=5;cyl(foil,0,.518,0,.071,.013,.074,null,0,24);
     cyl(0x384944,0,.491,0,.05,.005,.05,null,0,16)
    });
    for(let k=0;k<3;k++){
     local(.274+.017*sin(k),y+.092+k*.112,.456,.038-.056*k,()=>{
      let cover=[navy,0xb88f52,0x775849][k],width=.536-k*.039;
      kind=4;box(cover,0,0,0,width,.112,.336);
      kind=6;box(birch,0,0,.005,width-.023,.079,.336);
      for(let s of [-1,1])box(0xb19874,0,.019*s,.173,width-.031,.004,.002)
     })
    }
    continue
   }
   let u=-.566;
   const widths=[[.12,.116,.149,.108,.137,.083,.144,.106],[.106,.119,.116,.146,.107,.092,.122],[.134,.103,.129,.14,.099,.086,.116,.144]][i===3?2:i];
   for(let j=0;j<widths.length;j++){
     const w=widths[j],h=.55+.089*sin(j*3.896+i*1.633)+.064*cos(2.66*j+.1*i);
     let last=i===1&&j===widths.length-1;
     if(last)u+=.14;
     volume(u+w*.5,y+.035+(last?.012:0),w,h,3+i*9+j+(i===3?4:0),last?.238:0);
     u+=w+.012
   }
  }
  // A small trailing philodendron softens the silhouette of the bookcase.
  local(.391,4.476,.353,0,()=>{
    kind=5;spun(0xe0c199,0,0,0,[[.118,0],[.131,.019],[.172,.177],[.177,.231],[.193,.236],[.193,.261],[.168,.273],[.155,.259]],28);
    cyl(0x382822,0,.243,0,.163,.017,.164,null,0,24);
    cyl(0xa97347,0,.191,0,.176,.019,.176,null,0,28);
    const leaf=(stem,end,r,j)=>{
     const v=V(...end).sub(V(...stem)),u=V(v.y,-v.x,.12*v.x+.097*v.y).normalize().multiplyScalar(r);
     const verts=[],ids=[];
     for(let n=0;n<=8;n++){
      let t=n/8,bend=sin(t*PI),core=V(...stem).addScaledVector(v,t);
      core.z+=.039*bend;
      const w=(n===0||n===8)?.011:Math.sqrt(bend)*(1.277-.72*t);
      for(let k=-1;k<=1;k++){
       const pt=core.clone().addScaledVector(u,w*k);
       pt.z-=Math.abs(k)*bend*.032;
       if(n&&k!==-1){let i=verts.length/3;ids.push(i-4,i-3,i,i,i-1,i-4)}
       verts.push(...pt.toArray())
      }
     }
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ids);g.computeVertexNormals();
     kind=1;add(g,[0x53783c,0x94a95c,0x4d7445,0x637e45,0x83975b][j%5],0,0,0);
     if(j%3===1)tube(0x9aab68,[stem,[(stem[0]+end[0])*.5,(stem[1]+end[1])*.5,(stem[2]+end[2])*.5+.042],end],.0039,7)
    };
    const stalk=0x638349;
    for(let j=0;j<11;j++){
     const a=j*2.4,h=.432+.208*(.5+.5*cos(a*.93)),f=.197+.092*sin(j);
     let p=[.036*sin(a),.231,.036*cos(a)],q=[f*sin(a)*.72,h-.093,f*cos(a)*.68],e=[.316*sin(a),h+.096*cos(a*1.69),.283*cos(a)];
     rod(stalk,p,q,.007);leaf(q,e,.072+.024*sin(j),j)
    }
    const tendril=[[.021,.236,.021],[.105,.371,.205],[.213,.181,.387],[.259,.074,.409],[.31,-.118,.427],[.366,-.303,.439],[.311,-.486,.449],[.379,-.679,.46],[.35,-.784,.486]];
    tube(stalk,tendril,.009,26);
    for(let i=2;i<tendril.length;i++){
     let [x,y,z]=tendril[i];
     for(let d of [-1,1]){let f=.97-.035*i;leaf(tendril[i],[x+d*f*(.129+.067*sin(3*i)),y-f*(.209+.071*sin(2*i+d)),z+.018],.098*f,i+(d>0?1:0))}
    }
  });
  spot(0,4.749,.033,3,honey,3.21,.759,1.051)
 });
 // Swivel chair. Tensioned charcoal mesh follows an S-curve in side elevation.
 local(1.163,0,3.055,-.464,()=>{
   kind=5;
   for(let i=0;i<5;i++)local(0,0,0,i*tau/5,()=>{
     for(let s of [-1,1]){
      cyl(inkWell,s*.042,.071,.533,.071,.046,.071,hori,0,14);
      cyl(ironwork,s*.067,.071,.533,.031,.009,.031,hori,0,12)
     }
     rod(ironwork,[0,.058,.533],[0,.18,.533],.026);
     rod(ironwork,[0,.307,0],[0,.179,.533],.059,.032);
     rod(0x555f60,[0,.351,0],[0,.2,.533],.021,.013)
   });
   cyl(ironwork,0,.399,0,.099,.303,.079);
   cyl(metal,0,.586,0,.067,.18);
   box(ironwork,0,.673,.036,.462,.16,.476,.067);
   box(inkWell,0,.723,-.008,.924,.108,.912,.049);
   kind=4;box(0x353c3e,0,.804,-.008,.967,.162,.928,.075);
   function surf(u,v){
    const w=.408+.07*sin(v*PI)+.035*v;
    return [u*w,.878+v*1.094-.082*v*u*u,.483+.242*v-.107*Math.exp(-((v-.26)**2)*21)-.193*u*u]
   }
   const pts=[],idx=[];
   for(let j=0;j<=18;j++)for(let i=0;i<=14;i++){
    let k=pts.length/3;pts.push(...surf((i-7)/7,j/18));if(j*i)idx.push(k-16,k-15,k,k-16,k,k-1)
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();add(g,0x494f50,0,0,0);
   kind=5;
   for(let s of [-1,1]){
    tube(inkWell,Array.from({length:13},(_,i)=>surf(s,i/12)),.031);
    tube(inkWell,Array.from({length:13},(_,i)=>surf(i/6-1,s===1?1:0)),.033);
    tube(0x686f70,[[s*.052,.7,.136],[s*.499,.735,.08],[s*.539,.839,.049],[s*.539,1.082,.049]],.036);
    box(ironwork,s*.539,1.103,-.022,.123,.066,.461,.027);
    tube(ironwork,[[s*.075,.621,.011],[s*.066,.716,.537],[s*.114,.977,.56],[s*.307,1.308,.493],[s*.441,1.556,.456]],.037)
   }
   tube(0x747977,[[0,.645,.318],[0,.712,.541],[0,.936,.593],[0,1.036,.586]],.039);
   box(0x373f40,0,1.141,.471,.597,.149,.091,.045);
   cyl(gilt,0,1.132,.536,.042,.043,.042,flip,0,14);
   // Thin woven warp and weft conform to the double-curved seat back.
   const warp=(d,side,steps,color,depth)=>{
    let pos=[],q=[];
    for(let i=0;i<=steps;i++)for(let j of [-1,1]){
     const t=i/steps,a=d+side*j;
     let v=steps===16?surf(a,.026+.945*t):surf(t*1.953-.9765,a);
     v[2]+=depth;let k=pos.length/3;pos.push(...v);
     if(i&&j===1){if(steps===16)q.push(k-3,k-2,k,k-3,k,k-1);else q.push(k-3,k,k-2,k-3,k-1,k)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(q);g.computeVertexNormals();add(g,color,0,0,0)
   };
   kind=4;
   for(let i=1;i<31;i++)warp(i/30*1.94-.97,.009,16,i%6===0?0x798281:0x252f32,.004);
   for(let i=1;i<28;i++)warp(.023+i/28*.951,.0039,22,0x596465,.007);
   kind=5;
   for(let s of [-1,1]){
    cyl(0x626763,s*.539,.988,.05,.041,.12,.041,null,0,12);
    box(0x313436,s*.539,1.143,-.022,.143,.028,.461,.013);
    cyl(0xbe9654,s*.437,1.558,.469,.026,.032,.027,flip,0,12);
    rod(ironwork,[s*.131,.666,.249],[s*.362,.623,.211],.012);
    box(inkWell,s*.388,.622,.201,.136,.043,.085,.017)
   }
   tube(0x636d69,[[-.338,1.177,.392],[-.23,1.151,.476],[0,1.145,.536],[.23,1.151,.476],[.338,1.177,.392]],.023)

 });
 // Soft spill onto the front edge of the desk.
 light(3,.251,3.451,2.294,pearl,1.619,3.773,[-.15,-1,-.133],.453,.905,.253);
 kind=saved;
}





// Fixtures are also real sources for the room-by-room lighting controls.
const lamps=[];
const tungsten=[1,.553,.241],honey=[1,.673,.365],pearl=[1,.82,.608],paper=[1,.935,.824],moon=[.582,.688,1];
function light(zone,x,y,z,col,power,range,dir=[0,-1,0],edge=-1,hot=.12,size=.108){
 const s=V(x,y,z).applyMatrix4(group),q=V(...dir).transformDirection(group);
 lamps.push({zone,x:s.x,y:s.y,z:s.z,c:col,power,range,dx:q.x,dy:q.y,dz:q.z,edge,hot,size})
}
const coal=0x353431,iron=0x666769,walnut=0x81543d,bronze=0xaf774a,sand=0xdab897,linen=0xffe6c5,plaster=0xe4dbca,
brass=0xc79657,lilac=0xa4aec6,lime=0x9bbe71,amber=0xffb260,globe=0xffebbb,malachite=0x317767,charcoal=0x292829;
// A black spun-metal gallery spot with a brass knuckle. It casts towards the picture, not straight down.
function spot(x,y,z,zone,hue=honey,power=2.7,span=.748,reach=.43){
 local(x,y,z,0,()=>{
  kind=5;
  cyl(coal,0,0,.04,.081,.085,.081,[PI/2,0,0],0,18);
  link(0x403933,[0,0,.067],[0,.041,reach],.022,.022,0,10);
  orb(brass,0,.041,reach,.049);
  cyl(0x34302a,0,-.06,reach-.045,.111,.19,.075,[.47,0,0],0,24);
  cyl(0xfff2cf,0,-.148,reach-.087,.09,.016,.09,[.47,0,0],zone+1,20);
  light(zone,0,-.181,reach-.092,hue,power,2.98,[0,-1,-.374],span,.953,.068);
  kind=0;
 },zone===1?10:zone===2?14:12)
}
function sconce(x,y,z,zone,hue=honey,scale=1,fixtureTag){
 local(x,y,z,0,()=>{
  const t=scale;
  kind=5;
  cyl(coal,0,0,.028,.126*t,.089,.126*t,[PI/2,0,0]);
  link(brass,[0,.005,.012],[0,.005,.27*t],.025,.025,0,10);
  cyl(brass,0,-.21*t,.252*t,.126*t,.094*t);
  cyl(brass,0,.21*t,.252*t,.126*t,.046*t);
  kind=1;
  cyl(0xffdfa5,0,0,.252*t,.124*t,.401*t,.124*t,null,zone+1,24);
  kind=0;
  for(let s of [-1,1])light(zone,0,.232*t*s,.23*t,hue,1.76,2.133,[0,s,-.244],.36,.929,.093);
 },fixtureTag??(zone===1?10:zone===2?14:12))
}
function pendant(x,y,z,zone,hue,power,rad=.336,drop=.679){
 local(x,y,z,0,()=>{
  kind=5;
  link(charcoal,[0,drop,0],[0,.198,0],.015,.015,0,10);
  cyl(charcoal,0,drop,0,.091,.043);
  cyl(brass,0,.218,0,.058,.116); 
  let prof=[[.012,.186],[.087,.18],[.133,.153],[.176,.11],[.206,.055],[.283,.015],[.334,.004],[.333,-.009],[.296,-.011],[.186,.023],[.164,.077],[.083,.136],[.012,.151]];
  const body=new T.LatheGeometry(prof.map(([r,h])=>new T.Vector2(r*rad/.334,h*rad/.334)),36);
  add(body,0x383a35,0,0,0);
  cyl(0xc2a878,0,-.006,0,rad,.024,rad,null,0,36);
  cyl(0xffe8b9,0,-.024,0,.945*rad,.012,.946*rad,null,zone+1,36);
  orb(0xfff4cf,0,-.051,0,.08,.063,.08,null,zone+1);
  light(zone,0,-.132,0,hue,power,5.493,[0,-1,0],.522,.907,.148);
  kind=0
 },zone===1?10:zone===2?14:12)
}
function boards(x,y,z,w,d,count,colors){
 kind=2;const width=d/count;
 for(let i=0;i<count;i++){
  let zz=z-d*.5+(i+.5)*width,cut=(i*7%11-5)*w/14;
  for(let [a,b] of [[-w/2,cut],[cut,w/2]])box(colors[Math.floor(random()*colors.length)],x+(a+b)/2,y-.04,zz,b-a-.009,.08,width-.012,0,null,0,.09);
 }
 kind=0;
}
function pane(x,y,z,w,h,d,c=walnut){
 kind=9;box(c,x,y,z,w,h,d,0,null,0,.067);kind=0
}
function trim(x,y,z,w,d,c=charcoal){box(c,x,y,z,w,.08,d)}
function louvres(x,y,z,count,h,step,c=walnut){kind=12;
 for(let i=0;i<count;i++)box(c,x+step*i,y,z,step*.59,h,.106,0,null,0,.18);kind=0
}
function tiles(x,y,z,w,d,nx,nz,c){kind=10;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  box(c[(i*17+j*7)%c.length],x+w*((i+.5)/nx-.5),y-.042,z+d*((j+.5)/nz-.5),w/nx-.012,.084,d/nz-.012,0,null,0,.078)
 }
kind=0;
}
function greenery(x,y,z,r,h){
 for(let j=0;j<14;j++){
  const a=j*2.4,dist=r*(.54+random()*.64),u=x+Math.sin(a)*dist,v=z+Math.cos(a)*dist,hh=h*(.23+random()*.75);
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(u-x,hh*.85,v-z).normalize());
  add(new T.SphereGeometry(1,6,4).scale(.077*h,hh*.50,.142*h),[0x397063,0x6a9762,0x2e6457,0x88ac64,0x529371][j%5],(x+u)*.5,y+hh*.43,(z+v)*.5,q)
 }
}
// Terraced house, motor room and planted front path
function footing(x0,x1,z0,z1,finish=0xb4a899){
 const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
 box(0x312d2a,x,-.461,z,w-.314,.409,d-.357,.089,null,0,.51);
 box(finish,x,-.204,z,w,.268,d,.052,null,0,.4);
 box(0x5c5149,x,-.088,z,w-.045,.085,d-.038,0,null,0,.42)
}

// Split section. The lounge has no intermediate slab. The working gallery
// projects beyond the garage, with one continuous open stair beside the hearth.
const level=4.682,wallZ=-4.94,peak=11.66;
const oakDark=0x654333,oakMid=0x995b37,oakEdge=0xca935c,skim=0xecdfca;
function scaled(u,v=u,w=u){group=group.clone().multiply(new T.Matrix4().makeScale(u,v,w))}
function lintel(c,a,b,h,d){
 const [x,y,z]=a,[X,Y,Z]=b;
 const g=new T.BoxGeometry(Math.hypot(x-X,y-Y,z-Z),h,d,32,2,2);
 const q=new T.Quaternion().setFromUnitVectors(V(1,0,0),V(X-x,Y-y,Z-z).normalize());
 add(g,c,(x+X)/2,(y+Y)/2,(z+Z)/2,q)
}
function wedge(x0,x1,y0,y1,bot,z,d,c){
 const count=Math.ceil((x1-x0)/.123);
 for(let i=0;i<count;i++){
  let w=(x1-x0)/count,h=y0+(y1-y0)*(i+.5)/count-bot;
  if(h>0) box(c,x0+(i+.5)*w,bot+h/2,z,w+.001,h,d,0,null,0,.139)
 }
}
tag=8;
footing(-14.22,-.414,-5.276,5.257,0xc2966d);
boards(-7.312,0,.011,13.738,10.419,28,[0xc68d5e,0xbc875d,0xc19064,0xbb7f54,0xb97f55]);
kind=2;
box(oakDark,-7.303,-.15,5.214,13.822,.278,.152,.031);
box(oakEdge,-7.303,-.052,5.27,13.817,.073,.062,.015);
kind=0;
// A lower, recessed motor room. The outer door is cut away along the viewer.
local(12.829,0,-1.558,0,()=>{
 const floorScale=1.055,wallScale=1.197;
 scaled(floorScale,wallScale,floorScale);
tag=5;
footing(-12.48,1.425,-1.145,5.644);

tiles(-5.521,0,2.318,13.846,6.551,10,5,[0xb4a694,0xb3a490,0xbaad9f]);

tag=5;
opening();pane(-12.242,1.69,1.403,.288,3.478,4.931,0xcfb899);closeOpening(1);
pane(-5.539,1.668,-1.031,13.867,3.518,.237,0xab8e75);
opening();pane(1.225,1.71,.277,.306,3.479,2.506,0xbb9b7e);closeOpening(2);
tag=30;kind=2;box(0x996540,-5.565,3.405,1.361,13.824,.137,.382,.02,null,0,.151);kind=0;

for(let i=0;i<2;i++){
 const x=i===0?-12.058:1.020;opening();
 box(0x6d4931,x,1.679,1.289,.116,3.323,.166,.014);closeOpening(i===1?2:1)
}
tag=5;
local(-9.591,0,-.839,0,()=>{scaled(1,.886,1);workbench()},26);
local(-4.624,0,-.838,0,()=>{scaled(1,.895,1);helmets()},25);
tag=5;
box(0x513b2a,-.591,1.693,-.864,3.275,3.351,.112);
louvres(-2.142,1.68,-.763,20,3.253,.164,0xa67147);
// Brushed-steel gear rail and wood hanger. The stock slat wall remains behind this kit.
local(-.654,0,-.702,0,()=>{
 const black=0x1b1c20,coal=0x303039,leather=0x333337,steel=0xb8babe,alloy=0x7e8289,red=0xe03737,white=0xf5eadb;
 const bolt=(x,y,z,r=.016,c=steel)=>cyl(c,x,y,z,r,.016,r,[PI*.5,0,0],0,8);
 function pipe(c,q,r,n=14){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(q.map(a=>V(...a))),n,r,7,false),c,0,0,0)
 }
 kind=5;
 for(const x of [-1.317,1.398]){
  box(0x373739,x,2.642,.05,.142,.375,.103,.015);
  for(const y of [2.512,2.777])bolt(x,y,.102);
  link(black,[x,2.545,.09],[x,2.684,.298],.018,.018,0,8);
  link(black,[x,2.681,.082],[x,2.681,.393],.033);
  orb(alloy,x,2.681,.378,.056,.056,.052,null,0,12)
 }
 link(alloy,[-1.394,2.681,.373],[1.476,2.681,.373],.026,.026,0,14);
 spot(-.142,3.126,.001,2,honey,2.43,.605,.885);
 // A collar, shoulders and sleeves constructed from asymmetric sections.
 local(-.451,0,.364,0,()=>{
  pipe(steel,[[0,2.382,0],[0,2.555,0],[0,2.664,.064],[0,2.746,0],[0,2.689,-.065],[0,2.631,-.035]],.016);
  kind=2;
  for(const a of [-1,1])pipe(0xab7242,[[0,2.424,0],[a*.134,2.389,.001],[a*.412,2.262,.002],[a*.49,2.215,.003]],.042);
  function form(rows,dir,crease,turn=0){
   return function(t,y,off=0){
    let j=1;while(j<rows.length-1&&rows[j][0]<y)j++;
    const a=rows[j-1],b=rows[j],f=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),mix=i=>a[i]*(1-f)+b[i]*f;
    let s=Math.sin(t),c=Math.cos(t),h=Math.pow(Math.abs(s),.84)*Math.sign(s),r=Math.pow(Math.abs(c),.82)*Math.sign(c);
    let fold=crease*Math.sin(6*t+13*y+turn)*Math.sin(4*t-6*y)*(.34+.66*Math.min(1,Math.abs(s)*2.19));
    return [dir*(mix(1)+(mix(2)+off+fold)*h),y+(1-.66*Math.abs(c))*Math.sin(3*t+turn)*.011,mix(3)+(mix(4)+off+fold)*r];
   }
  }
  function panel(col,m,n,F,reverse){
   const pts=[],ix=[];
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
    let k=pts.length/3;pts.push(...F(i/m,j/n));
    if(i&&j)ix.push(k-m-2,k-m-1,k,k,k-1,k-m-2)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(reverse?ix.reverse():ix);g.computeVertexNormals();add(g,col,0,0,0)
  }
  function stripe(prof,color,t0,t1,y0,y1,d=0,m=12,n=5){
   const sample=(v,t)=>typeof v==='function'?v(t):v;
   panel(color,m,n,(u,v)=>{let a=t0+(t1-t0)*u;return prof(a,sample(y0,a)*(1-v)+sample(y1,a)*v,d)},prof(.2,2)[0]<prof(-.2,2)[0]);
  }
  const body=form([[1.097,0,.376,-.014,.133],[1.161,0,.391,-.016,.142],[1.213,0,.383,-.015,.152],[1.337,0,.408,-.009,.162],[1.498,.009,.384,-.004,.149],[1.62,.012,.391,0,.158],[1.924,.002,.458,.018,.187],[2.023,.001,.459,.012,.173],[2.143,0,.48,.006,.158],[2.22,0,.409,0,.133],[2.306,0,.209,0,.109],[2.341,0,.149,0,.105]],1,.013);
  kind=7;
  stripe(body,leather,-PI,PI,1.097,2.341,0,38,39);
  stripe(body,black,-PI,PI,1.098,1.193,.012,31,4);
  const across=t=>1.933+.169*Math.min(1,Math.abs(t));
  stripe(body,red,-1.77,1.77,across,2.316,.012,33,7);
  stripe(body,white,-1.64,1.64,t=>across(t)-.079,t=>across(t)-.019,.013,31,3);
  kind=1;
  stripe(body,black,-PI,PI,2.306,2.428,.023,24,5);
  stripe(body,coal,-PI,PI,2.416,2.444,.027,24,1);
  kind=7;
  for(const a of [-1,1]){
   const arm=form([[1.066,.581,.09,.088,.076],[1.169,.593,.109,.069,.09],[1.275,.613,.109,.058,.086],[1.506,.636,.14,.019,.117],[1.657,.628,.12,-.008,.112],[1.722,.62,.129,-.001,.125],[1.993,.542,.15,0,.14],[2.099,.501,.163,.003,.145],[2.189,.461,.14,.009,.133],[2.259,.413,.096,.008,.102],[2.285,.387,.043,0,.046],[2.3,.334,.002,.015,.003]],a,.01,1+a);
   stripe(arm,leather,-PI,PI,1.066,2.3,0,22,27);
   stripe(arm,black,-PI,PI,1.066,1.213,.006,22,3);
   stripe(arm,red,-1.46,2.999,1.941,2.273,.007,19,8);
   stripe(arm,white,-1.48,2.999,1.838,1.913,.007,19,3);
   stripe(arm,red,-.188,1.921,t=>1.221+.07*Math.cos(t),t=>1.556-.22*Math.cos(t+1.322),.009,14,6);
   for(let j=0;j<4;j++)stripe(arm,coal,-.399,1.65,1.556+.036*j,1.571+.036*j,.013,8,1);
   orb(black,a*.528,2.159,.129,.097,.111,.032,[0,0,a*.25],0,12);
   orb(0x595b63,a*.528,2.161,.143,.079,.091,.027,[0,0,a*.25],0,12);
   const line=(t,y,h)=>body(a*t,y,h);
   pipe(black,[line(.752,1.188,.013),line(.687,1.451,.011),line(.798,1.749,.009),line(.689,1.885,.016)],.011);
   pipe(alloy,[line(.403,1.282,.012),line(.626,1.439,.015),line(.691,1.535,.012)],.007);
   const p=line(.691,1.533,.019);bolt(...p,.015);
   stripe(body,black,a<0?-1.732:.895,a<0?-.895:1.732,1.187,1.908,.015,8,9)
  }
  kind=5;
  const seam=Array.from({length:24},(_,i)=>body(0,1.114+i*.057,.027));
  pipe(black,seam,.027,27);pipe(steel,seam.map(([x,y,z])=>[x,y,z+.023]),.009,27);
  box(steel,.008,2.278,.192,.035,.077,.018,.005,[0,0,-.183]);
  // Alpinestars. A swept, open A joins the star over the wearer's left chest.
  // Two layers of applique, both conformed to the curved front panel.
  const badge=[[0,7],[1,12],[4,17],[9,23],[17,29],[26,34],[37,38],[48,40],[58,41],[31,49],[68,48],[88,66],[84,48],[125,48],[91,35],[99,12],[78,27],[43,5],[55,23],[45,17],[33,11],[22,6],[13,3],[5,3]];
  const cut=[[16,14],[20,14],[26,16],[34,19],[44,24],[57,32],[47,31],[39,29],[30,25],[22,20],[18,17],[16,15]];
  kind=1;
  function patch(color,scale,lift){
   const xy=points=>points.map(([x,y])=>new T.Vector2(.221+(x-60)*.00273*scale,2.144+(y-34)*.00277*scale));
   const outside=xy(badge),hole=xy(cut),vertices=[];
   for(const {x,y} of outside.concat(hole)){
    let l=0,r=1.42;
    for(let j=0;j<12;j++){const t=(l+r)*.5;if(body(t,y,lift)[0]<x)l=t;else r=t}
    vertices.push(...body((l+r)*.5,y,lift))
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   g.setIndex(T.ShapeUtils.triangulateShape(outside,[hole]).flat());
   g.computeVertexNormals();add(g,color,0,0,0,null,color===white?.195:0)
  }
  patch(black,1.105,.026);patch(white,1,.034);
 });
 // Two gauntlets, carbon knuckle cups and short hinged loops over the bar.
 for(const side of [-1,1])local(.937+.228*side,0,.369,side*.124,()=>{
  kind=5;ring(steel,0,2.641,0,.079,.011,[0,PI/2,0]);
  box(black,0,2.527,0,.055,.104,.06,.01);
  kind=7;
  cyl(black,0,2.406,0,.111,.218,.154,null,0,14);
  cyl(red,0,2.473,0,.144,.045,.154,null,0,14);
  cyl(coal,0,2.322,0,.124,.064,.13,null,0,14);
  orb(leather,0,2.162,.022,.149,.196,.073,null,0,13);
  orb(red,0,2.151,.082,.14,.077,.045,null,0,12);
  for(let n=0;n<4;n++){
   const x=side*(n-1.5)*.069,y=[1.844,1.805,1.83,1.885][n];
   const k=[x,2.087,.023],v=[x*1.09,(2.087+y)*.5,.033],t=[x*1.102,y,-.017];
   link(black,k,v,.036,.034,0,8);link(leather,v,t,.034,.029,0,8);orb(black,...t,.03,.036,.028,null,0,8);
   orb(0x89898c,x,2.145,.119,.032,.042,.023,null,0,8);
   orb(red,...v,.029,.026,.038,null,0,8);
  }
  link(black,[-side*.118,2.22,0],[-side*.173,2.013,-.049],.067,.04,0,10);
  orb(black,-side*.173,2.013,-.049,.042,.064,.044,null,0,9)
 });
 // Cleaner / wax aerosols and folded blue workshop cloths on a steel return shelf.
 kind=5;
 box(black,.85,1.249,.287,1.147,.061,.546,.015);
 box(coal,.85,1.283,.553,1.147,.097,.035,.008);
 for(const x of [.343,1.36]){
  box(black,x,1.282,.053,.126,.31,.088,.012);
  bolt(x,1.368,.102)
 }
 for(let j=0;j<3;j++){
  let x=.413+.202*j,h=[.493,.416,.376][j],y=1.28;
  cyl(alloy,x,y+h*.5,.339,.087,h,.087,null,0,16);
  cyl([0x2360a3,0xf5e9c7,red][j],x,y+h*.477,.339,.089,h*.831,.089,null,0,16);
  cyl(j?coal:0xffb129,x,y+h*.667,.339,.09,.067,.09,null,0,16);
  cyl(j===1?red:coal,x,y+h+.019,.339,.082,.064,.082,null,0,16);
  if(!j)link(red,[.446,y+.488,.356],[.563,y+.563,.356],.008,.008,0,7)
 }
 kind=1;
 for(let i=0;i<3;i++)box([0x32677b,0x408b9e,0x97bec7][i],1.141,1.322+i*.081,.311,.384,.083,.341,.036,[0,.064-.082*i,0]);
 kind=0;
});

opening();local(-12.084,2.049,2.571,PI*.5,()=>sconce(0,0,0,2,honey,1.12));closeOpening(1);
tag=30;
// Swivel fittings sit flush with the underside of the lintel.
kind=5;
tag=30;box(0x775335,-5.523,3.299,1.347,13.499,.159,.321,.024);
for(let [x,target] of [[-9.555,-9.398],[-6.639,-5.72],[-4.585,-3.44],[-1.806,-.941]]){
 cyl(brass,x,3.211,1.353,.124,.044);
 cyl(0x373430,x,3.132,1.357,.131,.134,.132,[-.205,0,0],0,30);
 cyl(0xffedc9,x,3.064,1.379,.114,.016,.114,[-.205,0,0],3,30);
 light(2,x,3.015,1.405,x<-7?pearl:[1,.817,.584],9.043,6.045,[(target-x)*.41,-1,.684],.57,.913,.157)
}
kind=0;
tag=5;
// One warm stone threshold across the entrance, with no dividing lines.
box(0x877463,-5.549,.005,5.431,13.754,.017,.165,.004);
for(let i=0;i<2;i++)box(0x483e3a,-5.549,.015,5.404+i*.055,13.662,.008,.017);
// Parked vehicles use the actual tile tops. A compressed tread patch
 // seats each tyre without displacing the axle or floating the kickstand.
 const garageFirst=(usedVertices*3);
 function parked(model,roll){
  return ()=>{
   group=group.clone().multiply(new T.Matrix4().makeRotationX(roll));
   model()
  }
 }
 local(-9.31,0,2.50,.811,()=>{
   scaled(1,floorScale/wallScale,1);
   formula()
 },6);
scaled(1,floorScale/wallScale,1);
local(-5.671,0,2.551,-.534,parked(motorbike,-.0977),7);
local(-3.126,0,2.852,-.56,parked(z500,-.089),16);
local(-.49,0,3.079,-.615,like,17);
 for(let j=garageFirst+1;j<(usedVertices*3);j+=3)if(p[j]<.00001)p[j]=0;

},5);
tag=5;
box(0x5f5347,7.143,2.052,-3.966,15.09,4.12,2.339,.023,null,0,.31);
tag=32;box(0x594330,6.964,4.268,-1.675,15.803,.283,6.638,.035,null,0,.27);
tag=5;
kind=12;
opening();box(0x825434,14.559,2.035,-.116,.562,4.131,5.379,.039);
box(0x453830,14.55,2.05,2.568,.541,4.101,.197,.024);
for(let x of [14.355,14.486,14.617,14.748])box(0xbe844e,x,2.031,2.68,.066,4.051,.062,.01);closeOpening(2);
kind=0;
tag=8;
pane(-7.437,3.948,-5.087,13.382,7.9,.307,skim);
opening();pane(-14.006,3.923,-.321,.272,7.888,9.557,0xd7ba98);closeOpening(1);
kind=9;
wedge(-14.11,-8.953,7.816,peak,7.87,-5.078,.289,skim);
wedge(-8.953,-.746,peak,10.105,7.878,-5.078,.289,skim);
kind=12;
for(let [x,y,h] of [[-13.799,3.98,7.946],[-7.59,5.568,11.133],[-.933,5.057,10.09]])box(oakDark,x,y,-4.83,.159,h,.201,.017);
kind=2;
box(oakDark,-7.629,.102,-4.849,12.727,.212,.158,.019);
opening();box(oakDark,-13.818,.102,-.301,.153,.212,9.307,.012);closeOpening(1);
lintel(oakMid,[-14.252,7.8,-5.016],[-8.96,11.779,-5.016],.28,.632);
lintel(oakMid,[-8.982,11.784,-5.016],[-.773,10.218,-5.016],.306,.62);
lintel(oakEdge,[-14.23,7.912,-4.698],[-8.96,11.835,-4.698],.07,.039);
lintel(oakEdge,[-8.982,11.85,-4.698],[-.773,10.288,-4.698],.07,.039);
opening();box(oakMid,-14.007,7.837,-.314,.457,.265,9.737,.025);
box(oakDark,-14,3.874,4.407,.362,7.842,.18,.021);closeOpening(1);
kind=0;
// Twin casements with a shallow fanlight, recessed bronze latch and linen side panels.
local(-10.66,1.124,-4.786,0,()=>{
 const W=2.888,H=4.106,R=2.858;
 kind=5;box(0x302821,0,H/2,-.049,W*2+.202,H+.218,.159,.015);
 local(0,0,0,0,()=>{
  kind=13;
  const skyMesh=new T.Shape();
  skyMesh.moveTo(-W,-.014);skyMesh.lineTo(W,-.014);skyMesh.lineTo(W,H);
  for(let i=1;i<=96;i++)skyMesh.lineTo(Math.cos(i*PI/96)*W,H+R*Math.sin(i*PI/96));
  skyMesh.closePath();
  add(new T.ShapeGeometry(skyMesh),0xcacaca,0,0,.058,null,1);
 },13);
 kind=5;
 function sweep(r,c,t,z){
  const arc=new T.CatmullRomCurve3(Array.from({length:53},(_,i)=>V(r*W*Math.cos(i*PI/52),H+r*R*Math.sin(i*PI/52),z)));
  add(new T.TubeGeometry(arc,88,t,10,false),c,0,0,0)
 }
 kind=2;
 sweep(1.016,oakDark,.142,.113);sweep(1.006,oakMid,.098,.187);
 kind=5;
 sweep(1,0x41392f,.066,.202);sweep(.981,0xc29563,.013,.196);
 for(let i=1;i<=3;i++){
  const t=PI*i/4;
  link(0x41382e,[0,H,.149],[W*Math.cos(t),H+R*Math.sin(t),.153],.022,.029,0,10)
 }
 for(let s of [-1,1]){
  kind=12;
  box(oakMid,s*(W+.085),H/2,.097,.214,H+.054,.242,.029);
  kind=5;
  box(0x403731,s*W,H/2,.174,.141,H+.061,.148,.015);
  box(0x473c33,s*W*.53,H/2,.174,.048,H+.022,.118,.009);
  for(let v of [1.236,2.613]){box(0x473c33,s*W*.767,v,.165,W*.45,.042,.079,.009)}
  for(let v of [.748,2.796]){
   cyl(0xad8047,s*W*.53,v,.252,.027,.161);
   cyl(0xd5b16d,s*W*.53,v+.082,.252,.032,.032)
  }
  box(0xb48b54,s*W*.53,H*.47,.25,.052,.224,.042,.01);
  link(0xd4a366,[s*W*.53,H*.47,.253],[s*W*.53,H*.47,.32],.026,.026,0,12);
  link(0xe5bc77,[s*W*.53,H*.47,.32],[s*W*.53,H*.47-.154,.34],.025,.02,0,12)
 }
 for(let y of [0,H])box(0x473831,0,y,.196,W*2+.185,.079,.13,.013);
 kind=2;box(0xb0784c,0,-.122,.132,W*2+.499,.169,.586,.039);
 box(0x583725,0,-.237,.056,W*2+.317,.087,.341,.015);
 // Bronze curtain rod and folded linen gathered below the middle of the window.
 kind=5;link(0x8f693f,[-3.122,H+.015,.356],[3.122,H+.015,.356],.029,.029,0,12);
 for(let s of [-1,1]){
  orb(0xbd915c,s*3.077,H+.015,.356,.063,.054,.054);
  const curl=(u,v)=>{
   const a=8.1*PI*u+.312*Math.sin(v*5+u*4),k=Math.sin(a)+.137*Math.sin(2*a+.153);
   const cinch=Math.exp(-((v-.617)**2)*62);
   const w=.805-.323*cinch+.075*v+.088*Math.sin(v*PI*2);
   return [s*(2.968-w*u+.017*k),H-.054-3.928*v+.041*k*v*v+.11*(1-u)*Math.sin(v*PI),.415+(.112-.056*cinch)*k+.085*v+.039*Math.sin(PI*u)]
  };
  function fabric(a,b,c){
   let xyz=[],tri=[],nu=57,nv=a===0?43:3;
   for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){
    const k=i*(nu+1)+j;
    const pt=curl(j/nu,a+i/nv*(b-a));
    if(a!==0)pt[2]+=.014;
    xyz.push(...pt);
    if(i*j)tri.push(k,k-1,k-nu-2,k,k-nu-2,k-nu-1)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(s<0?tri.reverse():tri);g.computeVertexNormals();const b0=(usedVertices*3);add(g,c,0,0,0);
   for(let k=b0;k<(usedVertices*3);k+=3){const shine=.784+.229*Math.sin((k-b0)/3%58/57*8.1*PI)+.042*Math.sin(n[k]*117.9);rgb[k]*=shine;rgb[k+1]*=shine;rgb[k+2]*=shine}
  }
  kind=1;
  fabric(0,1,0xdbc6a7);fabric(.966,.983,0xb69270);fabric(.606,.633,0x9b734a);
  kind=5;
  for(let j=0;j<6;j++){const a=curl(j/5,.004);ring(0xca9b5c,a[0],H-.025,.364,.053,.012,[0,PI/2,0])}
  const end=curl(.875,.62);
  link(0xd9ae71,[end[0],end[1],end[2]+.067],[end[0]-.03*s,end[1]-.243,end[2]+.112],.023,.014);
  cyl(0xc89858,end[0]-.03*s,end[1]-.316,end[2]+.112,.047,.137,.017,null,0,12)
 }
 kind=0;
},8);


local(-5.632,0,-4.914,0,fireplace,35);
kind=0;
{
 const first=usedVertices*3;
 local(-8.401,0,-3.21,.23,christmasTree,36);// Bend the low boughs back over the corner of the window seat.
 const ease=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)};
 for(let k=first;k<usedVertices*3;k+=3){
  const y=p[k+1];
  if(y<.44||y>1.32)continue;
  const reach=ease((-8.78-p[k])/.19)*ease((-3.28-p[k+2])/.217);
  p[k+1]+=.157*reach*ease((y-.44)/.089)*ease((1.32-y)/.57)
 }

}
local(-8.483,0,-3.109,0,()=>plant(0,0,0,2.742,0xe8d0af),37);
local(-12.63,0,.932,1.108,()=>{
  kind=12;
  box(0x965a39,0,2.032,-.107,4.503,4.111,.229,.036);
  kind=9;box(0xe0bd90,0,2.007,.019,3.783,3.955,.075,.016,null,0,.084);
  kind=2;box(0xb17a51,0,4.038,.057,4.641,.113,.464,.021);
  kind=0;
  local(0,0,.069,0,mediaStation,29)
 },29);
 {
   const base=(usedVertices*3);
   plant(-13.027,0,-3.571,2.039,0xe8d1ae);
   for(let i=base;i<(usedVertices*3);i+=3){
    const x=(p[i]+13.027)*.789,z=(p[i+2]+3.571)*.789;
    p[i]=-13.427+Math.max(-.316,x)+Math.min(0,x+.316)*.134;
    p[i+1]*=.858;
    p[i+2]=-4.142+Math.min(.55,Math.max(-.622,z))+.131*(Math.max(0,z-.55)+Math.min(0,z+.622));
   }
 }
local(-8.071,0,1.106,-1.087,()=>{
 // Woven rug, ribbed upholstery and oiled timber
 {
  const olive=0x525d3c,moss=0x63704a,needle=0x8b9066,teak=0x955633,rosewood=0x693721;
  const stitch=(c,pts,r,segs,closed=false,x=0,y=0,z=0,q=null)=>{
    const curve=new T.CatmullRomCurve3(pts.map(v=>V(...v)),closed);
    add(new T.TubeGeometry(curve,segs,r,5,closed),c,x,y,z,q)
  };
  // Continuous rounded cross sections, individual soft welts and raised corduroy ribs.
  function pad(c,x,y,z,w,h,d,rot,flutes,piping,front=true){
    const g=new T.BufferGeometry(),pts=[],tri=[],rings=[],q=euler(rot),N=32;
    const r=Math.min(w*.19,h*.273,d*.282),a=w/2-r,l=flutes?flutes*5:16;
    const pow=t=>Math.sign(t)*Math.abs(t)**.48;
    for(let j=-4;j<=l+4;j++){
      const u=Math.min(l,Math.max(0,j)),end=(j-u)*PI/8,side=Math.cos(end);
      const ax=(u/l*2-1)*a+r*Math.sin(end),gain=1-(ax/(w*.5))**2;
      const rib=flutes?.0054*Math.cos(tau*u*flutes/l)*side:0;
      const c1=h*.5-r*(1-side)+gain*.018+rib,c2=d*.5-r*(1-side)+gain*.021+rib;
      const ring=[];
      for(let i=0;i<N;i++){
        const t=tau*i/N,Y=pow(Math.cos(t)),Z=pow(Math.sin(t)),k=pts.length/3;
        ring.push([ax,c1*Y,c2*Z]);pts.push(...ring[i]);
        if(j>-4){
          let v=i===N-1?k+1-N:k+1;
          tri.push(k-N,v-N,v,k-N,v,k)
        }
      }
      rings.push(ring)
    }
    for(let j=2,k=pts.length/3-N;j<N;j++)tri.push(0,j,j-1,k,k+j-1,k+j);
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(tri);g.computeVertexNormals();
    add(g,c,x,y,z,q);
    if(piping){
      const contour=[],start=front?3:-5,finish=front?13:5;
      const edge=flutes?4:2;
      for(let j=edge;j<rings.length-edge;j+=flutes?5:2)contour.push(rings[j][(start+N)%N]);
      for(let i=start;i<=finish;i++)contour.push(rings[rings.length-2][(i+N)%N]);
      for(let j=rings.length-1-edge;j>=edge;j-=flutes?5:2)contour.push(rings[j][finish]);
      for(let i=finish;i>=start;i--)contour.push(rings[1][(i+N)%N]);
      stitch(piping,contour,.0095,88,true,x,y,z,q)
    }
  }
  const turn=(c,x,y,z,profile,N=40,aspect=1)=>{
    const g=new T.LatheGeometry(profile.map(([r,t])=>new T.Vector2(r,t)),N);
    g.scale(1,1,aspect);add(g,c,x,y,z)
  };
  kind=3;
  const oat=0xe0c69b,camel=0xac774f,cocoa=0x784c36,ivory=0xf6e1bd;
  box(oat,.01,.024,1.29,5.677,.044,3.321,.016,null,0,.087);
  function weave(x,z,w,d,c,y=.048){
    const plane=new T.PlaneGeometry(w,d,Math.ceil(w/.105),Math.ceil(d/.105));
    plane.rotateX(-PI*.5);add(plane,c,x,y,z)
  }
  for(let s of [-1,1]){
    for(let [a,w,c] of [[.047,.028,camel],[.105,.011,cocoa],[.271,.025,camel],[.319,.012,ivory]]){
      weave(.01,1.29+s*(1.66-a),5.677-2*a+w,w,c);
      weave(.01+s*(2.838-a),1.29,w,3.32-2*a,c)
    }
    for(let i=-16;i<=16;i++){
      const x=.01+i*.156,z=1.29+s*1.478;
      const g=new T.PlaneGeometry(.076,.076);g.rotateZ(PI*.25);g.rotateX(-PI*.5);
      add(g,i%4?camel:cocoa,x,.05,z)
    }
    for(let i=-9;i<=9;i++){
      const x=.01+s*2.656,z=1.29+i*.156;
      const g=new T.PlaneGeometry(.076,.076);g.rotateZ(PI*.25);g.rotateX(-PI*.5);
      add(g,i%4?camel:cocoa,x,.05,z)
    }
    for(let i=0;i<56;i++){
      const v=1.29+(i-27.5)*.057;
      box(i%3?ivory:oat,.01+s*2.871,.019,v,.102+Math.sin(i*2.1)*.016,.018,.033,0,[0,.09*Math.sin(i*5),0])
    }
  }
  // A hand-woven, low-contrast kilim. Each stepped lozenge is part of the pile.
  {
    const base=(usedVertices*3),nx=144,nz=72;
    const g=new T.PlaneGeometry(4.965,2.564,nx,nz);g.rotateX(-PI/2);
    const a=g.attributes.position;
    const yarn=[0xd4b889,0xc3a276,0x945337,0x966548,0x694b38,0xe5ceab,0x6e7453,0x8f845f].map(c=>new T.Color(c));
    const pile=(i,j)=>{
      const u=Math.abs(i-72),v=Math.abs(j-36);
      if(u===71||v===35)return 3;
      if(u>67||v>32)return (u+v)%4===0?5:1;
      const x=Math.abs(((i+12)%24)-12),z=Math.abs(((j)%24)-12),r=x+z;
      let q=(Math.round(i/24)+Math.floor(j/24))%2;
      if(r===12)return 1;
      if(r===10)return q?6:2;
      if(r===9)return q?7:3;
      if(r===6)return 5;
      if(r<5)return r===0?5:q?3:7;
      if(Math.min(x,z)<=1&&r<9)return 1;
      if(r>18&&r<=20)return q?7:3;
      if(r>21)return 5;
      return 0
    };
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const index=i+j*(nx+1);
      a.setY(index,.0014*(1+Math.cos(i*PI))+Math.sin(j*1.56)*.0008)
    }
    g.computeVertexNormals();add(g,oat,.01,.051,1.29);
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const off=base+3*(i+j*(nx+1)),col=yarn[pile(i,j)];
      const m=.978+.053*Math.sin(.498*j+2.34*i)+.045*Math.cos(1.5*j);
      rgb[off]=col.r*m;rgb[off+1]=col.g*m;rgb[off+2]=col.b*m
    }
  }
  // Woven jacquard pillows with soft, pinched tips, a folded hem and a welt.
  function jacquard(x,y,z,w,h,d,angles,pattern){
    const q=euler(angles),nx=36,ny=32;
    const palette=pattern===0?[0xf3e3bd,0x9a6445,0x796343,0xd7a957,0xbcb48f]:
      pattern===1?[0xbf5d33,0xf2c791,0xfcdaad,0x994321,0xce7f53]:
      [0xc89e4e,0xf1cf89,0x855c37,0xd7b776,0xdcac5f];
    const yarn=palette.map(c=>new T.Color(c));
    function sample(i,j){
      const u=Math.abs(i-nx*.5),v=Math.abs(j-ny*.5);
      if(pattern===0){
        let t=Math.min(u,Math.abs(16-u))+Math.min(v,Math.abs(16-v));
        return t===1?2:t<=3?3:t===6?1:t===7?4:0
      }
      if(pattern===1){
        const x=Math.abs((i%12)-6);
        if(u===17)return 3;
        if(Math.abs(v+x-6)<=1)return 1;
        return (v===x+7)?4:v+u<4?2:0;
      }
      if(u===12||u===15)return 2;
      if(u>=10)return 1;
      return (u+v===7||u+v===8)?1:u+v<4?2:0
    }
    function point(u,v,side){
      const dx=1-u*u,dy=1-v*v;
      const sag=.018*Math.sin(4*u+1.9*v)*dy;
      const tip=.8+.2*Math.pow(Math.abs(u*v),.5);
      const wr=(.009*Math.sin(18*u-1.8*v)+.005*Math.sin(21*u+v))*(1-dy)+.004*Math.sin(16*v)*(1-dx);
      return [u*w*.5*(1-.053*dy)+sag,v*h*.5*(1-.044*dx)+.009*Math.cos(4*u+1.2*v),side*((.49*Math.pow(Math.max(0,dx*dy),.425)+.082*tip)*d+wr*.67)]
    }
    const outlines=[];
    for(let side of [-1,1]){
      const pt=[],idx=[],base=(usedVertices*3);
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const k=i+j*(nx+1);pt.push(...point(2*i/nx-1,2*j/ny-1,side));
        if(i&&j)idx.push(...(side>0?[k-nx-2,k-nx-1,k,k-nx-2,k,k-1]:[k,k-nx-1,k-nx-2,k-1,k,k-nx-2]))
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pt,3));g.setIndex(idx);g.computeVertexNormals();
      add(g,palette[0],x,y,z,q);
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const off=base+3*(i+j*(nx+1)),color=yarn[sample(i,j)],m=.98-.052*Math.cos(j*PI+i*.2);
        rgb[off]=color.r*m;rgb[off+1]=color.g*m;rgb[off+2]=color.b*m
      }
      let outline=[];
      for(let k=0;k<4;k++)for(let j=0;j<14;j++){
        let s=2*j/14-1;
        outline.push(point(...[[s,-1],[1,s],[-s,1],[-1,-s]][k],side))
      }
      outlines.push(outline)
    }
    const sides=[],faces=[];
    for(let i=0;i<outlines[0].length;i++){
      const k=i*2,r=(i*2+2)%112;
      sides.push(...outlines[0][i],...outlines[1][i]);faces.push(k,r,r+1,k,r+1,k+1)
    }
    let seam=new T.BufferGeometry();
    seam.setAttribute('position',new T.Float32BufferAttribute(sides,3));seam.setIndex(faces);seam.computeVertexNormals();
    add(seam,palette[0],x,y,z,q);
    stitch(palette[pattern===0?3:1],outlines[1],.009,82,true,x,y,z,q);
  }

  local(-.08,0,-.558,0,()=>{
    kind=2;
    for(let s of [-1,1])for(let t of [-1,1])link(rosewood,[s*2.094,t>0?.045:0,t*.609],[s*2.011,.271,t*.538],.055,.083,0,10);
    box(teak,0,.251,0,4.51,.129,1.405,.049);
    kind=1;
    box(olive,0,.407,0,4.667,.266,1.562,.128);
    for(let i=-1;i<=1;i++){
      pad(moss,i*1.29,.657,.139,1.275,.291,1.268,[0,0,i*.003],14,needle,false);
      pad(i?0x5a6743:0x606c47,i*1.292,1.046,-.512,1.282,.998,.468,[-.159,i*.016,i*-.009],14,needle)
    }
    for(let s of [-1,1]){
      pad(olive,s*2.13,.752,-.019,.436,.858,1.599,null,5,needle,false);
      jacquard(s*1.535,1.118,-.102,.7,.654,.339,[-.281,s*-.125,s*-.196],s<0?0:1)
    }
    jacquard(-1.064,1.002,.088,.647,.425,.3,[-.175,.209,.069],2);
// Wool throw over the end cushion. Checks follow the folds and continue into a fringe.
    {
     const path=new T.CatmullRomCurve3([[2.39,.414,.11],[2.392,.594,.11],[2.383,1.093,.11],[2.335,1.188,.11],[2.245,1.218,.11],[2.041,1.222,.11],[1.934,1.166,.11],[1.88,.94,.11],[1.852,.856,.11],[1.684,.83,.11],[1.49,.822,.11]].map(a=>V(...a)));
     const fold=(a,b)=>{
       let f=path.getPointAt(a),v=b-.5,osc=.013*Math.sin(27*v+1.2*a)+.009*Math.sin(49*v-a);
       f.x+=Math.max(0,1-a*3)*(.017*Math.sin(17*v)+v*.049)+osc*Math.cos(a*5);
       f.y+=osc*Math.sin(a*3.21)+.033*Math.sin(6*v)*Math.max(0,1-3*a);
       f.z+=.251+v*.749+a*.041+.011*Math.sin(a*8+v*4);
       return f
     };
     let cloth=[],tri=[],colors=[],M=36,N=58;
     for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
       let k=i*(M+1)+j,pt=fold(i/N,j/M);cloth.push(...pt.toArray());
       const st=(i%14===3||j%12===2),chk=((i%14<7?1:0)+(j%12<6?1:0));
       colors.push(...new T.Color(st?0x944e34:[0xe8dac4,0xc49a6b,0x795444][chk]).toArray());
       if(i&&j)tri.push(k,k-M-2,k-1,k,k-M-1,k-M-2)
     }
     let g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(cloth,3));g.setIndex(tri);g.computeVertexNormals();let base=(usedVertices*3);
     kind=3;add(g,0xffffff,0,0,0);for(let i=0;i<colors.length;i++)rgb[base+i]=colors[i];
     for(let j=0;j<=M;j++){
       let pt=fold(0,j/M);link(j%4?0xf5e4bd:0xc69871,pt.toArray(),pt.clone().add(V(.01,-.093-.027*Math.cos(j*2.3),Math.sin(j*3)*.016)).toArray(),.009,.006,0,6)
     }
    }
  });
  // Sculpted edge and tripod, a single clothbound monograph and a glazed cup
  local(.366,0,1.527,.11,()=>{
    kind=2;
    for(let i=0;i<3;i++)local(0,0,0,i*tau/3,()=>{
      link(rosewood,[0,.046,.483],[0,.572,.219],.043,.082,0,12);
      link(teak,[0,.326,.351],[0,.58,.617],.05,.048,0,10)
    });
    turn(rosewood,0,.504,0,[[0,0],[.274,0],[.319,.044],[.319,.064],[0,.064]],36);
    turn(teak,0,.612,0,[[0,-.063],[.731,-.063],[.796,-.021],[.807,-.003],[.807,.026],[.799,.048],[.785,.055],[.632,.055],[.418,.055],[.218,.055],[0,.055]],56,.927);
    kind=5;
    turn(0xce9d5d,0,.612,0,[[.786,-.03],[.798,-.022],[.799,-.012]],56,.927);
    kind=0;
    local(-.245,.667,-.029,-.309,()=>{
      const bookBlue=0x2d4854;
      box(bookBlue,0,.009,0,.439,.018,.579);
      box(0xe9d0af,.002,.047,0,.412,.062,.551);
      box(bookBlue,-.212,.047,0,.022,.089,.58,.009);
      box(bookBlue,0,.085,0,.439,.016,.579);
      cyl(0xe0a55c,.036,.095,-.021,.113,.004,.113,null,0,24);
      for(let j=0;j<2;j++)box(0xffdfae,-.045,.096,.169+j*.034,.236-j*.087,.004,.013)
    });
    local(.282,.667,.039,.25,()=>{
      const cup=0xe9d6af;
      turn(0x6a3524,0,0,0,[[0,0],[.168,0],[.18,.007],[.173,.022],[0,.022]],32);
      turn(cup,0,.022,0,[[0,0],[.074,0],[.083,.01],[.095,.019],[.114,.07],[.12,.204],[.115,.211],[.106,.211],[.102,.148],[0,.14]],36);
      cyl(0x532915,0,.202,0,.106,.007,.106);
      ring(0x9f6332,0,.207,0,.09,.008,[PI/2,0,0]);
      kind=4;
      stitch(0xe2bd94,[[.03,.211,-.078],[-.023,.211,-.063],[-.056,.211,-.036],[-.045,.211,-.018],[-.028,.211,-.035],[.035,.211,-.049],[.047,.211,-.017],[-.036,.211,.012],[-.013,.211,.028],[.028,.211,.004],[.013,.211,.048],[.027,.211,.069]],.006,24);
      kind=6;
      ring(0xb77953,0,.19,0,.118,.006,[PI/2,0,0]);
      stitch(cup,[[.109,.197,0],[.181,.189,0],[.189,.136,0],[.163,.093,0],[.105,.078,0]],.017,15)
    })
  });
  local(-.715,0,1.979,0,()=>{
    kind=2;
    turn(rosewood,0,.05,0,[[0,0],[.283,0],[.291,.023],[.238,.059],[.168,.221],[.184,.294],[.221,.312],[0,.312]]);
    kind=0;
    turn(0xe3c49d,0,.405,0,[[0,-.051],[.452,-.051],[.494,-.026],[.499,.021],[.488,.037],[.466,.042],[.291,.042],[.145,.042],[0,.042]]);
    // Art pottery and a small three-stem arrangement.
    kind=6;
    turn(0x557773,0,.447,0,[[0,0],[.089,0],[.108,.023],[.136,.11],[.122,.178],[.052,.241],[.047,.311],[.056,.319],[.058,.331],[.034,.332],[.032,.279]],24);
    kind=5;ring(0xb7925f,0,.77,0,.055,.005,[PI/2,0,0]);
    kind=0;
    for(let j=0;j<3;j++){
      let bend=[-.19,.042,.203][j],reach=[.316,.484,.343][j],z=[.029,-.081,.053][j];
      const locus=t=>[bend*t*t,.74+t*reach,z*t];
      stitch(0x77654a,[locus(0),locus(.3),locus(.65),locus(1)],.005,8);
      for(let k=0;k<5;k++){
        let t=.31+k*.138,side=k%2===0?1:-1,[x,y,b]=locus(t);
        orb([0x667843,0x779064,0x8c9b7b][(j+k)%3],x+.038*side,y+.043,b-.011,.041,.087,.019,[.18,j*.129,-.782*side],0,8)
      }
    }

  });
  // Open walnut lounge chair. The saddle leather floats between splayed side frames.
  local(2.566,0,1.502,-1.255,()=>{
    kind=2;
    for(let s of [-1,1]){
      const x=s*.701;
      link(rosewood,[x,.064,.654],[x,.935,.295],.045,.07,0,12);
      link(rosewood,[x,.049,-.626],[x,.523,.489],.052,.074,0,12);
      link(teak,[x,.261,-.244],[x,1.354,-.663],.069,.057,0,12);
      box(teak,x,.951,-.009,.159,.094,1.103,.042,[-.047,0,0]);
      kind=5;
      for(let [y,z] of [[.508,.455],[.318,-.234],[.935,.301]])cyl(0xb7884b,s*.774,y,z,.029,.019,.029,[0,0,PI/2],0,12);
      kind=2
    }
    box(rosewood,0,.449,.024,1.421,.104,1.142,.044,[-.112,0,0]);
    for(let y of [.74,1.261])box(teak,0,y,-.512-(y-.74)*.386,1.407,.155,.091,.043,[-.36,0,0]);
    kind=19;
    pad(0xbd693e,0,.631,.073,1.298,.299,1.191,[-.116,0,0],0,0xe3a06c,false);
    pad(0xb45b33,0,1.117,-.438,1.306,1.164,.33,[-.329,0,0],0,0xdd8854);
    for(let x of [-.283,.283])orb(0x864122,x,1.198,-.269,.036,.036,.018,[-.329,0,0],0,10)
    // Rounded saddle straps are visible from the stairway, even when the seats face away.
    const oldKind=kind;
    for(const s of [-1,1]){
      const x=s*.452;
      kind=19;
      const out=[[.605,-.507],[.635,-.567],[.698,-.588],[.776,-.607],[.835,-.611],[.922,-.639],[1.026,-.673],[1.141,-.715],[1.204,-.749],[1.28,-.788],[1.307,-.789],[1.338,-.771],[1.356,-.731],[1.344,-.688]];
      const pts=[],indices=[];
      for(let j=0;j<out.length;j++){
        let [yy,zz]=out[j];
        for(let i=0;i<5;i++)pts.push(x+.038*(i-2),yy,zz-.005*(1-Math.abs(i-2)/2));
        if(j)for(let i=1;i<5;i++){
          const k=j*5+i;indices.push(k,k-5,k-6,k,k-6,k-1)
        }
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      g.setIndex(indices);g.computeVertexNormals();add(g,0xbc7445,0,0,0);
      for(let u of [-.068,.068]){
        stitch(0x704125,out.map(([y,z])=>[x+u,y,z-.004]),.009,22);
        for(let k=0;k<13;k++){
          const y=.723+k*.044;
          const pos=y=>{const j=out.findIndex(([a])=>a>y),[a,b]=out[j-1],[c,d]=out[j];return [x+u*.74,y,b+(y-a)*(d-b)/(c-a)-.009]};
          link(0xefbc7d,pos(y),pos(y+.025),.004,.004,0,5)
        }
      }
      kind=5;
      for(let [y,z] of [[.737,-.611],[1.263,-.791]]){
        cyl(0xc89955,x,y,z,.033,.014,.03,[PI/2-.338,0,0],0,14);
        orb(0xe6bc77,x,y,z-.012,.018,.018,.008,null,0,8)
      }
      for(let [z,d] of [[-.626,.508],[.654,-.041]])link(0xb28f5c,[s*.701,z>0?.063:.044,z],[s*.701,z>0?.111:.092,z+d*.21],.047,.05,0,10);
      kind=2;
      box(0xc28953,s*.701,.977,-.008,.125,.052,1.036,.024,[-.047,0,0])
    }
    kind=4;
    kind=oldKind;

  });
  kind=0
 }


},38);


local(-10.627,0,-1.417,0,()=>{
  cyl(coal,0,.064,0,.36,.123);
  cyl(brass,0,1.109,0,.035,2.123);
  kind=1;
  let shade=new T.CylinderGeometry(.32,.51,.716,80,8,true);
  const v=shade.attributes.position;
  for(let i=0;i<v.count;i++){
   let f=i%81%2?.975:1.014;
   v.setXYZ(i,v.getX(i)*f,v.getY(i),v.getZ(i)*f)
  }
  add(shade,0xffe6b4,0,2.292,0,null,2);
  kind=5;
  ring(0x83623c,0,1.936,0,.507,.011,[PI/2,0,0]);
  ring(0xb98f63,0,2.65,0,.325,.013,[PI/2,0,0]);
  orb(0xffedc8,0,2.188,0,.143,.141,.143,null,2);
  light(1,0,1.955,0,honey,8.533,4.71,[0,-1,0],.25,.744,.153);
  light(1,0,2.6,0,honey,.926,3.59,[0,1,0],.42,.902,.161);
  light(1,0,2.31,0,tungsten,1.018,3.25,[0,-1,0],-1,.01,.338);
  kind=0;
 },39);
local(-4.981,0,4.18,.054,zeno,15);
tag=8;
light(1,-5.283,4.593,5.771,paper,6.468,5.968,[.19,-1,-.47],.312,.885,.318);
plant(-13.142,0,4.107,1.491,0xd8c1a4);
opening();for(let z of [-2.873,4.026])local(-13.85,4.448,z,PI/2,()=>sconce(0,0,0,1,honey,1.28),10);
local(-13.821,0,.938,PI/2,()=>{
 kind=12;
 for(let i=-16;i<=16;i++)box(i%3?0x986448:0xb57950,i*.157,5.97,.013,.095,3.495,.073,0,null,0,.199);
 kind=2;box(oakMid,0,4.184,.13,5.287,.094,.442,.018);kind=0;
},8);closeOpening(1);
light(1,-8.37,3.622,1.748,pearl,7.6,6.832,[.34,-1,0],.014,.782,.52);
light(1,-5.341,3.723,2.15,honey,3.012,5.131,[.225,-1,-.365],.221,.839,.25);
// A cluster of opal pendants hangs from the ridge, leaving the view open.
kind=2;
box(oakDark,-8.949,11.588,-2.22,.224,.235,5.68,.018);
tag=10;
sconce(-2.036,7.212,-4.927,1,honey,1.36);
sconce(-2.036,3.09,-4.912,1,honey,1.21);
for(let [x,z,y,r] of [[-8.95,-1.25,8.504,.432],[-8.95,.361,7.36,.333],[-8.95,-2.887,9.382,.352]]){
 kind=5;
 link(0x342a24,[x,11.52,z],[x,y+r,z],.013,.014,0,9);
 cyl(0xc99650,x,y+r,z,r*.349,.165,r*.348);
 cyl(0x47352c,x,11.463,z,.112,.108);
 kind=6;
 {
 const start=(usedVertices*3)/3;
 orb(0xffd9a2,x,y,z,r,r,r,null,2,38);
 for(let i=start;i<(usedVertices*3)/3;i++){
   const j=i*3,Y=n[j+1],X=n[j],Z=n[j+2],rib=.965+.035*Math.cos(Math.atan2(X,Z)*28);
   const w=rib*(.543+.43*Math.pow(Math.max(0,1-Y*Y),.758)+.079*Math.max(0,Z))
   rgb[j]*=w;rgb[j+1]*=w*(1-.123*Y);rgb[j+2]*=w*(1-.154*Y)
 }
 kind=5;cyl(0xbca174,x,y+r*.965,z,r*.308,.052,r*.218);cyl(0x87512f,x,y-r*.982,z,.062,.039,.074);
}
 ring(0xc69761,x,y+.025,z,r+.004,.012,[PI/2,0,0]);
 light(1,x,y-.26,z,[1,.625,.325],3.341,6.74,[0,-1,0],-.719,.451,.257)
}
kind=0;
light(1,-9.87,7.641,-3.44,[.45,.643,1],1.21,7.87,[0,-1,.32],-.12,.78,.34);




// The study shares the double-height volume and cantilevers over the new opening.
tag=20;kind=2;
box(0x54382b,6.866,4.49,-1.716,16.005,.243,6.77,.043,null,0,.134);
box(0xa66f4b,6.866,4.55,1.63,16.004,.256,.161,.033,null,0,.138);
box(0xa06c42,-1.075,4.491,-1.71,.128,.361,6.78,.022);
box(0xe5bc80,6.866,4.636,1.706,15.998,.036,.025);
boards(6.862,level,-1.715,15.953,6.68,19,[0xc99462,0xcf9964,0xc28e5c,0xc69363,0xc9946c]);
kind=0;tag=11;
pane(6.95,7.426,-5.076,15.637,5.615,.267,0xe1ceaf);
opening();pane(14.717,7.384,-2.677,.243,5.578,4.919,0xd9c7b2);closeOpening(2);
box(0x9c6d49,6.877,10.214,-5.051,16.02,.251,.481,.029);
opening();box(0x9c6d49,14.713,10.195,-2.664,.339,.227,5.017,.018);closeOpening(2);
box(0x9f6f4b,6.921,4.773,-4.902,15.566,.181,.121,.014);
louvres(-.771,7.367,-4.849,23,5.428,.148,0x925e38);
louvres(11.001,7.367,-4.849,24,5.428,.149,0x925e38);
local(6.756,level,-4.929,0,studyWall,33);
local(0,level,0,0,equipment,11);
plant(1.858,level,-4.223,1.488,0xeee1c6);
plant(13.599,level,-3.924,1.844,0xe3ceaf);
for(let x of [.826,13.02])sconce(x,8.526,-4.762,3,honey,1.142);
kind=5;
for(let [x,z] of [[1.173,-1.825],[11.745,-.665]]){
 box(0x473832,x,10.119,(z-4.89)*.5,.063,.067,4.98+z);
 pendant(x,8.903,z,3,pearl,x<2?10.302:13.761,.365,1.209)
}
kind=0;
light(3,6.521,8.193,.589,pearl,7.43,6.486,[0,-1,-.798],.08,.845,.553);
light(3,11.953,7.56,1.39,[1,.94,.877],1.793,4.479,[-.08,-.686,-1],.243,.808,.243);
tag=31;
local(-1.32,0,0,0,()=>{
function rail(a,b,m){
 const lerp=t=>a.map((v,j)=>v+t*(b[j]-v));
 const addY=([x,y,z],h)=>[x,y+h,z];
 for(let i=0;i<=m;i++){
  let pt=lerp(i/m);
  link(0x574335,pt,addY(pt,.891),.022,.022,0,9);
  cyl(brass,pt[0],pt[1]+.053,pt[2],.043,.112,.033,null,0,9)
 }
 link(0x784726,addY(a,.92),addY(b,.92),.05,.05,0,16);
 link(0xd0a16a,addY(a,.969),addY(b,.969),.012,.012,0,10)
}
rail([.308,level,1.511],[15.973,level,1.511],16);
rail([.308,level,-2.669],[.308,level,1.511],5);
// Winding approach to the landing. Each step has its own timber edge and a recessed riser.
tag=21;
const steps=17,edgeP=(t,s)=>[-.863-.102*(1-t)**2+s,level*t,4.746-t*7.515];
for(let i=0;i<steps;i++){
 const t=(i+.5)/steps,[x,y,z]=edgeP(t,0),h=level*(i+1)/steps;
 kind=2;
 box(0x945d37,x,h-.167,z-.139,1.884,.251,.156,.014);
 box(0x714329,x,h-.135,z,1.892,.139,.485,.017);
 box(0xc78b53,x,h-.048,z,1.948,.097,.561,.021,null,0,.1);
 box(0xedb877,x,h-.038,z+.277,1.889,.035,.016,.006);
 if(i%3===0){
  box(0x6f4828,x+.455,h-.153,z+.234,.306,.079,.038,.012);
  box(0xffd18b,x+.455,h-.157,z+.254,.243,.022,.009,0,null,2);
  light(1,x+.456,h-.166,z+.271,honey,.385,1.025,[0,-.8,.88],.16,.89,.034)
 }
}
kind=5;
for(let s of [-.899,.899]){
 let pts=[];
 for(let i=0;i<steps;i++){
  const t=(i+.5)/steps,[x,y,z]=edgeP(t,s);
  
  if(!(i%2)){
   const rise=.5*level/steps;
   link(0x433631,[x,y+rise,z],[x,y+1.037,z],.027,.027,0,10);
   cyl(brass,x,y+rise+.032,z,.047,.068,.043,null,0,12);
   cyl(0x433631,x,y+rise+.007,z,.073,.017,.073,null,0,12);
   cyl(0xbf8855,x,y+.991,z,.034,.046,.034,null,0,12)
  }
  pts.push(V(x,y+1.036,z));
 }
 add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),44,.038,12,false),0x884620,0,0,0);
 const line=Array.from({length:17},(_,i)=>V(...edgeP((i/16)*.912+.052,s)).add(V(0,-.134,0)));
 add(new T.TubeGeometry(new T.CatmullRomCurve3(line),44,.052,10,false),0x3d3932,0,0,0)
}
for(let s of [-.899,.899]){
 let p0=edgeP(.032,s);
 cyl(brass,p0[0],p0[1]+1.014,p0[2],.047,.109,.059);
 orb(0xd3a263,p0[0],p0[1]+1.109,p0[2],.077,.082,.077)
}
kind=2;
box(oakMid,-.936,4.529,-3.854,2.268,.244,2.202,.019);
boards(-.939,level,-3.843,2.253,2.098,6,[0xb87b46,0xc48f5c]);

rail([-2.022,level,-4.842],[-2.022,level,-2.812],3);
for(let s of [-.899,.899]){
 const a=edgeP(16.5/17,s),b=s<0?[-2.022,level+.92,-2.812]:[.308,level+.92,-2.669];
 const u=[a[0],a[1]+1.036,a[2]];
 const mid=[s<0?-1.857:.093,level+.92,-2.685];
 link(0x87512b,u,mid,.046,.046,0,14);
 link(0x87512b,mid,b,.046,.046,0,14);
 for(const point of [u,mid,b])orb(brass,...point,.051,.052,.051,null,0,12)
}
// Oak panelling runs below the landing lamp and follows the line of the rail.
kind=2;
for(let i=0;i<8;i++)box([0x916343,0xa0704b,0x926547][i%3],-1.91+i*.218,level+.612,-4.878,.213,1.224,.083,.008);
box(0x6b412b,-1.144,level+1.217,-4.842,1.786,.079,.143,.009);
box(0xc5905d,-1.144,level+1.281,-4.819,1.829,.058,.193,.012);
box(0xbf8f59,-1.144,level+.079,-4.816,1.776,.145,.064,.008);
box(0x352c23,-1.144,level+.212,-4.768,.246,.096,.025,.008);
box(0xffda9e,-1.144,level+.21,-4.751,.174,.028,.013,0,null,2);
kind=12;box(0x8c5731,.596,2.291,-.53,.576,4.612,6.355,.03);
for(let i=0;i<4;i++)box(0xd09b5e,.271+.182*i,2.099,2.658,.093,4.192,.068,.011);
kind=0;
local(.56,3.403,2.715,0,()=>sconce(0,0,0,1,honey,.86,21));
plant(.379,0,4.389,1.289,0xd3ac83);


},31);


// Walnut reading bench at the arched window, ribbed drawers, pulls and a flax cushion.
tag=8;
local(-10.968,0,-4.024,0,()=>{
 kind=12;
 box(0x5e3d2d,0,.343,0,3.86,.491,.954,.046);
 kind=2;
 box(0xa76d3e,0,.608,0,3.965,.089,1.037,.036);
 box(0x704129,0,.115,.024,3.613,.213,.811,.019);
 for(let j=-1;j<2;j++){
  kind=2;
  box(0x9d5d3a,j*1.245,.327,.486,1.219,.412,.062,.019);
  for(let k=-2;k<=2;k++)box(0x7a4327,j*1.245,.327+k*.072,.521,1.166,.008,.01);
  kind=5;
  box(0xbd9257,j*1.245,.376,.543,.448,.043,.069,.01)
 }
 kind=1;
 box(0xa09b75,-.421,.754,0,2.974,.198,.897,.092);
 kind=21;box(0xce7042,-1.39,1.161,-.17,.625,.622,.177,.087,[-.248,.25,-.137]);
 kind=20;box(0xffefce,-.824,1.139,.062,.581,.519,.224,.111,[-.188,-.126,.072]);
 kind=4;
 for(let j=0;j<3;j++)local(1.432,.652+j*.094,0,.09*Math.sin(7*j),()=>{
   box([0xab683b,0xf4dfad,0x294042][j],0,.046,0,.606,.093,.48,.012);
   box(0xd1bd95,0,.046,.241,.557,.061,.006)
 });
 plant(1.422,.935,0,.581,0xe6d1a7);kind=0;
});
// Upper ledge and a second set of reveals emphasize depth at the cut edge.
kind=2;
lintel(0x62402c,[-14.103,7.647,-4.79],[-8.939,11.524,-4.79],.068,.174);
lintel(0x62402c,[-8.949,11.521,-4.79],[-.8,9.958,-4.79],.068,.174);
kind=0;
// A segmented curved lintel makes the garage read as a single bay.
tag=30;
kind=2;
for(let s of [-1,1]){
 let x0=s<0?-.333:14.249;
 for(let layer=0;layer<2;layer++){
   const c=layer?0xa87946:0x73452b;
   let pts=[],r=1.037,z0=layer?2.267:2.163,bar=layer?.026:.094;
   for(let i=0;i<=24;i++){
    const t=PI/2*i/24,x=x0-s*r*(1-Math.cos(t)),y=3.168+Math.sin(t)*r;
    pts.push(V(x,y,z0))
   }
   add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),36,bar,12,false),c,0,0,0);
   box(c,x0,1.586,z0,bar*1.68,3.166,bar*1.55,.011);
   if(layer===0){
     const path=new T.Shape();path.moveTo(pts[0].x,pts[0].y);
     pts.forEach(pt=>path.lineTo(pt.x,pt.y));path.lineTo(x0,4.205);path.closePath();
     const g=new T.ExtrudeGeometry(path,{depth:.223,bevelEnabled:false});
     add(g,c,0,0,2.007)
   }
 }
}
box(0x72492c,6.948,4.299,1.971,14.848,.152,.862,.039,null,0,.189);
box(0x945937,6.95,4.228,2.201,14.821,.149,.149,.031);
box(0xbd8b51,6.949,4.185,2.296,12.568,.037,.034,.009);
box(0x573622,6.948,4.369,2.21,14.839,.073,.13,.021);
kind=5;
for(let x of [1.737,5.152,8.749,12.17]){
 cyl(0x423d38,x,4.176,1.984,.173,.128,.166);
 cyl(0xd1a866,x,4.118,1.984,.147,.022);
 cyl(0xffe7c4,x,4.105,1.984,.112,.016,.112,null,3);
 light(2,x,4.074,1.984,pearl,3.481,5.63,[.02,-1,.19],.629,.897,.096)
}
tag=5;
for(let x of [1.267,4.984,8.763,12.56]){
 light(2,x,3.895,-1.477,[1,.865,.682],2.189,3.114,[0,-.638,-1],.274,.821,.104)
}
kind=5;
box(0x64554a,7.012,.016,4.072,14.253,.035,.201,.011);
for(let i=0;i<107;i++)box(0x302c2e,-.008+.132*i,.038,4.076,.05,.007,.158);
kind=0;



// A coiled service hose, couplers and a well-worn metal rack on the motor room's right wall.
tag=5;
local(12.941,.91,-2.197,0,()=>{
 kind=5;
 box(0x45423e,0,.22,.125,.344,.294,.139,.027);
 for(let i=0;i<5;i++){
  const pts=Array.from({length:58},(_,j)=>V((.308+.008*i)*Math.sin(j/57*tau+.077*i),.405*Math.cos(j/57*tau+.077*i)-.133+.01*i,.236+.048*i));
  add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),54,.027,8,false),i%2===0?0x52372b:0x56392b,0,0,0)
 }
 box(0xc7ab7e,0,.308,.308,.285,.091,.337,.024);
 link(0x5c392a,[.3,-.18,.427],[.404,-.546,.395],.034,.034);
 for(let i=0;i<4;i++)cyl(i%2?0xc09a57:0x909190,.405,-.55-.039*i,.395,.044,.041,.044,null,0,10)
 kind=0
});
tag=8;


 // A freestanding walnut LP cabinet in the recess between the TV and window seat.
local(-13.21,0,-2.599,1.309,()=>{
 const brass=0xc69756,black=0x1c1b1d,wood=0x754529,edge=0xb87342,chrome=0xb7c0bc,R=[PI/2,0,0];
 for(let x of [-.649,.649])for(let z of [-.307,.307])cyl(wood,x,.09,z,.047,.172,.069);
 kind=2;box(wood,0,.565,0,1.59,.807,.838,.038);
 box(0x201917,0,.592,.407,1.49,.653,.057,.01);
 box(edge,0,.956,0,1.652,.076,.927,.012);
 box(edge,.171,.593,.437,.033,.67,.033);
 box(edge,.463,.622,.439,.552,.031,.036);
 const palette=[0xca663d,0xf2eacb,0xad5a46,0x202932,0x294d57,0xdbbd86,0xefdab9,0x323a38,0x944736];
 for(let j=0;j<18;j++){
  let x=-.71+j*.045,c=palette[j%9],z=.454+Math.cos(j*131)*.015;
  kind=4;box(c,x,.571,z,.038,.588-.012*Math.sin(j),.048,.004);
  box(j%3?black:brass,x,.433,z+.025,.019,.128,.004);
  for(let i=0;i<2;i++)box(j%3?0xead5b4:black,x,.749+i*.028,z+.025,.026,.01,.004)
 }
 for(let j=0;j<6;j++){kind=6;box(palette[8-j],.455,.296+j*.044,.457,.478,.04,.076,.004);box(0xf1e1d6,.471,.299+j*.044,.496,.303,.012,.004)}
 kind=5;box(0x4a4a43,.447,.763,.472,.502,.19,.088,.012);
 for(let j=0;j<3;j++)cyl(chrome,.556+j*.047,.76,.522,.016,.025,.016,R);
 box(black,.386,.766,.521,.165,.088,.007);box(0xd9c573,.383,.766,.529,.122,.018,.003,0,null,.86);
 cyl(brass,.256,.757,.522,.055,.044,.055,R);
 // Turntable, strobe ring and cueing arm.
 box(black,0,1.042,0,1.339,.115,.824,.029);
 box(0xbcb7a6,0,1.109,0,1.346,.032,.833,.015);
 cyl(black,-.124,1.145,0,.382,.059,.382,null,0,64);
 cyl(chrome,-.124,1.165,0,.378,.022,.378,null,0,64);
 
 beginRig('vinyl',{},group);
 cyl(0x10131a,-.124,1.192,0,.366,.023,.366,null,0,68);
 for(let i=0;i<10;i++)ring(i%3?0x2a292c:0x515154,-.124,1.205,0,.144+.022*i,.0022,R);
 cyl(0xb44934,-.124,1.21,0,.119,.014,.119,null,0,48);
 ring(0xfcbe68,-.124,1.218,0,.099,.004,R);
 
 for(let i=0;i<3;i++)box(0xffdda5,-.124,1.2188,.044+.009*i,.083-i*.011,.002,.005);
 cyl(0xfdca8b,-.124,1.219,-.062,.019,.003,.019,null,0,14);
 endRig();
 cyl(chrome,-.124,1.228,0,.014,.039);cyl(black,.434,1.171,-.238,.103,.094);
 cyl(chrome,.434,1.247,-.238,.06,.088);link(chrome,[.434,1.277,-.309],[.326,1.255,.135],.016,.016);
 link(chrome,[.326,1.255,.135],[.176,1.246,.144],.016,.016);box(black,.166,1.245,.144,.091,.041,.045,.006);
 box(0xb42c1b,.152,1.221,.144,.058,.019,.037);
 link(chrome,[.154,1.216,.149],[.149,1.204,.156],.002,.001,0,6);
 for(let x of [-.554,.551]){cyl(black,x,1.141,.287,.061,.033);cyl(chrome,x,1.159,.287,.045,.02)}
 cyl(0xf4ad55,.537,1.141,.153,.019,.015,.019,null,.66);
 kind=0
},41);
// Calibrating cameras at the bimanual workbench.
local(11.753,4.682,-.984,-.139,()=>{
 const steel=0xa7acb6,black=0x222735;
 kind=5;box(black,-.073,1.02,-.68,.62,.056,.218,.014);
 cyl(steel,-.073,1.243,-.686,.022,.452);
 box(black,-.073,1.561,-.689,.842,.604,.037,.016);
 kind=4;box(0xf0efe3,-.073,1.561,-.666,.798,.564,.014);
 for(let r=0;r<6;r++)for(let c=0;c<9;c++)if((c+r)%2===0)box(0x171820,-.073+(c-4)*.081,1.561+(r-2.5)*.081,-.657,.081,.081,.004);
 kind=5;box(steel,.199,1.083,-.688,.052,.091,.05);
 // Two calibrated cylinders on the short tray
 box(0x414750,1.168,1.0325,.485,.526,.065,.401,.009);
 for(let i=0;i<2;i++){let x=1.054+.228*i; cyl(steel,x,1.1525,.49,.088,.175,.082);cyl(black,x,1.251,.49,.064,.022);cyl(0x465d7e,x,1.266,.49,.046,.009)}
 kind=0
},1);

 if(usedVertices!==VCOUNT||usedFaces!==FCOUNT)throw Error('Scene version mismatch '+usedVertices+' '+usedFaces);
 return {p,n,rgb,emission,ix,tags,parts,lamps,kinds,rigs,portals,vehicleRanges};
}
const tours={
 house:[.261,5.526,-.326,10.15,13.18,32.361,17.857],
 study:[6.849,7.318,-1.453,12,13,17.793,8.885],
 living:[-7.31,5.632,-.235,9,12,17.832,15.91],
 garage:[7.039,1.814,.477,10,11,17.245,7.381],
 hearth:[-6.79,3.367,-3.11,-2,8,9.887,8.388],
 cinema:[-12.056,2.064,.939,62.7,6.6,5.337,4.357],
 reading:[-10.482,4.406,-4.126,5,9,7.223,8.904],
 fireside:[-5.628,1.346,-4.081,4,7,3.875,3.018],
 chairs:[-8.893,.766,1.92,-28,26,7.568,5.262],
 desk:[6.382,7.03,-3.16,8,9,9.683,5.74],
 zeno:[-4.858,1.282,4.22,14,14,4.168,3.392],
 umi:[11.753,6.085,-.984,3,12,4.846,3.948],
 bikes:[9.297,1.561,1.328,9,11,9.045,5.455],
 kit:[12.28,2.357,-2.12,9,6,4.198,3.388],
 records:[-13.11,.751,-2.56,63,30,2.719,2.081],
 prints:[6.038,8.17,-4.712,0,1.5,6.311,2.957],
 ct:[1.391,5.85,-1.124,22,13,4.632,3.456],
 race:[2.71,1.24,1.34,22,9,6.12,4.34]
};

function view(T,params=tours.house,ratio=1.65){
 const [x,y,z,az,el,w,h]=params, a=az*Math.PI/180,b=el*Math.PI/180,m=Math.max(h,w/ratio);
 const cam=new T.OrthographicCamera(-m*ratio/2,m*ratio/2,m/2,-m/2,.1,116);
 cam.position.set(x+42*Math.sin(a)*Math.cos(b),y+42*Math.sin(b),z+42*Math.cos(a)*Math.cos(b));
 cam.lookAt(x,y,z);cam.updateMatrixWorld();return cam;
}
// Seamless material swatches. Red is walnut, green woven cotton, blue
// limestone and alpha a high-frequency loop pile. Coordinates are in model space.
function weave(){
 const L=512,A=new Uint8Array(L*L*4);let seed=84301;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5;
 const hash=Float32Array.from({length:L*L},rand);
 function noise(u,v,width,height){
  let x=u*width,y=v*height,i=Math.floor(x),j=Math.floor(y);
  x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
  const a=i&(width-1),b=(i+1)&(width-1),c=(j&(height-1))*L,d=((j+1)&(height-1))*L;
  return (hash[c+a]*(1-x)+x*hash[c+b])*(1-y)+(hash[d+a]*(1-x)+x*hash[d+b])*y
 }
 const channel=v=>Math.max(0,Math.min(255,Math.round(127.5+255*v)));
 const sin=Math.sin,cos=Math.cos,tau=Math.PI*2;
 for(let j=0;j<L;j++)for(let i=0;i<L;i++){
  let u=i/L,v=j/L,f=(j*L+i)*4,nil=rand(),drift=noise(u,v,4,4),fibre=noise(u,v,32,16),pore=noise(u,v,128,128);
  let t=v+.027*drift+.0025*fibre+.008*sin(tau*u*2)*cos(tau*v*3),ring=sin(tau*(26*t+noise(u,t,4,32)*.61));
  let grain=noise(u,t,8,256)*.256+noise(u,t,2,64)*.32+noise(u,t,4,16)*.209+.042*ring-.146*Math.pow((ring+1)*.5,7)+.063*nil;
  let weave=.14*sin(tau*u*88)+.094*sin(tau*v*92)+.11*sin(tau*(u+v)*48)+.434*nil+.178*pore+.106*fibre;
  A[f]=channel(grain+.019);A[f+1]=channel(weave);
  A[f+2]=channel(.183*drift+.137*fibre+.196*noise(u,v,64,64)+.377*pore+.542*nil);
  A[f+3]=channel(.516*nil+.46*noise(u,v,256,256)+.224*pore+.104*drift);
 }
 return A
}
function clothAndTimber(T,A){
 let map=new T.DataTexture(A,512,512,T.RGBAFormat);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 return map
}
function finishes(p,kinds,parts){
 const uv=new Float32Array(kinds.length*4);
 const spec=[
  [2,.46,1.38],[1,1.25,2.39],[0,1.28,3.92],[3,1.08,3.39],[2,.652,1.32],[2,.19,1.82],
  [2,.105,1.69],[3,.365,1.21],[2,.023,1.2],[2,.42,3.46],[2,1.045,3.02],[0,.61,2.6],[0,1.15,2.94],[2,0,2.0],[2,0,2.0]
 ];
 spec[19]=[3,.58,.85];spec[20]=spec[21]=spec[1];
 for(let i=0;i<kinds.length;i++){
  const k=kinds[i],[channel,strength,w]=spec[k]||spec[0];
  const j=i*3,x=p[j],y=p[j+1],z=p[j+2];
  uv[4*i]=(k===12?y+.12*z:x+.23*z+.178*y)/w;
  uv[4*i+1]=(k===12?x+.09*z:k===11?z*1.62+y:k===2?z+y*.95:z+y+.24*x)/w;
  uv[4*i+2]=channel;uv[4*i+3]=strength;
// Follow the cabinet axes on angled joinery.
  if((parts[i]===29||parts[i]===41)&&(k===2||k===12||k===9)){
   const tv=parts[i]===29,a=tv?1.108:1.309,dx=x+(tv?12.63:13.21),dz=z-(tv?.932:-2.599);
   const u=dx*Math.cos(a)-dz*Math.sin(a),q=dx*Math.sin(a)+dz*Math.cos(a);
   uv[4*i]=(k===12?y:u)/w;uv[4*i+1]=(k===12?u+.11*q:k===9?y:q+y)/w
  }
  if(k===20){
   const xx=x+11.792,yy=y-1.139,zz=z+3.962;
   const Y=Math.cos(-.188)*yy+Math.sin(-.188)*zz,Z=-Math.sin(-.188)*yy+Math.cos(-.188)*zz;
   const X=Math.cos(-.126)*xx-Math.sin(-.126)*Z;
   uv[4*i]=(Math.cos(.072)*X+Math.sin(.072)*Y)/.2905;
   uv[4*i+1]=(-Math.sin(.072)*X+Math.cos(.072)*Y)/.294;
   uv[4*i+2]=8;uv[4*i+3]=0
  }

  if(k===13){
   uv[4*i]=.5+(x+10.66)/5.776;uv[4*i+1]=(y-1.124)/6.964;uv[4*i+2]=4;uv[4*i+3]=0
  }
  if(k>=16&&k<=18){
   uv[4*i]=((k-16)+.5+(x-(4.175+(k-16)*1.86))/1.314)/3;
   uv[4*i+1]=.5-(y-8.175)/1.73;uv[4*i+2]=6;uv[4*i+3]=0
  }
  if(k===15){
   uv[4*i]=.5+((x+12.63)*Math.cos(1.108)-(z-.932)*Math.sin(1.108)-.103)/3.07;
   uv[4*i+1]=1-(y-1.555)/1.723;uv[4*i+2]=5;uv[4*i+3]=0
  }
 }

 const coat=new Float32Array(kinds.length);
 for(let i=0;i<kinds.length;i++)coat[i]=kinds[i]===19?.034:[0,0,.006,.002,.017,.062,.026,.004,.115,0,.009,.008,.005,0][kinds[i]]||0;
 return {uv,coat,texture:weave()}
}
function surface(T,geo,{uv,coat,texture}){
 const tex=clothAndTimber(T,texture);
 geo.setAttribute('surfaceUV',new T.BufferAttribute(uv,4));
 geo.setAttribute('coat',new T.BufferAttribute(coat,1));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 mat.userData.swatch=tex;
 mat.userData.exposure={newYearSky:{value:new T.Vector2(0,0)},vista:{value:null},prints:{value:null},profileMap:{value:null},noonMap:{value:null},lateMap:{value:null},workshop:{value:new T.Vector2(0,1)},shelfLight:{value:0},daytime:{value:0},solarFrame:{value:new T.Vector3(6,7,0)},pulse:{value:0}};
 mat.onBeforeCompile=shader=>{
  shader.uniforms.swatch={value:tex};Object.assign(shader.uniforms,mat.userData.exposure);
  shader.vertexShader='varying vec3 vXY; attribute vec4 surfaceUV; attribute float coat; varying vec4 vPolish; varying vec4 vSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvXY=position;vSurface=surfaceUV; vPolish=vec4(normalMatrix*normal,coat);');
  shader.fragmentShader=`
uniform vec3 solarFrame;

uniform vec2 newYearSky;  // decoration strength, animation clock in seconds

float harbourSeed(float i){
 float v=fract(.1031*i);
 v*=v+23.71;
 return fract(2.*v*v);
}

// A single sector per pixel gives each ember its own speed, tip and
// lifetime. Broadening the glints at small scales keeps them in the room
// overview without needing particle meshes or dozens of ray samples.
float harbourEmbers(float angle,float distanceToCentre,float count,float seed,
                     float radius,float age,float pixel){
 float cell=fract(angle+seed*.121)*count;
 float r=harbourSeed(floor(cell)+seed);
 float s=harbourSeed(floor(cell)+seed+7.);
 float offset=fract(cell)-.24-.52*r;
 float across=abs(offset)*distanceToCentre*(6.2831853/count);
 float tip=radius*(.74+.30*s);
 float along=tip-distanceToCentre;
 float width=.00097+pixel*.69;
 float trail=max(.001,radius*(.77-.28*smoothstep(.3,2.85,age)));
 float tail=(1.-smoothstep(0.,width,across))*smoothstep(-width,width,along)
           *(1.-smoothstep(0.,trail,along));
 float tipDist=length(vec2(across,along))/width;
 float core=1.-smoothstep(0.,1.69,tipDist);
 float halo=1.-smoothstep(.0,4.2,tipDist);
 // Separate the trails into smaller burning grains as the shell falls.
 float beads=fract(4.32*along/max(.1,radius)+.57*age+s);
 float cinders=smoothstep(.4,1.8,age)*smoothstep(.01,.05,radius);
 tail*=1.-cinders*.79*smoothstep(.12,.47,abs(beads-.5));
 float fade=(1.-smoothstep(1.73+.58*r,2.92+.44*s,age))*(.76+.24*r);
 return fade*(max(.98*tail,1.25*core)+.25*halo);
}

vec3 harbourShell(vec2 st,vec2 origin,float extent,vec3 tint,
                  float phase,float seed,float pixel,float waterGlint){
 if(phase>4.15 || abs(st.x-origin.x)>extent*1.68) return vec3(0.);
 float age=phase-.74;
 float light=smoothstep(.0,.36,age)*(1.-smoothstep(1.63,3.22,age));
 if(st.y<.312){
  // Only the narrow, broken highlights in the water catch the colour.
  float x=st.x-origin.x+.018*sin(st.y*168.+phase*1.1);
  float strip=1.-smoothstep(.002,.091+(.31-st.y)*.16,abs(x));
  return tint*strip*light*waterGlint*smoothstep(.0,.115,extent);
 }
 if(st.y<.465 || st.y>origin.y+extent*1.24) return vec3(0.);
 vec3 ink=vec3(0.);
 if(age<.14){
  float t=clamp(phase/.74,0.,1.);
  float head=mix(.468,origin.y,t*(1.42-.42*t));
  float dx=abs(st.x-origin.x-.025*(st.y-origin.y));
  float wake=smoothstep(-.003,.005,head-st.y)*(1.-smoothstep(.0,.071,head-st.y));
  float shot=1.-smoothstep(.0,.0016+pixel*1.25,length(vec2(.75*dx,st.y-head)));
  ink=tint*max(shot,.54*wake*(1.-smoothstep(.0,.0012+pixel*.61,dx)))
     *smoothstep(.0,.25,t)*(1.-smoothstep(.0,.14,age));
 }
 if(age<=0.)return ink;

 // Air drag slows the spread. Gravity bows the outer ends of the trails.
 vec2 p=(st-origin)*vec2(.755,1.);
 float radius=extent*(1.-exp(-1.88*age));
 float fall=.0105*age*age;
 p.y+=fall;
 float d=length(p);
 if(d>extent*1.22+pixel*2.)return ink;
 p.y-=fall*.84*(1.-smoothstep(.28,.98,d/max(.001,radius)));
 d=length(p);
 float a=atan(p.y,p.x+.000001)*.159154943+.5;
 float outer=harbourEmbers(a,d,extent<.1?19.:37.,seed,radius,age,pixel);
 float inner=harbourEmbers(a,d,extent<.1?11.:23.,seed+5.61,radius*.63,age*1.07,pixel);
 float ramp=smoothstep(.0,.23,age);
 float bloom=(1.-smoothstep(.0,radius*1.22+.002,d))*.21*light;
 float centre=(1.-smoothstep(0.,.012+pixel,d))*(1.-smoothstep(.05,.66,age));
 vec3 pearl=mix(tint,vec3(1.,.907,.72),.72);
 ink+=tint*(bloom+ramp*outer)+pearl*ramp*(.92*inner+.67*centre);
 return ink*smoothstep(.466,.492,st.y);
}

float harbourTime(float key){
 return key<.5 ? 1. : smoothstep(5.,6.,key);
}

vec3 harbourDisplay(vec2 st,vec3 art,vec3 sky,float blackKey,float pixel){
 float enabled=clamp(newYearSky.x,.0,1.);
 float weight=enabled*mix(harbourTime(solarFrame.x),harbourTime(solarFrame.y),solarFrame.z);
 if(weight<.001)return sky;
 // During deep night use a very dim version of the original painted
 // harbour so that the bridge, ferry and sails stay in silhouette.
 float quay=smoothstep(.75,.97,art.r)*smoothstep(.50,.92,art.g);
 vec3 midnight=art*vec3(.174,.238,.405)+vec3(.43,.307,.16)*quay;
 sky+=enabled*blackKey*midnight;
 float dusk=mix(1.-step(.5,abs(solarFrame.x-6.)),1.-step(.5,abs(solarFrame.y-6.)),solarFrame.z);
 sky*=1.-enabled*dusk*.21*smoothstep(.43,.59,st.y);
 if(st.y>=.312 && st.y<.465)return sky;
 float t=newYearSky.y;
 float ripple=0.;
 if(st.y<.312){
  float wave=.5+.5*sin(st.y*713.+3.4*sin(st.y*134.+st.x*33.)+t*1.41);
  float fleck=.5+.5*sin(st.y*539.-st.x*58.+t*1.08);
  ripple=(.068+.56*wave*wave*fleck)*smoothstep(.047,.25,st.y)
        *(1.-smoothstep(.282,.304,st.y))*smoothstep(.07,.42,art.b);
 }
 // A high crown of blue and pearl, then a lower gold reply. Each lane
 // gets its own clock so the previous cascade finishes before relaunch.
 vec3 gold=vec3(1.,.706,.313),ice=vec3(.67,.847,1.),blush=vec3(1.,.552,.437);
 float left=mod(t+.998,8.7),crown=mod(t+.586,8.7);
 float right=mod(t+.329,8.7),low=mod(t-.214,8.7);
 bool reply=left>=4.35;
 vec3 bursts=harbourShell(st,reply?vec2(.278,.68):vec2(.237,.629),reply?.128:.137,
                         reply?ice:gold,mod(left,4.35),reply?3.97:1.37,pixel,ripple);
 reply=crown>=4.35;
 bursts+=harbourShell(st,reply?vec2(.543,.62):vec2(.579,.711),reply?.132:.149,
                     reply?gold:ice,mod(crown,4.35),reply?6.02:4.41,pixel,ripple);
 reply=right>=4.35;
 bursts+=harbourShell(st,reply?vec2(.763,.649):vec2(.81,.61),reply?.106:.118,
                     reply?vec3(1.,.895,.71):blush,mod(right,4.35),reply?2.73:8.28,pixel,ripple);
 if(low<4.15)bursts+=harbourShell(st,vec2(.421,.556),.084,gold,low,11.04,pixel,ripple);
 return sky+weight*bursts*(1.-.54*sky);
}


// Both views are aligned to the same quay. Grade the two exposures in
// display space, then blend at fixed UVs to avoid panning the skyline.
vec3 harbour(float k, vec2 uv, vec3 sunlit, vec3 twilight){
 if(k<.5) return vec3(0.);
 float h=uv.y;
 float haze=exp(-5.2*abs(h-.372));
 float cloud=smoothstep(.50, .82, sunlit.r)*smoothstep(.40,.55,h);
 float clearSky=smoothstep(.24,.43,sunlit.r)*smoothstep(.23,.4,sunlit.g);
 float water=1.-smoothstep(.286,.315,h);
 float white=smoothstep(.55,.9,sunlit.r);
 if(k<1.5 || (k>4.5 && k<5.5)){
  bool east=k<1.5;
  vec3 low=east?vec3(1.,.709,.62):vec3(1.,.525,.265);
  vec3 high=east?vec3(.325,.418,.692):vec3(.204,.294,.553);
  float v=smoothstep(.38,.94,h);
  vec3 air=mix(low,high,pow(v,.69));
  float mx=east?.259:.764;
  vec2 p=(uv-vec2(mx,east?.487:.469))*vec2(.8,1.);
  float dist=length(p);
  vec3 gold=east?vec3(1.,.788,.568):vec3(1.,.644,.292);
  float graze=exp(-abs(uv.x-mx)*9.5);
  float glint=water*graze*smoothstep(.32,.69,sunlit.g)*(.55+.45*twilight.r);
  vec3 base=east?sunlit*vec3(.82,.707,.738):mix(sunlit*vec3(.947,.632,.444),twilight,.41);
  base+=water*vec3(.092,.029,.079)+glint*gold*.98;
  base+=white*gold*(.069+.33*graze)*haze;
  air+=gold*(.61*exp(-dist*9.) + .86*(1.-smoothstep(.016,.018,dist)));
  air+=cloud*(mix(vec3(.095,.073,.125),gold,.35)*.59);
  // Separate buildings, sails and ironwork from the sky using the
  // bright cyan of the original daylight painting behind them.
  float openAir=smoothstep(.058,.119,sunlit.b-sunlit.r)*smoothstep(.35,.405,h);
  openAir=max(openAir,smoothstep(.488,.509,h));
  return mix(base,air,openAir*clearSky);
 }
 if(k<2.5){
  vec3 clearMorning=sunlit*vec3(.948,1.,1.03);
  return clearMorning+vec3(.163,.119,.039)*haze*(1.-uv.x)*clearSky;
 }
 if(k<3.5) return (sunlit-.5)*1.055+.526;
 if(k<4.5){
  float side=exp(-3.*length((uv-vec2(.842,.618))*vec2(.82,1.)));
  return sunlit*vec3(1.04,.96,.857)+vec3(.28,.13,.046)*side*(.21+.79*clearSky)+vec3(.09,.016,.011)*haze;
 }
 if(k<6.5) return twilight*vec3(.987,.928,1.)+vec3(.057,.015,.016)*haze;
 float lamps=smoothstep(.76,.97,twilight.r)*smoothstep(.48,.91,twilight.g);
 return twilight*vec3(.183,.267,.435)+vec3(.42,.32,.136)*lamps;
}

`+'varying vec3 vXY;uniform sampler2D prints;uniform sampler2D vista;uniform sampler2D profileMap,noonMap,lateMap;uniform vec2 workshop;uniform float daytime,shelfLight,pulse; uniform sampler2D swatch; varying vec4 vSurface; varying vec4 vPolish;\n'+shader.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\nvec4 sampleMat=texture2D(swatch,vSurface.xy);\nfloat val=vSurface.z<.5?sampleMat.r:vSurface.z<1.5?sampleMat.g:vSurface.z<2.5?sampleMat.b:sampleMat.a;\ndiffuseColor.rgb*=max(.16,1.+(val-.5)*vSurface.w);'+
   ` 
   if(vSurface.z>7.5){
     vec2 t=vSurface.xy,q=abs(t);
     float dist=min(max(abs(q.x-.39)-.132,q.y-.63),max(q.x-.39,q.y-.127));
     float edge=max(q.x,q.y);
     float aa=.034;
     #if __VERSION__ >= 300
      aa=clamp(fwidth(edge)*.58,.013,.08);
     #endif
     float monogram=1.-smoothstep(-aa,aa,dist);
     float stitch=1.-smoothstep(.014,.014+aa,abs(edge-.85));
     stitch*=.78+.22*cos(min(q.x,q.y)*63.)*(1.-smoothstep(.018,.053,aa));
     vec3 wool=mix(vec3(.54,.28,.113),vec3(1.,.975,.94),max(monogram,stitch));
     diffuseColor.rgb*=wool*(1.+.63*(texture2D(swatch,t*.102).g-.5));
    }
else if(vSurface.z>5.5){
    vec3 ink=pow(texture2D(prints,vSurface.xy).rgb,vec3(2.18));
    diffuseColor.rgb=ink*(.26+.68*diffuseColor.rgb)+.003;
   }else if(vSurface.z>4.5){

    // The graduation painting sits behind slightly reflective, recessed glass.
    // Adapt both output and white point to Sydney daylight and the two spots.
    vec2 uv=clamp(vSurface.xy,0.,1.);
    vec3 pigment=texture2D(profileMap,uv).rgb*max(0.,1.-workshop.x-workshop.y)
          +texture2D(noonMap,uv).rgb*workshop.x+texture2D(lateMap,uv).rgb*workshop.y;
    vec3 art=pow(pigment,vec3(2.18));
    float sun=clamp(daytime,0.,1.),spots=clamp(shelfLight,0.,1.);
    vec3 look=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
    float side=dot(look,vec3(.446,0.,-.895));
    float luma=dot(art,vec3(.213,.715,.072));
    art=mix(art,vec3(luma),.055+.055*(1.-sun));
    vec2 edge=min(uv,1.-uv)*vec2(1.778,1.);
    float inset=1.-.22*exp(-min(edge.x,edge.y)*92.);
    float spill=length(vec2(edge.x+.064,uv.y*.65+.053));
    float glass=exp(-abs(uv.x+.33*uv.y-.92+.21*side)*11.);
    vec3 reflection=vec3(.040,.026,.013)*spots*exp(-11.*spill)
                 +vec3(.011,.015,.018)*sun*glass;
    vec3 white=mix(vec3(1.,.924,.837),vec3(1.,.993,.968),sun);
    vec3 gain=white*(.432+.493*sun+.062*spots);
    diffuseColor.rgb=inset*(art*gain+reflection)+vec3(.0022,.0021,.002);
   }else if(vSurface.z>3.5){
    vec3 look=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
    vec2 lux=clamp(vec2(.5,.422)+(vSurface.xy-.5)*vec2(.925,.839)-vec2(look.x-.21,look.y-.245)*vec2(.101,.055),vec2(.004),vec2(.996));
    vec2 st=vec2(lux.x*.5,1.-lux.y);
    vec3 twilight=texture2D(vista,st).rgb;
    vec3 noonSky=texture2D(vista,st+vec2(.5,0.)).rgb;
    vec3 beforeSky=harbour(solarFrame.x,lux,noonSky,twilight);
    vec3 afterSky=harbour(solarFrame.y,lux,noonSky,twilight);
    vec3 sky=mix(beforeSky,afterSky,solarFrame.z);
    float visibleSky=mix(step(.5,solarFrame.x),step(.5,solarFrame.y),solarFrame.z);
    float harbourPixel=.002;
     #if __VERSION__ >= 300
      harbourPixel=clamp(max(fwidth(lux.x)*.755,fwidth(lux.y)),.00055,.007);
     #endif
     sky=harbourDisplay(lux,twilight,sky,1.-visibleSky,harbourPixel);
     diffuseColor.rgb=pow(clamp(sky,0.,1.),vec3(2.18));
    float reflection=exp(-abs(.23-lux.x+.44*lux.y)*14.)+.37*exp(-abs(.55-lux.x+.44*lux.y)*11.);
    diffuseColor.rgb+=vec3(.016,.011,.008)*reflection*visibleSky*(.14+.86*daytime);
   }else{
    vec3 distFire=(vXY-vec3(-5.632,.72,-3.989))*vec3(.669,.733,.558);
    float fall=max(0.,1.-dot(distFire,distFire));
    diffuseColor.rgb*=1.+vec3(1.,.71,.322)*fall*pulse;
   }
   if(vPolish.w>0.001 && abs(vSurface.z-4.)>.1){
     vec3 N=normalize(vPolish.xyz+vec3(0.,0.,0.00001));
     vec3 ray=reflect(vec3(0.,0.,-1.),N);
     float w=1.-smoothstep(.018,.125,abs(ray.y-.39+.105*ray.x));
     float tall=1.-smoothstep(.014,.082,abs(ray.x+.562-.12*ray.y));
     float rim=pow(1.-clamp(abs(N.z),0.,1.),4.);
     vec3 broad=vec3(.77,.87,1.)*(.24*rim+.14*max(ray.y,0.)+.63*tall*max(0.,ray.z));
     vec3 warm=vec3(1.,.872,.707)*w*smoothstep(-.5,.42,ray.z);
     float ambientLight=.31+.69*smoothstep(.0,.22,dot(diffuseColor.rgb, vec3(.31,.59,.10)));
     diffuseColor.rgb+=vPolish.w*(warm+broad)*ambientLight;
   }
   `)
 };
 return mat;
}
function lightingSamples(parts,p,n){
 const car=306201,end=344518+parts.length-1402761;
 if(parts[car]!==6||parts[end-1]!==6||parts[end]===6||parts[car-1]===6)throw Error('Unexpected car range');
 const ids=[];
 for(let i=0;i<car;i++){
   if(parts[i]!==5||n[i*3+1]<.4)continue;
   const j=3*i,x=p[j],y=p[j+1],z=p[j+2];
   if(x>-.02&&x<5.61&&y>=-.025&&y<.052&&z>-1.34&&z<4.14)ids.push(i)
 }
 for(let i=car;i<end;i++)ids.push(i);
 return ids
}
function remapGarage(buf,N,parts,p,n,encoded){
 const old=1402761,car=306201,after=344518,count=parts.length,end=after+count-old;
 const light=visibility(buf,old,N,mask=>{
   const dest=new Uint8Array(count);
   dest.set(mask.subarray(0,car));dest.fill(255,car,end);dest.set(mask.subarray(after),end);
   return dest
 });
 const ao=new Uint8Array(count);
 for(let i=0;i<car;i++)ao[i]=buf.charCodeAt(i);
 ao.fill(180,car,end);
 for(let i=after,j=end;i<old;i++,j++)ao[j]=buf.charCodeAt(i);
 if(encoded){
  const ids=lightingSamples(parts,p,n),data=atob(encoded);
  let t=0;
  for(let i=0;i<ids.length;i++)ao[ids[i]]=data.charCodeAt(t++);
  while(t<data.length){
   const mask=light[data.charCodeAt(t++)];
   for(let i=0;i<ids.length;){
    const h=data.charCodeAt(t++),value=Math.round((h>>4)*255/12);
    let len=(h&15)+1;
    if(len===16){
     let v,scale=1;
     do{v=data.charCodeAt(t++);len+=(v&127)*scale;scale*=128}while(v&128)
    }
    const last=i+len;
    while(i<last)mask[ids[i++]]=value;
   }
  }
  if(t!==data.length)throw Error('Garage lighting data')
 }
 return {light,ao}
}
function visibility(buf,num,N,map){
 let pos=num;
 const list=[];
 for(let q=0;q<N;q++){
  let mask=new Uint8Array(num),j=0;
  while(j<num&&pos<buf.length){
   const v=buf.charCodeAt(pos++);
   if(v===254){let n=buf.charCodeAt(pos++)+256*buf.charCodeAt(pos++),a=buf.charCodeAt(pos++);mask.fill(a,j,j+n);j+=n}
   else mask[j++]=v;
  }
  if(j!==num)throw Error("Light map mismatch");
  list.push(map?map(mask):mask)
 }
 if(pos!==buf.length)throw Error("Outdated light map");return list
}
// A 12-beat handling cycle with the two stations half a cycle apart.
// The pose is evaluated from the bind geometry, never from a previous frame.
function umiPose(T,seq,t,boost=0){
 const {s,part,j,A,B,C,D}=seq;
 const u=((t+(s>0?4.8:0))%9.6+9.6)%9.6;
 const mix=(a,b,k)=>a+(b-a)*k;
 function ease(a,b){
  const x=Math.min(1,Math.max(0,(u-a)/(b-a)));
  return x*x*x*(10+x*(-15+6*x))
 }
 const flight=ease(1.57,3.03)-ease(3.13,4.66);
 const clear=ease(6.32,7.64)-ease(7.97,9.35);
 const opening=ease(0,.26)-ease(.73,1.02)+ease(5.78,6.08)-ease(9.3,9.6);
 const carry=(.101+.089*boost)*flight;
 const park=(.110+.052*boost)*clear;
 const peak=.447+.089*boost;
 const lift=peak*ease(1.17,2.91)+.048*flight
       +(.294-peak)*ease(3.04,4.8)-.294*ease(4.8,5.72);
 const dz=0;
 const tr=(x,y)=>new T.Matrix4().makeTranslation(x,y,dz);
 if(part==='block')return tr(s*carry,lift-(s>0?.294:0));
 // Pads disengage only after contact with the mat. The open approach and
 // retraction stay clear of the block while the other arm is working.
 const free=.097*(1-ease(.25,.76)+ease(8.63,9.46))
         +(.297+.079*boost)*(ease(6.13,7.36)-ease(8.41,9.46));
 const dx=s*(carry+park),dy=1.515+lift+free-D[1];
 if(part==='grip')return tr(dx,dy);
 if(part==='finger')return tr(dx+j*.043*opening,dy);
 // A third link sets wrist pitch while the terminal servo keeps both pads
 // plumb. Intersect the projected shoulder and elbow circles for A-B-C.
 const wrist=s*(.202*clear-.183*flight);
 const cw=Math.cos(wrist),sw=Math.sin(wrist);
 const cx=D[0]+dx+cw*(C[0]-D[0])-sw*(C[1]-D[1]);
 const cy=D[1]+dy+sw*(C[0]-D[0])+cw*(C[1]-D[1]);
 function pivot(p,x,y,a){
  const c=Math.cos(a),sn=Math.sin(a);
  return new T.Matrix4().makeRotationZ(a).setPosition(x-c*p[0]+sn*p[1],y-sn*p[0]-c*p[1],0)
 }
 if(part==='wrist')return pivot(C,cx,cy,wrist);
 const x=(cx-A[0])*s,y=cy-A[1],d=Math.hypot(x,y);
 const l=(B[0]-A[0])**2+(B[1]-A[1])**2,r=(C[0]-B[0])**2+(C[1]-B[1])**2;
 const stem=(l-r+d*d)/(2*d),span=Math.sqrt(Math.max(0,l-stem*stem));
 const bx=A[0]+s*(stem*x+span*y)/d,by=A[1]+(stem*y-span*x)/d;
 const a=Math.atan2(by-A[1],bx-A[0])-Math.atan2(B[1]-A[1],B[0]-A[0]);
 const b=Math.atan2(cy-by,cx-bx)-Math.atan2(C[1]-B[1],C[0]-B[0]);
 const upper=pivot(A,A[0],A[1],a);
 if(part==='upper')return upper;
 const lower=pivot(B,bx,by,b);
 if(part==='lower')return lower;
 // The service loop follows the moving anchors. Precompute the centre of
 // every tube ring once, then blend adjacent bone displacements along it.
 if(!seq.rings){
  const path=[[s*1.304,1.274,-.3],[s*1.537,1.612,-.308],[s*(s===1?1.487:1.686),B[1]-.07,-.361],[B[0],B[1]+.188,-.392],[B[0]*.738,B[1]+.114,-.26],[C[0],C[1]+.14,-.031],[D[0],D[1]+.04,.029],[D[0],D[1]-.131,.13]];
  const curve=new T.CatmullRomCurve3(path.map(x=>new T.Vector3(...x)));
  seq.rings=Array.from({length:25},(_,i)=>{
   const f=curve.getUtoTmapping(i/24),v=curve.getPoint(f);
   return {v,f:7*f}
  })
 }
 const bones=[new T.Matrix4(),upper,upper,upper,lower,pivot(C,cx,cy,wrist),tr(dx,dy),tr(dx,dy)];
 const rings=seq.rings.map(({v,f})=>{
  const i=Math.min(6,Math.floor(f)),w=f-i;
  const p=v.clone().applyMatrix4(bones[i]).lerp(v.clone().applyMatrix4(bones[i+1]),w).sub(v);
  return [v.x,v.y,v.z,p.x,p.y]
 });
 return (px,py,pz)=>{
  let nearest=Infinity,n=0;
  for(let i=0;i<rings.length;i++){
   const k=rings[i],d=(k[0]-px)**2+(k[1]-py)**2+(k[2]-pz)**2;
   if(d<nearest){nearest=d;n=i}
  }
  return [px+rings[n][3],py+rings[n][4],pz]
 }
}

// Four bars at 75 bpm. The two shoulders start in different poses, so
// calibrate the angular pitch and sweep of each forearm from its bind pose.
function zenoPose(T,seq,t,boost,start,looking){
 const {part,s,shoulder,elbow,wrist}=seq;
 const m=()=>new T.Matrix4(),Txyz=(x,y,z)=>m().makeTranslation(x,y,z);
 const around=(pivot,r)=>Txyz(...pivot).multiply(r).multiply(Txyz(-pivot[0],-pivot[1],-pivot[2]));
 const rx=v=>m().makeRotationX(v),ry=v=>m().makeRotationY(v),rz=v=>m().makeRotationZ(v);
 const {sin,cos,PI}=Math,dt=start==null?0:t-start;
 const smooth=(a,b)=>{const q=Math.max(0,Math.min(1,(dt-a)/(b-a)));return q*q*q*(10+q*(6*q-15))};
 // Let the sensor head lead each glance. The rest of the body stays in
 // its poised idle motion, so the return to idle is continuous at 3 s.
 const glance=looking&&part==='head';
 const left=glance?boost*(smooth(0,.62)-smooth(.87,1.74)):0;
 const rightLook=glance?boost*(smooth(.87,1.74)-smooth(2.17,3)):0;
 const tip=glance?boost*(smooth(1.69,2.07)-smooth(2.11,2.65)):0;
 if(looking)boost=0;
 const span=(a,b,c,d)=>boost*smooth(a,b)*(1-smooth(c,d));
 const attend=span(0,.42,5.39,6),wave=span(.1,.88,2.37,3.17);
 const groove=span(2.22,3.15,4.63,5.3),open=span(4.55,5.12,5.28,5.98);
 const flick=span(.58,1.02,2.17,2.73),w=(dt-.87)*2*PI/.69;
 const beat=(dt-2.62)*PI/.52, sway=sin(beat),nod=span(.03,.25,.27,.59)+span(5.13,5.46,5.49,5.93);
 // Only the upper assembly turns. The plinth and lift column stay planted.
 const drift=sin(.94*t),idle=1-attend;
 const turn=.072*idle*drift+.137*attend-.163*groove*sway+.042*wave;
 const body=ry(turn).multiply(around([0,1.445,0],rz(.039*groove*sway).multiply(rx(.055*nod))));
 if(part==='body')return body;
 if(part==='head'){
  const yaw=idle*(.12*sin(.91*t-.42)+.045*sin(1.52*t))+.074*attend+.275*groove*sin(beat-.39)-.83*left+.92*rightLook;
  const tilt=.036*idle*sin(.66*t)+.18*wave+.152*groove*sin(beat-.68)-.069*open+.12*left-.17*rightLook;
  const pitch=.026*idle*cos(1.15*t)+.182*nod-.071*attend+.089*groove*cos(beat*2-.74)-.155*left+.18*tip;
  return body.multiply(around([0,2.034,0],ry(yaw).multiply(rz(tilt)).multiply(rx(pitch))));
 }
 const right=s===1;
 // In the bind pose one elbow is bent up and the other is folded down.
 // Both move through absolute target angles to keep the links the same length.
 const mix=(a,b,x)=>a+(b-a)*x;
 function angle(rest,hello,dance,finish){return mix(mix(mix(rest,hello,wave),dance,groove),finish,open)}
 const spread=angle((right?.39:.30)+.028*sin(t*1.27+s),right?1.13:.48,.92+.34*s*sway,1.39);
 const base=Math.atan2(Math.abs(elbow[0]-shoulder[0]),shoulder[1]-elbow[1]);
 const pitch=angle(-.081-.031*drift,right?-.25:-.16,-.32+.13*s*sin(beat-.53),-.17);
 const arm=rx(pitch).multiply(rz(s*(spread-base)));
 const upper=around(shoulder,arm);
 if(part==='upper')return body.multiply(upper);
 const x=wrist[0]-elbow[0],y=wrist[1]-elbow[1],z=wrist[2]-elbow[2];
 const tilt0=Math.atan2(y,z),sweep0=Math.atan2(x,Math.hypot(y,z));
 const tilt=angle((right?-.28:-.57)+.049*cos(1.48*t+s),right?1.29:-.34,.65+.49*s*sin(beat-.66),1.13);
 const sweep=angle(.019*s+.043*sin(1.04*t),right?.115:.13,.26*s+.31*sin(beat-.45),.44*s)
    +(right?.50*flick*sin(w):0);
 const foreRotation=rx(-tilt).multiply(ry(sweep-sweep0)).multiply(rx(tilt0));
 const fore=upper.multiply(around(elbow,arm.invert().multiply(foreRotation)));
 if(part==='fore')return body.multiply(fore);
 const roll=.035*idle*sin(1.59*t)+(right?-.34*flick*sin(w-.69):0)+.228*groove*sin(beat-.94);
 const curl=.071*idle*cos(1.175*t)+.174*groove*s*cos(beat-.66)+.08*open;
 const hand=body.multiply(fore).multiply(around(wrist,rz(roll).multiply(rx(curl)).multiply(ry(.16*s*attend))));
 if(seq.hinge){
  // A small double pinch at the fingertips, with fixed hinges on the palm.
  const close=.092*(1-.81*open)+.078*groove*cos(beat*2-.31)+(right?.084*flick*cos(w):0);
  hand.multiply(seq.hinge).multiply(rz(seq.j*close)).multiply(seq.back);
 }
 return hand;
}

function decodeFloorSun(data,count){
 const raw=atob(data),map=new Uint8Array(count);
 let i=0,j=0;
 while(i<raw.length){
  const key=raw.charCodeAt(i++);let len=1+(key&15);
  if(len===16){
   let v,mul=1;do{v=raw.charCodeAt(i++);len+=(v&127)*mul;mul*=128}while(v&128)
  }
  if(key>>4)map.fill(key>>4,j,j+len);
  j+=len
 }
 if(j!==count)throw Error('Floor shadow mismatch');
 return map
}
function* prepare(T){
 const {p,n,ix,rgb,emission,tags,parts,lamps,kinds,rigs,portals,vehicleRanges}=source(T);
 yield;
 const baked=(typeof module==='object'?require('./light.js'):root.LabLight)||'';
 const buf=typeof atob==='function'?atob(baked):'';
 const count=emission.length,lit=buf.length>1402761,garageBake=lit?remapGarage(buf,lamps.length,parts,p,n,'pautrq2wsLGwsbGxsbGxp6urra2wsLGwsbGxsbGxpaurra2wsLGwsbGxsbGxo6yrra+vsbGwsbGysbGxpqysrK+vsbGwsLC1tbW1pqytrK+vsa+vsLW2tbW0pausq66vrq6vr7a2tLSzpamrrK+trq6vrrS0tLS2pKqqrKyurqytrbS0tLO2paqqrKyuraytrbSztLW1pKqprKyvq6ysrbSztLW2pKepq66usKuss7Sztba1o6aqqq2tsLGytLOztbW1pKapqayssLGytLOztbW1paOpqayssLGztLO0tbW2oqWpqaqrsK6xsLe5ubm5oqenqqqrsK6wtre5ubm9m6Okp6aztLm6uru9vb2+mKqrrq2yuLq6ury9vcG+k6qrrK61ubq6u76+vsPAk6mrra61ubq6u72+vsPAlKisra20ubm6ury9vsLAlKmqq620ubi6vLy9wsK/lKeqq62zuLi5u7y8wcK/kqeoqqy2t7i5u7rBwMXDjaioq7G3uLi8u7y+vsPBi6anqrG3t7i6ur6+vsDEiqSlqK63tre5tr29wsDAi6Skp6+0tbq1try8vsTAi6GiprS0tLa0u7rAvsTAiZ+io7Szs7W2ubnAw8S/h52krre3tLnAvcLHyMjDhJykrrSzt7a8vMHGzMrMhJuirbOytbW6wMXEycvKgJqgqa+vsLi4v8PDysnKf5aera2urbO9wsLKyMjNfZKbq6uqsbDAwcfJyM3NeZiZqKmorra/wMTGy8vTd5WYqKiorrW/v8S8y8vPdZScpKersru9uLbKwNTQcI6anJ+osbStoJuy1NDRbo2amJ2wsqmaeHqducLQaYqYmKS1tpyCWW6Gnb3FZoWTlqq0moxPTmFqfprBXoKOmrOmiExLTEtZY4aZWXiLnKOUSElGRkVDV2N+U3qQq5FJSEdHQEBBQ1JeSoCdjUdIRkU9QEBAQkhSQHyxP0JCQzo7Oz07P0BDNr/gp049Ozo7Ozs8P0BC6+rq4sRtPDo7Ozs/PUFB7Onq6uPFZD49PT8+PUBP7Onp6+rjxXBAPj09Pz1D6ezp6uvr58d5PDw8PD9E6uzp6urt7OXPcUA8PkA/7ezt7e7s6+jj04dAPT9A7fDt7O7r6+7j055DPT9A7e3v8e3v8Ozr6d2aQDs77e7x7+/y8PDx7uvdn0E77/Hy7/Tz7/Hy8+7r0ac/9PTv8fPx8vLz8/Pz7+Kp9PLx8/Hx8vLz8/Pz8+/j7PHu8O/v8vPz8/Pz8/Tr7Obo7+/v8/Pz8/P09PT05Onx8u7x8/Dw8PP09PPz5fDx8fHv8PDw8/Px8fHz5fHx8O/x8fHx8fHx8fPz3ujw7e3y8PLx8fLz8vLy3Nre4+3q7ujr7uvu6+7qLi4rKikpKSkpKSkoKCgoLiwpKSkpKSkpKCkoJycosbGzs7OysrKysrKysrOysrKysbGxs7KysbKysrKysrKysrKyr6+xsbOysrGysrKysrKysrKysq+vsbOzsrKxsrKysrKysrKysrKvr7S2tra2tbW1tbW1tbW1tbWzs7O0tra2trW1tbW1tbW1tbW1s7Oztra2trW1tbW1tbW1tbW1srOzs7a2tra1tbW1tbW1tbW1srKzs7O2tra2tbW1tbW1tbWzsrKzs7Oztra2ubm5ubm5ube5tra2tre3t7a2ubi4uLm5t7e2tra2tra3t7e1tbi4uLi5t7e3t7a2tra3t7e3tba4uLi4t7e3t7e2tra3t7e3t7a5uLi4tra2tra2tra3t7e3t7W2uLi4uLa2tra2tra3t7e3t7Woubq6urq6urq6urq6u7u7u7msor26urq6urq6urq6u7u7u72zpZ2+vr6+vr6+vr6+v7+/v72tqpaXvr29vr6+vr6+v7+/v720qpaXlsC/v8PDw8PDw8TEwL61q5iZj4+/v7/Dw8PDw8PExMC+q6uYmY+Pv7+/w8PDw8O4wb3Aq66XmI+Qhr+/v8PDw8O4uLSzu7elmI+Qh4e/v8PDw8O7uKCrqKu0pI+Qh4mHw8bHwsKvraifmZySppaMgoCEgMHFwcGuq6GYgoaGmpmfnH6Af4PEwMG2rqGYhIZ8dX6Zop+Cg3x8wMDAraCXg3x7e3SBoKCsmYWIesDAtq2WloR7enl2g5WgoaKQkHzAwLaelYN6eXlzeJShmpCRhnt+v8C1noR5eXhydI2il4+QkYZ9fsPErYVzcWppaXyden6ei4p2eHjMx7SAZ19eXHmYb3KHe3ptb3Bwy8/NqnpgX4aRlpGVmIxtb29wcMrOytK8f6/DqqGfmY57bm9pamrNztHR1MvDv6qTmZBrbW9vaWlozc/T0tLDv7ajhnqCa25uaWhoZ8/R09HAwLWto414a25nZ2hnZ2XR0dLRwL+1raONaGpuZ2dnZ2dl0NHSx7+yt6aceVpeYGFiYF5eX9HQ0r68sqKZg1hcXmBfYF9dXFzQ0L+9tqKnh1hZXF1fX15dW1tYz8nIt7+sb09SVVZXWFdXVVVRT8LHubqrg1FRVFVWVlZVVFJST0uZrriplVFQUlRVVVVUU1FOUE2Jg4idqIlaUVNUVFNTU1FOTkuFq153fpSBXVNTU1NSUVJPTEmUwqxTVW5hXFNVVVJRUFBOTUiP0tjYQ1VUbVBTVFRRTE1JSEJ7097j3kNLaFxQVlJPUVFIR0V30t7n6d1BYnlZU1JXU193YEV71dzn5+LiRFlYTVZiXl1qjcyf1OHq6+jj5kNFSE9ldmhql63I3urq6uvu7u5ERE9ldm1xeISHstrq6uru7u7uP0NCTWl5bUpqhJzH2enp6+7u7j9BQUBEbE1IS2iLm8XS6evr7vA9QEBFQltISEhodJCw0uXn6+7wOzk6Ozg+PUNESl1qkcDK6e3t8jo7OTg4ODw9Q0NJWWqCq9nt7+84NTg6ODg3ODlDQ0xZa5XE4u/vizw2NjM0Nzk4OT9BTVmB09nv796XOTk4ODY4NzU2PzpLlOLw8fTr3pw8ODg5NzY3OzlAUNHt7PDw8/DelkA5ODo1OTo7TNHt7PD09PPz8OOgVTo2NjY5W9Dt7PDw9PTz8/Pw5K1MODg/PMvt8PD09PT08/Pz9PDkq1Q+QMTs8PT09PT09PLx8/L08OS8R7nq7/Pz8/Tz9PTv7urr6uzl0s3n6+vw6/Dr8OvwKCgoKCgoKSkpKSkoKSkoKSgpKSgoKCgoKSgpKCgpKCkpKSkoKSmyr6+vsLCwsLCwrq6sqqurq6yvsK+vr7CwsLCwrKyurKqrrK+sq7Cvr7CwsLCwsKysrqyqq6yvr6uvr6+wsLCwsKysrKmqrKqqrqyts7O0tLSztKqmpqSnpKOlrqarqLOztLS0s7Oqpqakp6ikr6Wprqi0tLOzs7OzqqampKakpaempLCws7OztbOzs6mmpKampaappqavrrOzs7Ozs7GzqKSnp6inp6impqS3t7e3t7Wzs7KtoauupKSjoaGit7e3t6qqoZ+goauro6Sjo6Oio7e3rqqqoaCgoaGqo6OjpKOjpKK2t6qqoZ+goKChoqKio6Ojo6KltaqqoZ+goKChoaKioqKjoqKioaiooZ+goKCgoaGioqKioqKhoqCimZmZmpqam5ucnZ2enJ2dnJubnZ2cnJOVlZWWlpeXl5iYmJaXlpeXl46Pj5CQkZGSkpKRkpGRjo2XmI6Oj46PkJCRkZKRkJGQj4yLj4aFhoWEhoaIiIiJiYiIiIWFgo+GhoaFg4aGiIeIiYmGiIiFhYKGh4aEhIWFhoaHhoiHhoeGhYV/iIaGhYaEhIOFhoaFh4aHhYWEhoeGhoSEhYSEhIWGhIeHhoaEhIWAgYB+fn98fH1+f4CAgIB/gH6GhH9/fnx8fHt7fH19fH58foGAhXx7eXt5dnd1dXZ2dnZ2eHt6fIJ6fX17fHt4eXR1dXV1dXd6ent/fH5+fXx8eXh2eHV0dXV1e3t7gn9/fX59enx6eHd1dHRyd3h7fYF+f359fn59end2dnZydnh3dnx+eHh4d3Z1dXJxcG9vbnFwb3Vyf3Bwbm5tamloaGZkZWhmZGZoa6Rwb29ubGppaWZmaGhlZGdpbJjPamlpZ2ZmZGFiYGRhYF5jZpLJ12loZ2hmZWFjYWNiYWNkZpHJ19pnZmhmZWNfd3hfYWFkYZLJ2NrkZWVkYmFfgZ6Ta15kZpK/2Nfj42VmZGJfXoGMkXRiY2WRydjX4+NfXVtYdaalo4yLeGGKwtHb5+fnXFlWWpGvt6urn6eRwdDb5+fn51hZVoGQnLCwwrq7xNHe6urq6upPTI6ImY2ikqqWttfj4Ozs7OzvTKe2lmebgI16fJLC4Ozs7Ozs7Iq+q5KIaXFnVWSTvdfs7Ozs6+yrtqCMaWBVUFJXm7/i4uzr7Ozsn6F7mm5USk9TdL/X4uvs7Ozs7+HUsINdR0hKVbPX4eLs7Ozv7+/ev5dVQkNDRZvN2OTt7e3w8PHx3cd6R0NBQY3I2OPt7fDw8PHx8eTKp2BCRHLY4+3t8PDw8PHx8fHm5tenYH7X4+3w8PDw8PHx8fHx6enp39ja8PDw8PDw8fHx8fHx8e7p6/Dw8fDw8PDw8fHx8fHx8fHu8PDw8PDw8PDw8fHx8fHx8fHx8PDw8PDw8PDx8fHx8fHx8fHx8fDw8PDw8PDw8fHx8fHx8fHx8fHy8vLy8vLy8/Pz8/Pz8/Pz8/Pz7/Ly8vLy9fX09fX19fX19fT19e/v7/L19fT19fX19fX19PX19fXv7/Pz9PX19fX19fX09fX19fX19PX08/X19fX19fT19fX19fX19PD09fX19fX19PX19fX19fX09fX09fT19fX09PT19PX19fT09PX09PT09fT09PT09PX19PT09PT09fT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PX09PXz9PP08/Tz9fTz9PTz8+3u7e7t7unu7e7t6u3r7evt6/ApKSkpKSkpKSkoKSgpKSgpKCkpKSgpKCkpKCkpKCkoKSkoKSkpKa+srK2urq6urq6vrq6wr6+usLKrrqytrq+wrq6urq6vr62trrWyq66sr66wsK6urq6ur6+tra61sq2rrayvsLCurq6ur6+sra2usrGsq6urq6ysq6ysrKurqK+vtra1qa6oqKmsrKysq6urqqevr7a2tbGrq6usq62srKurqqqnsLO1trWkpKurr6mqqaurqqqqrrC0s7Wzpq2uq6yprauoqqqqq7CxtLW1taKjoLGwrKmkpaSmpa2wr7i2u7Wiop6fsaaipKOkpK+wr6+4tre1oqGfn56joKCnpK2vr6y1tra2taSho6Cfn6Cgrayvra+3uLa2tqyho6Ofn5+io62vpp+ts7K2tq2soKCrn56enaOxpKKqpKOysratqJuZmJeimpiroayimZumpLa6p5mWk5OerJaglZuSnJ6cn6GntKqejIqJl5WtoKGKjIyWlZCapK2cmIuJiYqTuLasnoyMjIuPmbuvpJaCf4F/pa2fn5aCgoKBiaS8uaWNgn6BhLmkpJ+WjIKCgYmnvrmljH+ChrzCt66Vi4GBgYOdsce8pI2Gh7TBxbefioqAgIGJp77Hx72Mi6Kqrru2lYl/f35/kr/Ix8e9nYaSm66/tIl7eHd2d8/Py8vNwcKFj46sxL+yd3h4eNDOzs7Kzc3NgoKcqr3HzsOCfsjS0tLS1dXR0YKMn63BzdbU1MnS1dTV1dXV1dGBi5+2wtbW09LS0tfX1NXV1dXVgIqhw9XV1NTU1NLX19fX1NXV1X6UwcvV1NTU1NTX19fX19fX1dWKu9nZ2dnY2djb3Nzc3Nvc3NzcpNnf397f3t7i4uLi4eLi4uLi4s/f39/f39/h4uLh4uLi4uLi4uLX2eTj4+Ll5eXl5ebm5ebm5ubm2uTj4+Pm5eXm5ubm5ebl5ebm5uTj4+Pm5ubm5ubm5ubm5ubm5ubj4+Pm5ubm5ubm5ubm5ubm5ubm4+Pj5ubm5ubm5ubm5ubm5ubm5ufn6urq6urq6urr6+vr6+vq6+vn6urq6urq6uvq6+vr6+rq6+vr6urq6urq6urq6+vr6urr6+vr6+/v7+7v7+/v7+/v7+/v7+/v7+/v7u/v7+/v7+/v7+/v7+/v7+/v7O/v7+/v7+/v7+/v7+/v7+/v7+zv7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7/Hx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fPz8/Pz8/Pz8/Pz8/Pz8/Pz8/P19fX19fT09fX19fX19PT19fX19fX19fT19fX19fX19PX19fX19fX19PX19fX19fX09fX19fX19fT09fX19fX19fT19fX19fX19PX19fX19fX19PX09fX19fX09fX19fT19fX09PT09PX19fT09PT19fX19fT09PT09PX09PT09PT09fX09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PTz9PP08/P09fP09PP08/Pz9PP17uru6+3r7uvr6+vu6+7r7uvu6ykoKSkoKSgoKSkpKSkpKSkpKSkpKCkpKCkoKSkoKSgpKSkpKCgpsrKysbW1tbSztbW1rKiom56WloONg4yawsHR0dXU1dzi4ubm5ubm6+vr7+/v7+/v8fHx8fHx8fHx8/X19PX19fT09PXrKSnP0dPY0tXX0tfQ0tPX19LSzNLS0tLX19fh1NPp5dfl5ebg2OLl5eXi5d7l5ubj5ubpmLPl6Yqp6Omhoeznj6Ln7l7J7OOUwdrX19fS0tLSzNLS19fT0tDX0tfV0tjT0c+3trKysrK2sbG2treytra2tba0sLmvsa7M8vDe9/Tv9PTx9vby9ubp8/L09vby5fbyj4+Ojo2OjY2Mi4xFRVK7iEhOYbOpmJOOi3JzeXp4gYSQnKGiTU9RW2Nka3J4cnmEho+boEpPUFJaY2RpeXRxfIWHlaVJSEtNTldgYWFycXORmoGX4dfUxLKCUFlbX3Fwd5zAt01OT09PT09PT09PT09QT09OTk5PT09PT09PT09PT09PTk5OTk9PT09PT09PT09PT05OTk9PT09PT09PT09PT09OTk5OT09PT09PUE9PT09PurOsiHx7SkpPT1lbeoyul7mxq3OAflZYW1tlZnqArZSQkZKSk5OUk5GVk5SVmJqYj5CQkZGSkpKSkpOTkpWZkZiTh3JSSEhTZ2t5W3eYk4dyU0pKVF1ja2Z0l5OHdFdPT1NfZ2ZocpeTiHZcVVZZYWFrknGXlIp6Y11dYGRpd5Rxl5WMfmtnZ2doa2xxcJeVj4R0cHBubG92dm6XlpGIfnp6dm5ufpNsl5eUjoiGg31yenqCa5eXlpSRj4yDe3+SnGmXmJmYmZaSiYGKkIZnl5manJ+cl42GjJGFZZeZnKClppuTjY+QjmWYm56jqaykmpSRjn5qmJufpq2xrauako1wbJiboai0ubazp5uNdGqYnKKrvMG8uaucknJpl5yjrsHFwbysnpJuaJicpLDDy8S/rpuRbGiYnKO2yc3GwbCakGtomJyjtMbPyMOzm5NqaZico7XHzMzEtZ+SamuYnKO2yc7Ky7uklGxtmJyitsnO08u7pJRwcZeborbKz9fSwKWUdHWYm6GzydLW0r+plHh6mJqgtM3S1dHAqJR+f5ianrHIzdXQvqaUg4SYmp2tx8/RzrukkYeKmJmbqLu/xsKxnoyLj5iZmqKytry5pZWNj5OZmJeapKisqp2SjpOXmJaTkJSclpeSj46ZmZiVkYl9fH6BhoyPopiYlY6Ed3JydH+Mj6SQmJSNfmtjYV9xhZCXhpiUi3pjW1lZa4OTmX+ZlIp3XFNRVGOBkqyBmZSJdFZNTVZeeJOifJmTh3NTSUlTZ26Jr3mYk4dyUkhIU2dreVt3mIdRUmdddpaHVFVpXHSUiFpabIxylIpiYnOgcZOMbGxpbG+Sj3d3aXhtkpKCgXGMa5KVjIt3l2mSmJOShZFnkpuZmIyWZZGdnp2PhWeRoJmik3VqkKGMn5d2ao6hgZubcWiOoXmanWxnjqRynqNqZ46jbo2caWiOo2uMp2pqj6JogJ9ubpCaZoSpcnOSmmVtmnl5k5lkdZp/gJWYZH2ZhoeXmF92mYyNmJZgcJaSk5uUYXmSl5ickWB6jJ2Zno9fY4Skk5+LXV6CqYaeiVpZfKuEnIhTWnu4fpuIUFR4uXqYh1FSZ112VFlibnyJk5qaiHlwaWRhWFhZVlphXVhVVFRZYm58iZOam4h5cGlkYV9YWVlbYV9YVVRdXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1vc2hsXl5fXl5eXV1cXFxYWVlZWVhZWVlvmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYkpOUlZaXmJmZm5ubnJubm5qZl5aVlZOTkldcZXB9iZOam4l7cWpmY2FgWlpcYmFcWFdXXGVwfYmTmpuMe3FqZmNhYF9aXGJiXFhXXl5eXl5eXl5eXl5eXl5eXl5eXl5eXl5eXl1fXl5fXl5eXl5dXV1dXV1ZWVpaWlpdXpiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJWVlpeXmJmZmpqampuampqamZeXlpaVlZVdf5ptY2ZdXX+adGpmXV5eXl5eXl5fXl5eXl6ZmZmZmZmZmZmZmZmZYIGbbGFnYGCBm2xpZ2BeXl5eXl5eXl5eXl5empqampqampmZmZqammODm2pfaGNjg5txX2hjXV1dXV1dXV1dXV1dXZycnJycnJucnJybm5tkg5ppXmhkZIOaaV5oZF1dXV1dXV1dXV1dXV2bm5ubm5ubm5ubm5ubY4ObaV5nY2ODm2leZ2NdXV1dXV1dXV1dXVxdm5ubm5ubm5ubm5ubm2GBmmlZZ2FhgZppWWdhWVlZWVlZWV1dXVlZWZqampqampqampqamppcfpVjWWNcXH+VY1ljXFlZWVlZWVlZWVlZWVmXl5eXl5eXl5eXl5eXWXyVZFtiWVl8lWRbYllaWlpaWlpZWllZWVlZlpaWlpaWlpaWlpaWllZ6lWZcYVZWepVmXGFWWVlZWVlZWVlZWVlZWZWVlZWVlZSUlZWVlJRVeZtvZF9VVXmbb2RfVV5eXl5eXl5eXl5eXl6Tk5OTk5OTk5SUlJOTV3qbb2RiV1d6m3ZkYldeXl5eXl5eXl5eXl5elZWVlZWVlZWVlpWUlVl8m29kZFlZfJt2a2VZX19fX19fX19fX19fX5eXl5eXl5eXl5eXl5eVlZOSZV5mYHJya2tcXVxcXl5eX5ubmJiTmZ2Yi4B5e3h1dGVkY2RjX2BfYVxZUlBRVFtibHeCi5NtbGpnZGJgW1pYWFdWVlVUUFFSVFhbXF5gYmRnamtsbW1bWFhdZGZnaGptcXR3e3+ChYSAd3F0cW5samdnZWNhXlt7fH99e3l4eHd4en6DiI6UmZ6jpJyYkIqGg4GAfn17enuYnJ+io6OlpKOioJeWlZWVlJKOioaEgoKCg4SGiY2RlJiTmZ2Yi4B5e3h1dGVkY2RjX2BfYVxZUlBRVFtibHeCi5OWnaCbjIN1eYNyfXN7eXNpamdgYllcU05MT1ZfaXWAjZZzcW5lY2RcXl5bWlhqXFpTU1FQVFRcXV9gYWNmZ2ttbnNcWFZeZ2lqa21wc3Z5fYCChIN9dnBsaW9tbGpqZWRjX1x8fYB/fn18e3t7fYGFio+UmZ2io5uRioqHhIKBfX58e3yYnKCjpaepq6ysra2rqKagnZiOioWDgH9/foGEh4uPlJiWnaCbjIN1eYNyfXN7eXNpamdgYllcU05MT1ZfaXWAjZaWoKivubbFwcPHxs3Kzsm/oZN8dWRaUUtKTVNcZ3OBjZZzd3OIkpegpZCtr6utt6Ooc3BdXlpcXF5hYWNlaWpxc3NcWVZnamptbmxucXV6fX+EhIOAdW1xaWhvbWxraWVkYFx8h4eDgH9+fX19f4OHi5CUmZ2in5iWiYSHhYOBf319fHyYnKCjpaiqrqysrayrqaWhnZaNiYSBfHx8fX6BhIqOlJiWoKivubbFwcPHxs3Kzsm/oZN8dWRaUUtKTVNcZ3OBjZZegJtzaWZeXoCbc2lmXl9fX19fX19fX19fX1+ampqampqampqampqaYYGbcmhoYWGBm3JoaWFfX19fX19fX19fX19fm5ubm5ubmpqbm5uammCAm3JoaGBggJtyaGhgX19fX19fX19fX19fX5qampqampqampqamppdf5tzaGddXX+bc2hnXV5eXl5eXl5eXl5eXl6ZmZmZmZmZmZmZmZmZWn2bdGlkWlp9m3RpZFpfX19fX19fX19fX19fl5eXl5eXl5eXmJeXl1l9m3VqZFlZfZt1amRZX19fX19fX19fX19fX5eXl5eXl5eXl5eXl5dbfpt0amVbW36bdGplW19fX19fX19fX19fX1+YmJiYmJiXmJiYmJiXk5OSkmVlZmZ0dHRtXFxcXF9fX1+ZmZiYZWtkjYJsZWVpYoyCbWWbm5ubm5ucm5ucnJycXl5eXl5eXV5eXV1dXYCFgYVmZmNjamZqX3l+eX5fXl9enJqcmV6DhpJ1XV5gf4GPeGFghYWFhYWFhYWFhYWFhWBgYGBgYGBgYGFiYmBramtqY2NkY2RiZGOam5qbXl1fXZ2anZpZhqOTelRZXYihkHhXXW5ubm5ubm5ubnpubm5oaGhoaGhoaGhoaGhoXmRjY4KCg4NgY15jfnp+e15ZXlyamZuaWWyTkGZjWVtvlY9jYltqampqampqampqampqh4eHh4eHh4eHh4aGh15fYGGdnJycZWFlYW1kbWReWV5ZlZeWmFNihopoZlNaaouNbGhaZmZmZmZmZmZnZmZmZo2NjY2NjY2NjY2NjY1RUVFReXl5eYqFioVnYmdmX1xfWJOXk5eLmoptT2aLjZ2OcVNpjVVVVVVVVVVVVVVVVVVwcHBwcHBwcHFwcHBwZ2hmZm1tbW2UlZSVZWFlYV9fX1+UmJOXc2JfhZuLc3NkYYabinNxcXFxcXFxcXFxcnJxZ2dnZ2dnZ2dnZ2dnZ1lmfZObgHJraGRjXVlZZn6Tm4Bya2hlZF1ZXl5eXl5eXl5eXl5eXl9fX19eXl5eXl5eXpiYmJiYmJiYmJiYmJeXmJiam5uampmXl5dZfptyaGNZWX2bfIFpWV9fX19fX19fX19eXl+ZmZmZmZmXmJqbmpeXW2h+k5uBc2xpZWxeW1tofpOdkYuJh4R1X1tfX19fX19fX19fX19fX19fYF9fX19fX19fmZmZmZmZmZmZmZmZmJiYmZmampqZmZmYmJ+fnp2YlpSXlZSSkYeElWNiYWFdXV1dXVxcXFpeWmZnaGprbG9vb25ubm5tbZucnJycnZ2dnZ2dnp6enp+fnp2YlpSXlZSSkYeElZSKiX6AgH58kIyBg42KoVphYWFhYWFhYWFhYGBmZm1tbGxsbWxsbGxsbW1ubp6enp6fn5+fn56enp6enpSKiX6AgH58kIyBg42KoWRlZmRrYVxiYF5kYmBeXFdYWFhYWFhXV1ZXWVpZWpaVk5GPjIqMiomHhoF/fZOTk5OTk5KSkpKSkpGRkWRlZmRrYVxiYF5kYmBeXFhXVlVUU1JSUVBPT05NTVpaWlpaWlpaWlpaWlpaX3x7enl4eHd2dnV1dHt6epCQkJCQkJCQkJCQkJCQkFhXVlVUU1JSUVBPT05NTZuamIVUU5uZmIZXVZqZmIdaWpqZmIlhYZmZl4pqaZmZmI1zcpiYmJB8e5iYl5OGhJeXl5WOjJeXmJiVk5eXmJubmJiYmZ2gnJeYmaChm5eYmaKYj5aYmaOMgpaXmKWDfpaXmKR9eJaXmKR2c5aXmKNzb5aXmKJwbJaXmKF5aZaXmJprZ5aXmJlpZpeXmJhoZZeYmJdoZJiYmJdoX5iYmZZoX5mZmZZnX5mZmZRnXpmZmJBmX5qZmI5mYZuamIxkXpuamIheW5uamIdaV5uamIZXVJuamIVUUpuamIVUU5OZnZiOh4J9eXd1Z2ZlZWRjYmBiX1lWVFRXXWRueIKLk21sa2hmZmVkYmFfWVhXVlVUVFVXWVxfYWNlZ2lrbW1ubVtYVl9kZWZnaWxvc3Z7f4KFh4V/eXVxbmxqaGdlYmBeW3p7fH15d3V1dHV4fIGHjpSZnqSnoZePiYWCgH59e3p5epicn6KkpaWko6KllpWVlJSUko6LiISDgoOEhYeJjpGUmJOZnZiOh4J9eXd1Z2ZlZWRjYmBiX1lWVFRXXWRueIKLk1dcZXB9iZOam4yAd3Fta2lnZmRiY2FbV1dXXGVwfYmTmpuPhoB8eHd1dHNxbGhhW1dXX19fX19fX19fX19fX19fX19fX19fX19fX19fYGBgYGBfX19eXl5eXl5eXl5eX19fX5mZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZaWlpeXmJiampubm5ubm5uampmYl5aWlpaTmZ2Zj4iDf3x5eHZ2dXRzcW9qZ2FdWVdYW2FocXqDjJNubGpoZmRiYV9eXFtaWVhXVlVWWFteYGNlZ2hqbG1ubm5aV1ZeZGRkZWZpbHB0en6ChYeGf3l1cW5raWZlY2FfXVp5eX1+eHZzcXFydHl/hYyTmZ6kp6Sdj4mFgn99e3p5eHmYnJ+hpKWnpKOmoJ+jopycmpiSjYqIhoaGh4iKjI+SlZiTmZ2Zj4iDf3x5eHZ2dXRzcW9qZ2FdWVdYW2FocXqDjJNZcpONcmplYllZcpOUiId5Z1lfX19fX19fX19fX19fX15fX5mZmZmZmZmZl5iYmpuamZeXW2Jvfo2Ym4x7fm1qdHFsbWFbW1tib36NmJ2UjpaJiIeGgHVlW1tfX19fX19fX19fX19fX19fX19fX19fX19gYF9jX19iYmJiX19fmZmZmZmZmZmZmZmZmZmZmZmZmJiYmJiampqampqampqZmZiXmFxzk410a2VkXFxzk410a2VkXF9fX19fX19fX19fYGBfX19fmJiYmJiYmJiYmJiYmJiYmJhhdpSPfXdyaWFhdpSPfXdyaWFfX19fX19fX19fX19fX19fX5ubm5ubm5ubmpqbm5ubm5qaYXaUj3x2cWhhYXaUj3x2cWhhX19fX19fX19fX19fX19fX1+ampqampqampqampubm5qaml1zk499d3FmXV1zk499dnFmXV9fX19fX19fX19fX19fX19fmZmZmZmZmZmZmZmZmZmZmZlZcZKQdGtkYllZcZKQdGtkYllfX19fX19fX19fX19fX19fX5eXl5eXl5eXl5eXl5eXl5eXWXGSjnVsZmJZWXGSjnVsZmJZYGBgYGBgYGBfX19fX2BfX1+Xl5eXl5eXl5eXl5eXl5eXl2qDbVZggn1iarGGbVZhnsC/sZWBbFZhmqahlWGAa1ZhZ1dVYZOTk5OTk5OTk5OTkpKTk5STSUlJSUlJSUlJSElJSUlISElwZ5yNZVRgn3CilqWNZVRjkaJ2haSNZVRkanZdbpWOZlRYVV2Li4uLi4uLi4yOiISOjIyLjHR0dHR0dHR0dHR0dHNzc3N0bH6TnJqLoqFsdXuPmJaIiph1YGBgYGBgYGCoh2pfbpC3wahWVlZWVlZWVlZWVlZWVlZWVpCKdmNrf3dxkMOGdWNsqdPTw5CDdWNwoaadkFyBdGRnYk9OXJqampqampqam5qampqbm5ubQ0NDQ0NDQ0NDQ0NEQ0NDQ0OAd6WUcWFonYCbo62VcWJvk5tWcJyVcmNgUVaJiYmJiYmJiYyJiIeFiImQjHV1dXV1dXV1dXZ1dXV1dXV1iHuZq6KKj42Ii4Odl3GNk5GLXFxcXFxcXFxcXFxcXFxcXFyIiIiIiIiIiJ2xsaJ/dnZ/nV5xkYhhVVNgXl1vkaKsqZVoXVtukJVwbVxjW1xcXFxcXFxcXFxcXFxcXFxck5OTk5OTk5OTk5OTk5OTk5NjepeWa1hQW2NnfJaqraeSaWdieJSwupWHZ2JccpChhqmaa1xHR0dHR0dHR0dHR0dHR0dHR2tra2tra2trampra2tra2pqlo6CbU5HSE9xeYOjo5aOgmxOR0hVcniEo6KXjoJtUEpLWGp6hJ+hl46CblRQUVltfYWip5aPg3FaV1hfb3qAnaaXkIV0YV9gZnOFjKqkl5GHeWlpanKAhI6co5iTi39zc3R7ipaaqqGXlI6Gfn5/hIuYnKOfl5SQioeIiY2Fh5Kgm5aUkY6OkJGVlpiTlJeVlZOSlZianZyboZOQlZWVl5ygoqSgnZiOiJSVl5uipqajmpWYjICTlZifp6qqqaOfoYB3k5WaoqqsrKulnpdydJKWm6Stra2rpqCWcnGSlpymra2tq6efjW9ukpadqa6tramil41sa5KWoaqvr6yso5+WamiSl6Grr6+wqqOXjGlnkpehrK+vsK6pn5RrZ5KXoaywr7CuqZ+Va2mSl6GssK6tqqOYjW5skpehrbKxraqhlpBycJKXn6yysbGuppGJd3WTl56qsbGxraSZiXx7k5adqK6xsKykmYmCgJOWm6WvsK+ropmKiIaUlpqiq6ylopqWiY2NlJWXnaann6GWiYiSkpSUlZien5uZi4qImJeVlJORkZKNjIOHiJ2dlZOQioSDenV5gZSio5WRjIN3c2trfY2GpaeVkIl9bmhjYG9+j6inlZCHd2ReW1xrfYapp5WPhXRcVVRXZ3yFqaeWjoRxVk9PWWZ8hK2mlY6Db1FKSlVxe4StpJaOgm1OR0hPcXmDo6OigVBRdKWjooFQUnWhoqKBVVZ2pKehg1xddJ6moIZmZ4uqpZ+JcXKInKSdjHx9l6Gfm4+HiJmhnJeSkJGTlpeUlJqajJKOkZeiopqIhY6ZqaibgnmMnKytnXdzip6tr55xb4mfra6ZbGuIoKytmWloh6Grp6FnZoehp6moaGeIoaapmmtpiaGlqZRvbougo6SUdXWMnqOdk3x7jp2hoJuEgpCalp2PjIuSl5CRjZKSlZSIjoaZmZiSeoCEoaCajm9wgKamnIpmZXypp56GYGB6r6eghFlZe66moYJUVHumpaKBUFF0paNUVV1pd4WRnaarrKqop6WkmpeQhHNoX1hUVFVdaXeFkZ2mq6uqqKelpJqXkIR0aF9YVJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlIKBjJCQkYeKiYuLlJSMiouDhYSCgX+CgoKVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWQkJGSk5SVlZaXl5iYmJiYl5eWlZSSkZGQV1hga3iFkZymq6urqaempKKXkIR0amJbV1dYYGt4hZGcpqurq6mnpqSil5CEdGtiW1eIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIh/gYWGhYWJiYmJh4qKiYqLi4SDg3+BgX9/lZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVkpKTk5SVlZaWlpeXl5eXl5eWlpWUlJOTklx5pamid1xceaWpondciYmJiYmJiYmJiomJiZWVlZWVlZWVlZWVlZVffKapoXlfX3ymqaF5X4mJiYmJiYmJiYmJiYmWlpaWlpaWlpaWlpaWYn6nqKN6YmJ+p6ijemKIiIiIiIiIiIeIiIiIl5eXl5eXl5eXl5eXl2N/p6mie2Njf6eoontjioqKioqKiYqKiouLiZiYmJiYmJiYmJiYmJhifqeooXpiYn6nqKF6YoqKioqKioqKi4uLioqYmJiYmJiYmJiYmJiYYH2nqZp3YGB9p6mid2CLi4uLi4uDi4uLhISDl5eXl5eXl5eXl5eXl1x6pqObdlxceqajm3ZchISEhISEhISFhYWEhJaWlpaWlpWWlpaWlpVZeKekm3VZWXinpJt0WX9/f39/f39/f3+AgH+UlJSUlJSUlJSUlJSUVnWko5pxVlZ1pKObcVaAgICAgICAgIGBgICAk5OTk5OTkpKTk5OSklV0pKafcVVVdKSmn3VVgICAgICAf4CAgICBf5GRkZGRkZGRkZKRkZFWdaapm3FWVnWkqaJxVn5+fn5+fnyDhYV+fnySkpKSkpKRkpKSkpKRWHenq6J1WFh3p6uidViFhYWFhYWEhYWFhYaElJSUlJSUk5OUlJSTk5SUkZGWlpaWqKmoqFxcXFyIiYqJlpeVlZCaoqmsra2sqqempaSioJ2Qh3puZmBZVFFRVVxmcXyHkIqOkpWXmJmZmpmYlpSUk5CFgn14dHNycHBxdXV1e36FipGJgnlyb25vcXJ0eHuBhYqPlZmbnZ6enZybop+doJmWkZmSioN9enVzcXFydnuAhouRlp2ip6mpqKeqqqinpaKemZCUmJueoaKkpKWkpKKhn5yYlJCLhoJ/fXx8fH6ChoqNkJCaoqmsra2sqqempaSioJ2Qh3puZmBZVFFRVVxmcXyHkJCao6msrayrq6ympKOooZWPh3huZV1VT0xMUVhjbnqGkImSk5aYmpqanZqblZSVlIiIgHt3dXFvbm1ub3R1fH6DiZSPhHp1c3NzdXZ4e36ChouQlJmbnZ2dnZybmqCenZiVlJuUi4R/fHh2dXd2en6Ch4yRlpyhpqioqKempaimpaKem5CUmJueoaOkpaimpqWkop+alpCJg357eXh4eHp+goiMkJCao6msrayrq6ympKOooZWPh3huZV1VT0xMUVhjbnqGkJCao6msra2vrKytsa2wra2cj4p3aVxTTElJTlZgbHmFkIiTlJiZnJycnZ+gpp2jnZ6Ig4N7dHBvbm5vb3N1eX6DiJOQhH11dnV3d3h6fYCDh4uQlJicm52enp2dm6Cem5iVk5uUjIWAfXp6eXl6foGDiI2RlpugpaioqKempaimpKGem4+UmJueoaOmp6ioqKekop+alo+Ign56eHd3d3h7gIaLj5Cao6msra2vrKytsa2wra2cj4p3aVxTTElJTlZgbHmFkF16pqmhd11deqaponddiIiIiIiIiIiJiYiIiJWVlZWVlZWVlZWVlZVffKaponlfX3ymqaJ5X4uLi4uLi4uKiouLi4uWlpaWlpaWlpaWlpaWX3umqaJ4X157pqmieF6KioqKioqKiouLioqKlpaWlpaWlpaWlpaWllx6pqmieFxceqaponhcjIyMjIyMi4yMjIyMi5WVlZWVlZWVlZWVlZVaeKWponZaWnilqaJ2WoqKioqKioqKi4uKioqUlJSUlJSUlJSUlJSUWXelqaJ2WVl3pamidlmLi4uLi4uKiIiLi4qKlJSUlJSUlJSUlJSUlFt4pamidltbeKWponZbiIiIiIiIiIiIiIiIiJSUlJSUlJSUlJSUlJSRkZCQlpaWlqmpqalbW1tbiIqHiZSVlJWVb1+KqqaVk2xeiqqlk5eXl5eXl5eXl5eXl5eLi4uLi4uLi4uLi4uLq6ysrGxsa2ujpqOjdHl0eYmLiIyXlpeVl4h8jKWil5SDeIqinpSurq6urq6urq6urq6uZ2dnZ2dnZ2dmZ2hoZ6enpqZfX2Bgi4+Mj5ufm5+LjYmLmJaYlpeknI2EiZeVopqKgIaVqKioqKioqKioqKioqGZmZmZmZmZmZmZmZmahoaChfX5+fmVoZWmsrKusi42Li5eVmJaXqKyKZW2XlqesiWNrlqCgoKCgoKCgoKCgoKCHh4eHh4eHh4eHhoeHdXV4eKOjo6NgXWFdp5+nn4qBi4KTlJSVjZ2mg2JujZalqYZmcZZwcHBwcHBxcXFwcHBxp6enp6enp6enp6enp1VVVVWrqqurhoCHgJ2VnZWFfoqAjpSOlJ2Qh3d6kp2hlox7g5qhUlJSUlJSU1JSUlJTU6ioqKioqKiop6enp6hhYWBgpaWmpamqqapvam9qiIOFg4+VjpSQcGaGp6yQlG5piqmrlGlpaWlpaWlpaWlpaWmioqKioqKioqKioqKiWGF4kaasqaail3VkWFhheJGmrKmmopd3ZFiHh4eHh4eHh4eHh4eEhImKi4qJiouLg4CElZWVlZWVlZWVlZWVk5SUlZWWlpaWlZWUk1h4pqmid1hYeKarondYi4uLi4uLh4iMi4yKh5WVlZWVlZOUlZaWlJNbY3mRpqyppqKXd2ZbW2N5kaWsqaail3hmW4qKioqKioqKioqKiouKi4qLi4yLi4yMi4uVlZWVlZWVlZWVlZWUlJWVlZWVlZWVlZWUoqSlpqipqqurrKytra2tj5CRjpGRkZGRj5KSkJCQh4SBf317enh4d3Z1dXRzlZWVlZaWlpaXl5eXl5eYoqSlpqipqqurrKytra2tra2trK2srKurq6qsqqmpkY+Pj4+Pj4+RkY+PkZOScnJxcXBvb25tbWxsbGxsmJiYmJiZmZmZnJycnJycra2trK2srKurq6qsqqmpd3R6bm51cnBta2NiYF5dg4OCgoOBgYGBgYGBf39/oKKjpKWmpqenp6enp6enkpKRkJCPj46Ojo2NjYyMd3R6bm51cnBta2NiYF5dW1lYV1ZVVFNSUVBQT05Nf39+fn5+fX19fX1+fn5/p6enp6empqampqWlpaWljIyMjIyLi4uLi4uLi4uLW1lYV1ZVVFNSUVBQT05NmpiWgFJSmpiWgFJSmpiWgVRVmpiWglpbmpiWhGJjmZiXh2tsmZiXinV2mJeWjH9/l5eWj4iJlpaWkZCRlpWVlJiZlZWVl6CglJSUmaamk5OUnKurkpOTnq2rkZKTn66rkZKToa6rkZKToqupkJKToqmokJKTo6inkJKToqimkJKToqalkZKToaakkZKToqSjkpOUoKOikpOUnaGgk5SUmp2VlJSUmJKQlZWVlYuJlpWVkoF+lpaVjnVyl5aVi2xqmJeVh2VjmJeVhWBfmZiVglpZmZeVgVVVmpiWgFJSkZmiqKytq6yop6alpKignZeIfHBoYVpWU1RYX2hzfYeRiY2Rk5WVnpeYmZeXlZSTkI2CfnlzcXJwdHJxdnl6hIaJkIh+dG1sbG1vcHJ2en+EipCVmp2cnp+do6KgoJ6bm5aQmZKJgXx4dHBvb3B0eX6Ei5CWnaOoqqmpq6uqqKelop6ZkZSYm56ho6SlpaSkpaOenJiUkIuHg4B+fX1+gIOHio2RkZmiqKytq6yop6alpKignZeIfHBoYVpWU1RYX2hzfYeRV1hga3eFkZymq6yrqaempKKfl4p2a2JbV1dYYGt3hZGcpqusq6mnpqmin5eKdmtiW1eKioqKioqKioqKioqKioqKioqKioqKioqGhISHiouJiomIiYuMiouLjI2MjIuLhoaGlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVk5OTk5SUlJWVlpaWlpeXlpaWlZWUk5OTk5GZoqirrKyqqaimqqmpoZ2XjoBza2ReWldYXGJrdH6IkYmMkpKWl5iZmZeXlpWVk5CNioaCfnt2dXV1dHl8foKFiZCIf3Nta2pra2xvc3d9g4iPlZyhpKWmpaOkoqGfnJqVkJmSiYB6dXFtbGttcXd8g4qQlp2jqKusrKyrqqmnpaKemZGUmJueoKKkpaampaSjnpuYlJCMiYaEg4KCg4SGiYuOkZGZoqirrKyqqaimqqmpoZ2XjoBza2ReWldYXGJrdH6IkVlskauppJdsWVlskaurqpdsWYuLi4uLi4uLioiIiouLjYuKlZWVlZWVlZWUlJWVlpaVlJRaXWl5ipimq6yrp6WinY93amFaWl1peYmYpqusq6eloqSXd2phWoqKioqKioqKioqKioqKioqKiouLioiIiImMjIyMjIuMjIyLi4uVlZWVlZWVlZWVlZWVlZWVlZWUlJSUlZWVlZWVlZWVlZWVlJSUXG6Rq6mklm1cXG2Rq6mklm1ciIiIiIiIiIiIiYmJiIiIiIiVlZWVlZWVlZSUlZWVlZWVlF9xk6uppJdwX19xk6uppJdwX4uLi4uLi4uLi4uLi4uLi4uLlpaWlpaWlpaWlpaWlpaWlpZfcZOrqaSWb19fcZOrq6medV+Li4uLi4uLi4uLi4uLi4uLi5aWlpaWlpaWlpaWlpaWlpaWXG6Rq6mll25cXG6Sq6mll25cjY2NjY2NjY2NjYyMjIuMjI2VlZWVlZWVlZWVlZWVlZWVlVlrkKuppZZrWVlrkKuppZZrWYqKioqKioqKioqKioqKioqKlJSUlJSUlJSTk5SUlJSUk5NYa5CrqaWWa1hYa5CrqaWWaliIiIiIiIiIiIiIiIiIiIiIiJSUlJSUlJSUk5OUlJSUlJOTpZJvVGOPoKKlqJNwVWKOp6qoopRxVmKLn6GioZx4V2OKm52hi4uLi4uLi4uMi4uKi4uMjIx/f39/f39/f4KCinl3d3p7gqekp4NdVmqgp56up4ReVmaRnqSvp4ReV2OVpKuvp4VfV2ydq5aWlpaWlpaWlpaWlpaWlpaWj4+Pj4+Pj4+Xl5eOjo6Oj5eFh5KUnKGhmIWAg42PmJ+dgoCmpqampqampqeipqSrsKurp1RUVFRUVFRUVFRUVFRUVFRUrZd8Y3CUqK+tp5t8Y3KbqainoJZ5ZHGSoJ+gpZ9+ZXKSn6Glk5OTk5OTk5OTk5OTk5OTk5OIiIiIiIiIiIiIh4iIiIeIiK6uqItqZXKirq2vqItqZXqlraesqIxrZXaep6KpqIxrZXKXopubm5ubm5ubm5ubm5ubm5ubmJiYmJiYmJiYmJiYl5eXmJiOhpelppeJho6OjqSfnpmMiY5gYGBgYGBgYGBgYWNiYmBgYK6urq6urq6urrCwrqurra6uX22Qq6WekGxfXmuOq6mklG5eXGmNqqiilWxcg4ODg4ODg4ODj4+QgoODg4OQkJCQkJCQkJCQkJCQkJCQkHyMn6iqpaF8fHaFmqirpZhydnODlqWurZh3c2R2jqKtq5BoZKKioqKioqKioqKioqKirKKiYmJiYmJiYmJhYWJiY2JiYmFccJSnnpiLa1xcb5OopaCRbVxbbpKsrquhdFt8fHx8fHx8fH1+fHt7e31+fZaWlpaWlpaWlZWWlpaWlpWVf5SmrKKLenR/hpumrKCHdXGGiqGorJ2DcGyKkJCQkJCQkJCQkZqakJCQj5CEhISEhISEhISEhYSEg4ODhIClqKyhinhygI6aqKyehXR6jpGRkZGRkZGRkY6dkZGTk5GRh4eHh4eHh4eHiIiIh4aGhoeAk6Otq6mejXxzdoKAfZ6nr66pnYx7cnV8fZubm5ubm5ubm5ubm5mYoKWamJqam5WVopmFhYWFhYWFhYWFhYWFhoaHhoaFhIODg4SFf42gp6ypoZODeHN0f3+WqKmqqaGSgnhzdH+RkZGRkZGRkZGRkZGQjpycopumkZKRkJKQjIyMjIyMjIyMjIyMjI2NjY2NjIuLi4uMjJGPl5uJkZOSkpiGk5mtmoRzmZmnmXVxmZSpmnd4lIemmoWAh3icnJaJeG2MmKSMbW2Om6uMbYCYnqWMgImXqZeQiZaUmYSVlqKZhXWaoqaZc3ObpqmZdnqWqaaahYGJppmcmIl7mYyYoYxvjISaq4xuhJOopY11k4qdmJGGiqWbhZampaGFdpuhoZh3dJyomJh2e5eomJmHgoummZGRiX2ZkZagjHGMlpqsjHCGmp2ljnaHnZ2YkoaXnZmGl6OgmYN4na+mg3R2nqaXdHV9mKiXdYKDjaaRgpCKfpqRkKCMco2VoKyMcYebrKWOdoeepZmShZWlmYeYmZmZh3menpaDeXifpZZ3eH6ap5ZyfoSPppmGhIqAmpKSiox0kJehjIxyiZyrjI53h56ljpN/iZ6Zk5mYpJmImZ+ljoN7n6CkjXZ5oJunl3V/m5Ckj4CFkIKZkJKLgnWQl6GMdXOKnKuMc3eKn6OPd3mJn6GQeZmJiXRTSEhTgazCS1CAhYZ1VUpKVoKtt0Q/gISGd1lPT1qFrbdTPYqUi3peV1dhiK64UEiPhox9ZmBgaY2zv2ZMh4iOgm5qanOStbpUQJaZjoZ2dXV9l7bDQFWOmJSLgH9/iJ65wEtHo6CakIqKipGlvMJ3WaGdmJWTlJWbrL/GVlebo56ZmZ2epbXCxoBTnaOhnqCmpq7CyMd3aqKfoqSosbK9zdHScm+ho6ars76+ydTU0YtqmKOpssDLzNXa1tJ0XqCjq7nN19ff39jSb2afpK7A1t/f5ebbznpknaSwxd3l6O3q3dF1Y52kscrh6Ovw7d/RcWOdpLPO5evu8+/g0G5inKSz0efw8fXw4NBtZJyjtNTr8vP28eHQbmeco7TV7fT0+PHhz3BqnKO01e309fjx4M90bZuis9Tt9fX48eDPeXGborLS7fT09/Dfz392nKGwz+vy8/Xu3s+Ge5uhrcnl7fDy7NzPjYCboKzG4+zs7+jaz5WFm6Cpu9jj5enj2M+diZ2eprbR29ng3dXQpI2bn6OtwMjFycnKwaGPm5+cm6GqqbG+wsKujKCdmZGJk42asb/CtYWfnZWLfXZ6gqm8xLF9op2TgW1paHKfucWUb6KekXtfWFdhl7XDiHOinY94WU9PWomxxpJeopyKdVZKSlWErr1vY6KYiXRUSEdTgq7CcWCZiYl0U0hIU4GswktQgYtSUahARG+IVVSoRz57iVtbqD5IdIxiZKk5QIKQbHCtOEuIkHZ7sT9UiZWAh7VFUpaZiZO6R16VmpGfv21dlaCVqtBeX56kkbDUeG6Tpn6h1nBelql5kdJrZZStVH/Sa2OSrWRp0G5ika1Nf9VrYZCxPWnOaWOQnURc1GpmkKE6X9Vva5GdOmLSdm+SnDRax351k6pKb86GfJWoOk7OjoKXpDhqx5iImaE9gcyhjp6hSYC/oI+gnV91vKSJpJVYbrqjgaWTVlq2kHijkFVfsXZyoY5TWK1Qbp+MUVOpYGyBi1JRqEBEVFlibXqGj5OBX0s/NzIuLS41PUJPU1NSVFRZYm16ho+TgWRLPzcyLy4yNj1CUFNTU1RFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVDRERFR0hISD07Ozs7Ojo6Ojk8Q0JDQ0NDjo6Ojo6Ojo6Ojo6Ojo6Ojo6Ojo6Ojo6OiYqKkJCOjI2OkI6Pj4+Ojo+PjouKioqKiVdcZG97ho2OfF9MQDgzMC8zNz5KUVVUVVdXXGRve4aNjnxfTEA4MzAvMzc/SlFVVFVXRERERERERERERERERERERERERERERERERERERUVFRUY7Ozs7Ozo6Ojo6Q0NDQ0RERI+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4qLi4uMjo+NjY6Ojo6OjY2Pj46Oi4uLi4pcfYI/OVtcXH2DQDlbXEhISEhISEhHR0dIR0iPj4+Pj4+Pj4+Pj4+PXXx8OjJSXV18gToyUl07Ozs7Ozs7Ozs7Ozs7jY2NjY2NjY2Ojo2NjV9+fDgwU19ffnw4MFpfOzs7Ozs7Ozs7Ozs7O5CQkJCQkJCQjo6OkJBffnw3L1JfX398Ny9TXzs7Ozs7Ozs7Ozo6OjuOjo6Ojo6Ojo6Ojo6OXn57Ny9RXl5+ezcvUV46Ojo6Ojo6Ojo6Ojo6jo6Ojo6Ojo6Ojo6Ojlx8ezgyV1xcfHw4MldcOjo6Ojo6Ojo6Ojo6Oo+Pj4+Pj4+Pj4+Pj49bens5NFhbW3p7OTRYWzw8PDw8PEM8PDw8PEOOjo6Ojo6Ojo6Ojo6OWHp9OjJQWFh6fTsyUFhDQ0NDQ0NDQ0NDQ0NDi4uLi4uLi4uLi4uLi1Z4fTw0T1ZWeH08NFBWQ0NDQ0NDQ0NDQ0NDQ4qKioqKioqKioqKiopVd309NVJVVXd9PjVSVURERERERERERERDQ0SKioqKioqKioqKioqKVnh9PjZRVlZ4fT42UVZEREREREREREREREREioqKioqKioqLi4uKill6fT01U1lZeoI9NlNZRUVFRUVFRUVFRUVFRYuLi4uLi4uLjIyMi4uNj42PPjlBQDk8OThbXFtcOjpERI6Qj46eq7i5opmbrp+En5+Sh4eOkJCCbmthWFNSVVtkcHuHk567zdTZ28/V1+DU0dfW0NDQzsC9tq+oo5+dnJ2fo6iutbugp7Geho+JhoODhouQl52lrrS4tLGsmIt6doJtgmB2m6BubXRweHR2dXd4en6DiI6UmZ6gkYZ5aWNXVUtNUUlXa26Xl5aTjomDhHqBe3R8d3R2f4GDgYKBgYGCg4aIjI+SlZeeq7i5opmbrp+En5+Sh4eOkJCCbmthWFNSVVtkcHuHk56dp7Wwn6+Kl7jItqmWp7KToY+EbGRVT0xMUFdhbXmGkp26ytHX3ODg6Orr6+vj3uTe2ca8ta6mnJiWlpqdoqettLqwtbKnmpGMiYeGiY2SmJ6lrrPCxLu5zba/npG+pqWwsLCEfX1/fXp5eXt8foGGio+UmZ+klp+TpJaLgoSKin+PhoSXmJiXlZaXopafnpibj4+LgoZ/gH9+fn5/gIOGiY2RlZedp7Wwn6+Kl7jItqmWp7KToY+EbGRVT0xMUFdhbXmGkp2dqbfG1+Tn7vHz9PX08u7n28OWdmhVTUlJTVRea3iFkp27zNPY3OPm6Orr6+vp5+Tf2sa+ta2gm5eVlZeaoKastLuosauWm5OOi4mIio6TmZ6mrrPCvMa4qaidnYyfmquqqKh+fHd1fn17e31+gIOHi5CUmZ+dkp2MhX2LgnZ9eISJgH6XmJmhrbK2v8TGwsbEwLy2rp+Ef358fHx8foCEiIyQlJedqbfG1+Tn7vHz9PX08u7n28OWdmhVTUlJTVRea3iFkp1ghqQ9MWRgYIaWOzVkYICAgICAgHOHnF9qbXOPj4+Pj4+Pj4+Pj4+PYoeqPz9mYmKHnDw1ZmKmpqampqaAiby9pISAjY2NjY2NjY2NjY2NjWGGrllGeGFhhp09M2FhsrKysrKypaayu7qwpY2NjY2NjY2NjY2NjY1bhIs/PHdbW3yHPjhmW3p6enp6eoWCgYapmYWOjo6Ojo6Ojo6Ojo6OWYGIOzllWVl6hDs4ZFlbW1tbW1trVEdcVGtrjo6Ojo6Ojo6Ojo6OjlmAhjw1YVlZgX08NV5ZQ0NDQ0NDS0M/Qz8/S46Ojo6Ojo6Ojo6Ojo5agpg9NWJaWoKLOzVfWlBQUFBQUFZiX1RQU1aOjo6Ojo6Ojo6Ojo6On5Cejz8+Pz06PzlDW1tbXEGGQW6Pj46OqmN2imCgqkVddYtBK0WkpKSkpKStraSlqK2tUFBQUFBQT09QT1BPT3FVcFZbXV1cMi8yUH6DdX43ijd9j4+Pj72QkoJYn70+dY+DQCo+mpqampqaup9qbnmxumJiYmJiYmJiYmJiYmJBMTkyYGRgZEY/R1CTpY+UNnI3iY+Pj4+6u5h7Y6C6QnCSfWFDQnx8fHx8fLKaaUNWrbJqampqampqampqampqPzI0LoB9fn5bW1xhSEtIRTl6NnqPjo2Ps7dgcHNts0g6SHVzUUhzc3Nzc3OjmGZNU5ijjIyMjIyMi4yMjIuLi1tQa0yDhYOIZGJlYjI8NDJAZUCBio6KjpqKTGh6aZpiLTRkfmpieHh4eHh4gIB4b3NzgHp6enp6enp6ent7enpUUFRQQD9APoeBiYw3Ozk3QFVAaoiOiY6JkqOBXG+Jjo1fLjpzjlVVVVVVVVVVVVVVVVVDQ0NDQ0NDQ0JCQ0NDamppaTQzNDJrbG17X1dcWEBgQGKKjoqOl2V5lHKSlz1ef5VaOD10dHR0dHR0dHR1dXV0Ojo6Ojo6Ojo6Ojo6OllngZ6jZ0AyNlttXFlYZXuNe0w4MjM+WFhYODg4ODg4ODg4ODg4VktcX1J/oKWBiGBoVo+Pj4+Pj4+Pj4+Pj4uLjo+PjY2Qj46OjYtYgcDW0IpYWYGGOjNlWcvLy8vLy8S/z9PSxcSPj4+Pj4+Njo+Nj46NWmmCoMCvoaajroNjWlppgp60fIluhpKDY1rLy8vLy8vLy8vLy8vFxcXL0tLS0tLSxcXFkJCQkJCQkJCQkJCQj5CQkI6Pj4+Ojo6Oj7W4uby+wMK2uMe7vLzEsdPT09PT09PT1NXV1dXV1ZCPj4OIhoSCgX9+fXt2dY6Oj4+QkJCQkJCVkZWWkrW4uby+wMK2uMe7vLzEsbCjs7yxvr+7n5fRya6gttXV1dbW1tbW1tbW1tbW1mtzcnFxcG9vb29ubm5ubpeXn5eYn5ifmJ+fn5+fn7Cjs7yxvr+7n5fRya6gtoJye3l1dXBuZWRiYWNlYsLCwsLCwsLBwcHBwcHBwba4saexsbKho6aoo7aup4mJiYiIiIiIh4eHh4eGiIJye3l1dXBuZWRiYWNlYl9WUlFQT05OTUxMS0tLSsDBvr6+vr6+vr29vLy9vJ2dnamptraoqbKPgqammYiIhoaGhoaGhoaGhYWFhV9WUlFQT05OTUxMS0tLSo6LioNEPo6Mi3lRO4+Mi3hMOI+PjHhMNpCPjYBDNZGQj349NJGRkIg8NpKRkYRTOpKSkYtdPJKSkolpQJOSkoZdQZKSkIeCSJGQkIhsV4+Qj4lqW42PkYtyXIuOkotoXYuPko1rXomKlI5pYYmOjo9oZIiLjZBqaoeIi5FtbYOFiJJyc4OHiZN5coOIiZSAd4OHiJWHfYSGh5aOhIiJh5aVioiGh5Wdj4mKipSej4qKi5SgjIuLi5SmfoyLi5ORaIyMiY6JWYyMiYh7TY2MioxTRo2NiodJQY6LioNEPp6rucDIs87VyL23vsLEwbuzp5V/cWNaVVRXXmZxfIeTnrrH09nd4ePk5eDe3eTi4N7ax7+3r6ijnpybnJ6ip62zusLHuaWVjIeDgICDiI6VnKSutMPKzKnBtpOPioCovbrBwpiUg352dXRydHV4fIKHjpSZn6aioY+Ih3N3aV9vlJ2imJeYmJaNlJmSnY2IjYuIgYB/g4SGhoKCgoOFhomMj5KVl56rucDIs87VyL23vsLEwbuzp5V/cWNaVVRXXmZxfIeTnldcZnOBkJ6vwLnJucW40NTQyb2piXNkWldXXGZzgZCeq66hoYKjiJqOj3uOhXptZFpXc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3NziJiqoLG8wc/P09PT09PT09PS0sTExMCziI6Ojo6Ojo6Ojo6Ojo6Ojo6Ojo6Ojo6OjouLjY2Ojo+PjY2Ojo+Ojo2NjI6OjY2NjYueq7nCucnFxcXR1tXU0c3Hva+bgXNoXllXW2Fpc36IlJ65zNPY3eDj5OXl5eXk4uDe2szAuLCppKCdnZ2foqets7mbqZuXh4qEgH59gYaMlJujrrS8xq2VhV1MWldlSmCBoJtsdmx1d29wb3FydXp/ho2TmaCmnYN/aV1WUkdJUUpaV2yXl5aTlZGRl5CQl5WTkI2KhoOIiIeHh4eHiIqMjpCTlpeeq7nCucnFxcXR1tXU0c3Hva+bgXNoXllXW2Fpc36IlJ5ZdJ7M1t+9dFlZdJ6kfHeSdFnLy8vLy8vLy8XExtPT09LFxY+Pj4+Pj4+PjY6PjY2NjI6NWmFxgpWoxNi5ytbg28+sg3BfWlpicYKVqMDPl73Fw6a2o4NwX1rLy8vLy8vLy8vLy8vLy8vLy8vFxcXFxsbS09PT0tLS0svFxcXFjo6Ojo6Ojo6Ojo6Ojo6Ojo6OjpCPkJCOj4+Pj4+Pjo6OjpCPjlx2nreicF5kXFx2nqpoSEtkXLW1tbW1tbW1tcDAwbW4qqW1j4+Pj4+Pj4+Oj4+Pj4+Pjo5ieqLIxrWueGJieqHDr5GbbWLT09PT09PT09PT09PT09PT042NjY2NjY2NjY2NjY2NjY2NYnqizNbUrnhiYnqiw8XPqnhi09PT09PT09PT09PT09PT09ONjY2NjY2NjY2NjY2Nj46OjVt2oL6vs712W1t2oL6jo71vW9LS0tLS0tLSxcXS0tLS0szFjo6Ojo6Ojo6Ojo6Ojo6Ojo5Yc52WZGlwc1hYc5mEVEFlc1i/v7+/v7+/v7ezubfEw8LCt42NjY2NjY2NjY2NjY2Pj4+NWXOdiEFKXG5ZWXOdeUI3UW5ZnZ2dnZ2dnZ2XppqwmqSkopeOjo6Ojo6Ojo6Ojo6Ojo6OjlFXdpthPD1FUVVXdpzM0MWWVWNXdpzP3ty2Y2FXdZtjQ095YWpqampqampqZ2pqampqZ2dnbGxsbGxsbGxtbGlsbG5scW1fdV9CRXBtVF9gdomgpZB3V2Bmjqi6vpxyVmZhd2hVV2JwVmE9PT09PT09PT09Oz09RkY/PZaWlpaWlpaWlpaWl5aWlpaWQnSQlZiPWj1CQnGMkZSBVztCQUFBQUFBQUE+QUJEa3paTj5UVFRUVFRUVFRUVFRUVFRUVFRif6BfOy85VGJjf6DX49usYnpkgKDQ4OPHelRkgKBiPS02VGZmZmZmZmZmZmZmZ2dnZmZmampqampqampqampqZ2dnampldVtAQVJ1YGVtjcfj48x6Y21tf21WV154ZG0yMjIyMjIyMjIyMjI0NDQyMp2dnZ2dnZ2dnJydnZ2dnJycTXegm5F8YDxNN1ibnZR5VTI3Xl5eXl5eXl5eXl5eXl5eXl5BQUFBQUFBQT1KZVlLQUE7PU52jXBfak5HTtzAjG9eZ8Db3EBrim1cWzw1QJGRkZGRkZGRkZGRkZCQkZGRSkpKSkpKSkpKS0pKSkpKSkozXpaPgnRALDPWvpiJfYXC2NadnZKDdnuBep08Z419b2lkPzxWVlZWVlZWVlVWVldXVlZWVVRUVFRUVFRUVFRUVFRUVFRUmZWIc1JJSVaAprmQf5mUiHNTSkpXgKW5k3yZlIl0Vk5PWoOqvIF7mJSJdltVVWCGqrh/eJiUi3piXF1niau4lHaYlYx+amZmbIOjuIl1mZaOgnJwcHSIpa+GepqYkYh7eXp9jai0k3qampWOh4WFhZOrtJF3mZqXlJCOj42ZrbWadZmbmZeWlpeVn6+1n3GZm5ubnZ6dnKawtY5umZucn6KjpautsrWWa5mbnqKnqqissrS3lWqZm5+kqqyts7e1t3psmJugp66ytrm6uLdza5iboaiytbq9vbm2e2qYm6KqtLm9wMC6tndpl5yiq7a6wcbJyb9yaZeco6myv8PN0MrAbmiXnKSps8DKz9HKwGxpl5ykqrbGy9DRy79sapecpLPCx8zR0su/bmyXnKS2yM7N09PLvnFwmJujtsjPz9TTyr52dJibo7XJz9TZ18y/e3qYm6KzyM/W2tjOv4GAmZuhscfP1dnXzcKIhpmbn67I0dfb18zCj42Zmp6rw83T2NTKwpaTmpqcorXGzNLQyMGcmJqampupvMHJysXBo5ybmZeUmqyxu8PCwaqgm5iUjYaVlKa5v76yoZqWkYR0eXmHq7zBvJ6alo+Ab2xsd56zwbWVmZWNfGZhYW2VsLiojpmVi3heV1dkjKu3wYmZlYp2WE9PXIWpuZyFmZWJdFNKSliBp7mXgZmViHNSSUlWgKa5kH+ciFJSpIJ+m4hUVaN2e5mJWlqlgnmYimFipXp2l41sbKd4dJqRd3iqcnmalIODpIN4mJaOjqh3dZeZl5escnGVm5+gsYZslJ6lqLWLapKfqa+4eWqRoaKyu3Frj6ObsLxtaY6lj6PHcWiOpomfyGxojaaEh8hpaI6mgIzJamqOpHKjyW5tkKRwlcZzcpGjbpvBe3qTomyAyoKBlaBrn8uKiZeeaYDJk5GZnGdvx5uYnJlkesSjnZ6WYXzArKGgkmF7vLafoY5earinl6OLWWmso5KfiVVdp4WHnohVVKKGgpyIUlKkgn5VWWJvfYuXoKKViYB6dHFubGlhX2BfWlZVVVlib32Ll6CllomAenVxbmxqZ2JgX1pWVV9fX19fX19fX19fX19fX19fX19fX19fX11dXV5eYWJiY2NhYWFhYGBgX1xbW1pcXF2ampqampqampqampqampqampqampqampqVlZaXmZqam5ucnJydnZycnJuampmYlpWVWVxlcX6MmKCilYmBenVyb21qZ2NhYVxZWVlcZXF+jJegopWJgXp2cm9tamdjYmFcWVlfX19fX19fX19fX19fX19fX19fX19fX19eXl5eX19fYGBgYWFgYGBgYF9fXl5dXl1empqampqampqampqampqampqampqampqamJiZmZqampubm5ycnJycnJubmpqamZmYmF6AonxvZF5egKJ9b2ReYWFhYWFhYWFhYWFfYZqampqampqampqampphgqJ8bmZhYYKifG5mYWJiYmJiYmJiYmJgYGKbm5ubm5ubm5ubm5ubZISiem1nZGSEonptZ2RhYWFhYWFhYWFhYWFhnJycnJycnJycnJycnGWFonpsZ2VlhKJ6bWdlYWFhYWFhYWFhYWFhYZycnJycnJycnJycnJxkhKJ5bGZkZISieWxmZGBgYGBgYGBgYGBgYGCcnJycnJycnJycnJycYoOiemxlYmKDonpsZWJfX19fX19fYGBgYF9fm5ubm5ubm5ucnJybm16BonttYl5egaJ7bWJeXl5eXl5eXl5eXl5eXpqampqampqampubmppafqF7bWFaWn6he21hWl1dXV1dXV1dXl5dW12ZmZmZmZmZmZmZmZmZWHugfG5fWFh7oHxuX1hdXV1dXV1dXV1dXV1dl5eXl5eXl5eYmJiXl1d6oHxuX1dXeqB9bl9XXV1dXV1dXV1dXV1dXZaWlpaWlpaWlpeWlpZYe6B9b2BYWHugfW9gWF1dXV1dXV1dXV5eXV2Xl5eXl5eXl5eYl5eXWn6hfG9iWlp+oX1vYlpeXl5eXl5eXl5fXl5emZmZmZmZmZmZmZmZmZqZl5dpaGloe3t7e15eXl5gYl5gnJyampigqLC3ur7Atqq/v7e3wbOtn5SCdWldVFNVWmJseIOPmKiutLi8wMvNzs/Kys3MzMrHxL+5s6agm5mYmpueopyiqJemppmFiIaBfn1+goeNlJykrbfCyMSpt7+klaiXmq2cl5GRjX+Ce3t4d3h6foOIjpSZnqOop6uek4mCiI6NiJCSkZmcoKKjpKOlpaCknqOjk5KRkI6Lh4WDgoKDhYeKjpKWmZigqLC3ur7Atqq/v7e3wbOtn5SCdWldVFNVWmJseIOPmJegqK+zurK9u7SxwcW3waScm5OAbmJWUE5QVl5pdYGOl6ivtbm7wMPOzs/Q0NPS08zIyL64rqablpOVlpiclpyiqMjBtp2Ui4SFgoCBhYmQlZykrLfCxcfCv8nKt7G4wL/MyJqYjY2Ign17e3t9gIWKj5SZnqKmqa2vqqelprCqs6+hmpmcoKKkpKmqq6ytqqqmpKKXmIyJhYF/gH5/gYSHi5CVmZegqK+zurK9u7SxwcW3waScm5OAbmJWUE5QVl5pdYGOl5efp662u77IyszP0NbY2NTNvqaGbF9UTUpNU1xnc4CNl6issra5vL7Oz8/Q0NPV1NHNx8C4qaKZlJGTlJeQlZuiqL60rZ2VjIaHhIKDh4qRlpykrLbCxsPCr7+yuL/BsrTCvqmdlIOJg399fX1/goaLkJWZnaKnsK2gmqqnqrC0qKWwqZmcoKKlp6mrqq6vr7Cxrqqln5eJhIOAfn1+gIKFiY+VmZefp662u77IyszP0NbY2NTNvqaGbF9UTUpNU1xnc4CNl2CCr4RzcWBfgq+DcHFfkpKSkpKSgpeTh3txgpubm5ubm5ubm5ubm5tig7CJeH9iYoOwfG16Yq+vr6+vr5KenqqroJKbm5ubm5ubm5ucm5ubYYOwi4N/YWGDsIFwcWG5ubm5ubmtl7TAwK2tm5ubm5ubm5ubm5ubm1+BsI91fl9fgax3aXhfr6+vr6+vn5qsucDAn5qampqampqampubmppcf610dXxcXH+pdWVuXImJiYmJiY96dW2UoY+ampqampqZmpqampqZXH6pfGVnXFx+pH1mZVxfX19fX191X1tbWFh1mZmZmZmZmZmZmpmZmV2AqXxtaV1dgKl8bmZdW1tbW1tbW2hoW1tbW5qampqampqampqampqYmJeXZ2ZnZnp7eYZeXV5eXWlcXpubmpqhZnajpLuhV2B1o4BmV56enp6enp6enp6enp5ubm5ubm5vbm5ubm9vm5CckGRmY2VubW11e397f12MXYqdm5ybsISRoqihsF6AjqF5Xl7BwcHBwcHBvqyxuMHBaGhoaGhoaGhoaGhoaHh0fHRjY2RkY2VldaOkoaNdf12HnZudm6ytqZ+Knaxkk6mffFdktbW1tbW1xsKzi5jCxmpqampqampqampqampxZHBjhIWGhmBkYmWFh4Z+XJ5dj5yanJunzZ6UeWunbnWIm3ZfbpqampqamsTEjoCWxMSOjo6Ojo6Ojo6Ojo6OcWFuYaKkoqhmYmZicm5zZ1t9XGOVmpaamruok3lomnhkcpF+bXiIiIiIiIiHiIiAgIeHpaWlpaWlpamlpaWlpVdVV1OAf4B/jYeNh2hlaWJcb1xelJqUmoaOrpmAg4aNlH1aZIiNWFhYWFhYWFhYWFhYWIKCgoKCgoKCgoKCgoJnZ2ZmcW9xcZyanp9mYmRiXGZcb5WalZqYZHuenoqYTWOBoZFrTXFxcXFxcXFwcHFxcXF1dXV1dXV1dXV1dXV1W2d/mKuVf3h6bHdiW1tnf5iiiXpxbGdiXVtcXFxcXFxcXFxcXFxvX1tcfH6jwI2piH5vmpqampqampqampqamZmampubnJubm5qZmVt/r8zUkFtbf6t8bXdbv7+/v7+/u768wcHAu5qampqampmam5ybmpleaYGZr8TCxMe6lGxeXmmAma+8tKJ/iItsXr+/v7+/v7+/v7+/v8C/v7+/wMDAwcDAwMCampqampqampqampqampqbm5ubm5uampqapqipq62usLGys7S0tbW1tra0tLW1tbW1tbW1tbi4ipOQjIqHhYSCgYWDgX99nJycnJ2dnZ2dnZ2dnp6epqipq62usLGys7S0tbW1tra4srK+x76/tbS+v8q+uLm5ubnExMTExMTExMTEcnh3dXRzcnFxcG9vb25unp6enp6enp+fn5+fn5+ftra4srK+x76/tbS+v8q+iZCCi31+e3hxbmxqZ2ViwcHAwMDAwL+/ub29uLi4q62vsbO1tri5s7u7vLm9lJOSkZGRkZCQkI+Pj4+SiZCCi31+e3hxbmxqZ2ViX11bWVhWVVRTUlFQT05OuLi1tbW1tbW1tbW1tbW1s6ensbqyp7q6uqSwuK+5kpGRkZGRkZGRkJCQkJGRX11bWVhWVVRTUlFQT05Ok5ORooZ0k5ORnXh5k5OSmXt2k5SSm3lzlJSUmn1xlZWVmXxvlpaWmYNul5iYm3hrmZmZn4RqmpqamIhom5ubmZVlnJycmopknZ2dmHlonp6elXptn5+flHlrn6Cfk2xpn6Cgk29pn6Ghkmxnn6Ghkmpon6Ghk2tqnqGhk21snqGhlHJxnaGglHh3nZ2glX5+nJyflYWFm5ueloyMm5uZl5OTmpqYmJqZmZWWmaCalJSVmqeek5SUm66clpOSm7GSlZKSnLKIlJSQnZiCk5OPn498k5OPoYl4k5ORooZ0mKCosLrCxsnAzc/Q1dTPysO2oYZ3a19YVlddZG96hI+Yp62zuLzJy83P0NDR09LQ0MzIwrqtpp+am5qZm56ip6GntratoI+Kg357enyAhYuRm6Ott7nCyc3Qyremra2rwsa2op+TjYR+eHV1dXd8gYeOlJmepKivsb23sJ2amaGfpq2imZygoqWnqausra6trqypmZWSko2IhYSDhISGiIuPk5aZmKCosLrCxsnAzc/Q1dTPysO2oYZ3a19YVlddZG96hI+YWV1lcX+MmKSvvMTJzM/Q0dTQw7CPeWleWVlcZXF/jJikr7zEvb6/zMS7ur6rkHlpXlmhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGVmJmloLWjurzBwcHBwcHAwsHAwL+/v76VmpqampqampqampqampqampqampqampqamJiZmZqampubnJycnJycnJubmpeWlpmYmJihqrK8w8fKzM7Q0dXU0s7DtqKIeW5jXFpcYWhyfIaQmLK4vsLGycvNz9DQ0NPS0M7KxsC5squloJ2cnJ2fo6itsqy0q5aMh396d3Z5foOKkJegqbS/x7eTh7eEnIiah4+arJCQg36Cd3ZycnJ1en+GjZOZn6SprK2blI6ChIWEh4uIkJmcn6Kkp6mqrKytrayrqaWgnJOOiomKiYmJioyOkZOWmZihqrK8w8fKzM7Q0dXU0s7DtqKIeW5jXFpcYWhyfIaQmFxzmbzM1cZ6XFtzmLyVoZN7W7+/v7+/v7+/v76/wMDCwL+/mpqampqampqZmpubm5uampldYnCAkaCvwMjM0NbUwLyTdmRdXWJwgJGgr8DIzNDMvbm8i3ZkXb+/v7+/v7+/v7+/v7+/v7+/v8DAwL+/v7/AwMDAwcHBwMDAwMCampqampqampqampqampqampqampqampubm5ubm5ubm5qampqaX3WYvLGelGxfX3WYuqSBd2Zfu7u7u7u7u7u7t7u7u7q6uruampqampqampqampubm5qammJ3mrzMv7x6YmJ3mry/o6duYsHBwcHBwcHBwMDAwcHBwcDAm5ubm5ubm5ubm5ucnJybm5tieJq8zNHEf2JieJq8zNG8f2LAwMDAwMDAwMDAwMDAwMDAwJubm5ubm5ubm5ubnJycm5ubX3WZv7vIxnxfX3WZv6+lxnxfwMDAwMDAwMDAwMDBwcHAwMCampqampqampqampubmpqamltyl6+Nja15W1txl6qEdJ15W7+/v7+/v7+/tLO0v7+/v7S0lpaWlpaWlpaWmZmZmZmWlpZbcpaoi3eAdVtbcpahfG9raVufn5+fn5+fn6Cbm6eym6CfoJmZmZmZmZmZmZmZmZmZmZmZVlZ0mpN5aVRWX1Z0mrO0rpNfY1d0mrnAyatjYFd0mqGNjINge3t7e3t7e3t7e3t8fHx7e3uOjo6Ojo6Ojo6Ojo6Pj4+OjmKCiX59fW1WYmKEkpWUh3pYYmOEpa6dmnNWY2KJpKCck25WYlZWVlZWVlZWVlZWVlZWVlZWkZGRkZGRkZGRkZKSkpKRkJFiiJeUlY5pW2JhhJKOjoFoW2F/f39/f39/f39/f3+JiX9/f1ZWVlZWVlZWVlZWVlVWVlZWYmV/n5p+bldibmV/n7vCw6Vuc2V/n7vHybZzbWV/n5yNgoNtg4ODg4ODg4ODg4eHh4ODg4OSkpKSkpKSkpKSkpKSkpKSkm+KkoOBgnhlb26LqK+loIdlbm6LqaSkmHtlbm2QqqWglnllbVxcXFxcXFxcXFxfXFxcV1dcl5eXl5eXl5eXl5eXl5eXl5djhaCakohyVWNieKSclIt1VmJgYGBgYGBgYGBgYGBgYGBgYIODg4ODg4ODfHyPj4eHfXx8m6eSb2BuiJObrKmSb19qk6CsfJeSbl1pbnN8nZ2dnZ2dnZ2dnZ2dnZ2dnZ1dXV1dXV1dXV1dXV1dXV1dXauroJCHjKWqq6+lnIqAiKmwr3mamYV7h4x2eW6Jk3xxcmdlbq6urq6urq6urq6urqysrq6uW1tbW1tbW1tcW1tbWltbW1ycp5VyXWqGlJy8rJZzXW+wv7yGmJd0XWR1foaZmZmZmZmZmZqZmZmZmZmammJiYmJiYmJiYmJiYWFhYWJiorq0rKGIfYaifJSiqp+FeIJ8q7Gmq52DdY2rr6+vr6+vr6+5u7W1r7a6trmEhISEhISEhISFhYWEhISEhImRs62gh3dqibmxrKuehXWEuYKCgoKCgoKCeoGAgoGDe3p6h4eHh4eHh4eHiIiIh4aGh4e5vbqlqaqejXx2g525tr2ys6yqnox7dYKdtpiYmJiYmJiYmJiYmLq2tZiTjpCQjo6eurqGhoaGhoaGhoaGhoaGh4eIh4eGhYSEhIWGk8G7tK+poZGAe3iPk4KosrWvqaCQgHd4boKQkJCQkJCQkJCQkJC8wbiztbKMkot6esC8ioqKioqKioqKioqKj4+Qi4uLiomMjIyOj5K+vaWKkpO8uaCHk5m5s4d0mZqjlIBxmpWkj3N8lYijjnuDiHmaj42NeW6MjpyObnSHlK6NdJK2o6aNkrWvpJiRtby9nYWWvLCejHabsKKPcnOcoqOMan2Wo6GNeoeKoZeOjYp7l4uRmY5vi4SSqI11hIyWpo6TjKKhmZOyoqmUhpfAqap+d5yuqo5/dZ2hjotqfpiii4x6h4ygjIiJjX2ViI6ZjnGLjpKpjXeIkpamj5WMlpaZlKyalpKHmamWkn55naeafnd2nqCOd2p/maGJanOFjp2Dc4WNf5SFhZmOcoaLmamOdn2PqaaPlnyWppqVl4GWmoiaiXuQiHqejn9+enifnYFweH6boIBnfoSPnIFzhIuBlISFi410homXjY53coepjpB/co2mkJZ5cZualpZ9epaJlp2Nent8naCge253oJyskGd6nJGef3KFkYKXgoSLgnV9iJiNdXVyhqyOdWlyjaSMaW54qKONbu/z9Pf09Pb4+Ozw8vT09PX3+ujt8vP19fb4+ebt8fLz9PX2+uft8fLz9PX4+eHo7PDw8fX3+NDb3+Dp6vP19cLFydDb4ens7sLDxcXU293g5b/DxcXM1Nnc4IuLfIx1dlVTUU5QUFBQUVFSUlJSkpaoqKibpJuWY1CD0cKwtrxgjI7AzH2Cp7Z8gqOrcnmTrGx4m65tep2tbHmZqWx6mKlqd5moaXSVp8zMrripq6qsqq6rraqpp6mnqKinTVBMVUdSTVJSVFdcWVlVV0hITExISE1NUVJYV1ZWSFtOSlVVWFdJSUlMSUlRUFNSn6RVVVVVVVVUVVRVVFVaWFpYWVhZWFhZWFlaW1tbW1tbW1tbWltWV1ZWVlZWVlZWVlZWdFJRU1FUUVNRVFFTUU5PTk9OT05OTk5OTk9NT05QTlBOUE5NTk5OUU9TUFNRU1FWUVJRTEtMS0xLTEtMS0xMSUlMSktKTUpNSk1KUU1QTVVNVU1MTUtMTVBNS05OTk5OTk5OTEuip6WkpaamqamnoqKoqKioqqqnp6mqq6mtrKysqqqsrVxseJSomZSTo6OgpVJTU1GRoKCRlra1n7FtjrWKvL+ztXxmoKOln6CkpaSlp3RyhqC0wcCnrHh1jqK2wMWshWx8kKW3xsiFj4+Pj4+Pj4+Pj46Pj4+Qj496enp6enp6ellWVmjEx8m9WZR4fYuisLeylLiGeoihusTGuKd8d4agp6a2p6ampqampqamp6enp6anp6enhYWFhYWFhYWRiHh3jpKSkpFycXiJo6+ukXKUcXiJoq62sZSgoKCgoKCgoKCgn6CgoKGgoKOjo6Ojo6Ojqpl7e56usbGqoqOhoqChfHFyYaCiop+dnp6enI6DkIt8fH9xcnJxrqCKhm9la3V0d3t+gYudpbPGxsitlHVuY1teYG1pdHd8ipqgqr7IybmObF5dX15gWFNSVmh/kpyftcHEtZOLgXVya2xgVVNTY3uQmaCstLW0npiShYB5dWlfXVxpfpCYn6mytKqpn5iQioZ+dGxpaXF/jpaao6uxpZyKl4+GkJiTk6Wwubm5ure3t7mYmJiYmJeWlZWUlJSUlJWWl5eYmJVld32XoJ6SkpSeno1xboxSU1NSVllZVpCbm5C1urq1u8nHu3Nrm5uTkp+eU1NTU6CpqaDJysrJjXh4jZycoaCcnMa1l35teLjIxqKel35sdZyjop6enp6enp6en56enp6enp6fbm5ubm5ubm5ubm5ubm5ubm7HtZd9a3W3yMejnpd9a3SdpKOdnZ2dnZ2dnZ2dnZ2dnZ2dnW9vb29vb29vbm9vcHBvb29urLWXfWp0t6Ssa5+WfWp0fX5rnZ2dnZ2dnZ2dnZ2dnZ2dnZ1wcHBwcHBwcHBvb29wcHBwcHGjmn5pdIFrcWyQlnxpc2lgbJ2dnZ2dnZ2dnZ2dnZ2dnZ2dcHBwcHBwcHBwampqcHBwcHBxkpp9aHNkZnFuipZ7aHJgYm6cnJycnJycnJ2dnJycnJ2dnWpqampqampqampqampqampqb4+afGdzZGZvbIuVemdyYWNsnJycnJycnJycnJycnJycnJxmZmZmZmZmZmZmYmJjZmZmZr+lgXN+tMvIv8mziXuQv9LQyZmZmZmZmZmZmZmZmZmZmZmZ4uLi4uLi4uLi4tra2uLi4uKomntbdKq9rqiqo5Z+mbW+rqp+fn5+fn5+fn5+fn5+fn5+fsDAwMDAwMDA0cG9pLfEutTRn4RhZ5ixsaWfoYZjaJC6r6ehcHBwcHBwcHBxcHBwcHBxcXGEhISEhISEhFdXhYSdrLmiV6Chm5vO0sBa1MrYh35/f3+mh2dfp6inp22OnqChnn1xbXKRnJudjndrcmqPmJiaiXFjammKkZCTkHBjaY+Pj4+Pj4+Pj4+Pj5GRkY+PVFRUVFRUVFRUVFRUVFRUVFSGZFZznKSbk4ZpXFVynJ6SgGllXVRxm5eBdmVjXFNxm49+cmOWlpaWlpaWlpaTkpaWl5eXlnNzc3Nzc3Nzc3Z1gnNzc3RzhW9nfpqpo5SFcmlyh5+rnoxycW14jaGqnIlxbm6AkqWplX5ubW1tbW1tbW1tbW1tbm5ubm2IiIiIiIiIiIiIiI2Nh4eIiIB0coWip56XgH10c4aipZqPfYB1dIijo5eXgGhxdYijnpB+aJubm5ubm5ubm5ubm5ubm5ubgICAgICAgICBgYKCiICAgIGIk5eWnJ6VjYiDi4+Ol5uTiYOQioeGkJaNiZCkpKSkpKSkpKSlo6KipKSkpFpaWlpaWlpaWlpaWFhZWFladmJXcJmmnZF2g2lWcJmnnpmDiWdVcJmjm5SJlpaWlpaWlpaWlZWVlZaWlpaJiYmJiYmJiYmGhIaEh4eHiXJreYmYpJyGcnd2hJCcppyId4iAipeiqaSOiGFhYWFhYWFhYWFhYWFiYmJhn5+fn5+fn5+op5+fnJ2dn6iGkpyjqqiZfoaToaKlp5mEiJOspKeoppaAhKyPoqaqpJJ8aY+Doauroo16c4OLi4uLi4uLi3h8h52do4N2eIKCgoKCgoKCgoKCgoKCgoKCjKiqqqiom3eMepynqKedemd6bZagpqaVgGtta4qdo6affW1rjIyMjIyMjIyEhIyXm5uKg4R2dnZ2dnZ2dnZ3dnd3d3Z2dn5paH2YqamXfn5rb4GcqquVfn1ue4qfq6STfXNzc3Nzc3Nzc3NycnNzdHRzjo6Ojo6Ojo6JgZOTiY6OiYlSaZGbgXlwZlJSaZGWgXl8ZlJpaWlpaWlpaWppaHBpaWlqapSUlJSUlJSUk5OUlJWUlJOTdYWen5CFhX91dYWeqJuomX91bW1tbW1tbW14eHFtdG11cHihoaGhoaGhoaGhoaKioqGhoVVrkaWdl4lnVVVrkaedl4lnVYGBgYGBgYGBdXV2eISEjIx1lZWVlZWVlZWUlJWWlpaVlJRxgp6snpqReXFxgZ6oqZiReXGEhISEhISEhISEg42GhISMhKCgoKCgoKCgn5+goKCgoJ+fd4qYoYOAd36Jl6GHhH53iJeiiIV3c4eYood+c3OZp6OEd3N6mqijgXJ6cY6ho4JwcXCPo6ODdXB7m6yig3h7ep6qooR3eo6kraKFdo55lK2hhXV5fJyroYV0fHqYq6CFc3p8nayghXJ8fJ2sn4ZxfHugqp+JcXuNnqCflIiNg4SJn52Og3d1fp+gknd3cnueopN3d3F7nqGUd4J5fp6gloJ9ioCGmp+Vin2AfnuCl6CZj4CAeXV9laCZkIClpaWlpaWlpaanp6WmpqalpmVlZWVlZWVlZWVkZWVlZWVlkYF+eoCQoaijnZSbkYB/e3h+jqGnpZSQioB/fXl1fI2gpJ6akIp/qKioqKioqKioqKioqKioqKioqKiopqioqH19fX19fX19fX19fXx8e3t8fH19foZ9fXyVm6Gpp6eao6ioqamaoKKipKSNl5+foaGHjJGRlJeAhIaGio6trquEfnqtrquBeXSqq6h+cmyViXx8cWuTiXd9Z2GKgXl4bmetraurqKeuraurqaerq6qqqqmEh42QmKF+gISKkpt6e3+GjZVnaW9veYBub3Jye4R4eHd3foZ5eHd3foaBgX9/g4qKiYiJiY56e3+GjZV0dXuBjJpsaW96jpprZ3JxhY1hZW9vfIdnaW9veYCnqKurra2pqKmprK2kpaWlpqqhoqKin5WXlZOTk5OOiYmIiYqXouXpm6Pj64yb0uZWXYjmXGuu5VV+teJVZp7cU2uO3VNZbt5TWI/d6eno6+Xm4Obe5dvi3Nzc3d3e193k5eDh0+Da29zc2t3c3dvc5OTY2djY2trb29ra3Nzk5bbNrLSsrd/f0djXzNTZ2dly2JuYm5icmJyYnJicmJ+Zo5qimp+an5qcmpaZlZmVmZWZlZmUmpaWlpaWlpaWlpeWlpZsl5aXlpaWlpaWlpaWlpaWl5aXlpeXl5eXmJiZmJmYmZiZmJmcmZuYmJiYmJiYmJuYl5aYmJiYmJiYmJiYmJiYmZmZmZmZmZmZmZmampqampqamp2ampqamZmZmZmZmZmZmZmYmNfX19bY2NjZ2djU2NjY2NbZ2tjY2trc2durvtrPz9rZiVnK19jajJOioqGoUlNTUpGlpZGXwcrFqVqEzW7D2LSXZI7S2drL2NfXz87YmXCGobnK3djZmnOJpMTW4dnap36Lo8fY4tqPj4+Pj4+Pj5aWj4+LkJeXlrKysrKysrKy46k9OGDa4uLj15+BjaK/zdnX151+iqLE093X2Jp7iKG7qN/Yqqqqqqqqqqqzs6Kioqqzs7N7e3t7e3t7e6acZ3OGj46jps6cfYuiucXPzteffYuivMrX16WlpaWlpaWlpKSkpKWlpaWkpqampqampqbHl15brcLIx8fY2c/Yz9jFztfLoKKim6Gjo6GWnsa8nr/Kx3FxcXHm7Ozowrigg3l5eXZ5iZKYqc3X5+bs7c9VN4CJcWxza3CEj42avczU4OvtdqK8kW1eU1FWa4KSk5CLudPS1c9ne7GbVVVUU1RlfJGbnaDGz87Q0JSIk4eAbGBeX2yAk5uhqr7Ix8jNyr2yqJR/bmxsdYOSmp6ns8DHz9PQ0MrFwsfHw7i4uLe3v8bGz56enp6dnJuampmZmZmampqbnJyc0rrDwsfXqIySk6GnlHd6nlJTU1JYW1tYlqCgltPj49Pl8PDlv7/S0o6LqKhSUlJStMHBtPDw8PCVf3+en5efiVpYan+l1+7t0HZqanuYzOTmz35qycnJycnJycm8vMnJycnJvLyhoaGhoaGhoaGhoaGhoaGhoWl6l9Lu7dB2aWl6mMPIycdzabKysrKysrKysaWlpbyysbGxoKCgoKCgoKCgoKCgoKCgoKBpeZfGtsTJcGloepKfZX2nbWilpaWlpaWlpZWepaWlpaWelaCgoKCgoKCgoKCgoKCgoKCgaHiSqI+VnW9oZ3mShUIzY2pnjo6Ojo6Ojo6Ojo6OjpWVlY6goKCgoKCgoKCgoKCgoKCgoGd4kYdtYoxvZ2Z4km8/ND1pZo6Ojo6Ojo6Ojo6Cjo6Ojo6On5+fn5+fn5+fn5+fn5+fn59md5GMPDRjaWZld5FwQDY9aWWBgYGBgYGBgYCAgYF2gYCAgJOTk5OTk5OTk5OSkpOTkpOTkYubq9vx9dKRm4ycrNvx9dqbqampqampqampqampqampqani4uLi4uLi4uLi4uLi4uLi4qOYoavI5+bOo6+jpK3K6O3Vr4CAgICAgICAgICAgIGAgICA39/f39/f39+4nLzs7Ozs7Li9nZuhqbbLy73DoaCkstDm3MNpaWlpaWlpaWlpaWlqamlpacPDw8PDw8PD29uUgtDo6OjbrKyrotvkd9vtau7tg4WDgNra2dqvr6WlU4SeoaGUZFFTXISanp+IXk1cXIKXmpp8X09cWnyQlJR5X1labGxsbGxsbGxtbXNsbG9vbW1UVFRUVFRUVFRUVFRUVFRUVKRwV2WLm5OtpIV3VmSLnaCehWFhVGSLjXptYWFhU2OLhXFmYZWVlZWVlZWVlZSUlJWWlpaVWlpaWlpaWlpuZlpbW1taWm6ifWRtjKKjpqKqgWd1k6WotaqSfWyAmKSjmpJiWWmCnq6cfWJubm5ubm5ubm9ubW5ub3Bwb11dXV1dXV1dXV1dXV1cY11duZByf52knbu5b3hzgZ2qkH5vtYpygZ6vube1V2Vvg56JcGpXnJycnJycnJycnJycnJydnZxaWlpaWlpaWltcW1taWllnW7OfmJyimI2os46RkZaekJegjpSGiI6YhnePlJycnJycnJyctqmZmZmcn6y2WFhYWFhYWFhYWFhYWFhZWFh8aVhrk6SdjXyLZldqkaGin4ugbVZokJyJraCXl5eXl5eXl5eXlpaXl5iYl4CAgICAgICAjolvaWuDjo6OiXFoe5Gip6OJlHVof5SkqKqUsq2ZhJimqquyYmJiYmJiYmJiYmJiYmJjY2KRkZGRkZGRkaW3npKQjpGRpcauoaSpnKHExseypaWkkpe9x8O1qaeij5i6w8S5ramgi4irxLm5sKqdh3idua6urq6urq6usqyoqKiprrGyg4ODg4ODg4ODhISDg4ODg4PDtKqnqKSzwcPMtqekpZaLyczTsaWhoZKV0tNXhZ2cmpNkVlepqampqampqaijo6OjqaimqG5ubm5ubm5ucXBub29ubnBxjmJof5ytuquOkWlwhp+oqKuRSlh2iqGkimNKdXV1dXV1dXV1dXV1dXZ2dnVmZmZmZmZmZmdnaWZmZmZnZ1JrkJOEfnVfUlJrkIxwZl9cUlpaWlpaWlpaW1taW1tbWltbk5OTk5OTk5OTk5OUlJSTk5N0g56NbWBdcHRyg56Pd2x8c3JTU1NTU1NTU1RUU1NTU1NOVKGhoaGhoaGhoKChoaGhoaCgVWuSrLKmkWRVVWuSoI+Fc2RVnJycnJycnJydnomVnKqjqJ2VlZWVlZWVlZOTlJaWlpSTk3KCn7C1taN+cnKCn7Cgn5N4cre3t7e3t7e3ure3t7e3s6+6oKCgoKCgoKCfn6CgoKCfn5+gbnefg4qgvqGMoIiQvs2+rKGJks3Nzb2hiJHNztDCoYOPzs3Mv6F/js3LyrmhgJHLxsK4ooKUxsbBt6KDl8bHu7OhhJnHwruzoYWawrq7sqGAjLq5n6ucfYy5rqqnnX2MrrmpqZ19jbm5s6ycf5G5ubCpnYKbubqln5ugtLqbjoaYrbCbtIF6lbC7tL5+dpSyv766fnaTsMm6u4R7lMTOu7WPgouerLS6taSDfYicrLO3pK+Fd4SZpq6zr7W1tbW1tbW1urW5tbW1tbW6YmJiYmJiYmJiYWFiYmJiYmLGo4V7gZGhpaK2wsjGxZuDeH+PoK2mwbW4xbeZgHV8jp+jsJWcrLerq6urq6urq6urq6urq6urqqqrq6urq6urfn5+fn5+fn5+fn5+jJKEhH6JhYCGjYyMjMG8tLSuqr62ra2pqLWup6elpZahpKSiopKWlpaVmYuNi4uLj6uvxsvP0putxs3S1ZinuMvT1oZ0Youln5B/c4eCgYZ7cHVqZqueoqywqq+ur7i1rsbEwr+7tMvIwcK7tM/Nx8jCvNLRzM3IwWZiaHaCi2pobneCjXVzd3mCi3Bzd3mCi3t+gICEi4aIioqLj9LRzM3IwdXV0NHJvtbXz9DAtZ+YgJGPloFtZ3aHkmZiaHaCi6qwrKKeq6impaSbm6Wlo6eemKKjoqKUhpmWlJSRkI+LioqIhneFi46Sl6Cmf46enqOjp6WBjJWVl5eYmH6JkpKUk5SUd3t+fX18foNubm1tbWxudHt0cWlmVE1IfHRuaGVUTEZ8cmxkY1hNR3xzbWRgWE1HeG1pYmNfVk5rYmFcX2FaV3uBjrChmpumdHmKsX2IlKBxc4Oucn6Jl2lsfItpd4OSZml6kWltgI5UVWWNam16i01NUW1iZXmFSEhNZmZhandXVVhYWFxmblpXVVZWWGJuYVlUVFRUX21fV1RUVFVfbVxWVFRUVF5tYVhUVFVUXmxiX15eXl1kbmtqbG1tbW50SEhNZmZhandGRkxeZmRuf0dGUVBVXHKBR0ZQUFJbcX5OUVpaWmBsd1dVWFhYXGZuppuaobCOgXulqKSzqZSFfJiYmpqZlol8lJWXl5STiHyDf31+fHx5eHRubW1tbGprubKunKGoqqmkpaejpaWnpomQmpqamp6efYmWl5eXmpuEjZWVlpWXl4CJkZGSkpSUdH2HjIyMj5BrbnJ1dXV4f2RkZGVlZWlwvcDDycbN09e7v8PFxs7V2bO6v8DCzNTZsre8vcPFtKutsra6wLenf6+ytry8i4FtgXhgY2JcVEyFeWVhYV9TTHx0ZWdmZVhTvbaysqqpwLm0tK6qw8C2tK2oycGAgZChxsOCdoeczcrGw7uu09LOzMWy19fVz8e5U1hZWV1kWFlWV1tkZV1XVltkZmBYWFtlZ2BYV1plZV9YV1pldG1jYmJpfHdxcG5w19fVz8e52dvazLSk2dXBp4mJq5uAamx9f3RiY3eEbWxWWXSATEpSVml0TE9bWmNrU1hZWV1kqaqysra9pqitrbS7nqCioquzm52hoa2yl5qen6itlJecnKSvkJOZmZWBf36BgoeFcG5wcXd8u7e0lqipqLauraSmqamro6OioqWlm5+hoKCjo46RkpKSlpl/hoiIiIuPubu+yMvP0ri7xMnN0tWzucHEy9PXnX1iYlxNRpaNg39+Zl2Lg3NycWZiubezrqqou7mwr6upvru4rqqoyMG7e4WWy8jBwbm0z83IyL630tDNzsm7YmRqa3Z/ZmpvcHqGcXR4eH+IcnR4eH+Ic3d4eH+Ig4GAgISLi4qKiouP0tDNzsm71dXR0cy219nU0L+rRkdVaYabXWBoaHmOYmRqa3Z/qKqus7e5qairrrW4paWnp62zo6Ojo5ydmZaUlJaWj4uKioqLlJmenZ6gkKOmp6eolKWmqqmpkKWoqaiokKOnpqWljJKYnJudiYuPkpKVp6iqr7O3qauvtLi9rbG2usDFr7O5xMzQrri+xdLVpaKQnp+tjod3eXGEp6OgoJ6gqKSfn52eqqahn52dr6eio56es7Cmpp6Zt7asqp+UhGqFjIyJcXR4fomLeXuAgYePd32AgIeSh4WIiIySjo6Rj5GVt7asqp+Uvb26tZOQxcnHwoyU0NLMooeQ1dTRs5CQrYyilImMhGqFjIyJoJ6goKOnqKOioqapqampqamtqKipqaqvpaanp6munZubm5+llZGPkY6OaGNqeJWUjo2NgWhqZWt5mJaSkI+CamljdnmXl5OSkYRpaWR2hpiYlJOThWlqZHeGmZiVlZSGamttd4efmpaWlYdrcmx2jJ6bl5eWi3JydH6Nnp2ZmJeMcnFyfIujn5uamI1xd3eDkqOhnpyaj3d2c4WUo6SgnpuPdndoeo6opaOgl5N3bWN9kK6npaKYhW1tYXKYrainpJiFbW5ld5ytqKelmYVucYJ9k6eoqKaahXFyhJybrKioppuGcnKPpK6jp6innJVybYajrK2oqaellm1wfqKxraipp6aXcGt0kKutqKmoppdra2uPoqyoqqinmGtra4Kdq6iqqZ+Ka3B3l6msqaqprZhwk5CjsKipqqmtnpO2trKrqKmqqaistqi3sKump6qppZ2oqLKwqaOkqaqkp6iuvrannZieqamurqGvtqOakpWoqqKhna62opeIk6iqop1snaaqqK2sdmx4jqKnp6uqmHhqi5+kpqh8YWqIiIiIiIiIiISChZShn6CEhHt7e3t7e3t7e3t7e3t7e3t7h5m7vq+akZGHhWWZwLWblpOFimS3wbWimpiKampqampqamppampqamtqaWmRkZGRkZGRkYeIt7i5r4eHh5OSoJqusJadqKepqJKXnZ2enoaRmpydnYOHioqMkHx9fX1/hMHFxcXDwbm/wcG+u6essbCwraessK2qpomDgoCChnxzbGxnacHCwI6msMXGxXyLrsXHx299msXGx299oMPExWd6ksHBwWNzk2lobW11fGdoa2t0fWxpaWlxfWxpaWlxfXNycXF2f3x7fX1/hMHBwWNzk7u8umeLlq2pnoKEkqahlW58hoZ1b215g2lobW11fLCmjsDCwairtbS5uZ6en56hp52dnp2gp5CNi4qHiYR/fX17fF6FmqOdd1xOXmB+laCceWBSYGlpaWlpaWlpaW5ubmRpaWlpampqampqampqampra2tqamqIraqjn49cR4hYiZ2fmIBcTlhzc3Nzc3Nzc2iHq5lkY2NiaHBwcHBwcHBwcHBwcG9vb29wWl9kaYCVkpCJd1pbXmRpgZiVkot4W1teZGmCmZeUjHlbXF1jdoKamZaOe1xcXmV2gpual498XFxdbniFnZuZkH1cXF1tdoOdnJqSflxbXGx1jp6dm5N+W1pba36Zn52clH5aTlJkg6SfnZ2Qc05PUGiQnZ6dnpZ0T1xae6CcnZ2fl3tcjpOtr5ubnaCafo6urrCqopudoZydrszQr7egmp2io7HMxritsKidnqOfqsa3xL62npufo5+gt29sibmqn6CkpZ9valyew6yioqWklWplc6W/rqSjpqSMZWRwub+vp6WnpJVklI+/vbCkp6iklJTFxL+3o6WoqKSpxcXEv7KjpqiorbjFwL65s6yqqKmtt8C/vbmzrKqpqa23v7y7t7Ksqqmprba8sre1sqypqKmts7Kmq6+1rKOlqaWlppOZo7WrnaCpqJWTk5mjtaydoamolZPEtKmnpLLAx8TWuaejo7TL1tackp+fnZSuqpyoqKioqKioqKytnYSWraysrHNzc3Nzc3NzdHRzc3NzdXR0r728pZmRgoavrMS9pZ2UfWusycS3paGYfY7JbGxsbGxsbGxtbGxsa2tra22Dg4ODg4ODg8PAvX10d3jAw5elqp2uso6Uo6OoqIiRm5uenoWQmpqdnYKHi4uMkHx+fX1/hcXJyMbCvr3DxMK9uKuwtLOuqauvsLCsp4uFgYCBhHxzbGxmZ8XGxISgssnKyXOPrsjKy2V0ncbHx2VzqsLDwlxppb6+vVlpl2dmbGx1fGZmampzfmxoaWlyfWxpaWlyfXNycXF3f3x8fX1/hb6+vVlpl7i3s1aDjqmhk22DiKegk2l7hYRybWt4gmdmbGx1fLKghMTGxaiurre9vZ6enp6kq52dnp6kq5CNioqIi4V/fX18fENylZ6Xbkk5Q0VylJmXd1M+RVJSUlJSUlJSUlJSUlJSUlJSZWVlZWVlZWVkZWhmZmZlZWSAo6mooYVaU4BPdJemjmZMQE9jY2NjY2NjY2Gov7B3RT4+YXV1dXV1dXV1dXV1dnZ1dXV1xL2uqqqglJfEiKKrqqmmrKKIfn5+fn5+fn6MiIGBgX+AgIyenp6enp6enpyenp6enJ2cnJuVkpKSlqynoqKio762rq6rqr62rq6rqry0rKypqrisqKilp5GQkY6RlpiWl5SZnqSjn6KoraOelqmwtq6zvLzFyK6wtra/yJGOjo6QlpCMiYqLkpGMiYmLko6KhomLkpGOjI6QlZaVlJaXm8jDvr65uL+3sa2srLaspKKjqLaspKKjqLCnoqKjpa6opaWlp5aVlJaXm56foKGlrK20vb3Bvra8xMTDvsjOycrCvMjDvr65uJaQjo6OkaOdl5eWmKqqqqqmpKqqqqmlo6qpqamtrqelpaWorpuUkY2Slqynopqio722rqWrqr22rqWrqry1raapqrivqammp4+NjpWZnpWTlJugpqKgoqivtaSlqamwta6zvLzFyK6wt7fAyY+Mjo6Qlo2Kh4mLko6Kh4mHjZWRjIeJkZmWk4yOlJ6cm5SWm8nDv7+6uMC4srKwr7etpaWmqbetpaWmqbCooqKjpq6ppqamp56cm5SWm6anp6ClrLW7xMTBvbW8xMTDvcjOysrCvMnDv7+6uJaQjo6Mj6Odl5eWlaqqqqqmoqqqqqmlpKqqqqqtrqempqaprohpeIigs72riFRqdYaga1REVEpkcoOaZ05BSpmZmZmZmZmZnJycmZyknJycYWFhYWFhYWFgYWFcYWFhW2Cir7i/x8rOzsjLwYprYmNoa3B2gIuWoqCnqayusbK0rq2qoZKPjo6Oj5KanqGghJiRi5CHiouQlpyjp6ilrZx7eIePgYSlmHtrbXF3fYOKlqWhlo2DgWFleIORpaK0t7m6u7vAvbu3n3puXl5lY2ZtdI2ioq+4v8fKzs7Iy8GKa2JjaGtwdoCLlqKWmZyXmZ2ur7Guq6impqWlo6KFkJujoqF9hIuRk5Z2e4GFh4y/wsGqmqK5vb2qopyprrCnmJCbmoyIgHqOg3RtZGGGfXRvZF6/wLSFkJ3Cw6OAi5nBuLB9ipeqmYZqh5yajnhmh5mifGhzhpZeX2RkbnZkZmlqcntvb3JyeYF0cnJyeoV9fHp6f4eGhoWFh4yifGhzhpace1V0ka6QbHd/paZ6amxudIVhWGJkcX1eX2RkbnadkIW0wL+ooZGlrrmiop+gpKmhoaGhnpuWk5GRkI6Mh4WFhoalpaSkdmtYWIWIgZF0dHR0fZJmb5+foqClpaWlbXZYWH54hXB2dnZ2cnd1fJ+fn5+lpaWlZGJYYnWbepF2dnZ2hZKFjqCgn5+vqLqdwrm3zMzMy8vEy7+pnL+uwLuptqeLi4uKioiHiomNlJSUk5OGhIWEhomLi4tAQFE6QEFRUUFAQlFBQmZCQ0haZ0lVO1pValM7alNlU1NBQGVAPzs/PlpuOlmDfW+enqipTk5KSk1NSklNTEtKTU1MS05PTk1QUVBPUlNSUVRUVFNVVlVVVldWVn5/hYRUVFRUV1dhZ2ZweHh4eHhwZmZfVldUVFSSkpKRkY+OjY2NjY2NjIyKiouLjI2PkZJGOnB9Oj1dcT0/WV4/Q5xZRWWonGVzrqd0YbitYWe3t2hfwLZfYcPAYWnExGNbycmCb7W1U1NUVFJSU1NTVFRUVldXV1pbW1peX19eYmNiYmVmZWVoaWhna2tqao2MiIhLS0tLTFBRVFRUV1dXV1dUVGBRUVJMTUuWlpaVlJSTk5KSkpGSkZGSkpKTk5OUlZbd3XWB3qqQdat0kJB0XpCQXlyQkF1rkJBrUpuQUkibm0l0mpt0WaaaWGOmpl9UqKelgZiYWFhZWVhYWFhaWltaXl5eXmJjY2JnZ2dma2xram9wbW5yc3BvdHVycZCRiopPW663tb27rIyNlZWOjpeST1JST4uWlovX3t7g4N3e4d3m8d3m8PDx0MbG0EpMTEpPUlBOoJ+IjI2Kg4NNT09Nl5uEhYd6SEl8yKBLwsXVo0pLTEqRkpKRkpKSkZKQkJKSjo+Sjo+Pj4+Pj46Pj5CPjZGSj5GQkJKQj4+RjpCQjpCOjpCOj5CPkI6Nj42NjY6NjY2NjY6PjY6Pj46Pj4+Oj4+Oj4+OjY+OjY2Ojo2Ojo6LjI6Li4yLi4uMi4uMjYyMjY2NjY2MjY6NjI2NjIuMjIuLjFpMYYuXjZOaeYCAeFFQT1FSz8pST09PT05ggJhuWmJRbVpOTmCAmIaMkW9tWE5ZWVlZWVlZWVlZUVNTYWFnZFtcYFGJiYmJiYmJiYmJiIiJiYmJiYmIiIhQYoGTaklBQU5TUFBigZN9YllWWFNQT09PT09PT09PT05PT09PTk5OTk5OjY2NjY2NjY2NjY2NjY6PjY2NjY2NwLezrayxt6upw6a6vqSlpLWdq5+ypbmsjIyMkZaRkZWVm5ybm5ubm5SUkZGWkJCMmWcvMGdIMy9IUy0zU9Q8LdTbRjzb21ZG2+ZHVuXlSUjl8F9J7+86X/DwPDby8jQ5wL9kcVBQUlJQUFFRUlJTUlVWVlZZWlpZXl9fXmJiZGNlZ2hnaWlra2trbm2QkZSTz8/Ly8+/ssO/xs67v82uv6jJtMLLssvPkJCQkI6NjZGNjIyQlZeSkYyMjI2Nj5CQy7/q6r/KzerK1zfO19VMM9XVN0zV1Tk41uE3O+HVPjfV1Ug+1dU/SdXhQD7g5Tg3t7uFolVVV1dVVVdXV1dZWVtcXl1hZGNjaWppaG5vbm1zdHNydnd2dXl5eHiZmZmZcbTQz83Xy6N8gaenpKCfnExPT0yTn5+T9vb29vj4+Pj39/f3+fn5+d3W1d1HSEhHuLq7ucrKfH2BfZGbSkxLSZqpvrlkXdzcYKX127Lk7O1HSEhHzMzMzMzMzMzMzMzMzMvKzMvKy8vLy8vLy8vMy8vMzcvMzM3NzMzMzMvNzcvNzMzNzM3NzM3MzM3LwszLw8zMzMzNzczNzc3Nzc3Nzc3NzM3Ny8zNy8PMzM3Nzc3NubrNu7u6zbu7zMS7zM67zc7Nzc7Nzc3Ozc3Mzc3Ezc27xM15ZoCjkoySmXiAf3hMUVRQWsvOWU1OTk1LYouxy9DOwphaS0tii7GyrKOblFpLzMzMzMzMzMzMzMzMzMzMzMzMzMzMi4uLi4uLi4uLi4KChI6OjpSTjoKCTGKFqrazsLKMWUxMYYWqqZuTmIxZTLq6urq6urq6urq6urq7u7u7urq6un5+fn5+fn5+fn5+fn5+fn5+fn5+fp2gpKenq6ykqKuoqKimo6KdnZycnKGemZmYmJigmpaVlJWVg4R/f36AhXFxcG9vcXiPh4JyhXeAj4V+cIJ3e4+BdG2BgXCQgnd2fG5rin1xcGthXYR2aWhlWld4bGZlY11cj5WbpaWprIeMlaKip6uCho2bm6Kncn6Fk5qhp4V9eYORmaR3eXR7iZOggHZyd4mPnVxdYWhpb3FdW11eZGpxY1xZWVlicGVdWVlZYm9mXllZWWFvbGZjYmJncXhzcXFxcniAdnJ3iY+de3FweIuYpHBmZauLnqNraHSFjJ6hXVxodrSooFdcZnR5gINcXWFoaW9xrKmlpZuVj6apqaiil4+cnZ+fn5mPmJmbnJyYkJWWmJmZk4qFgoGBgYOEeHJxcXFzeI6Smp+hpqmWmqWnqKqqlZukpKSko5efoqKioqGlpaKgn5+empSRkI+Qko2Gg4KBgoaUj4l6a2NilY5+eG1nZZaMd3RtcHSPhHdubmJej4Z4cnBmY4R8c3NtaGh5cmxraGVllJmeoqKmqY+TmJ2eoqaJi5CWl52henyBj5Sbn2ttc36GlJpjZWtzfYaSYmJnc36BjmVnbXaAh41lZGlscnyGaGRmZ2h2g2tmZmdodYJsZmVmaHSBcmxtbW54gnl3eXp6f4ZiYmdzfoGOZWd7Z36GlnSCj5KRmJVeYGyTa4mXY1tmipqmpWhncYOQl5plZ212gIeNqaaiop6ZlKqqpqaknJWjoqGhoJ2WoaCfnp6dj56dnJyclo+SjYiHh4WEhn96enl3ebu3s52epamrurWtp6anqamxraenoqKkpJGao6Olo6Oih4+Ul5eWl5mBhomLi4uLj5KMhX1xeGdmlIyCem91Y2KXi3t0bG9cXJaMfnB7dWpmjIJ5c3d1aW+DfHVydHNud5Kfo6CtqquMm5+bpaiphYiYlJ+jpX2AhpOQmJ5xdnyKkJedeHx3tLi2s2drcrm5u7dmanG/u727d3p/fHJ5gW52eoFye4ZzcnN1dH6JdHJzdXaAi3Jxc3R2gIt1c3N0dn+LfHl5enuDi4OCg4SFiY9manG/u727YmZxvb2+ulxid7C4trFmbIOKh4yRb3mEeHR9h3d6f3xyeYGrqq2go5+SqaqrpaillKSjo6Kin5eioqGhoZ2WmZSQkI+OjI+JhYSDgoN9jpijn4FxeH19jZqjn4FyeX19jpqjn4FyeX1+jpmin4Jzen58i5ain4N1e3x9jJSgoIV3fX1+jJWgoIV4fn6IjpWioIN1fIh+nKepoIJxdn6Jo7GsoINycomIqbGroIVzcIiCoq6rn4h1cIKBoKyqoIx7fYF8nqqooZB8eHx6nainoZJ9gHqInKemoJJ9goh7mKeknpGAg3t8pqijnJCAcnx+paegmI58dX6MoKeckYZ6eIyIoKaXiIB+hoiMoKWSgHx/iYyNoqWQfHp7kY2NoaKQfHmBkY2LmqORf3qGjottgpWfoaGinop8cGltb4GTnqCgoZ+Qg3Fmb2uBkpyenqCdintuZmuRkZGRkZGRkZGRkZGRkZGSkpKSkpGRkZGRdXV1dXV1dXV1dXV1dHN1dXV2dXV1dHR0dHeFj6GegXF4d3eMlaGegXJ4d3yMlaCegXJ4fHyMlaCegnN5fHyLlaCeg3R6fIWKk56ehXd9hYSQlp6ehXh9hJCQl5+fhHZ8kH2Zl6GfgnJ5fYGVqKWfgnF2gYGgsa+egnJwgYClsK2ehHNugHuarquehnRxe3qvq6ieiXZqenueqaefjHlse3qnqKWejXpsenugqaWejX11e3ugqaSdjX2Ae4KgqKOdjYGAgo2gp6KckYmOjYGgqKKckId+gYefpqGbkYx/h4CfpaCbko2AgICfpKCakIaIgHiUo6Caj4GJeGeBlJ+ioqCZh3ZoYGdngJOeoKCfm4lxZF5nYn+RnJ6foJmGdmFZYouLi4uLi4uLi4uLi4qLkZGRkZGRi4qKiop0dHR0dHR0dHR0dHRzc3Nzc3NzdHNzc3Nzc3yGnJ+BcXdzc3yMnJ+Bcndzc4GMnJ+CcnhzdIGLnKCCc3h0iI2SoKCDdYGIhZScpaCFeIWFmqWWoqCFeIWafpOWqKCEdXp+eperqaCCcXR6eo+ep6CDcnF6eqOpqqCGdG96eqqtrKCIdmx6haGvqZ6LeWmFhqmsp52NeWuGeqirpZyOgW16eqGqpJuPgmx6eZ+ppJyRgmt5d5SopJ2Sgmp3fZ6opZ+Temd9e56oqKSSeXx7eZmnq6WTfHx5d5WmrKOYfXB3dYulq6WYgmZ1dIulq6WXgW90doyjq6WWeGR2XYKXn6KioZl+bFlRXXeJlp6goaCWgW1bXXdZgJGcn5+flYFnV05Zg4ODg4ODg4ODg4ODf4KIiImJioqDg3x7f3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3NvdW9zYGJtdXd5hZeOg3pxiYqctqF3d3R3eYOao56TjqKWtb+/n4B0dniAlqKoo6eioJ6akYh4dHZ3fY+gpqikam9udm5ub2ZocXJxa25tap+fn5+fnp6enp6enp+fn59YW2Nve4mVn6isrKqonJaYko6DeXFoYVpYWFpjbnuIlJ6nr7ezsZyYkpmNhn1uZmFbWFhaYm16iJSeqbCtrLGZmZeVkpCDdWlhW1h5eXl5eXl5eXl5eXl5eXl5eXl5eXl5eXlzdnd3eXl7eYSIjY2Ng3mDenp1dH9+c3NzmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYlZaWlpeXl5iYmZmZmpqamZmZmJiXl5aVlVpcZG97iJSepq2inp2bm5eUjol9cWpiXVpaXGRue4iTnqatqaibnJqal5KMgXNrZF1afHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8enx9fX17eXl4f3+Ae3t9enl3enh9fH17epiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJaWlpaXl5eXmJiYmZmZmZmYmJiYl5eXl5ZaZHuUpqKempeMc2RaWmR7lKainpqYjHRkWnx8fHx8fHx8fHx8fHx8fXqFhHt8fXt7fXyXl5eXl5eXl5eXl5eXlpeXmJiYmJiYl5eXW2R7lKainpuYjHRlW1tke5OmpJ6aloxzZFt8fHx8fHx8fHx8fHx/gH16enp9fH18e39/l5eXl5eXl5eXl5eXlpaXl5eYmJiYmJeXlltke5OmpJ6alox0ZVtbZHuTpqSimpWMdGVbfn5+fn5+fn5+fn5+f319fHx9e3t8fHx7f5eXl5eXl5eXl5eXl5aWl5eXmJiYmJeXl5ZbZHuTpqeim5OMdGVbW2R7k6ano5iWjHRlW3t7e3t7e3t7e3t7e358fX19f357en18fH6Xl5eXl5eXl5eXl5eWlpeXl5eYmJiXl5eWWl1lcH2KlZ+op6KempeVkoiDfXNra2JcWlpdZXB8iZWfp6ujn5yYlpSQjIV6b2dgXFp4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHZ2d3d3eHh4eHh4eXl5c3JycnJ5eXl4mJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYl5eXl5eYmJiZmZmZmZmZmZmZmJiYl5eXl1tmfZWoopqUh31rY1tbZn2VqKKalYh9a2Nbd3d3d3d3d3d3d3d3eHB2d3h4eHhycnF5eJmZmZmZmZmZmZmZmZiYmJmZmZmamZmYmJhcZn2WqKKajIZ9c2NcW2Z9laiimpSHfWtjW3Nzc3Nzc3Nzc3Nzc3hyc3d3d3hycXF4eHiZmZmZmZmZmZmZmZmYmJiYmZmZmZmZmJiYXGZ+lqeelY+GfHNkXFxmfpaoopqPhnxzZFxycnJycnJycnJycnJ4cnJyc3Nzc3F4eHh4mZmZmZmZmZmZmZmZmJiYmZmZmpmZmZmYmFxnfpanoJaRioFuY1xcZ36Wp56Vj4Z8c2RchISEhISEhISEhISEhnF8f4d6cnp5d3eOhpmZmZmZmZmZmZmZmZiYmZmZmZqamZmZmJhWWGBseYeToKmwsrC1o5ual5WMhXdsYlhWVlhgbHmHk5+prKywsJmbmpWUjYV4bGJaVnp6enp6enp6enp6enp6enp6enp6enp6enx6fH17e4qgoKGZlp6Eh359iH2JkZF7e3yXl5eXl5eXl5eXl5eXl5eXl5eXl5eXl5eUk5SVlpaXl5iZmZqampqamZmYmJeWlZSUWFpibXqIk5+pr7Cmo5mampeTjIV4bWRcWFhaYm16h5Ofqa+ppqScmpiWkoyEdm1kXFh9fX19fX19fX19fX19fX19fX19fX19fX1+fX59e3t5lJWKlYmJen19fXx8iZGRfH5+l5eXl5eXl5eXl5eXl5eXl5eXl5eXl5eXlZWWlpaXl5eYmJmZmZmZmZmYmJeXl5aWlZOcpautrLOvsKuamZuXlpGNhX10bGRaVlVWW2JsdoCKk4+OpairpaKiqJGIjoaEi4mFhYqIeG1rbW9vcnV6fX2Ej5aKjoJxb25tbmxvc3h+goyOmaGjpKSbmpmWlZWSjYyDlpyUi4J9eXRycXBydnuBiI6UmqCmqqqpqKeloqKfm5qbnJSYm56ho6Wmp6elpKOhoJ2al5OPi4eEg4KCg4WIi46RlJOcpautrLOvsKuamZuXlpGNhX10bGRaVlVWW2JsdoCKk1x8ppuRb1xdfKaik3NdeXl5eXl5eXl4eHl5eZeXl5eXl5eXl5eXl5dgfqmhmnhgYH6poZp4YH5+fn5+fn56en5+en6YmJiYmJiYmJiYmJiYYH6nnpd2YGB+p56Wd2B9fX19fX1+fX19fn9+mZmZmZmZmJiZmZmZmF18p5+XeF1dfKefl3hdenp6enp6e3x8enp7e5iYmJiYmJiYmJiYmJhaeqagl3JaWnqmoJZ0Wnx8fHx8fHx+fnx8fHyXl5eXl5eWlpeXl5eWWXqmoJl0WVl6pqCZc1l+fn5+fn5+fX5/gH9+lpaWlpaWlpaWlpaWll5gaHN/jJegp6WgnJiWlJKJhoJ6c25nYV5eYGhzf4yXoKeloJ2ZlpSSkIWBeXJvZ2FeeXl5eXl5eXl5eXl5eXl5eXl5eXl5eXl5eHh5eXl5eXl5eXl5eXl6eXl5eXl5eXl5eJqampqampqampqampqampqampqampqampqampqampqam5ubm5ubm5ubm5qampqamppfYWlzf4yXoKeloJ2ZlpSSkI2BeXNvZ2FfXmFoc3+Ml6CnpaGdmZeUkpCNiYB2b2dhXnp6enp6enp6enp6enp6enp6enp6enp6enl5eXl5eXl6enp6enp6enp6enp5eXl5eXmampqampqampqampqampqampqampqampqampqampqampubm5ubm5ubm5uampqampqal56lqKWhnpuZl5WUkpCGhIF7dHJuaGNfXV9janN8hY6XgIGDg4SFhYWEhIOCgHt5d3VzcXBvb3BxcnN1d3l8fX+AfXZuaGlpaGhpa29zeH+EipCWmJiWk5GPjIuJjYuJhoN9k5CLg315dXJxcXN4fYSLkZedo6ippqKfoqCfnZyamJaTmJueoaOlpqenpqWko6Kgm5iWlJKPjYuKioqLjI6Rk5WYl56lqKWhnpuZl5WUkpCGhIF7dHJuaGNfXV9janN8hY6XYICnmZF1YGCAp5mRdWB6enp6enp6enp6enp6mpqampqampqampqammGAp5mQdWFhgKeZkHVhenp6enp6enp6enp6epubm5ubm5ubm5ubm5thgaeZkHVhYYGnmZB1YXp6enp6enp6enp6enqbm5ubm5ubm5ubm5ubYICnmZF2YGCAp5mRdmB6enp6enp6enp6enp6mpqampqampqam5qaml9/p5qRdl9ff6eakXZfenp6enp6enp6enp6epqampqampqampqamppff6eZkXZfX3+nmpJ2X3p6enp6enl6enp6enmampqampqampqampqafWFYa5Ooo5l9e2JccZepopd7eGZgdZqmnY14g4ODg4ODg4ODgoKCgoODg4OGhoaGhoaGhoeHhoeGjo6Hh5VxY3aZrrSslX5sY3aap5+VfnlsY3ebo5iOeZmZmZmZmZmZmZiYmJmZmZmZhoaGhoaGhoaFhYWGhoaGhoVhao2poZeOa2Fiao2popqWdmJ+fn5+fn5+fn18fnyJfYJ9faCgoKCgoKCgn5+foKCgoJ+fYHeYp56Xf2hgYHaYpp6diGlge3t7e3t7e3t0e3t7hIN1dXSWlpaWlpaWlpWVlZaWlpaVlWF6m6yQiXxpYWF6m6Wdl35pYXBwcHBwcHBwb3J2doaCcHBvmZmZmZmZmZmYmJmZmZmZmJiXindpZGp4iZunpqejoqShl5R3bGZiaXeJnKqqtKqlpJyUlHxsY2Bndombpaaum42uq5SioqKioqKioqKioqKioqKioqKioaGfn5+go6OjpKOjo6Jzc3Nzc3Nzc3Nzc3Nzc3NzkJCFhnmAg3+JgYuQf32OkpCXinZpZWt5i52oqKSjoqChl5aKdmlla3mLnaiopKCipKGWoqKioqKioqKioqKioqKioqKioqGhoaGioqKjo6Ojo6Kifn5+fn5+fn5+fn5+fn5+foqIh39+gICAgIGIhYSLk5OKmYFyaGJia3qKmqaioKK3sbG0maGBcmdiYmt6ipqlo6Clu7q4tKGhoaGhoaGhoaGhoaGhoaGhoaGhoaGgoKCgoKGhoaGioqKioqKhenp6enp6enp6enp6enp6enp6pJqCdnNzc3R1eXl9fY6cnJuhpJmDc2tmZG17ipqmqKenpqWkoZmRg3ZrZWRteoqap6inp6ampaKRo6Ojo6Ojo6Ojo6Ojo6Ojo6Ojo6GhoaCgoKCgoKGjpKSkpKOjo3p6enp6enp6enp6enp6enp6eouJmIJ4eHp8f4KIiJCOjo2NjIupt5qXlpSinZ2XnpmXmJeSlpOOkJWMjJONkJOOkJOQkZSQk5WSlJeSlZiTlZaTlZagl3elm36utIiptp+ampqcmp2cmJidmZebl5acl5ebl42bl4mblYyemJOemI6Wk4yVko6Vko+VkI6VkI6WlH6Vl4+YmZOampSPkZaQkZaQkpaRk5eSlJaTlpeVl5mWmZqYm52anZ+cn6GeoaOgoqSho6SipKWipKWUjp+MipqMjpiOj5eZmYeamY6amYmel5efl5GdmJGZmJGZmJiYl42blY6alJGVkJGPi4mLh4iLhoyLhoyel4Sfl4ydl4uZmYWXmZuYmpyZm5yam52anJ6cnZ+dn6CeoKGgoaKhoqOio6SjpKWkpaalpqampqamp6aTlZ6TlJ2Wl5uWmJuSlYaZlZCZlImYlImYlImTlYyRloyPlImPlIeNlISQkIyQioiMhoiOhY2OgpGOgpGVmI6VlYuSlIqSloacnZ6cnZ6dnp+dnp+en6Cen6Cgn6CgoKGhoKGhoKGhoaKhoaKioaSioaWioaWioaWio5ufnZqbnJ2bnJ2Pk4uPkoSQkoSSkYqWkYmWkYuUkouSkomRkIiQj4qPj4ePkYuPkYaPkYuPkYuPkY2YnYmUl4aQlIWPk4yNeXR8jJ2nqqujjZeDeX6Roaepp52Xi4iQi5Wjp6imnIuXineDlqSnpaOkl6WdlJSeqKWioKOlmqu2ta+spZ+am5p9fX19fX19fX19fX19fX19fX5+fn17e3t7e3t7e3t7e4eRnYh/fXaChHublYSJmqaloZubo56VkZ2mop+eo5SRjJCgpZ6amJShlJOVpaacl5ehjYyrqaunmZaWjZaWlpaWlpaWlpaWlZWVlpaWlpZ1dXV1dXV1dXV8gIKHenKDiHd8h46gpZyZmp6Hh4SOoKWfnJqaiYSZmZmZmZmZmZmcmZKJmZmYnJucpaWlpaWlpaWlpaWlpaWlpaWlpYeQpKKbmpqSh4SQpKKdmpeIhJmZmZmZmZmZmZmSkpmZmJmZpaWlpaWlpaWlpaWlpaWlpaV8laWpqKOXiHt8mZuipqamn5mamZqdoKOjo52akpqDlJ+goKGYlI6DlJSUlJSUlJSUlJSUlpWVlZSUlHNzc3Nzc3Nzc3Nzc3Nzc3NzcnORmKKipaaXjYaRl5SenqKnpZiSl5qamJiepaKdn5qGjpOTmaOelI2Gm5ubm5ubm5ubm5uampuZm5uam3R0dHR0dHR0dHR0dHR0dHV1dXSimop+jKKlpqKpoIp8iaerqamnnYd5h6WvqqeblYR1hZ2em5unp6enp6enp6enpqamp6enp3R0dHR0dHR0dnV1dHR1dXV2iJ2ooZ+Yk4uIj5ynpaOejnqPg5imp6iom4GDhZWlqamkloWFj4+Pj4+Pj4+MjIyLi46Pj4yHh4eHh4eHh4eHh4eIh4eHh6ampqWMi5mLlZeUloyQkIt9foaIp6enp5CXp52UjouFkI2Xp5+XkI2GjXx8fHx8fHx8fH19fXx8fXx8p6enp6enp6enp6enp6enp6eoqKiolJOSkpiSl5CQkZCRh4SQj6enp6eNmKiflpKSkI2RmKiflo+MjJGQkJCQkJCQkIeQkI+FkJCQh6enp6enp6enp6enp6enp6encXmLnqmsqZ2jmoF1cXF5i56ppamamJF9dXGFhYWFhYWFhYWFhYWNgoSNjY6OhY2Nj4+NoKCgoKCgoKCgoKCgn5+foKCgoKCgoKCfn3KCnqihnJt5cnKCnqyfmZF6coWFhYWFhYWFloSEhYWFjpaWoKCgoKCgoKCfn6CgoKCgn5+bm6KrnpSVnKSuuaebm5umq6GXlZykr7mnm7KysrKysrKysrKysqanmqaLk5mxsaampqarq6urq6urq6urq6urq6urq6urq6urq6urm6Orl4OgrrGbm5+rmpafr7Gbp6enp6enp6emr6Z/kLGmpqarq6urq6urq6urq6urq6urq5uSlKilpqKhoqqnp316en2Eh4eEnKmqnI2Li42SmpqSsJOTsKaoqqanpqaoqqanpqeqqqenqaenqampqKmpqamnqKenqamoqKmpqKinqKenqKiop6anpqanpaanpqeio6ampaakpKOjo6Ojo6SkpKWlpqWlpaWlpaWkpaSjo6OjpaSko6SkpKSZnaebkoqRoZmZnaebkoqRoZmFhYWFhYWFhXmBjoGJh5OHeaenp6enp6enp6enp6enp6enmaGikIqKmZmhopKQk5l5eXl5eXl5eY55hXl5p6enp6enp6enp6enp42XpqCZkIuGjY2XpqCVkIuGjX19fX19fX19fX5+fn5+fX19pqampqampqampqampqampqaNnKWTjoeNjZyllI6HjX19fX19fX5+fn5+fX6mpqampqampqampqamj5inn5eRjYiPj5inn5eRjYiPhoaGhoaGhoaGhoaGhoaGhoanp6enp6enp6enp6enp6enp4+ep5aQiY+PnqeWkImPhoaGhoaGhoaGhoaGhqenp6enp6enp6enp6eVnamdlY2NlJWVnamdlYqOlJWDg4ODg4ODg4ODg4KCk4uLg6ioqKioqKioqKipqampqKiolqGklYqVlpahpJKKjZaDg4ODg4ODg4ODg4ODqampqampqKipqamoqJuhqJiSj4yYm5uhqJiSj4yYm5KSkpKSkpKSkYaKkp6ShIuRqqqqqqqqqqqqqqqqqqqqqqqcpKCSkJCcm6SgkpCQm4aGhoaGhoSGhoWFhISqqqqqqqqqqqqqqqqqfIigqKWinYV8fIigqKWjnYV8k5OTk5OTk5OTk5OTk5OTk5OioqKioqKioqKioqKioqKionyQp6Wii3x8kKeloot8k5OTk5OTk5OTk5OTk6KioqKioqKioqKioqK0nHuFlaOprba7tMWTdIaYpaiorrbFxqWKi5ymp6eyvsbGto+QoKimpK68xsW/sqWoqaSgqrnFxci2rKqooZultcV/f39/f39/f39/fn5+fn5/f39/f354eHh4eHh4eHh4l5eXhnh0doWDiZeKkZSToqehk4yKsaWYl6SloJ+esbKonJqmpZ+fprLGtp+jqaKaorLGxr6qpqqglp6wxpSUlJSUlJSUlJSUlJSUlJSUlJR1dXV1dXV1dXWEkIJ7dXyJgYuEiI6gpJiQkpuYiIiOoKSXj5qfmIiFhYWFhYWFhYWJhomIiIWFiZWJpKSkpKSkpKSkpKSkpKSkpKSkpIiRo52Rj5WZiIiRo5+Uk5WZiIWFhYWFhYWFhYWFhYWFhYmFpKSkpKSkpKSkpKSkpKSkpKR1kaOoqKCUiH51hpChpqaioJ2YhrippaOjoay4vLi4rKOgn52NkrS4i4uLi4uLi4uLi4uLi42Ni4uLi3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N+k6Kkp52NgXp+iI2coKWjnZeQiIuMlpuhpKqop4u1oJSWnaGTm7i1lJSUlJSUlJSUlJSUlJSUlJSUlHR0dHR0dHR0dHR0dHR0dXV1dXSWgo6jpZeLqZaRfouhpZiSjJGPeYigq6quqo+Od4WfrpqSjI6urq6urq6urrCurqetrq6wsIyMjIyMjIyMjIyMjIyNjIyMhJOopJuRfHyEhZSoopeShICFiJeon5OSiIWIu7CnnI6Nj5y7lJSUlJSUlJSUlJSUlJSUlJSSkpKSkpKSkpKSkpKRkZKSkqWlpaV7fJCPi5GLi5KSkpJwgYZ7paWlpZGXppuLgoGUkZGXppuNhXyKkXBwcHBwcHBwdXVwcXBwen51paWlpaWlpaWlpaWlpaWlpaWnp6enjIt+fpONk4qRkpGSgn59fqWlpaWOmaebkYaBgI6OmaebkYaCgI5/f39/f39/f39/f39/f39/f6WlpaWlpaWlpaWlpaWlpaWlcXmMn6uztbWzo4N3cXF5jJ+roJWSjod8dXG3t7e3t7e3t7e3t7ezt7e3t7e3t7ezpa+zn5+fn5+fn5+fn5+fn5+fn6CgoKCgn5+fn3KDn7C1ta5+cnKDn6+WkIR5cre3t7e3t7e3t7e3t7e3urO3n5+fn5+fn5+fn5+goKCfn5+cn6aroJiboam0u6ecnJ+mq6CXmZ+ns7unnMHBwcHBwcHBwcHBwcLCwcHBwcHBwcHBwsKpqampqampqampqampqampqampqampqqmpnaOrmZyltLGdnaOrmZqjsLGdwcHBwcHBwcHBwcHBwcHBwcGpqampqampqampqampqampqcu9vLfAyaalpqipqYF/f4GHjY2HoKuroIuQkIucra6cwK+vv8nEsLW/x8a6mYWTpsK3sMTAwMHBwbe9vbe2uLjBvcHBvbi+vri5ub3BvsLCvr2/vsy/tbW/x8e/tb/DurbAubm8vLy8u8O5w8TDw7m5u7u7u7u7urm5u7u6vbu8ubm7vbu7u7qeoquZmaO6q56eoquZmaO6q57BwcHBwcHBwcbBwcHBwcbGxqmpqampqampqampqampqampnqagmajAnp6moJmowJ7BwcHBwcHBwcHBwcbBqampqampqampqampqZWdqqCip66hlZWdqqCip66hlcPDw8PDw8PDw8PDw8PDw8PDpaWlpaWlpaWlpaWlpaWlpaWVoqWiqqyVlaKloqqslcPDw8PDw8PDw8PDw8OlpaWlpaWlpaWlpaWllp6qnpyhoqOWlp6qnp2hoqOWwMDAwMDAwMDAwMDAwMDAwMCmpqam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wwfDA8MCwgPCAMwMwwfDA8MAwgPCAswMwgXGBcMPCc8LAsSggMEMzwAFxgXDDwnPCQ8Ozw4PHc8ODs4PDs8dDw7PDgLCAsICwgLCAs8DAcJAAcJAAcJQAcJQAcJQAcJQAcJwAcJgAcJgAcJgAcJQAcJQAcJQAcJQAcJQAcJQAcQAxQDEAsICwgLCAsICwgLCAsICwgLCAsINzwAPAc8AAs0PAM8BIwcjwmBxhXFhzwJQYA3PAALEC8xAUmBUQccPIc8hUGGBc2FSzwBSDs4CzQ8AzwEPAM8UUGGBc2FSzwBSwQPGoMMPAc8FCM6gyA8VzxcDxAPCDwHPAwPEA8IPAc8DA8QDwg8BzwMDxAPCDwHPAwPEA8IPAc8DA8QDwg8BzwEBwwLAgMSgx6DAAcMPBM8BA8MAwKDHoHBgxAPDAM8BDwHAUALEA8MIMAbPAQHDAsagx6DAAcMPBM8BA8MAwKDGA8MAzwEPAiAAwwTDAc8BDwHBA8QAQKDFA88XA8QAMIDOA8IPAc8BAcgDyAPIA8gDyAPIA8gDyAIgyALJAskCyQHKAc8FgMVwxIDFgMSAxZDEcFDKcFDHocBwUMehwHBQx6HAcFDKcFDKcFDKgFDKgcqBy4DEgMuAzx8CyQLJAskCIMgCEMgDyAPIA8gCwwLDAsMCwwLDAsMCwwLDAsMCwwHBAcMCwwPCA8IDwgPCIALCIALCIALCIALCIALCIALCIALCIALCIAHEAcIAwwLDAsMCwwLDAsMCwwHHCs0KzycPIccLzAvPJg8hwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwwfNDwDPAQ8AzgHPAA8BzwAhDMIkUGFUQM8CDwDPAgUozwEPAM4CzQ8AIADPADAiByLCMEFRYMaAzwMFKM8Gos8JQM1gzgFAzWAPAEDPAHAwDM8Yos8JAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzPAQfDA8MAwgPCAswPAcMDwwPDAMIDwg8AzAPDA8MDwwHCA8IOzAPHB8MCwgPCDc8BA8MHwwLCA8IAzAzDA8MHwwDCA8ICzAzDB8MDwwDCA8ICzAzDBcYFwg8JzwsCxKDCDM8BBcYFwg8JzwoANSIRDwLPDgA1IhEPEM8ODs4PDs8dDw7PDgLCAsICwgLCAsICwgLCAsICwgHPA0ABwlABwlABwlABwlABwpABwpABwwHDAcMBwpABwpABwoABwoABwoABwnABwwHFAMQCwgLCAsICwgLCAsQPAM8BDwDOAc8ADiAwzwAwIgciwlBgcIDGkIHPAg8AzwcLzFFwhXBRxA8hzyNQYIKUhHDPAQ8AzgHPAA8BzwAOzxNQYIKUhHDPAgPFoMMPAc8HCMygyA8VzxgDxAPBDwHPBAPEA8EPAc8EA8QDwQ8BzwQDxAPBDwHPBAPEA8EPAc8EA8QDwQ8BzwEAwwTDBMMEwwPPEgLDBMMEwwTDDwPPBQPEA8APAc8BAMMEwwTDBMMDzxICwwTDBMMEww8DzwMDxAPPBA8BwgPEA8QDzxcDxAPEA8QDwQ8BzwQDxAPEA88DDwHAQCBBxAPEA8NMUkDPAgPEA8MPAc8CBcYFxQ8JzwoFxgXFCxAEIAQQzwsBwgLCAcMBwwHDAcMCwgLCAsICwgHCAsECwgLCAsICwgPBA8EDwQPBAsICwQLCAsICwgLCA8EDwQPBA8ECwgLBAsIBwwHDAcMBwADBA8EDwQPBAsIBwgLCAcMBwwHDAcMCwgLCAsICwgHCAsIBwwHDAcMBwwLCAsICwgLCAsECxwXGBcYFxgXGBcYFxgbGB8UGxQZQxAXGAUBgkMcAIGCQyABAkMkwUMpAcMpQkMpgkMpgw6HFYMOhxWDDocVQkMpQcMowYMowUJDJADBwyQFAcJDGAzDGBcYFxgXGBcYFxgTHBMcExwTHBMcExwTHA8IDwgPCA8IDwgPCBMMDwgPCA8IDwgPCIALCQQHCQQHCQFABwlEBwkBQAcIwQAHCMQHCA8IDwgHCA8IDwgPCA8IDwgPCA8IDwgPCA8IBxAvMC88pDxswBMQLzAvPKQ8hwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4PAcMDxw8CzwACzyELxADJDzXPAA8BzwEBzyELxADJDzXPAQLFosACzwEBzyELxADJDyjFosACzwEBwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwQLDAs4PAcMDxwPCAsMCwAzMA8MDxwPBAsMCwQzMA8cDwwPAAsMCwgzPAQPDA8MDwALDAs8ADMMDwwPDA8ECwwLODMMHxwXCA8IBzAzDB8cDwgLDAs0MwgXGBc8NDwnBAsMCzgzCBcYFzw0PGM8ODx3PDg8Ozw4PDs8dDw7ODx/AA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EEwA9GzwACzyELxADKDzTPAALEC8wLzykPL88AAs8hC88BDwTADx/PAALBA8QDzwQPAcMIyQjPGw8VwQPEA88EDwHBA8QDzwQPAcEDxAPPBA8BwQPEA88EDwHBA8QDzwQPAcEDxAPPBA8BwgPEA8QDxAPPFgPEA8QDxAPPBA8BwAPEA8MPAc8EAEHFAsUCxQLPFwAwQADEA8QDzwQPAcADxCABIM8FB1AwATACUALDBMMEww8DzwEDwwTDBMMEww8CzwECxwTHBMcExwTHBcYFxgXGBcYFxgXGBsUGxgfFBsUHxAfEB8QHxAfEB8QHxAfEB8QHxAfEB8QHxAfEAyPEAiPFAiAwQDDFBMYExgXGBcYFxgXGBcYFxgTHA8IDwgPCA8IDwgPCA8IDwgPCA8IFwgPCA8IDwgPCA8IDwgPCA8IDwgPCA8IDwgPCA8IDwgHCA8IDwgPCA8IDwgPCAccKzQrPJw8hxwvMC88mDyHBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzDB8cDwQ8AzzQLwATJDyPBDwDPAg7PNAvABMkPI8IOzwINzzULwATJDyPCDc8CAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzDB8cDwgLDAs0PAcMDxwPCAsMCwAzMA8MDxwPBAsMCwQzMA8cDwwPAAsMCwgzPAQPDA8MDwALDAs8ADMMDwwPDBMIDwgLMDMMHxwPBAsMCzgzDBcYFzwwPCcECwwLODMMFxgXPDA8JwA3OAM0OwA8Nzw4PDs8ODw7PHQ8Ozg88wQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQTADyDBDwDPNAvABMkPI8EPAM8HC8wLzyYPIcEPAM80C8AEyg8iwQ8AzwIDxAPPAw8BxQjJCM8ZDxXCA8QDzwMPAcIDxAPPAw8BwgPEA88DDwHCA8QDzwMPAcIDxAPPAw8BwgPEA88DDwHCA8QDxAPEA88DDwHBA8QDxAPEA88EDwHCA8QDwQ8BzwQDxAPEA8QDzwMPAcEDxAPEA8QDzwQPBcMEwwDPAQ8DwwTDBMMPBM8BAMMEwwTDBMMPBc8BAcMEwwTDDwTPAkAgQADEA8QDwwdCAyBAzwIDxAPDDwHPAwXGBcQPCc8LAyAAxgXEDwIgBc8LAcMBwgHDAcMBwwHDAsICwgLCAsICwgHCAcICwgLCAsIDwQPBA8EDwQPBAsECwgLCAsICwgPBA8EDwQPBA8ECwQLCAcMBwwHDAcAAwQPBA8EDwQPBAsECwgHDAcMBwwHDAcMCwgLCAsICwQLCAcMBwwHDAcMBwwLCAsICwgLMo8SkxKLFosWixKTDpMoBxAHPBAPAAMABzwOQwgDKcM8BAMAAwADCAMAAz8IBkGDPDwXDAMEMzwEwAM8VC8MAxADHMMgAwQfAAzDPCqDGAKDPJqPHAswDoc0gwaLAAMoCwKLAAMoCwKDOQGDPNgCQzwOnzoCjxgKgxqHAAMMAoAfDAM8FoMUAoALDCcMDzwICwwTDDwPPAQLDBMMPA88BAsMEww8DzwECwwTDDwPPWAeiAqLPEwehA6IDw6AAUADJAMIDxAPEA8QDwg8BzwUDxXBQMMQgACBAxAPPFwPEUTAAxHDAAcQDzwIPAcMDxAPGoMUDzwIPAcMDxAPEA8APAc8FA8QDxAPPAg8BwgPEA8QDzwMPAc8DgHCAxQPEA88BAs8XAcYCwqgBpc8RgMQDzwIPAcEDxAPPBA8BwQPEA88EDwHCA8QQMQDPAwcwARA0wgPEA88DDwHPKVFgw0LDAsMCwwLDAsMCwwLDAsQCxALDAsMCwwLDACHEA8QDxFPADwHPBwXGIDBBAcdgcADAAMAPCc8wAsMBxQHPDqHBAqDBAsICzxcCwgLPIALPag8hwA9UzxYDwADDAFEMzwIBzQDPBQfAA8cDzwABwA8BzwUhMMUDwGdwZYBwzwsAUAHDUAFAA8MCygWhywWhywUhEMoFQsoHQDDJAjFgzx8CIM8BMKFgo8MBxQDBAKPNoMUDzwQPAcOgAMQDzwQPAcEDxAPPBA8BwQPEA88EDwHBA8QDzwQPAcEDxAPPBA8BwQDPIgPEAM8ICaQBwQPEA88EDwXDoACgAMcDwQPEA8QDxAPCDwHPBQPEA8QDxAPPFwPEA8QDxAPPAg8BwwPEA8QDxAPPAg8BwgPEA8QDwQ8BzwUDxAPEA88CDwHDA8QDxAPPAg8Bw3DNACCAxQPEA8NowmEBYM8FcADGAcUCxQLCeAJwYABgcM8FA8QDxCACzwIKMBADwQPEA88EDwHBA8QDzwQPAcIDxAPPAw8BwgPEA88DDwHAkWDDkHAgxGBAxZDDcMUQUHDDABBgwwEgwwEQwwEQwwLDAsMCwwLDAsMCwwLEAsQCwwLDAsMCwwLEA8QDxAPADwHPBwXGAxAAxgRgwA8Jzx9QQMsKwAHDAc8AAsICwgKgwQKgwQLCAs8XAs8UAsICwgJCAssCMAvBBcEFzwABIMQCzxUPACIwA8GhADBAAMGhARAwwaEDwwPDA880A8MDzxAPB8AGzwEEwwPPCgDGAMYAzwWBcMaAzwBgwQHCACBwIMMFzw+iwgTABIBQIAKAUDACcFAwAs8gcFAwAoBQzzGAcMIDIGALywPCA8QBUMMBQFDPA1LDgHDHAc8RocNAAlBAA1BAA1BAA88aUEADwwHPGwTLIFEgAcBjAMFwwQDBYMCAAMEwAs8pUAHCUAHBoEAAIMGgQABQwkAAUMJAACDPF0AAIM8UAVDCAVDCAVDCAsICzwIDxQTFBMUExQTFBMUExgPGBMUExQTFMAPJAMUAwQHFAcABxQTFBMUExQTFBMUExQTIQADPIgTPA6DJAMYBxgHGAcQLowDPAwDAAcQAwAHEAMEAzwQKwQ8AwQPBA88jAsICwaACwaACwgLCAs8XAsICzwgCwgLCAsICzwQgxXBQYMIHowOgzxOsAqDPBATFBMUExQTFBMUExQTFBMUExQIgAMUExQTFBMUExQTGA8YCYMYCUMUDUMUDUMUDUMUDUMUDYMUCUGDFQDAAUGDFQAFQYMVAATBgxQIgAMICxGBQAmDFIAHIAMFwYAHEYFABxAPCCWECQADPAwLFAsRQAs8FDw3BA8EDzyMCwgLBoALBoALCAsICzxcCwgLPCALCAsICwgLPCRBBIMMIEKMCzwYAy6wCoM8DA8QDwg8Bz1ehw6HPbHHCA8IDwQPPLqHAcMGhwHDPUADEAM8FAMBwxQPEA8AMwgDPBqHPDQHBYDDPAAfOBsBAzw6hzw4Bzwtwzxqhw6HPcqPPBKPPBKPIAMAAzyAPIM8cA88gDwrAAqEBoQGhAaEBzx4DzyABwQHBAcEBwQHBAcEBwQHBAaEBoQGhAc8eAcGAxQDPAKPDo8sFywGhAaEBz3wLyQTIoMQPBc8HBMWCccMPBc8dDzjPHAPPCA84zxwDzgDHo8OjzwIFwwFgwAIQA898C8kExQTPCQ8FwQTFBM8JDwzABcUAxQDFAM0PA8QBwQAgUBAAzwAPIc8hC88VDwlxwAbNDcEEwQTBBM0MwADMIM8EDyHPIQbBBM8TDwjDBSDNQgIwQjACQcEgAjBAwQMwAM8DBMIDzxVCw0EwwaEwDwRCA0IDQs8oA0LBAULPDELDQsNCwwLPAwPEA8QQAsQDxAPEA8QDxAPEA8QDxAPEA8QDxQPEA8QDxAPEA8QDwwPDAsMEwwTDBMMEwwHDBMcExwTDDwnPCgPEA8QDxAPEA8QDxAPEA8QDxAPEA8QDxAPFAsUDxAPEA8QDxAPEA8QDxAPEA8QDxAPGBMcExwTDDwnPCgPEA8QDxAPEA8QDxAPEA8QDxAPEA8QDxAPFA8QDxAPEA8QDxAPEA8QDxAPEA8QDxAPGBMcExwTDDwnPCQLHBEDNAEDMAMADxwPPGAvMC8wLzyYPIccLzAvPJg8hwwXGBc8MDwnDBcYFzwwPCcMFxgXPDA8JwwXGBc8MDwnHC8wLzyYPIcMFxgXPDA8JwwXGBc8MDwnDBcYFzwwPCcMFxgXPDA8JxwrNCs8nDyHHC8wLzyYPIcEPAM8FB88DAM8CDwHNDxbIAcEPAM8BAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzGC8wEECExIADPJw8VECAQCMYLzAMhMATPJw8hwA8AzwUHzxYNwAHNDwkQIDMgEATHA8APAM8CAsMCzgzBABAAwwAQAM4lBsEAIADDAs4MwQLDAs4MwQLDAs4MwQLDAs4MwwPEA8QDzwIPAcMDxAPEEALPAgsQA8IDxAPPAw8BwgPEA88DDwHCA8QDzwMPAccGyQbJBs8TDxHHBskGzxMPEccIyQjPFw8VxwjJCM8XDxXPIADAAcAAxQDAAcABwAHAAcABwAHAAaABoAGgAaAPAaABoAHAAcAAzywAwAHAAcABwAHAAcABwAHAAcABwAHADwHAAcABwAHAAM8sAMABwAHAAcAAwQDBAMEAwQDBAMEAwAHAAcABwAHAAcACwAHAAcABwADPLgDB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wwfGUM8LoMsIz0IDxAPPAgDPBAPEA88XA8QDzxcDxAPDDwHPAgPEA8MPAc8CA8QDzwACzwUDxlAAx6DEA8IPAc8CA8QDxAPEA88FDwXDBMMPAs8DA8egxXDAoMQDwg8BzwIDxHDAoMUDzwUPAcIDxAPPAw8EwwFAAcNgQALDAc8SA8MAyAPDBMMPAs8BAMgDyCAByVAByYABygHKAcoBygHKAc8UcMtgy2DLYMtQzwlQy1DGocJQxqHCUMahz08BygHKAcoBygHJcAHJMALIIALIA8gDyAPIA8gDwwLDAsMCwwLDAcQBw4ABwQGAwwGAwwGAwwFwwgJwwgJwwgJgwgJgwgJgwgJgwgJwwgLEAcQBxAHHAMRwAsMCwwLDAsMCwwLDAsMCwwLDAcQLzAvHDyHPJgvMC8cPIc8jAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzMA8MDwwPDUDAhEAMQMFFgzwFgUM8hUAvAgM8BDwDBDc8CAFAwIRADEDBRYM8BYFDBAsACoM87cEACMFCQzwUPAMENzwIAwQLAAqDPDqLPOYBwBFBhgJDPAkBgDCBgzxqizwkCwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDMwDwwPDA8YCwwLADMwDwwPDA8YCwwLADMwDxwfEAsMCwgzMA8cHxALDAs8ADMMDwwfEAsMCzwAMwwfDA8QCwwLPAAzDB8MDxgLDAs0MwgXGBcMPCc8MoMQCwQbDAc8ABcYFzyZ0ac8ddG8Jzx1uzwtwYEAOzx0wDw3PEQLCAsICwgLCAsICwgLDAcsBwwLCAsICwgLCAsICwgLCAsICwgLCAsIBzwQBwgLCAsICwgLCAsICwgLCAsICwgLCDwLPAAHPJEAFgM8FDwDBDc8CDwDPAAHKos8AIBAIIMcPC1DOBc8oos83gAyBzwEPAMENzwIAxqLPC6DFA8IHcMVxzwqgzAjPQgPEA88BAM8FA8QDzxcDxAPPFwEgAMQDwjgCYMGQMM8DA8QDwg8BzwMDxAPCDwHPBAPEABEAxAPEA8EPAc8CA8SBcGDGoMegzxcDwwTDDwLPBAPEA8QDxAPBDwHPAgPEIRAAxqDHoM8aA8QDzwMPBMMBMAHDMQLDAc8SIsMQIAEgwwTDBMMBLwHPAQLDASEwwwAgAsMBzwEPBcMEwwASAMMQDwHPAQPDBMMPAs8BBcUGxQ8KzwkFxQbFDwrPCQLBA8EDwQPBAMABxAHDAsICwgLCAsABwQPBA8EDwQPCAMABwwLCAsICwgLBAMEDwQPBA8EDwgPCA8EDwQPBA8EAwQLCAsICwgLDAcAAwgPBA8EDwQPBAcABwwLCAsICwgLEAcAAwQPBA8EDwQTCA8EDwQPBA8EAwQHDAsICwgLCAsMBz0kBz7sCAM0AwQDPlgIBzwIBz/gEA8MEwwDPEgDDBMMEwwTDDwXPAQDDBMMDz3MCwwTDAc8SAMMEwwTDDwXPAQDDAzDDM8+wAQDDA88mA8QDwg8BzzcDxAPCDwHPpQEBwwPCAsICwgPCA8IDwgTDBMMEww3CAs8cAM+bAmDGMMIAzwcAz9EBMMUGyQ8AxQbDA4DDkILIDwHPAQDDBMMEww8FzwEAwwTDDwXPA5FAYAPDC8MDzIABoc5gcaHAAsoAMHAwoMADyQIQzgRgzATPBABgxoAgCMAAzwqnzwCjzaDEAcCgywDFAc8FoMQDywDDA88CA8QDww8BzwIDxAPDDwHPAgPEA8MPAc8CA8QDww8Bz4wBCaQBzwgDwwTDBMMEww8CzwEAwwTDBMMEww8FzwEAwwTDBMMEwwPPAQ8CwwTDBMMEww8FzwEDwwTDBMMPAs8BAMMEwwTDDwXPAQHDAiAAwyIBwwLPAQ8ByAPDBMMEwwTDAM8bA8MEwwTDAM8SAMMEwwTDA88BDwHBA8QDwg8BzwMDxAPCDwHPAwPEA8IPAc8DA8QDwg8BzwECwgPCA8IDwgPCA8IDwgPCA8IDwgPCA8IDwgPCA8IDwgPCA8ICwgLCA8IDwgPDA8MEwwTDDwTPAQDFBsUGxQ8PzwkPDcAAxgPPDwTADw3EAM8OBcAEwQPBA8MBxAXAA8EBwwHPAA8WzATPHAPCBMIPHc8wB8AGwQXBBcUBxwPDA8MAxgDPBwPDA8MDwwTCBMIPAs8CA8UBz0APCM8gC8EDwQPBA8EDwQPEAM8UAMQAzwECwwLDAsMDwgPCAckBzy0PAMQAxADPDgXABMEDwQPDAcQAzywAxAHDAc9HAMQAzyMCwwHEAM8aAcQFxAXEBcQFxATIAM/AAgLDAc8kDw3AAcUDxADPCQTADw3EAMQAzwgLwATABMMBxAXAA8EAxADPaQDEBcQFxAXEBcQFxAXEBcQFxAXEBcQFxAXEBsQFxAXEBcQFxAXEBMYCz3IDwwTDAM8WA8QDxAPPAg8ewAHFA8QAzwkEwA8NxADEAM8IC8EDwQPDAcQFwAPBAcMBzwkxQcMwCKMDz/oEgHLPBCBxzwYAzzaCwoLCgs9AgMSAxIDPGJCAw4HEgM+ICAXMBM8aAcIAzyYBwQHBAcEBwQHPCKPPwAIPFcwFxQDPFA8gzyENwAXABcAFxAHGBcABxADFAMUAzwQDwgPCA8IPBMAByQHPMAXADwTFAMUAzxMGwAXBBMEEwQTEAcUAzwUAxQDPBATCBMIEwgTCBMIBywHPLgXABcAPBMUAxQDPGgbABcEEwQTEAcUAzxoDwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwEiwwAgMsMhMsMgM8MzxDJQwzJRwzJQYMMxAsMBzwoDxgHPIgPDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwTDASLDACPDITLDIDPDNMMyQDDDMVLDMFFgAMNQA8MExwXGBcYPAcQDzwkDwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwEiwwAhMcMiMcMiMcMgwDLFQTHEQFEwxABRMMQCUMMExgXGBcYPCs8KAc0DywTJBcYCzwAPAMRAkMOAUQLPA4BhAs8DgGJQAMcPDSBwxFEKzyYLzAvHDyHPJAXGBcMPCc8MBcYCEAHDDwnPDAAwQCAByXBhww8Jzw9wYclwYcMPAMJQBM8OC8wLxw8hzyQFxgXDDwnPDAXGBcMPCc8MBcYFww8JzwwFxgXDDFAwCc8UgGFQMcwAxIBhUAHHDwowyGFQMQEwBM8mC8wDMEEgEALHDyHPKHBhUAIgzwlwYVExDMUAyw8EzwAMzxxwYVACIM8EAsMCwQzOAsMAEADBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM8CC8wLxw8hzyYLzAvHDyHPIQ3PAA8Uyw8EzwANzxUNzwACwQLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzADDAyDDIwDDDwXPAWDDAWEAwwTDC2AGYM8DAVAAxABgUDDCC1ADzwMAQSDEAVAAwgpBMALPAwPEAEEgwg8Bzw2gw0DHYFBFAMcPCMEEYM8moMMAxwfPAwHPHSDJMCEQARAgAMkPCiAwCDEhESHPOw8CwQZAz1wAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDPHADBAM0AwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAxADBAMEAzxkAwQDBAM0AwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAxADBAMEAzy4AwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAxADBAMEAz4gGAcgBzyMAxgDPsQYAxAXEBcQFxQPPMADDBcMEzzYDxQPDDwPPBQPEA8IPAc8BA8QExATEBMQPBM8DAsQExATEBMQPBc8GA8QDxAPEA8EPAc8BAsMEwwTDBMMPA88BA8MDwwPFA8QDwg8BzwEDwwPDA8UDxAPCDwHPBAXGBcMPCc8LA8QDwg8Bz5kBo80Fz0ygx6DPGaDDAMAAzxGgx6DPGaDDAMAAzxGgx6DPGaDFAc8QoMegzxmgxALPEKDHoM8ZoMQCzxCgx6DPGaDFAc8OBMUEzg8FzwUNz54goM8CoM8Boc8AAs8AAs4DzQTNAxDMBcsGywbKB8oHyQjICcgJxwrHIgfGYVBAMCEExmJQQCEQA8aSgHBhQCAQAcWlkXBQMBAAxahwQCAAxKmQYDAQxKpwUDDDq5BwQMOscGDDrWDCroDCroDBrwCAwa8AkMGvAJDArwLArwLArwLBrwHBrwHCrwDDrsStxazGq8eqyKnJp5DKpZBwy6OQgHDNoJCCzpGAcM8BAc8CAM8CowMQDhAgMGKCkKuQcwHPlcgCRQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAZwBnAGcAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJUBlQCUAWCVAJMDUJQAknAEMJMAkgYgkgCRCZEAkAuSQAuScAkglAdAAJUIlgeXBpcGmAWZBJhABJgFmAWZBJoCYJ87Dw6fxQJQnwFwAJ8AgAGfAFABnnACnYADnQScBZZQAJIgBZUDkgWUBZEFkwaAkQSSEAaTMBABkWAGlHACkQcwgJFwA5AwByCRYBADkFAFQFCQIFAgBJFAAjCQAJAAkEAFknAAkgCRIAaXAJEHlyCQEAeXQJAImAmXCpYQCpUwC5RgDJQNkw6TMA2SMA6RQA5QkEAOYJAgDSBgkTAMMJMMUJQLYJUKYJYIMJgIMJgHYJkHmgiZCZgKgJYLYJAAlA2VCzCWCTCYB5sFnQIQmA8WmoADwpoFwZoFwZkGUJkwBZFwmAYggJgGEAKXBZEClwSSIFAAmBABkWCQcJAQnQCQQAGVIFBAMJMgQBABlCAEkkADkyAFQTAEkjAGIAaRMA8AkDAPATAP/QIgDwJADwFAkA8AQJEHIAVAkgYwcJADQJMFMJNwIDCUBCCAkUCYAiBgkFADlwEwUJEFlgGAkAiVYJIImAgwlwmYCHCYMAZgmkADIJ1gAWCfhQIPFs8pkM8CYDDPAZLPAAAwQc4CIDDNABABMcwDQCAwywRQYIDKBVCRyQZAkDDIBxAAyArHCTAAxgkwIMYJgACQxQggAJAwAMQGIGCQA8QGIICQA8QHMJAEwwIwAUCRBcMBIAAQMJEHwgAgACAAQJAIwgWQB1DCBpAFksEGkQEglMEGmcEFEZnABprABZvABICbwANgnQJQngFAnwAAMJ8BQJ8CUJ+xAsCfAsCfAsCfAsCfAcGfAcGfAcGfAMKfAMKfAMKew57DncSdxJzFC8YLzxifBM8CDwbBDwbBDwbDDwbBDxzPB5JAEAYQAJAwDy4gAM+JAQPIA8oByAPJMAHKAcoBygHKAcoBygHKAc9QkcqRypHPdgHKAcoBygHKAcoBygHKAcoByATDAsMCxAHDAsNgAcQBxADFAMUAxQDBAcQBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAcQBxAHIAMUAxQHEAcQBxAHDkAHDAcYLzAvFDyHPKAvMC8UPIc8jAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzPAQfDA8UOzwAPBcgEzQ8CzwEOxQbPBg7PAg7PAA8FyAXMDwLPAQ7FAmFxzwYOzweSxVDPAAMwx3AGyAXMDwLPAQ7PGJLFUM8CAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzPAQfDA8MAwgPCAswPAcMDwwPDAMIDwg8AzAPHB8MBwgPCDswDxwfDAsIDwg3PAQPDB8MCwgPCAMwMwwPDB8MAwgPCAswMwwfDA8MAwgPCAswMwwXGBcIPCc8LAsMCwQzPAQXGBcIPCc8JDDEOzw4MMUBQxJcOzw5AUMSXzg8Ozx0PDs9UAcMBwwHDAcMBwwHCAsICwgLCAsICwwHDAcMBwwHDAcMBzygOzwAPBcgEzQ8CzwEOxAfPBg7PBwvMC8UPIc8iDwDPAA8FyATNDwLPAQ7EB88FDwDPAwPEA8EPAc8GCMkIxA8VzxgDxAPBDwHPBAPEA8EPAc8EA8QDwQ8BzwQDxAPBDwHPBAPEA8EPAc8EA8QDwQ8BzwEBwwIQAMSQEAHEcALDAs8BDwTDAUAAUMRAIHDEIQLDAc8SAMMAwQHDQMAKMAIgkFAAzwEBwwLGkMeQwAHDAs8BDwTDAcCQxgLDAc8TUADGA88FDwHCA8WQxgPBDwHPBAPPBwPBDwHPDAHJAskCyQLJMAHJAskCygHJAsoBygHKAcoBygHKAc8QcMtgypBQypBQypHPqgEBygHKAcoBygHKAsMCwwLDAsMCwwLDAsMCwwLDYAHEAMUAxQDBAcQBxAHEAcQBwwLDAsMCwwLDAsMCxAHEAcQBxAHEAcgAxQHEAcOQAcMByAvMC8MPIc8qC8wLww8hzyQCwwLADM8AAsMCwAzPAALDAsAMzwACwwLADM8AAsMCwAzPAALDAsAMzwACwwLADM8AAsMCwAzPAALDAsAMzwACwwLADM8AAsMCwAzPAALDAsAMzwEHwwPHDwDODwXJBM0PAs8BC8YJzwQPAM8BDwDODwXJBM0PAs8ADMYAIAZwzwQPAM8Eks8JA0DJcAPKBM0PAs8ADM8Yks8KAsMCwAzPAALDAsAMzwACwwLADM8AAsMCwAzPAALDAsAMzwACwwLADM8AAsMCwAzPAQfDA8MAwgPCAswPAcMDwwPDAMIDwg8AzAPDA8MDwwDCA8IPAMwDxwfDAsIDwg3MA8cHwwLCA8INzwEDwwfDAMIDwgLMDMMDwwfGAsMCzQzEBcYFwQ8JzwwCwwLADM8CBcYFwQ8JzxMPDs8OCkBQgJUOzw4FQFCAlQbHDsYHzgbPBw8Oz2YBwwHDAcMBwgLCAsICwgLCAsICwgLCAsICwwHDAcMBwwHPGA8Azg8FyQTNDwLPAQvGCc8EDwDPBgvMC8MPIc8lDwDODwXJBM0PAs8BC8YJzwQPAM8AA8QDwQ8BzwgIyQjCDxXPGAPEA8EPAc8EA8QDwQ8BzwQDxAPBDwHPBAPEA8EPAc8EA8QDwQ8BzwQDxAPBDwHPAQDDA8aQwGDDIUBgAMMDzwEPA8MEwwIgAMUgUGDDUg8BzwEAwwDBAcMAQA8AkAHPAQDDA8aQx5DAAMMDzwEPA8MCwJDHkMOAwVHDgHBQDwHPAwDAIADEA88EDwHDA8QCQMQDwA8BzwUDzQPEAcAAwA8BzwQDxZDGAs8fA8QDzxcDxAPDDwHPAgPIA8cPAYAGzwoAy1DAAsYNxAXPCgLCAsICwgLCgAHCAsICwgLCAsIBwwHCAsEDwQPBA8EDwQPBA8EDwQLCAsICwQPBA8EDwQPBA8EDwQPBAsICwgLBA8EDwQPBA8EDwQPBAsIBwwHDAcICwgLCAsICwgLCAsICwgHDAcMBwkABwgLCAsIBwwLCAsICwgHDAcMBwgBwyALAYMcCYFDHAkAAxwJAAMcCYMgCyQLJAskBcMkBygHLAM9QkcqRypHPdwDKASDJAskCyQLJAskCyQMwxwJwyAPCA8IBxADAIADCADABwgHEAMUAxQDFAMkBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAccAxQDFAMUAxQDFAMABwgPCAcYLzAvPJw8hxgvMC88nDyHBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzDB8cDwQ7PMw3AAswPIsEOzwIOzzMNwALLDyPBDs8CAMOSxHAAzzMNwALLDwtQYA8GwQDDksRwAM8CAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzBAsMCzgzDB8cDwgLDAs0PAcMDxwPCAsMCwAzMA8cDwwPBAsMCwQzMA8cDwwPAAsMCwgzPAQPDA8MDwALDAs8ADMMDwwPDBMIDwgLMDMMHxwPCAsMCzQzDBcYFzwwPCcECwwLODMMFxgXPDA8Yzw4PHc8ODw7PDg8Ozx0PDs4PNsEDwQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQ8mwQ7PMw3AAswPIsEOzwcLzAvPJw8hwA8AzzQMwALMDyLADwDPAwPEA88DDwHECMkIzxoPFcIDxAPPAw8BwgPEA88DDwHCA8QDzwMPAcIDxAPPAw8BwgPEA88DDwHCA8QDzwMPAcIDxTAAMMQDxAPPAw8BwQPEAWHEA8QDzxoAxQLCCpAwAJEAzwQAwAHGkMUDxAPPAw8BwQFgAMQxIADEA88EDwHAYADFAMABwwDPAQiQAZAFwwTDA8QPBM8BAcMEwwLIAcMPBM8BAMkDyALAMMcExwIwcMcExwNAxwLJBMcCyQLJAskCyQFAyQHKAc8DAcoByhBQyZCAypHKkc+qAQHKAskCyQLJAskDwgPCAcAAwgDAUMMAMAHCA8IBxADBAMIAwABwwgHEAMUAxQDCAcQBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAccAxQDFAMUAkAHCAcgLzAvPJQ8hyAvMC88lDyHCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzCAsMCzQzDB8cDww8AzwgBzwQCzwIPAc0PF8UBww8AzwEPAM8IYc8EAs8CDwLMDxfFAcMPAM8CMMCSyADPHgLPAg8CzA8GMMYIxQHEMMCSyADPAALDAs0MwgLDAs0MwgLDAs0MwgLDAs0MwgLDAs0MwgLDAs0MwgLDAs0MwwfHA8ICwwLNDwHDA8cDwgLDAsAMzAPDA8cDwgLDAsAMzAPHA8MDwALDAsIMzAPHA8MDwALDAs8RA8MDwwPCAsMCzQzDA8MDwwPCAsMCzQzEBcYFzwsPCcICwwLNDMQFxgXPCw8JyQTOCcQOyQ8Ezw4PFc8ODw7PFg8Ozg9IwQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQPBA8EDwQPBDxTDDwDPBwPPAwLPAg8BzQ8XxQHDDwDPBgvMC88lDyHDDwDPBwPPAwLPAg8BzQ8XxQHDDwDPAAPEA88DDwHGCMkIzxgPFcIDxAPPAw8BwgPEA88DDwHCA8QDzwMPAcIDxAPPAw8BwgPEA88DDwHCA8QDzwMPAcMDxZDGA8QDzwIPAcIDxAPEA8SQxA8BzwUAxwHCDZEAzwVQAsWQxgPEA88CDwHCA8SQxxACxDAAQDDBDwHPAwDFAMAAwwHPAQiQB8MExSABww8FzwEAw2AgAcRxwTDDAjAAwwDAATcAECAwUUABzwEBwwJBwzBBAcQPA88CA8QDxAPDDwHPAgPEA8MPAc8CAsAAYMYBIMABxQ8CYAXPCgXGBcUPCc8LAcMBwgLCAsICwkABwgLCAsICwgHDAcICwQPBA8EBcADBA8EDwQPBA8ECwgLCAsEDwQPBAVDCUQDCA8EDwQPBAsICwgLBA8EDwQLCQADDAcAAwQPBA8ECwgHDAcICwgLCAsIBwwHDAcMCwgLCAcMBwgLCAsIBwwHDAcMBwwLCAcMBwwHNk8SUxJLFksWSxJTDlMoBxAHPBAPAAMAFwADAAEDPLAE5QTNLABAxIDMgR8EAMAAwIEAgUABwQHDAcMBwwHDAdUFgQFBDUEAQQCAwIABAAEAAMAAwAEBwQGBAYEFQQFBBYEBwQHBAcGByzweAQHpgcEBwQHBAcEBwUHLPCHHPEACAA80MQAHNAMoAxgDPAQpAwwDPCADPAwfABsaQx5DPAwfAAsoDx5BAAUEByGDNkcADy5IgAsoAwJIwAsoAwJDBQADPGXCAzxICzwiXAckAwQCTxgKQxpHGkM8BB8ECw5DFAJABwwLPAQ8DwwTDAs8BDwPDBMMCzwEPA8MEwwLPAQ8DwwTDAs8BDwHPMgDPBAeRA5LPEwdgApNgxADAAJAAkADDA8MAwwTDASABwwTDDwXPBQPEEVAgxAPEMALPAg8CwwTDBMMEwwPPAQ8BxALFAsUgAcUCzwIPAsMEwwTDDwXPBQPEA8QDzwIPBMMBMAHDEDACwwHPAQ8Bzw0AxwPKAMMBUADPCADGAcQAwAHEMALAlwOSUADPBgAgUMUAUDDFACAAzwoFMAHCA8QgQHDCDwHPBAPFkMMPAc8EA8QDzwMPAcIDxAGAAM8UAsIDwgPCAM8hAcMDwgPCA8IDwgLCAsIDwgPCA8IDwgPCAkDDYEAAwwTDBMMPBc8LAccAwQHJADAAzwoNIABAwwAwA4DPFALCAsIOzwSRwQJAYIALzxQKwAHDAcMAzxEBxADPZA8hwA9UzxYFxw8AzQDOAM8FB8ADzwwAzwMLwAPFkMeQzwMHwALOA8MHzwIEQJHLBZHAAMkFkcAAyQQgzgTPAQFwygdAzwsCzwKXwwHFAMEAk82QxkBRQM8DCjQAw5AAxQPPAw8BwgPEA88DDwHCA8QDzwMPAcIDxAPPAw8BwgPEA88DDwHPJADFMAHFAc8BCpMEwyADxADPAQcgAyCQYCDDAMAAwJAAkADHA8MDxAPEA8QDwA8BzwUDxAPEA8QDzwIPAcMDxAPEAVAwxAPPAg8BwwPEA8QDxAPPAg8BwwPEA8QDwA8BzwUDxAPEA88CDwHBA8QDxAPPBA8BwgLEASAAxDBgcEDEAMFwxAPNBM8GAcYCxQLFA8CYBJLPBQAgAcQDxAPPAg8BwgPEA88DDwHDkMYDzwMPAcIDxAPPAw8BwgPEA88DDwHAAsMAMMQAwDDEMADEgEDMYMRgMMNgMADDMAHDAsMCwwLDAsMCxALDAsQCwwLDAsMCwwLDAsQDxAPEA8APAc8HcIABQGDGBcYFzwoPCcICzw4CwgLCAsIKxg8CwZHPNAHPAAXABMEDwQPDAcUHzxgPEM8AAVDABVDABUCQBWBwBVAQBWCQBVDABVDAA88wAVDABUDBAcAAxgDPBwPAUAHAQHDBQAHFAcUBz2sByg8AzwWSwpACwZACwZLPUgHDAM8jAcQAyADPKwzPBpHDkALBkc86Ac8UA8QAzz4FzwSRw5HPQADPHgDFA8UExQPGAiDGAjDGAmDGAnDGASDHASDHAMAgwmDFAMlAyQDJAscDxgTFBMYDxgPHAscCxgPPAQDPHgHPBZDJAc8NUMAJMACTAM8CAcAAxAHAAMQAzwgKwQnEAM8vAsICwZACwZACwgLCAs8XAsIBzwkCwgLEAMQAzwMDxAPADwHPAQDDBMMLEJIDEM8CBMUExQTFBMUExQTFBMUExQTFBMVwA8ZQAsgAxwLGA8UExAXEBMUExQPGAMABwQDFBMgByAHPFgHHAMqQyJAAxwHPB0AAwQeQA5PPAQDAAcMBwAHDAMIAzwYHwQXABcMBzy8CwgLBkALBkALCAsICzxcCwgHPCQLCAsQAxADPAwPEA8APAc8FAsQDwQiSEAPPBQPEAcAAwA8BzzMBzxKBw4HPwAGRw5HPdwPEA88Ykc8lAMABwADPAwHPBQHJkc8ABcABMQDPCGDPE2AEwATAYAPBA8EDwCADzxUgA8ECzwkEYATCAVDCUM8DBJAAQMdwAsMEkACQyAAwAMMEIACQxwPPIA8gz1ABMQFQMAFAUAFQQAHAUAHBAcEBkQGRAZEBkQHPHgExzyABMEABQDABMEABUDABMFABYDABYQHAYAGQgAGRAZEBzx4BQQDFAM8Ak8OTywXKB5ABwQHPeAPDB8UExQTDDwXPCATFBMIPBc8dDzjPHAPPCA84zxwDxwDFAMeTw5PPAgXDCTADMM94A8MHxQTFBM8JDwXCBMUEzwgPDM8bYCADwHAEwHAPCckEYHAEIQ8RzyELwQHEAcQBzwMEwgJQwwHEBMEExQDGBs8aDwXBC80PIc8hDMABxAHEAc8DBsAFwQTBAWDDAUABzQRwzxoEcIDABDBwwAVQgABQwATPAAPCA8IDgHENcZADgMEDwgPPKwPCAsCAxQHPBgPCA8IDwYADzgPEA8QDxAPEA8QDxAPEACABxCAwYADEADCAcMQAUAHEMFCAAMaAAsUDxAAgAcQwAsRwAsQwAsAAwwTDBcMEwwTDBMMEwwLGBMcExwTADwnPCgPEA8QDxAPEA8QDxAPEA8QDxAAQAcQAwAHHAMcAxwPEA8QDxAPEA8QDxAPEA8QDxAPEA8QDxgXGBcYFwA8JzwoDxAPEA8QDxAPEA8QDxAPEYHABxZBwAMQAwAHHAMcCxQPEA8QDxAPEA8QDxAPDA8QDxAPEA8QDxwXGBcYFwA8JzwkExQnGAoACyYABzWDADwDPCmAJzVAJzGBACc8lDxBAYEANyAvMC88lDyHEBcYFzwsPCcQFxgXPCw8JxAXGBc8pBcYFwQ8JzxILzAvPJQ8hxAXGBc8LDwnEBcYFzwsPCcQFxgXPCw8JxAXGBc8LDwnIASARIAXMQDAJzyUPECINyAvMC88lDyHDQDABIArPAgAQQAIQIAbMA88ADwHPAAzDQQ3PAUAwASAKzwACwwLNDMICwwLNDMICwwLNDMICwwLNDMICwwLNDMICwwLNDMgLzAvPJQ8hyAvMC88lDyHDDwDPAQ7NA88ADwHPAAzDDwDPAQ8AzwACwwLNDMICwwLNDMICwwLNDMICwwLNDMICwwLNDMICwwLNDMMDxAPEA88CDwHDA8QDxAPPAg8BwwPEA88CDwHCA8QDzxcDxAPPAw8BxyAwAVEBzJACyAfPEg8RxwEwUHFAIMgHzxIPEcgIyQjPFg8VyVBAMgLLUEAgMBABzxYPCsNQQCADwQDBAMEAzxkAwQDBAMEAwQDBAMEAwQDBAMEAwQDPDJAAwJAAwQDBAM/aAgTGAc8OAIDIBM8JDwXDBM8TBM8EDwPFUADPJpDAMADEkM8lAMEAzwADzysAxQPDBM8xAMMDzwEPAc88Ac4Az3UFx5DAAs8nA8WQgADPGQHLkM8PC8ABzALGkM/HBQPGAcgwYMgAMHDHATBwxgPPCw8FxAPPFAPPBA8Dzy6Qx5DPGwPFAGABxWBQMADFA8APA88SA8VwATDFA88bA82AxwPPAg8BzwsAwwPPFgTAAMkCwwPEA88CDwHPQQAQIALHkMCAQADPCwtwAcSAcAFwwgAwAcWQwIDPAwzAgAHFkMoBzw8LwAbIkMYCzwQOwADGAM90ADABxAPPAg8BwmDAMMMCzQzDA8QDzwIPAcICwwLNDM+IAgPEA88CDwHCAsMCzQzDBMaQAsUEzwcPBUbPigkAzwEwAM8AkFAwzmBAMBDNQTBBzDAgQFBByyBgcFAAQFDLAEEDygfJCMkwB8iQEAfHkCAIxyAJxmAKxjAKxgvFDMUMxA3EDcMOww7DDsMOwg8Awg8Awg8Awg8AwQ8BwQ8BwQ8BwQ8BwQ8BwQ8BwQ8BwQ8BwQ8BwQ8BwQ8AkMEOkCDBDTBAAMEOMADBC5EgAcEKkSACwQmRcAPBBEACkiADwgJwkQCTcAPCAZoCwgBAmwHCnwDCnwDDnsOew4CdxICcxABwm8QBcJMAlcUBMHAClcUFlsYDl8YCmMcAmceayAnICcUMww7DDsEPAcAPKDAPFTAQDwFAUEAQDlBAD/cBkA8BkQ8CkA87gA8VkA8BkQ8Akg6TDZQMlQyVC5YKlwlwlwEQBFCZAJFwAXCfAEGcEJAEmyAGmgeAmQeaBlCaBZwFnAOeAp8AAJ+MAg8hIHCVCiBwlQoggJUKMICVCjCAlQpAlgpAlgpAlgpQlgpwlglAlwlwlwhAl2AHMJggBjCZQAUwgJFQlUAFMFAgQAJwkwUQUJAFYJFQBWBQIAaREAWQgAeREAWQYAeREAQwCZIDkVAHkwKSCJQAkweagAWdA5gQlQAgmQCfAnCfFQCfwQUPFptAIDAInx0Bxw8Axw8Axw8Qxw8AzwEPAM8EDwaQA0APD4GQAZJwCJEAz0OACMEAwgBwB8FgzxgExwTHBMcExwTHBMYFxgXEBsUFxjAExQbHBMcExwTHBMcgA8dwA8gDxpEwAsaRMALGkSACyCACx3ADxyADxwTHBccFxgXHBMcExwTHBMcExwTHBMcExwTHBMcExwTDAsMCwwLDAsMCwwLCAsICwwLDAsMCwwLDAsMCwwLDAsMCwwLDAsMCwwLDAsUCwwLDAsMCwwLDAsMCwwLDAsMCwwLEC8wLxw8hzyYLzAvHDyHPIwLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzAPDA8MDww3PAA8WyA8GzwEJzxcNzwAPAc8BDxXHDwfPAQnPFw3PAQPEkgPPAQ8Vxw8HzwEJzxcBxJIDzwEBwQLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzAPDA8MDwwHCA8IOzAPDA8MDwwHCA8IOzAPHB8MCwgPCDc8BA8MHwwLCA8IAzAzDA8MHwwHCA8IBzAzDB8MDxQLDAs4MwwfDA8MBwgPCAcwMwgXGBcMPCc8LAsMCwQzPAAXGBcMPCc8JDw7PDg8dzw4Ozg8Ozx0PDs89AMMBwwHDAcMBwwHDAcMBwwHDAcMBwwHDAcMBwwHDAcMBxADPOA3PAA8WyA8GzwEJzxcNzwACxAvMC8cPIc8hDc8ADxbIDwbPAQnPFw3PAALBA8QDwg8BzwUIyQjFDxXPFwPEA8IPAc8DA8QDwg8BzwMDxAPCDwHPAwPEA8IPAc8DA8QDwg8BzwMDxAPCDwHPAQLDBMMEwwTDAc8BDwTDBMMEwwTDAc8BDwTDBMMPA88BAsMEwwTDBMMBzwEPBMMEwwTDAc8BDwXDBMMAzwEPAcEDxAPEA8IPAc8CA8QDxAPEA8MPAc8JBMcExwTHBMcExwTHBMcExwTHBMYFxgXGBMUFxgXGBcUGxQbFBsUGxQbFBsUGxQbFBsUGxQbFBsYFxgXGBcgExwXGBccExwTHBMcExwTHBMcEwwLDAsMCwwLDAsMCwwLDAsMCwwLBAsMCwwLDAsMCwwLDAsMCwwLDAsMCwwLDAsMCwwLFAsMCwwLDAsMCwwLDAsMCxwrNCsUPIc8oC8wLxQ8hzyMCwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM8BB8MDxQ7PAA8Xxw8DzwUIzxYOzwIOzwAPF8YPBM8FCM8WDs8CDs8ADxfGDwTPBQnPFQ7PAgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzwEHwwPDAMIDwgLMDwHDA8MDwwHCA8IOzAPLA8MBwgPCDswDxwfDAsIDwg3PAQPDB8MBwgPCAcwMwwPDB8YCwwLNDMMHwwPDAcIDwgHMDMMFxgXCDwnPCwLDAsEMzwEFxgXCDwnPCQ8Ozw4PHc8ODs4PDs8dDw7PVQDDAcMBwwHDAcMBwwHDAcMBwwHDAcMBwwHDAcMBwwHDAc8oDs8ADxbIDwPPBQjPFg7PBwvMC8UPIc8jDwDODxbIDwPPBQjPFg8AzwIDxAPBDwHPBwjJCMMPFc8YA8QDwQ8BzwQDxAPBDwHPBAPEA8EPAc8EA8QDwQ8BzwQDxAPBDwHPBAPEA8EPAc8BAcMEwwTDBMMCzwEPBMMEwwTDBMMBzwEPA8MEww8EzwEBwwTDBMMEwwLPAQ8DwwTDBMMEwwLPAQ8BwAPEA88FDwHCA8QDxAPBDwHPBQPEA8QDxAPADwHPBAPEA8QDwQ8BzwEDwwTDBMMPAs8BAsQDxA8CzwEExQbFDwvPCQTFBsUPC88KAcMBwwHDAcMCwwHDAcMBwgLBAsECwgLCAsICwgPBAMABwwHDAcICwQLBAsICwgLCAsIDwQPCAsICwgLBAsECwgHDAcMBwwHAAMEDwgLCAsICwQLBAsIBwwHDAcMBwwLDAcMBwwHCAsECwgHDAcMBwwHDAsMBwwHDAcICwQLBAsIAygHKAcoBygHKAcoBygHKAc+EAZHKkcqRz0IBygHKAcoBygHKAchwwAHIEMAByADAAcgAwAHIAMAByADAAcoBygLCUAHEAcQBxAHEAcQBwgDAAMIBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAccBxAHEAcQBxALCcALCEALCA8IDwgPCUAHEC8wLxw8hzyYLzAvHDyHPIwLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzAPDA8MDypLPOmAFMM8GDccDzxCSzwkCwAKQz1gOxgPPCwLAApDPDpLPXARQzyCSzwkCwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDMwDwwPDA8YCwwLADMwDwwPDA8cBwADCDwDMA8cHxAHDAsINzwEDwwfEAcMCwgDMDMMDwwfDAsIDwgDMDMMHwwPEAsMCzwAMwwfDA8YBxALNDMIFxgXDDwnPDJDEAsEFzwcFxgXPeJfPJJfPDg7PLA7PEgHDAcMBwwHDAcMBwwHPYAHDAcMBwwHDAcMBwwHDAcMBwwHDAcMPAM8AAs8mcM8KDcYFzwgNzwACypLPBpLKDwrPAgTPKJLPOQnPBQ3GBc8Pks8LkMUDwgfPE5DMCM9CAZDFA88BAM8FA8QDzxgCxAPPFwPEA8pQAVDDUM8DA8QDwg8BzwMDxAPCB8IwA88FA8QDxpBQxAPBDwHPAgPEQYDFcMCQxQPPFgLEA8QPAs8EA8aQx5DFA8EPAc8CA8aQxQPDDwHPBQPEA88CDwTDBMQDwwHPAQ8EwwHPAgLDDwPPDAHKAcoBygHKAcoBygHKAcoBygHKAcoBygDPRJHKkcqRz3YAywHKAcdgwQHKAcoBygHIgMAByEDAAcoCwkACwhACwjACwnABxAHEAcQBxAHEAcQBwQHEAcQBxAHEAcQBxAHEAcQBxAHEAcQBxAHEAcQBxwHEAcQBxAHEAcQBw4ACwkABxwrNCsUPIc8oC8wLxQ8hzyMCwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM8BB8MDypLPPmAQA0DDAM8CDc8Yks8LEGACkM9JAM8BDs8VEGACkM8Oks9eAlBhcM8dks8JAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzPAQfDA8cAUMAAwgLPCgPDA8MDxwHAAMIPAMwDywPEAcMCwg3MA8cHxAHDAsINzwEDwwfEAsMCzwAMwwPDB8UCwwLODMMHwwPDAMIDwgLMDMMFxgXCDwnPDJDEAsEFzwgFxgXPd5fPJJfPElAJzywOzxIBwwHDAcMBwwHDAcMBwwHDAcMBwwHPWwDDAcMBwwHDAcMBwwHDAcMBwQ7PQgDPAg3HAs8IDs8Lks8GksoPDM8DAc8oks89CcEAzwINxgTPDJLPC5DGA8EHzxOQzgjPQQCQAcQAkAHPAAHPBQLFA88XA8QDzxiQAcUCywDPCgPEA8EPAc8EA8QDwQ8BzwUDxAPFkMYDwA8BzwMDxAPEAkDEA8IPAc8BAcMEww8EzwUDxZDGA8QDwA8BzwMDxZDGA8QDwg8BzwEBwwTDAs8BDwPDApDGkAHDAs8BDwPDBMMCgcMAMIABww8EzwEBwwTDYDACwwLPAQ8FwwTDBMMPAs8BA8MEww8CzwEExQbFDwvPCQTFBsUPC88KAcMBwwHDAcMCwwHDAcMBwgLCAcIBwgLCAsICwgPBAMABwwHDAcICwQLCAcICwgLCAsIDwQPCAsICwgLBAsIBwgHDAcMBwwHAAMEDwgLCAsICwQLCAcIBwwHDAcMBwwLDAcMBwwHCAsIBwgHDAcMBwwHDAsMBwwHDAcICwQLBA8EAypPElMSSxZLFksSUw5TKAcQBzwQDwADAAc81DyHAD4YBzxADwADJAVAMzwEBygDGAM8BC8MBwwPNAcEPAc8BIMMgABAgAMMDN2IwACAAMGDPBwAwAcMBMAMwA8MGygjLkAfKkAfJCclgUAfJAc8ZAs8EAEDAAECRgJMByQDBAJPDAUACMQDDADACwwHPAQ8BEAHDABACwwHPAQ8EwwTDAc8BDwTDBMMBzwEPBMMEwwHPAQ8EwwTDAc8BDwHBAM8hA8MAwgDPBgeSA5EDwwTDAM8BDwXDkACQAMMDwwLDBMMEwwEgAcMAIA8BzwEAwwTDBMMDIMMCIA8BzwEAwwTDBMMEwwPPAQ8CwwTDBMMEwwPPEgHDBMMEww8EzwEAwwTDBMMDzxIAwwTDBMMDzwEPAc8CAsMwA8MEwwHMAc8FAMMAwALDBMMEwwGZAZEAkc8BAcMEwwTDAs8BDwHBA8QDwg8BzwMDxAPCDwHPBAPEA8EPAc8EA8QDwQ8BzwECwgPCA8IDwgPCAoDCAEBxwkAgAcIgAsIDwgPCA8IDwgPCA8IDwgPCAsICwgPCA8IDwgPCBMMEwwTDDwTPAQHFBsUGxQ8OzwkDECADEMADwQPBAMoFwQPDAcMBxADFAyEDEQ8IzxQIMAQwAjEDIDACxSEDzxwAygDCAMIgwgDGAMAAwADAAMAAxgDOAlDPBgHAAM+oAQXJAMEMxwDHAc8VB8ADzwsBwQzCAM8HkMeQzyaQAJEBxQPNAZHBAsuSwAPJAMCSwAPLkM9cl88Ak82QxQDAkADCCMYAzwWQAMQDwgjDA88DA8QDwg8BzwMDxAPCDwHPAwPEA8IPAc8DA8QDwg8BzxMKwwHPJAmUAc8TCpQEw5AAkADGAMMCwwTDBMMEww8DzwEAwwPFkMEAwwTDA88SAcMCzwIBwwLPAQ8CwwTDBMSQwAHDA88BDwPDBMMEww8EzwEAwwTDBMMDzwEPA8MEwwTDAs8BDwHPAgLDMAPDBMMBzALPBADOAsQDwwGZAZTPEwDDA88BDwHBA8QDwg8BzwMDxAPCDwHPBYDAAMQDwQrEAM8EA8QDwQ8BzzNwYMNAAcJAAsIDwgPCA8IDwgPCA8ICwgPCAsIDwgPCAmDCUGHGAMMEwzBAAcgPAc8BAcUGxQTHUADCDwnPLQLDAM0BxADFAsICwgKQw5HPNAPBA8oCzw4OwAXBBcEAzwMDwwPGAMYAzwQDwwPBkQPBkQAwAzCQDwzPMA8QxQHHA88fBMICyQHFAcUBxQHPBmBwzw0gwgTBMMECwQXGAMdgBHAEwATABMAEwJLPQCAPCckEYM8jA8ICwkABwkACzwAAQc8HAcUAxgVABEAEwSACwZHPOgTABMYFzw4BIGDAYADEAMQCwgLCAM8eAMgBYMIAIMKQACBgwZABIMICwiABzxcgAcIwAcIgAcICwgjFYAHPFwLEBcQFxAXEBcQFxAXEBcQFxAXEBcQFxAXEBcQFxAXEBcUExQTFBMRABMQFxAXFBMUBIAHGIALGA8YDxABgAccBwwHJAMQAMMQCxQIgAMMKQJAFzwECxAPEBMMAzwEPDMADwQPBAM8iAsICwZACwZACwgLCAs8XAsICwgLCAsICxQLPGgFAwzAIkgORzwgAyZwCkM8BAsQFxAXEBcQFxAXEBcQFxAXEBcQFxAXEBcQCwQDEAcEBxAHAAsQFxAXEBcQFxAXEBcQCxwHPHQLEAsqQyJAAyADAAcYBxgHFB5ADk88BAMQDxALFAc8CB8EFwA8AwQPBAM8iAsICwZACwZACwgLCAs8XAsICwgLCAsICxQLCAM8NAGDEIAPDCpIEzwoAQMUAnAKQzwEBxATDAccBxAHP7AEBwwDPrgEAxCBQAcMEww8BwgDPBpHPFTDPAAbBYMsHzw2Rzw4BzwdwUMMCxADPEJHBcMCRwVDPJQDEAM8zk88Ek8MAwADMk8sPCM8KAcEBwQHBAcEBwQHBAcEBwQHBAcEBwQHPHgjLBM8KAcEBwQHBAcEBwQHCAM8yDwrPCgHBAcEBwQHBAcEBwQHBAcEBwQHBAcEBzx4Bz8UBAcUBwAPPeA8IzwgPCcABkQGRAZEBkQHBAc8cDwzPCgHBAcEBwQHBAcEBwQHBAZEBkQGRAcEBzx4CxQDPAJPDk88MEADBAZEBkc94AsQHzJDGBM8jkMYEzx4MwAHEAcRhzwMGwAXEMMUBxAHNDyHPIQhwA8CAMA3CYMABwADIBs8aDMAEwQTBBMEAzAbBBMQBxBBwxAHNDyHPIQ8FcFAgEAXAAsEAwDAgAMYGzxoOwAXBBcEAzwADxALPFA8SwZBwAsJgAsJgAs8rYALDAsMCwwLDAsYFzxQDwwTDBMMEwwTDBMMEwwTDBMMEwwTDA8MEwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwTGBcYFxg8MzwkDwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMDwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMEwwTGBcYFxg8MzwkDwwTDBMMEwwTDBMMEwwTDBMMEwwTDBMMDwwTDBMMEwwTDBMMEwwTDBcMAwAPFA8QDwwPDAsYFxgXGDwzPCQXHAc0wAFDAMMBAUMgGxwHPFwvMC8wLxQ8hzygLzAvFDyHPJQXGBcIPCc8NBcYFwg8Jzw0FxgXCDwnPDQXGBcIPCc8QC8wLxQ8hzyUFxgXCDwnPDQXGBcIPCc8NBcYFwg8Jzw0FxgXCDwnPEQrNCsUPIc8oC8wLxQ8hzyMOzwAPFcoPAs8ECs8VDs8CAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzPBAvMC8UPIc8oC8wLxQ8hzyIPAM8ADxTKDwPPAwrPFQ8AzwICwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDM4CwwLBDMwAwwTDBMMDzwEPAsMEwwTDA88BDwHCA8QDwQ8BzwQDxAPBDwHPBAPEA8EPAc8BAccIxwjHBs8yAccIxwbPEQ8TyAnIDx3PFQHICcgHzxUPFc8iAMEAxwDBAMEAwQDBAMEAwQDAkADAkADAkADAkADAAcABwAHAAcABwJAAwJAAwQDBAM8uAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAzy4AwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDPLgDBAMEAwQDBAMEAwQDBAM8KAMEAwQDBA8QFxAXEAs8GAsQCzwUPB8QExATEAskBxALPAw8DwgTEBMEPA88GA8QDwQ8BzwECwwXDBcMFww8Gzw0BwwXDBcMDzx8BwwTDBMMCzwEPAc86B8MDxgPEA8EPAc9RBcYFwg8JzwwDxAPBDwHPBwHKAsMMwwJAwALPDALEA8IJQAXPAQDPnwUBxAXEBcQDzwYBxAPPBQ8GxATEBMQDyQDEA88DDwPCBMQEwQ8DzwYDxAPBDwHPAQHEBMQExATEDwbPAwHDBcMFwwXDDwfPBwPEA8QDxAPADwHPAQHDBMMEwwTDDwTPBQfDA8YDxAPBDwHPBQfDA8YDxAPBDwHPBQXGBcIPCc8MA8QDwQ8BzweQywDFC88akMUDzy6RzgHAAs9MkMeQzxmQxALPEJDHkM8ZkMQCzxCQx5DPGZDEAc8RkMeQzxmQxAHPEZDHkM8ZkMUAwADPD5DHkM8ZkMQBzxAExQTFBMIPBc8FR8/SH4DPAQAQzwEBzwABEM8AAs4DzgPOA80EzRADzBAAEALMBcwFywbLYCAEy5JQAsqTgHAwEMqSgHBAEcpjMCABykExIUHKEQAQQGBwYMoQIDBQYHBhySBRYHBAYIBwyUBRYIBggXDJcYCQhMmYyZjJmMmYyZjJmMmYyZjJmMqXypfKl8qXypfKl8uWy5bLlsuWzJXMlcyVzZTNlM6TzpPPAJLPAJLPAZHPAQHPAgDNgJAgACAMEABAYXGfDgHPBwDPBwDPBwHPBwDPHwDPvn8AywDKAcoByAPHBMcCEADHBMYFxQXGBcYFxQbHBMcDQMcCUIDHIEBQz3QAywDLAMsAywDLAMsAywDLAMsAzzAAxAHEAcQBxAHEAcQBxAHDAcMCwwLDAUDEAHDEAMUAxQDFAMUAxQDFAMUAxQDFAMcAxQDFAMUAxHAAxAHEAcQBxQDEAcQBxQvMC8cPCMIPAM8sC8wLxw8ewQDPIwLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMzgLDAsEMz3cCwwLBDM4CwwLBDMwDwwPDA8MBIMOSzwUDQHDNcAcwBTBgzkAHQATPAgjPFwEgw5LPBQVgwZLPBQVgzwUJzwcGzzIDYMGSzwUGwZDPBwUgzwYIzwgFzzIEwZDPBwHBAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzOAsMCwQzMA8MDwwPDAMIDwg8AzAPDA8MDxADCAMABwg7MA8cHxAHDAsINzwkHxAHDAsINzwEDwwfDAsIDwgDMDMMEwADEAMAAxQLDAs8ADMMHwwPDAMIDwgLMDMIFxgXDDwnPCzABwwLBBzADzwAFxgXDDwnPCQcgQDBgwHDABiAwQGDPEgcgQDBgwHDHl88kl8+KAQDEAMQBwwHDAcMBxADPYQDDAcMBwwHDAcMAxADEAMQAxADEAMQAwDBQcMOSzwUAMEBgzjAIQGBBMEBgzmAJUGFBYM8CCM8XMFBww5LPBQAwymFAIQDPA5CAcTAgxw8LMGDEYEAwIQnPJmBQQCICzwBgwWMxDwcgMFBgMcgPBDHPAgjPHGBQQCICzwBgwwPEA8IPAc8FCMkIxQ8VzxcBQDDEAjDCOUAyATDPAwPEA8IPAc8DA8QDwg8BzwMDxAPCDwHPAwPEA8IPAc8DA8QDwg8Bz8cBAc8MCsICzwIBzxEKwgLPCgDDA88BCMIEz7WgAUrPyNICAMEAwQDPIgDBAMEAwQDPEADBAMEAwQDBAMEAwQDBAMEAwQDPHwDBAMEAwQDBAM0AwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAxwDBAM8uAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMEAwQDBAMcAwQDPggsDxAPCDwHPAgLDAsIMzgPEA8IPAc8CAsMCwgzPxg4='):null,masks=garageBake?.light;
 const days=new Float32Array(p.length),night=new Float32Array(p.length);
 for(const lamp of lamps){if(lamp.zone===1&&Math.abs(lamp.x+10.627)<.035&&Math.abs(lamp.z+1.417)<.035)lamp.zone=5;else if(lamp.zone===3&&lamp.x>3.786&&lamp.x<4.482&&lamp.y>6.269&&lamp.y<7.225&&lamp.z<-3.2)lamp.zone=6}
// Each switch keeps sparse RGB contributions including the emitter. No 3D rebuild is needed.
 const groups=[
 ['tools','Workbench lights',[0,1,2]],['helmets','Helmet shelf',[3,4,5,6,7]],['jacket','Riding gear spotlight',[8]],['garageWall','Garage wall light',[9,10]],
 ['ceiling','Garage ceiling',[11,12,13,14,69,70,71,72,73,74,75,76]],['mantel','Mantel light',[15,16]],
 ['tvLight','TV spotlights',[24,25]],['floor','Floor lamp',[28,29,30]],['leftWall','Window wall light',[32,33]],['frontWall','TV wall light',[34,35]],['upper','Upper stair light',[38,39]],['lower','Lower stair light',[40,41]],
 ['globeA','Large pendant',[42]],['globeB','Low pendant',[43]],['globeC','High pendant',[44]],
 ['printA','Left picture light',[46]],['printB','Middle picture light',[47]],['printC','Right picture light',[48]],
 ['table','Desk lamp',[49,50]],['book','Bookcase light',[51]],['scannerWall','Scanner wall light',[53,54]],['robotWall','Robot wall light',[55,56]],
 ['scanner','Scanner pendant',[57]],['robotLamp','Workbench pendant',[58]],['steps','Stair treads',[61,62,63,64,65,66]],['post','Entrance light',[67,68]],
 ['tree','Starlight stems',[21,22,23]]
 ];
 const switches={},clusters=[];
 for(const [id,title,arr] of groups){
  const group=switches[id]={title,day:false,night:true,zone:lamps[arr[0]].zone,n:0,blocks:[],spots:[]};
  for(let m of arr){clusters[m]=group;let a=lamps[m];group.spots.push([a.x,a.y,a.z])}
 }
 yield;
 function cache(f,j,r,g,b){
  if(!f||r+g+b<.00032)return;
  let k=f.n++%4096*4;
  if(!k)f.blocks.push(new Float32Array(16384));
  let a=f.blocks[f.blocks.length-1];a[k]=j;a[k+1]=r;a[k+2]=g;a[k+3]=b
 }
 const floorSun=decodeFloorSun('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',count);
 const glow=[night,...Array.from({length:6},()=>new Float32Array(p.length))];
 const room=[0,0,3,3,1,2,2,2,1,1,1,3,3,1,2,1,2,2,4,1,3,1,0,4,4,2,2,1,1,1,2,3,3,3,3,1,1,1,1,1,3];
 for(let i=0;i<count;i++){
  if((i&16383)===16383)yield;
  let j=3*i,x=p[j],y=p[j+1],z=p[j+2],X=n[j],Y=n[j+1],Z=n[j+2],k=kinds[i];
  const oc=lit?garageBake.ao[i]/255:.71,ao=.090+.91*oc*(.815+.185*oc),sky=.713+.28*Y+.144*Z+.32*Math.max(0,-.62*X+.67*Y+.46*Z);
  const r=rgb[j],g=rgb[j+1],b=rgb[j+2],e=emission[i],em=Math.min(1,e),u=1-em;
  const zone=e>1?(parts[i]===39?5:parts[i]===40?6:Math.round(e)-1):0;
  const s=room[parts[i]]||0;
  const floorCode=floorSun[i],cover=floorCode?(floorCode-1)/14:0;
  const base=ao*sky*u, nightVal=parts[i]===3?.6:parts[i]===2?.29:.91;
  for(let c=0;c<3;c++){
    const self=em*rgb[j+c],ambient=rgb[j+c]*base;
    night[j+c]=ambient*[.116,.119,.15][c]+(zone?.026:nightVal)*self;
    days[j+c]=ambient*[1.428,1.388,1.331][c]+u*rgb[j+c]*(.107+.104*Math.max(0,Y+.53*Z))*ao+(zone?.353:.993)*self;
    if(floorCode)days[j+c]*=1-(parts[i]===5?.158:.186)*cover-.098*Math.max(0,1-oc/.83);
    if(zone)glow[zone][j+c]=self*1.31;
    if(s)glow[s][j+c]+=rgb[j+c]*ao*u*(.034+.067*Math.max(0,Y+Z*.45))*[1,.739,.535][c];
  }
if(zone){
    let near=null,best=zone===4?12:.473;
    for(let m=0;m<lamps.length;m++){
      const ll=lamps[m];if(!clusters[m]||ll.zone!==zone)continue;
      const dist=(x-ll.x)**2+(y-ll.y)**2+(z-ll.z)**2;
      if(dist<best){best=dist;near=clusters[m]}
    }
    if(near)cache(near,j,r*em*1.31,g*em*1.31,b*em*1.31)
  }
  if(parts[i]===10&&e>1&&x>-5.15&&x<-3.96&&y>6.32&&z>-3.92&&z<-1.8){
    let t=Math.exp(-Math.pow((y-6.799)*3.65,2));
    glow[1][j]*=1.12;glow[1][j+1]*=.513+t*.664;glow[1][j+2]*=.343+t*.743
  }
  // Cool skylight and a softer return from the lit garage apron define the
  // curved paint and brightwork even when the lamps are behind a vehicle.
  if((parts[i]===6||parts[i]===7||parts[i]===16||parts[i]===17||parts[i]===18||parts[i]===25||parts[i]===26||parts[i]===27||parts[i]===28)&&u>0){
    const front=Math.max(0,X*.23+Y*.607+Z*.761);
    const lift=(.077+.238*front)*(.325+.675*ao)*u;
    const bounce=(.061+.142*Math.max(0,-X*.31+Y*.46+Z*.8))*ao*u;
    const refl=k===5?(.064*Math.pow(front,16)+.021*Math.pow(Math.max(0,-.54*X+.75*Y+.35*Z),8))*ao:0;
    for(let c=0;c<3;c++) {
     night[j+c]+=(rgb[j+c]*lift+refl)*[.847,.92,1][c];
     glow[parts[i]===18?4:parts[i]>=27?1:2][j+c]+=rgb[j+c]*bounce*[1,.936,.829][c];
    }
  }
  if(k>=13)continue;
  // Project light from the sun through the divided fanlight and linen curtains.
  if(x<-.41&&z> -4.622&&u>0){
   const r=z+4.63,sX=x+10.66-.511*r,sY=y+.85*r-1.124;
   const smooth=(a,b,f)=>{let m=Math.max(0,Math.min(1,(f-a)/(b-a)));return m*m*(3-2*m)};
   const radius=Math.hypot(sX,Math.max(0,sY-4.106)),spread=.031+.011*r;
   let energy=smooth(2.868+spread,2.868-spread,radius)*smooth(-spread,spread,sY);
   if(sY<4.108)energy*=.425+.575*smooth(2.508,1.947,Math.abs(sX));
   const muntin=sY<4.106?Math.abs(Math.abs(sX)-1.526):Math.min(Math.abs(sX),.707*Math.abs(Math.abs(sX)-(sY-4.106)));
   energy*=.265+.735*smooth(.009,.042+spread,Math.min(muntin,Math.abs(sY-4.106)));
   const sun=energy*Math.max(0,-X*.35+Y*.737-Z*.51)*(floorCode?(1-.79*cover)*(.67+.33*smooth(.27,.81,oc)):1);
   for(let c=0;c<3;c++)days[j+c]+=rgb[j+c]*sun*[1.17,.876,.501][c]*u;
   const blue=Math.max(0,1-Math.hypot(x+10.66,z+4.648,y-3.12)/7.32);
   for(let c=0;c<3;c++)night[j+c]+=u*rgb[j+c]*blue*[.023,.061,.129][c]*Math.max(0,Y*.7-Z*.6)
  }
  if(u<.0001)continue;
  let gloss=k===5?.21:k===8?.235:k===6?.107:k===4?.069:k===2?.043:k===1?.016:k===10?.011:.005;
  for(let m=0;m<lamps.length;m++){
    let l=lamps[m],dx=l.x-x,dy=l.y-y,dz=l.z-z,dd=dx*dx+dy*dy+dz*dz;
    if(dd>=l.range*l.range)continue;
    if((l.zone===2&&(y>4.29||x<-.54))||(l.zone===3&&y<4.214)||(l.zone===1&&x>-.462))continue;
    const inv=1/Math.sqrt(.0005+dd),dot=(dx*X+dy*Y+dz*Z)*inv,ndl=Math.max(0,dot);
    const mu=-(dx*l.dx+dy*l.dy+dz*l.dz)*inv;
    let off=Math.min(1,Math.max(0,(mu-l.edge)/(l.hot-l.edge)));off=off*off*(3-2*off);
    const t=1-dd/(l.range*l.range),atten=l.power*t*t/(1+.536*dd)*u;
    const vis=lit?masks[m][i]/255:1;
    let power=atten*(.042*ao*(.435+.565*off)+off*(.065*ao+.935*vis)*ndl*(.69+.31*ao));
    let Hx=dx*inv+.346,Hy=dy*inv+.355,Hz=dz*inv+.868;
    let half=Math.max(0,(Hx*X+Hy*Y+Hz*Z)/Math.sqrt(Hx*Hx+Hy*Hy+Hz*Hz+.00002));
    let spec=gloss*atten*vis*off*Math.pow(half,k===8?92:k===5?42:18)*Math.min(1,ndl*5);
    cache(clusters[m],j,(r*power+spec)*l.c[0],(g*power+spec)*l.c[1],(b*power+spec)*l.c[2]);
    const dst=glow[l.zone];
    dst[j]+=(r*power+spec)*l.c[0];dst[j+1]+=(g*power+spec)*l.c[1];dst[j+2]+=(b*power+spec)*l.c[2];
  }
  if(gloss>=.04){
   let sh=gloss*(.37+.63*ao)*(.079+.48*Math.pow(Math.max(0,.72*Y+.65*Z+.244*X),11)+.149*Math.pow(1-Math.min(1,Math.abs(.34*X+.34*Y+.874*Z)),3));
   for(let c=0;c<3;c++){days[j+c]+=sh;night[j+c]+=sh*.18;if(s)glow[s][j+c]+=sh*.61}
  }
 }
 if(masks)masks.length=0;const seasonal=glow[4];
 for(let i=0;i<night.length;i++)night[i]+=glow[1][i]+glow[2][i]*.845+glow[3][i]+glow[5][i]+glow[6][i];
 glow.length=0;
 yield;
 const response=new Map(),halos=[],halo=(...a)=>halos.push(a);
 const bikes=[
  ['z900',7.9065,1.204,1.623,.534,7],
  ['z500',10.5305,1.191,1.952,.56,16],
  ['like',12.98325,1.516,2.165,.615,17]
 ];
 function capture(i,index,r,g,b){
   let state=response.get(i);
   if(!state)response.set(i,state=new Float32Array(12));
   state[3+index*3]+=r;state[4+index*3]+=g;state[5+index*3]+=b
 }
 function buildOptics(){
  for(let k=0;k<3;k++){
   const [id,x,y,z,a,tag]=bikes[k],dx=Math.cos(a),dz=Math.sin(a);
   const warm=id==='like',tint=warm?[1,.84,.615]:[.888,.939,1];
   const rear=new T.Box3(),vertex=new T.Vector3();
   for(const l of vehicleRanges)if(l.id===id){
    for(let v=l.start;v<l.end;v++){
     const i=v*3;
     if(l.head){
      const power=warm?.78+.52*rgb[i]:.69+.94*rgb[i];
      capture(i,k,power*tint[0],power*tint[1],power*tint[2])
     }else{
      rear.expandByPoint(vertex.fromArray(p,i));
      capture(i,k,1.45,.031,.012)
     }
     // Unpowered lenses still catch highlights in the polished housing.
     for(let c=0;c<3;c++){days[i+c]*=l.head?.34:.58;night[i+c]*=l.head?.45:.72}
    }
   }
   const tail=rear.getCenter(vertex);
   halo(id,x+.033*dx,y,z+.033*dz,.75,.56,warm?0xffe6bd:0xf5faff,.45);
   halo(id,x+.04*dx,y,z+.04*dz,.47,.249,warm?0xfff3d1:0xe4f1ff,.49);
   halo(id,tail.x,tail.y,tail.z,.44,.31,0xff290f,.262);
   for(let v=0;v<count;v++){
    const part=parts[v];if(part!==5&&part!==tag)continue;
    const i=v*3,X=p[i],Y=p[i+1],Z=p[i+2];
    if(part===5){
     if(Y<-.003||Y>.048||n[i+1]<.9)continue;
     const u=(X-x)*dx+(Z-z)*dz,lateral=(X-x)*dz-(Z-z)*dx;
     if(u<=.12||u>3.6||Math.abs(lateral)>1.86)continue;
     const q=(u-1.47)/1.073,w=.254+.232*u;
     const strength=.495*Math.exp(-q*q-(lateral/w)**2)*Math.min(1,(u-.12)*1.9);
     if(strength>.003)capture(i,k,strength*tint[0],strength*tint[1],strength*tint[2]);
    }else{
     const d=(X-x)**2+(Y-y)**2+(Z-z)**2;
     const dr=(X-tail.x)**2+(Y-tail.y)**2+(Z-tail.z)**2;
     if(d>.186&&dr>.109)continue;
     const f=Math.max(0,1-d/.186)**3*(.07+.49*rgb[i]),r=.202*Math.max(0,1-dr/.109)**3;
     capture(i,k,f*tint[0]+r,f*tint[1]+r*.038,f*tint[2]+r*.02)
    }
   }
  }
 }
 buildOptics();

 const keys=Uint32Array.from(response.keys()),values=new Float32Array(keys.length*12);
 for(let k=0;k<keys.length;k++)values.set(response.get(keys[k]),k*12);
 yield;
 return {p,n,ix,tags,kinds,rigs,portals,days,night,seasonal,switches,keys,values,halos,finish:finishes(p,kinds,parts)}
}
function complete(T){
 const next=prepare(T);let step;do step=next.next();while(!step.done);return step.value
}
function mantelKnits(T,mesh){
 const p=[],col=[],idx=[],uv=[],coat=[];
 const {sin,cos,PI}=Math,cream=0xf6e2bd,ruby=0x961f31,pine=0x224b3a,gold=0xce9650;
 const dye=new Map([cream,ruby,pine,gold,0x7e4821].map(hex=>[hex,new T.Color(hex)]));
 for(const s of [-1,1]){
  const pale=s>0,bg=pale?cream:ruby,trim=pale?ruby:cream;
  const k=pale?.96:1,X=s*(pale?1.281:1.256),Y=2.166;
  function yarn(x,y,z,tint,shade,metal=false){
   const ink=dye.get(tint),j=p.length/3,a=X-s*k*(x-.085*y),b=Y-k*(y+.033*x);
   p.push(a-5.632,b,z-4.914);
   col.push(ink.r*shade,ink.g*shade,ink.b*shade);
   uv.push((x+.1*z)/1.21,(y-.27*z)/1.21,metal?2:1,metal?.07:1.12);
   coat.push(metal?.062:0);return j
  }
  // A dot and stem for the small brass knob, plus a loop of matching yarn.
  function sweep(rows,tint,rib=0){
   const n=rib?48:32;
   for(let i=0;i<rows.length;i++){
    const [y,x,r,z,d,hue=tint,light=1]=rows[i];
    for(let j=0;j<n;j++){
     const a=2*PI*j/n,v=sin(a),u=cos(a),l=j%2?-1:1,
       shine=(.65+.33*v-.08*u*s+.05*sin(a*5+.72*i))*(1+rib*l);
     const w=yarn(x+r*u,y,z+v*(d+.018*v*rib*l),hue,shine*light,tint===gold);
     if(i){const b=j?w-1:w+n-1;idx.push(b-n,w-n,w,w,b,b-n)}
    }
   }
  }

  function seam(path,r,tint,metal=false){
   const curve=new T.CatmullRomCurve3(path.map(m=>new T.Vector3(...m)));
   const tube=new T.TubeGeometry(curve,Math.max(3,path.length*2),r,5,false);
   const a=tube.attributes.position,n=tube.attributes.normal,j=p.length/3;
   for(let i=0;i<a.count;i++)yarn(a.getX(i),a.getY(i),a.getZ(i),tint,.76+.31*n.getZ(i)-.24*n.getY(i),metal);
   for(const q of tube.index.array)idx.push(j+q)
  }
  seam([[0,0,1.112],[0,0,1.132],[0,0,1.156]],.012,gold,true);
  sweep([[-.022,0,.003,1.16,.003,gold,1.7],[-.014,0,.02,1.16,.02,gold,1.4],[.003,0,.026,1.16,.024],[.019,0,.013,1.16,.014,0x7e4821],[.022,0,.002,1.16,.002,0x7e4821]],gold);
  seam([[-.016,.119,1.139],[-.019,.019,1.141],[.001,-.015,1.141],[.023,.023,1.142],[.021,.127,1.155]],.007,bg);
  sweep([
   [.109,0,.087,1.151,.029,bg,.55],[.19,.001,.1,1.154,.04,bg,.52],
   [.213,.001,.1,1.154,.042,bg,.72],[.24,.001,.099,1.154,.042],
   [.309,.004,.099,1.154,.045],[.357,.004,.099,1.153,.042],
   [.403,.008,.101,1.153,.043],[.424,.024,.12,1.151,.041],
   [.436,.053,.143,1.15,.045],[.453,.077,.17,1.15,.047],
   [.488,.092,.18,1.151,.05],[.52,.092,.173,1.149,.044],
   [.544,.092,.151,1.149,.037,bg,.86],[.557,.085,.109,1.149,.023,bg,.69],
   [.563,.082,.028,1.149,.001,bg,.55],[.563,.081,.001,1.149,.001,bg,.51]
  ],bg);
  // Rounded toe cap and contrasting heel.
  sweep([[.438,.197,.006,1.151,.006],[.443,.208,.031,1.151,.023],
    [.458,.228,.037,1.151,.034],[.489,.231,.049,1.151,.042],
    [.515,.227,.046,1.151,.035],[.539,.214,.036,1.151,.021],
    [.548,.207,.016,1.151,.008],[.55,.203,.001,1.151,.001]],trim);
  sweep([[.426,-.074,.003,1.152,.003],[.44,-.073,.021,1.151,.026],
    [.48,-.066,.03,1.151,.034],[.511,-.053,.027,1.151,.025],[.536,-.038,.011,1.151,.01],[.538,-.035,.001,1.151,.001]],trim);
  sweep([[.111,0,.001,1.149,.001,trim,.45],[.111,0,.098,1.149,.044,trim,.84],
   [.122,0,.113,1.149,.052],[.142,0,.114,1.149,.053],
   [.169,0,.114,1.149,.054],[.173,0,.114,1.149,.054,pine],[.184,0,.114,1.149,.054,pine],
   [.187,0,.114,1.149,.054],[.199,0,.113,1.149,.051],
   [.208,0,.106,1.149,.046,trim,.9],[.209,0,.074,1.149,.03,trim,.59]],trim,.125);
  // Six embroidered branches follow the convex fabric front.
  function stitch(x,y){return [x,y,1.153+.045*Math.sqrt(Math.max(0,1-((x-.004)/.099)**2))]}
  for(let i=0;i<6;i++){
   const a=i*PI/3,x=sin(a),y=cos(a),dot=(r,u=0)=>stitch(.004+r*x+u*y,.303+r*y-u*x);
   seam([dot(0),dot(.032),dot(.059)],.0052,trim);
   seam([dot(.045,-.015),dot(.03),dot(.045,.015)],.0045,trim)
  }
 }
 const geo=new T.BufferGeometry(),color=new T.Float32BufferAttribute(col,3);
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);
 geo.setAttribute('surfaceUV',new T.Float32BufferAttribute(uv,4));
 geo.setAttribute('coat',new T.Float32BufferAttribute(coat,1));
 geo.setAttribute('color',color);geo.computeVertexNormals();
 const knits=new T.Mesh(geo,mesh.material);
 knits.userData.staticProp=true;knits.name='Mantel stockings';mesh.add(knits);
 knits.userData.tint=(day,lit)=>{
  const r=.245+.69*day+.285*lit,g=.177+.714*day+.17*lit,b=.147+.679*day+.116*lit;
  for(let i=0;i<col.length;i+=3){color.array[i]=r*col[i];color.array[i+1]=g*col[i+1];color.array[i+2]=b*col[i+2]}
  color.needsUpdate=true
 };
 return knits
}
// The speaker is authored in millimetres, then placed in studyWall's
// coordinate system. It never touches the baked house index or moving pass.
function addAura(T,scene,exposure,media){
 const set=new T.Group(),yaw=.28,s=.00168;
 set.name='Aura Studio 4';set.userData.staticProp=true;
 // On the left of the workstation, centred between the lamp foot and the stacked books.
 set.position.set(3.778,5.907,-3.704);
 set.rotation.y=yaw;set.scale.setScalar(s);scene.add(set);
 set.updateMatrixWorld(true);
 const inverse=set.matrixWorld.clone().invert(),probe=new T.Ray(),hit=new T.Vector3();
 const pick=new T.Box3(new T.Vector3(-116,0,-116),new T.Vector3(116,280,116));
 scene.userData.hitAura=ray=>set.visible&&!!probe.copy(ray).applyMatrix4(inverse).intersectBox(pick,hit);
 // Printed touch icons on a curved annulus, with the maker's plaque below.
 function typeface(){
  const page=root.document?.createElement?.('canvas'),ctx=page?.getContext?.('2d');
  if(!ctx){
   const tex=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);
   tex.needsUpdate=true;return tex
  }
  page.width=1024;page.height=256;
  ctx.fillStyle='#000';ctx.fillRect(0,0,1024,256);
  ctx.fillStyle=ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 116px Arial,sans-serif';
  ctx.fillText('harman/kardon',512,189,930);
  function path(x,p){ctx.save();ctx.translate(x,64);ctx.stroke(new Path2D(p));ctx.restore()}
  if(typeof Path2D!=='undefined'){
   path(80,'M-13 -17 A22 22 0 1 0 13 -17 M0 -24 V-2');
   path(287,'M-14 -14 L13 13 L-1 24 V-24 L13 -13 L-14 14');
   path(512,'M-16 0H16');path(728,'M-16 0H16 M0 -16V16');
   path(944,'M-11 0a11 11 0 1 0 22 0a11 11 0 1 0 -22 0 M-23 0H-18 M23 0H18 M0 -23V-18 M0 23V18 M-16 -16L-13 -13 M16 -16L13 -13 M-16 16L-13 13 M16 16L13 13')
  }
  const tex=new T.CanvasTexture(page);tex.anisotropy=2;return tex
 }
 const on={value:media.disc?1:0};
 const uniforms={day:exposure.daytime,on,taskLamp:{value:0},marks:{value:typeface()}};
 const vertexShader=`
  attribute float finish;
  varying vec3 xyz,eye,localN;
  varying float part;
  void main(){
   part=finish;xyz=position;eye=normalize(normalMatrix*normal);localN=normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
 const fragmentShader=`
  uniform sampler2D marks;
  uniform float day,on,taskLamp;
  varying vec3 xyz,eye,localN;
  varying float part;
  float band(float d,float radius,float blur){return 1.-smoothstep(radius,radius+blur,abs(d));}
  float soft(float t){return exp(-t*t);}
  void main(){
   vec3 n=normalize(eye),m=normalize(localN);
   float h=xyz.y,r=length(xyz.xz),a=atan(xyz.x,xyz.z);
   float left=max(0.,dot(n,normalize(vec3(-.65,.8,.43))));
   float edge=pow(1.-min(1.,abs(n.z)),3.);
   float shine=pow(max(0.,dot(n,normalize(vec3(-.51,.56,.79)))),16.);
   float lit=taskLamp*max(0.,dot(m,normalize(vec3(.81,.62,-.38))));
   vec3 light=vec3(.62,.555,.505)+day*vec3(.38,.445,.495)+lit*vec3(.32,.195,.087);
   float alpha=1.;
   vec3 ink=vec3(0.);
   if(part<.5){
    // Knitted black fabric. Fade the weave into its average at a distance.
    vec2 f=vec2(a*60.,h*.62);
    float fade=0.;
    #if __VERSION__ >= 300
     fade=1.-smoothstep(.16,.64,max(fwidth(f.x),fwidth(f.y)));
    #endif
    float weave=.5+.5*cos(6.2831853*f.x+1.64*sin(6.2831853*f.y));
    float thread=fade*(weave-.5)*.105;
    ink=(vec3(.095,.107,.124)+.12*left+.05*edge+.042*shine+thread)*light;
    ink*=.69+.31*smoothstep(5.,46.,h);
    vec2 label=vec2(a/.84,(h-53.)/18.);
    if(max(abs(label.x),abs(label.y))<.5){
     float letters=texture2D(marks,vec2(label.x+.5,.25+.49*label.y)).r;
     ink=mix(vec3(.17,.18,.196)+.087*left,vec3(.96,.922,.839),letters)*light;
     if(max(abs(label.x)*.98,abs(label.y))>.46)ink+=vec3(.17,.15,.12);
    }
   }else if(part<1.5){
    ink=(vec3(.064,.066,.079)+.072*left+.052*edge+.098*shine)*light;
    if(abs(a)<1.38&&abs(h-99.)<7.){
     float symbols=texture2D(marks,vec2(.5+a/2.76,.75+.49*(h-99.)/14.)).r;
     ink+=symbols*vec3(.70,.68,.65);
    }
    if(h>272.)ink+=.072*step(.42,cos(xyz.x*1.73)*cos(xyz.z*1.73));
   }else if(part<2.5){
    ink=(vec3(.205,.209,.218)+.26*left+.2*edge+.23*shine)*light;
   }else if(part<3.5){
    // Each crystal has four actual planes. Keep the amber wash steady.
    float glint=pow(max(0.,dot(n,normalize(vec3(.46,.25,.77)))),12.);
    float ridge=.5+.5*cos(23.*a+5.*m.y+1.1*sin(.13*r));
    float intensity=.45+.28*ridge+.24*left+.26*glint+.13*shine;
    vec3 top=mix(vec3(.99,.705,.415),vec3(1.,.925,.758),clamp(.67*left+.66*glint+.13,0.,1.));
    ink=top*intensity*(.772+.136*day+.236*on+.101*lit)+vec3(.088,.063,.041);
   }else if(part<4.5){
    ink=vec3(.955,.734,.453)*(.812+.127*day+.126*on+.07*lit);
   }else if(part<5.5){
    // Smoke grey shell, with broad and narrow reflected window lights.
    float fres=pow(1.-max(0.,n.z),2.);
    float stripe=band(n.x+.57-.19*n.y,.036,.043)*soft((n.y-.32)/.46);
    float line=band(n.x+.68-.19*n.y,.007,.032)*soft((n.y-.29)/.41);
    float farEdge=soft((n.x-.82+.23*n.y)*14.)*soft((n.y-.23)*2.3);
    float topLight=soft((n.y-.84)*10.)*soft((n.x+.16)*2.7);
    float windows=.65*stripe+.45*line+.55*farEdge+.57*topLight;
    ink=mix(vec3(.12,.158,.193),vec3(.82,.867,.915),min(1.,.51*fres+windows+.12*shine));
    ink+=vec3(.34,.181,.078)*soft((h-145.)/37.)*(.33+.34*on);
    // A short specular reflection of the nearby brass-trimmed lamp.
    float lampGlint=taskLamp*soft((n.x-.68)*8.)*soft((n.y-.615)*18.);
    ink*=.65+.35*day;
    ink+=vec3(1.,.78,.494)*(.119*lit+.76*lampGlint);
    alpha=min(.84,.198+.40*fres+.55*windows+.315*lampGlint);
   }else{
    alpha=.62*(1.-smoothstep(73.,165.,r));
    ink=vec3(.072,.045,.029);
   }
   gl_FragColor=vec4(pow(clamp(ink,0.,1.),vec3(2.2)),alpha);
   #include <colorspace_fragment>
  }`;
 const solid=[],normals=[],codes=[],idx=[];
 function merge(g,finish){
  const off=solid.length/3;
  const pos=g.attributes.position;solid.push(...pos.array);normals.push(...g.attributes.normal.array);
  for(let i=0;i<pos.count;i++)codes.push(finish);
  for(const i of g.index.array)idx.push(off+i);
  g.dispose()
 }
 const lathe=(p,count=64)=>new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),count);
 function shell(p,id){merge(lathe(p),id)}
 shell([[0,0],[83,0],[86,2],[86,6],[98,9]],1);
 shell([[82,5],[94,6],[101,9],[108,15],[112,22],[115,33],[116.5,51],[116.5,77],[116,86],[115,90],[111.5,91]],0);
 shell([[111,89],[114.7,90],[114.7,107],[111,108],[108,109],[0,109]],1);
 shell([[114.6,89.4],[115,90.1],[115,91.1],[114.6,91.4]],2);
 shell([[114.7,106.4],[115,107],[115,109],[112,111],[110,109]],2);
 // Relief-cut annulus. Four distinct planes per diamond, with staggered rows.
 const tau=Math.PI*2;
 const stages=[[111,109],[101,123],[87,136],[71,148],[53,157],[35,161]];
 function polar(rad,h,a){return new T.Vector3(rad*Math.sin(a),h,rad*Math.cos(a))}
 for(let j=1;j<stages.length;j++)for(let i=0;i<24;i++){
  const [R,H]=stages[j-1],[r,y]=stages[j],a=i*tau/24,d=tau/24;
  const u=a+(j%2)*d*.5,v=a+((j+1)%2)*d*.5;
  const points=[polar(R,H,u),polar(R,H,u+d),polar(r,y,v+d),polar(r,y,v)];
  const peak=polar((r+R)*.5+1.8,(y+H)*.5+5,a+d*.75);
  for(let k=0;k<4;k++){
   const p=points[k],q=points[(k+1)%4],normal=new T.Triangle(p,q,peak).getNormal(new T.Vector3());
   for(const point of [p,q,peak]){
    idx.push(solid.length/3);solid.push(...point.toArray());normals.push(...normal.toArray());codes.push(3)
   }
  }
 }
 shell([[34,156],[39,160],[35,163],[29,163],[26,161],[26,155]],4);
 shell([[28,161],[26,158],[23,155],[0,156]],1);
 shell([[23,280],[20,284],[0,284]],1);
 shell([[24,279],[25,282],[22,283.4],[20,284]],2);
 const core=new T.BufferGeometry();
 core.setAttribute('position',new T.Float32BufferAttribute(solid,3));
 core.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 core.setAttribute('finish',new T.Float32BufferAttribute(codes,1));core.setIndex(idx);
 function mount(g,code,name){
  const translucent=code>0;
  if(translucent)g.setAttribute('finish',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(code),1));
  const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:translucent,depthWrite:!translucent,side:translucent?T.FrontSide:T.DoubleSide});
  const object=new T.Mesh(g,mat);object.name=name;object.renderOrder=code===5?3:code===6?2:0;
  set.add(object)
 }
 mount(core,0,'Knitted enclosure and faceted diffuser');
 mount(lathe([[113.5,107],[114.7,110],[115.1,118],[115.1,137],[114.3,153],[112.9,170],[110,189],[106.4,204],[101.2,219],[94.3,232],[85.7,244],[75.2,255],[63.2,265],[50.3,272.8],[37.3,278],[26,281.4],[22,282.4]],80),5,'Smoked glass');
 mount(lathe([[166,.54],[0,.54]],56),6,'Soft contact');
 const show=visible=>{set.visible=visible;on.value=media.disc?1:0};
 show.light=amount=>{uniforms.taskLamp.value=amount};
 return show
}

// Marshall on the centre shelf. Keep its geometry separate from the baked
// cabinet, the scene's picking indices and the moving pass.
function addMarshall(T,scene,exposure,media){
 const unit=new T.Group(),yaw=1.108;
 unit.name='Marshall';unit.userData.staticProp=true;
 unit.position.set(-12.63+.069*Math.sin(yaw),0,.932+.069*Math.cos(yaw));
 unit.rotation.y=yaw;scene.add(unit);
 const uniforms={
  cover:{value:null},haveArt:{value:0},lit:{value:0},
  sun:{value:exposure.daytime.value},playing:{value:media.disc?1:0}
 };
 const vertexShader=`
  attribute float finish;
  varying vec3 at,eye;
  varying float part;
  void main(){
   at=position;
   eye=normalize(normalMatrix*normal);
   part=finish;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
 const fragmentShader=`
  varying vec3 at,eye;
  varying float part;
  uniform sampler2D cover;
  uniform float haveArt,sun,lit,playing;
  float grain(vec2 xy){
   vec3 h=fract(vec3(xy.xyx)*vec3(.1031,.1030,.0973));
   h+=dot(h,h.yzx+33.33);
   return fract((h.x+h.y)*h.z)-.5;
  }
  vec3 linearInk(vec3 c){
   c=clamp(c,0.,1.);
   return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
  }
  void main(){
   vec3 n=normalize(eye);
   float soft=max(0.,dot(n,normalize(vec3(-.57,.68,.46))));
   float key=pow(max(0.,dot(n,normalize(vec3(-.42,.67,.74)))),18.);
   float rim=1.-min(1.,abs(n.z));
   vec3 light=mix(vec3(.663,.584,.521),vec3(1.,.99,.973),sun)
               +vec3(.175,.131,.078)*lit;
   vec3 ink;
   if(part<.5){
    // Pebbled leather wraps the shell and the rolled edge of the baffle.
    vec2 uv=at.xy+vec2(.81,-.38)*at.z;
    float skin=.029*grain(floor(uv*336.))+.017*grain(floor(uv*139.));
    ink=(vec3(.092,.09,.096)+skin+.059*soft+.063*key+.043*rim)*light;
    ink*=.63+.37*smoothstep(.286,.443,at.y);
   }else if(part<1.5){
    // The JPEG is encoded sRGB, with row zero at the top (flipY=false).
    vec2 uv=vec2(.5+at.x/.968,.5-(at.y-.548)/.49);
    vec3 sheet=texture2D(cover,uv).rgb;
    if(haveArt<.5){
     float thread=.5+.5*sin(uv.x*702.)*sin(uv.y*362.);
     sheet=mix(vec3(.09,.082,.076),vec3(.28,.246,.205),thread);
     if(uv.y>.916&&uv.y<.947)sheet=vec3(.78,.615,.345);
    }
    float lift=.015*soft+.013*key+.012*smoothstep(.15,.84,1.-uv.y);
    ink=sheet*(light+vec3(.036,.047,.056)*(1.-sun))+lift;
    vec2 d=(uv-vec2(.95,28./486.))*vec2(.968,.49);
    ink+=vec3(.36,.138,.038)*playing*exp(-dot(d,d)*1520.);
   }else if(part<2.5){
    float glint=pow(max(0.,dot(n,normalize(vec3(.68,.35,.64)))),9.);
    float brush=.045*grain(floor(vec2(13.,1710.)*at.xz));
    ink=(vec3(.699,.508,.259)*(.75+.4*soft+.19*rim+brush)
         +vec3(1.,.89,.695)*(.48*key+.285*glint))*light;
   }else if(part<3.5){
    ink=(vec3(.051,.049,.048)+.057*soft+.023*key)*light;
   }else if(part<4.5){
    ink=mix(vec3(.227,.105,.052)*light,vec3(1.,.517,.145),playing);
    ink+=vec3(.25,.397,.36)*key+.22*playing*max(n.z,0.);
   }else{
    ink=(vec3(.75,.697,.58)*(.74+.26*soft)+.18*key)*light;
   }
   gl_FragColor=vec4(linearInk(ink),1.);
   #include <colorspace_fragment>
  }`;
 // One indexed mesh. Each profile ring describes a different radius of
 // the leather roll. The centre remains planar so the artwork stays square.
 const pos=[],norm=[],finish=[],faces=[];
 function append(geo,part){
  const start=pos.length/3;
  if(!geo.attributes.normal)geo.computeVertexNormals();
  pos.push(...geo.attributes.position.array);norm.push(...geo.attributes.normal.array);
  for(let i=0;i<geo.attributes.position.count;i++)finish.push(part);
  for(const i of geo.index.array)faces.push(start+i);
  geo.dispose()
 }
 function shape(vertices,tri,part){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(tri);
  append(g,part)
 }
 function contour(w,h,r){
  const pts=[];
  for(let j=0;j<4;j++)for(let i=0;i<=8;i++){
   const a=(j+i/8)*Math.PI/2;
   pts.push([(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(a),
             (j<2?1:-1)*(h/2-r)+r*Math.sin(a)])
  }
  return pts
 }
 function cabinet(){
  const rings=[[.943,.019],[.95,.005],[.963,0],[1.242,0],[1.257,.002],[1.267,.008],[1.272,.014]];
  const vs=[],idx=[];
  for(const [z,b] of rings){
   const edge=contour(.986-b*2,.49-b*2,.045-b),n=edge.length,base=vs.length/3;
   for(let j=0;j<n;j++){
    const [x,y]=edge[j];vs.push(x,.548+y,z);
    if(base){
     const p=base+j,q=base+(j+1)%n;
     idx.push(p-n,q-n,p,p,q-n,q)
    }
   }
  }
  shape(vs,idx,0);
  const rim=contour(.968,.49,.04033);
  shape([0,.548,1.273,...rim.flatMap(([x,y])=>[x,.548+y,1.273])],
   rim.flatMap((_,j)=>[0,j+1,1+(j+1)%rim.length]),1);
  // Short wrap around the baffle hides the recess at oblique angles.
  const walls=[];
  for(let j=0;j<rim.length;j++){
   const p=j*2,q=(p+2)%(rim.length*2);
   walls.push(p,q,p+1,p+1,q,q+1)
  }
  shape(rim.flatMap(([x,y])=>[x,.548+y,1.248,x,.548+y,1.273]),walls,0)
 }
 function dial(x,z,p,part,n=22){
  append(new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n).translate(x,0,z),part)
 }
 function detail(x,y,z,w,h,d,part,angle=0){
  append(new T.BoxGeometry(w,h,d).rotateY(angle).translate(x,y,z),part)
 }
 cabinet();
 // Rubber isolators. The front feet sit on the walnut, behind its lip.
 for(const x of [-.379,.379])for(const z of [.992,1.195]){
  dial(x,z,[[0,.2825],[.018,.2825],[.021,.285],[.022,.3],[.018,.304],[0,.304]],3,16)
 }
 // Recessed control strip, 3.5 mm input, gain and tone controls, toggle.
 detail(0,.793,1.221,.665,.002,.057,3);
 detail(0,.7943,1.221,.654,.0016,.052,2);
 for(const x of [-.307,.307])detail(x,.7954,1.221,.008,.001,.0015,3,.33);
 for(const [x,a] of [[-.093,-.76],[0,.09],[.093,.61]]){
  dial(x,1.221,[[.023,.795],[.023,.796],[.019,.798],[0,.798]],3);
  dial(x,1.221,[[.017,.797],[.019,.798],[.019,.8085],[.017,.811],[.005,.811],[0,.811]],2);
  detail(x+.009*Math.sin(a),.8115,1.221+.009*Math.cos(a),.002,.001,.014,3,a);
  for(let j=0;j<11;j++){
   const t=(j-5)*.295;
   detail(x+.024*Math.sin(t),.7955,1.221+.024*Math.cos(t),.0014,.001,j===5?.005:.003,3,t)
  }
 }
 dial(-.244,1.221,[[.011,.795],[.011,.797],[.006,.797],[.005,.795],[0,.795]],3,16);
 dial(-.18,1.221,[[.014,.795],[.014,.797],[.011,.798],[0,.798]],3,18);
 dial(-.18,1.221,[[.01,.798],[.01,.8],[.009,.802],[0,.802]],2,18);
 dial(.239,1.221,[[.013,.795],[.012,.798],[.006,.799],[0,.799]],3,12);
 append(new T.CylinderGeometry(.0038,.0027,.015,10).rotateZ(-.38).translate(.241,.804,1.221),5);
 // Small inset amber pilot at pixel (912,28) in the top right surround.
 const x=.45*.968,y=.548+(.5-28/486)*.49;
 append(new T.CylinderGeometry(.011,.012,.002,24).rotateX(Math.PI/2).translate(x,y,1.274),3);
 append(new T.TorusGeometry(.0087,.0014,6,24).translate(x,y,1.2755),2);
 append(new T.SphereGeometry(.0073,16,8).scale(1,1,.48).translate(x,y,1.275),4);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 geometry.setAttribute('finish',new T.Float32BufferAttribute(finish,1));
 geometry.setIndex(faces);
 const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader});
 const speaker=new T.Mesh(geometry,mat);speaker.name='Black leather stereo';
 unit.add(speaker);unit.updateMatrixWorld(true);
 // Limit selection to the portion proud of the recessed back lining.
 const inverse=unit.matrixWorld.clone().invert(),probe=new T.Ray(),hit=new T.Vector3();
 const pick=new T.Box3(new T.Vector3(-.493,.2825,1.1975),new T.Vector3(.493,.813,1.279));
 scene.userData.hitMarshall=ray=>unit.visible&&!!probe.copy(ray).applyMatrix4(inverse).intersectBox(pick,hit);
 scene.userData.marshallFace=tex=>{uniforms.cover.value=tex;uniforms.haveArt.value=tex?1:0};
 const show=visible=>{unit.visible=!!visible;uniforms.playing.value=media.disc?1:0};
 show.light=(day,tvLight)=>{uniforms.sun.value=day;uniforms.lit.value=tvLight};
 return show
}

// Seasonal props sit outside the indexed house. Three opaque batches share the
// room lighting, so moving a ribbon doesn't change any interaction or light-map IDs.
function addChristmas(T,scene){
 const {sin,cos,PI,sqrt,max,min,pow}=Math, tau=2*PI;
 let seed=281225;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pine=[0x214b39,0x38644b,0x335e40,0x497452,0x547956,0x29543a];
 const red=0xb5242d,velvet=0x8d1821,lip=0xe64639,gold=0xe3ae53,brass=0xaa6d2f,ivory=0xffefc6;
 const paints=new Map(),v=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0),Q=new T.Quaternion();
 const ball=new T.SphereGeometry(1,10,7),bead=new T.SphereGeometry(1,7,5),block=new T.BoxGeometry(1,1,1),stick=new T.CylinderGeometry(1,1,1,7);
 function room(name,make){
  const xyz=[],idx=[],ink=[],hands=[],halo=[],shade=[],lamps={start:Infinity};
  // Shading stays in linear light. Bright glass points have a small emissive component.
  function vertex(x,y,z,c,b=1,e=0){
   if(!paints.has(c))paints.set(c,new T.Color(c));
   const C=paints.get(c),i=xyz.length/3;
   xyz.push(x,y,z);ink.push(C.r*b,C.g*b,C.b*b,e);
   return i
  }
  function shape(g,x,y,z,sx,sy,sz,c,metal=0,em=0,q=null){
   const a=g.attributes.position.array,n=g.attributes.normal.array,k=xyz.length/3;
   for(let i=0;i<a.length;i+=3){
    v.set(n[i],n[i+1],n[i+2]);if(q)v.applyQuaternion(q);
    let lum=.52+.48*max(0,.74*v.y-.34*v.x+.58*v.z)+.12*v.y;
    if(metal)lum+=metal*(1.9*pow(max(0,.525*v.y-.21*v.x+.824*v.z),18)+.26*max(0,v.x));
    v.set(a[i]*sx,a[i+1]*sy,a[i+2]*sz);if(q)v.applyQuaternion(q);
    vertex(x+v.x,y+v.y,z+v.z,c,lum,em)
   }
   for(const j of g.index.array)idx.push(k+j)
  }
  const box=(x,y,z,w,h,d,c,e=0)=>shape(block,x,y,z,w,h,d,c,0,e);
  const orb=(x,y,z,r,c,m=0,e=0)=>shape(r>.047?ball:bead,x,y,z,r,r,r,c,m,e);
  function wire(ax,ay,az,x,y,z,r,c){
   axis.set(x-ax,y-ay,z-az);const len=axis.length();
   if(len>.00001)shape(stick,(x+ax)/2,(y+ay)/2,(z+az)/2,r,len,r,c,.16,0,Q.setFromUnitVectors(up,axis.normalize()))
  }
  const shadow=(x,y,z,w,h,a=.46,floor=false)=>shade.push([x,y,z,w,h,a,floor]);
  make({wire,orb,shape,vertex,idx,halo,shadow,shade,box,hands,xyz,ink,lamps});
  const geo=new T.BufferGeometry(),col=new T.BufferAttribute(new Float32Array(ink.length/4*3),3);
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx);geo.setAttribute('color',col);
  const obj=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  obj.name='Christmas · '+name;obj.userData.staticProp=true;scene.add(obj);
  function patches(data,isGlow){
   const pos=[],uv=[],tri=[];
   for(const [x,y,z,w,h,a,horizontal] of data){
    const k=pos.length/3;
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     pos.push(x+i*w,y+(horizontal?0:j*h),z+(horizontal?j*h:0));uv.push(i,j,a)
    }
    tri.push(k,k+1,k+2,k,k+2,k+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('falloff',new T.Float32BufferAttribute(uv,3));g.setIndex(tri);
   const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
    blending:isGlow?T.AdditiveBlending:T.NormalBlending,uniforms:{lux:{value:1},hue:{value:new T.Vector3(...(isGlow?[1,.638,.24]:[.08,.043,.018]))}},
    vertexShader:'attribute vec3 falloff;varying vec3 v;void main(){v=falloff;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 hue;uniform float lux;varying vec3 v;void main(){float a=max(0.,1.-dot(v.xy,v.xy));gl_FragColor=vec4(hue,v.z*a*a*a*lux);}'});
   const plane=new T.Mesh(g,mat);plane.renderOrder=isGlow?4:1;obj.add(plane);return mat.uniforms.lux
  }
  const stemGlow=Number.isFinite(lamps.start)?patches(halo.splice(lamps.halo),true):null;
  const glow=patches(halo,true);patches(shade,false);
  if(hands.length){
   const positions=geo.attributes.position;
   for(const h of hands)h.rest=positions.array.slice(h.start,h.end);
   let shown=-1;
   obj.userData.setDial=hour=>{
    const time=Math.floor(hour*60+1e-6)%720;
    if(time===shown)return;
    shown=time;
    for(const h of hands){
     const a=tau*time/(h.minute?60:720),c=cos(a),s=sin(a);
     for(let i=h.start,j=0;i<h.end;i+=3,j+=3){
      const dx=h.rest[j]-h.x,dy=h.rest[j+1]-h.y;
      positions.array[i]=h.x+c*dx+s*dy;
      positions.array[i+1]=h.y-s*dx+c*dy
     }
    }
    positions.needsUpdate=true
   };
   obj.userData.setDial(10+10/60)
  }
  let previous=-1,previousLit=null;
  obj.userData.tint=(sun,lit=true)=>{
   if(sun===previous&&lit===previousLit)return;previous=sun;previousLit=lit;glow.value=1-.89*sun;if(stemGlow)stemGlow.value=lit?glow.value:0;
   const r=.428+.64*sun,g=.319+.71*sun,b=.226+.745*sun;
   const a=col.array;
   for(let i=0,j=0;i<ink.length;i+=4,j+=3){
    const e=ink[i+3]*(i>=lamps.start*4?(lit?1-.55*sun:0):1-.64*sun);
    a[j]=ink[i]*r+e;a[j+1]=ink[i+1]*g+.61*e;a[j+2]=ink[i+2]*b+.226*e
   }
   col.needsUpdate=true
  };
  return obj
 }
 const study=room('Study',({wire,orb,vertex,idx,shadow,halo})=>{
  const inkBlue=0x254f83,amber=0xc59255,satin=0xf1cc85,pearl=0xfff1d0,sky=0xb1d4e6;
  // A little wall-mounted orrery: circular brass tubes projected as
  // ellipses, an enamel blue planet with a tilted ring and a golden sun.
  {
   const x=1.798,y=7.747,z=-4.505,wall=-4.796;
   function ring([cx,cy,cz],rx,ry,rz,tilt,r,n){
    const c=cos(tilt),s=sin(tilt);
    const at=a=>[cx+c*rx*cos(a)-s*ry*sin(a),cy+s*rx*cos(a)+c*ry*sin(a),cz+rz*sin(a)];
    for(let i=0;i<n;i++)wire(...at(tau*i/n),...at(tau*(i+1)/n),r,satin);
    return at
   }
   const outer=ring([x,y,z],.688,.398,.153,.56,.017,38);
   const inner=ring([x,y,z+.008],.426,.242,.103,.56,.014,26);
   for(const [u,v,d] of [[x,y,z],outer(1.53),outer(4.67),inner(3.35)]){
    wire(u,v,wall-.136,u,v,d,.017,amber);orb(u,v,d,.027,satin,.28)
   }
   shadow(x+.034,y-.067,wall+.005,.85,.677,.45);
   orb(x,y,z,.19,satin,.58,.44);
   halo.push([x,y,z+.192,.487,.487,.24,false]);
   const planet=outer(.186);
   orb(...planet,.147,inkBlue,.66);
   ring(planet,.244,.062,.214,-.335,.017,22);
   orb(...outer(2.838),.104,sky,.58);
   orb(...inner(4.558),.068,pearl,.67,.08);
   for(const [u,v,r,c] of [[x-.432,y+.394,.122,pearl],[x+.435,y-.407,.086,satin]]){
    wire(u,v,wall-.136,u,v,wall+.093,.011,amber);
    glint(u,v,wall+.093,r,c)
   }
  }
  // Each hanging star is a folded front and back with alternating gilded
  // facets. Shorter diagonal points keep its silhouette clear at house scale.
  function glint(x,y,z,r,c,n=4){
   const k=vertex(x,y,z+.25*r,c,1.42,.23);
   vertex(x,y,z-.25*r,c,.74,.032);
   for(let j=0;j<2*n;j++){
    const a=j*PI/n,d=(j%2?.234:n===8&&j%4?.565:1)*r;
    vertex(x+.84*d*sin(a),y+d*cos(a),z,c,j%2?.58:1.24,.066)
   }
   for(let j=0;j<2*n;j++){
    const a=k+2+j,b=k+2+((j+1)%(2*n));idx.push(k,a,b,k+1,b,a)
   }
   shadow(x+.021,y-.032,z< -4.78?-4.933:-4.791,r*1.21,r*1.25,.32);
   halo.push([x,y,z+.264*r,.69*r,.69*r,.19,false])
  }
  // Three sections between four brass hooks, above the picture lights.
  const top=10.022,back=-4.857;
  for(let j=0;j<4;j++){
   const x=3.245+j*1.86;
   wire(x,top,-4.943,x,top,back,.019,amber);
   orb(x,top,back,.033,amber,.36);
   wire(x,top,back,x,top-.128,back,.008,amber);
   glint(x,top-.268,back,.145,j===1||j===2?satin:sky);
   if(j===3)continue;
   let u=x,b=top;
   for(let i=1;i<=12;i++){
    const t=i/12,X=x+1.86*t,Y=top-.174*4*t*(1-t);
    wire(u,b,back,X,Y,back,.009,amber);
    if(i%2){
     const width=i===5||i===7?.035:.028;
     orb(X,Y,back+.013,width,pearl,.21,.93);
     halo.push([X,Y,back+.038,.136,.136,.27,false])
    }
    u=X;b=Y
   }
  }
  // The larger trio hangs against the oak slats, clear of the pendant,
  // the robot's full arm sweep and the bookcase.
  for(const [x,y,r,c,n] of [[11.333,8.672,.206,sky,4],[11.986,8.132,.349,satin,8],[12.445,8.889,.145,pearl,4]]){
   const z=-4.698;
   wire(x,10.127,-4.842,x,10.127,z,.019,amber);
   wire(x,10.127,z,x,y+r*.94,z,.009,amber);
   orb(x,y+r+.045,z,.032,satin,.27);
   glint(x,y,z,r,c,n)
  }
 });
 const garage=room('Garage',({wire,shape,orb,halo})=>{
  // The only dressing in the garage is the warm festoon on the helmet
  // shelf. The sockets seat in the cable just under the lip of the oak.
  const top=3.172,z=-1.369,cord=0x503727,brushed=0xb48851;
  for(let j=0;j<3;j++){
   const x=5.568+j*2.378;
   wire(x,top,-1.444,x,top,z,.022,brushed);
   orb(x,top,z,.029,brushed,.32);
   if(j===2)continue;
   let u=x,b=top;
   for(let k=1;k<=14;k++){
    const t=k/14,X=x+2.378*t,Y=top-.084*4*t*(1-t);
    wire(u,b,z,X,Y,z,.011,cord);
    if(k%2){
     shape(stick,X,Y-.024,z,.027,.058,.027,brushed,.46);
     shape(ball,X,Y-.083,z,.041,.048,.041,0xffebb5,.09,1.34);
     halo.push([X,Y-.084,z+.042,.187,.187,.365,false])
    }
    u=X;b=Y
   }
  }
 });
 // Solid brass numbers, star lights and a clock. House units are metres.
 const village=room('Living',({wire,orb,shape,vertex,idx,halo,shadow,shade,box,hands,xyz,ink,lamps})=>{
  const honey=0xe5ae54, champagne=0xf9d88a, pearl=0xffedc5, brass=0xb47a36,
   dark=0x56311e, navy=0x182f4b, blue=0x264765, wood=0x82512f;
  const turnZ=a=>Q.setFromAxisAngle(axis.set(0,0,1),a);
  const cyl=new T.CylinderGeometry(1,1,1,56),ring=new T.TorusGeometry(1,.033,8,64);
  function medal(x,y,z,r,h,c,m=.3,e=0){
   shape(cyl,x,y,z,r,h,r,c,m,e,Q.setFromAxisAngle(axis.set(1,0,0),PI/2))
  }
  function gem(x,y,z,r,c,glint=0,ratio=1,rot=0){
   let o=vertex(x,y,z+r*.32,c,1.11,glint);
   for(let j=0;j<8;j++){
    const a=rot+j*PI/4,d=j%2?.264*r:r;
    vertex(x+d*sin(a)*ratio,y+d*cos(a),z,c,[1.12,.65,1.34,.76,.83,.52,1.2,1.02][j],glint*.37);
    idx.push(o,o+1+j,o+1+(j+1)%8)
   }
  }
  // A circular midnight enamel dial over the same chimney mount.
  const X=-5.632,Y=3.508,Z=-3.948;
  shadow(X+.035,Y-.024,Z-.302,.884,.883,.54);
  medal(X,Y,Z-.137,.704,.139,dark,.52);
  medal(X,Y,Z-.065,.709,.043,brass,.74);
  medal(X,Y,Z-.039,.668,.04,champagne,.78);
  medal(X,Y,Z-.013,.624,.039,navy,.05);
  shape(ring,X,Y,Z-.015,.676,.676,.675,champagne,.88);
  medal(X,Y,Z+.011,.432,.007,honey,.53);
  medal(X,Y,Z+.016,.422,.007,blue,.03);
  for(let i=0;i<60;i++){
   const a=tau*i/60,major=i%5===0,cardinal=i%15===0;
   let r=major?.516:.572;
   if(cardinal){
    gem(X+.52*sin(a),Y+.52*cos(a),Z+.023,.078,pearl,.17,.66,-a)
   }else{
    shape(block,X+r*sin(a),Y+r*cos(a),Z+.024,major?.044:.013,major?.125:.032,.014,
      major?pearl:champagne,.52,major?.14:0,turnZ(-a))
   }
  }
  // A subtle sunray pattern under the hands, with four applied markers.
  for(let j=0;j<32;j++){
   const a=j*tau/32;
   const k=vertex(X,Y,Z+.023,blue,.68);
   vertex(X+.403*sin(a),Y+.403*cos(a),Z+.023,blue,j%2?.82:1.32);
   vertex(X+.403*sin(a+.192),Y+.403*cos(a+.192),Z+.023,blue,j%2?1.12:.97);
   idx.push(k,k+1,k+2)
  }
  for(const minute of [false,true]){
   const start=xyz.length,len=minute?.486:.337,r=minute?.018:.031,z=Z+(minute?.086:.056);
   const k=vertex(X,Y-.074,z,brass,1.1);
   vertex(X-r,Y+.066,z,pearl,1.236,.172);
   vertex(X,Y+len,z,pearl,1.12,.278);
   vertex(X+r,Y+.066,z,champagne,1.17,.122);
   vertex(X,Y+.088,z+.013,pearl,1.15,.19);
   idx.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4);
   hands.push({start,end:xyz.length,minute,x:X,y:Y})
  }
  medal(X,Y,Z+.105,.057,.028,honey,.54,.18);
  medal(X,Y,Z+.124,.023,.012,navy);

  // Joinery, shallow routed front and brass shelf stays.
  const cx=-4.259,top=8.225,cz=-4.547;
  box(cx,top-.081,cz,5.223,.162,.758,wood);
  box(cx,top-.021,cz+.004,5.265,.041,.775,0xb9804a);
  box(cx,top-.158,cz+.006,5.092,.042,.714,dark);
  box(cx,top-.099,cz+.383,5.162,.019,.017,brass,.03);
  for(let j=-5;j<=5;j++)shadow(cx+j*.438,top-.166,-4.87,1.13,.453,.34);
  for(const s of [-1,1]){
   const x=cx+s*2.115;
   box(x,top-.293,cz-.314,.119,.353,.072,dark);
   wire(x,top-.419,cz-.281,x,top-.149,cz+.267,.029,brass);
   orb(x,top-.399,cz-.264,.037,champagne,.65)
  }
  // The digits are original bezier outlines with a rounded metal bevel.
    // Companion brass figures. Each sits in the same .652 by 1 em cell.
  function extraDigit(T,s,num){
   const oval=(x,y,rx,ry)=>{
    const hole=new T.Path(),dx=.552285*rx,dy=.552285*ry;
    hole.moveTo(x+rx,y);
    hole.bezierCurveTo(x+rx,y+dy,x+dx,y+ry,x,y+ry);
    hole.bezierCurveTo(x-dx,y+ry,x-rx,y+dy,x-rx,y);
    hole.bezierCurveTo(x-rx,y-dy,x-dx,y-ry,x,y-ry);
    hole.bezierCurveTo(x+dx,y-ry,x+rx,y-dy,x+rx,y);
    hole.closePath();
    s.holes.push(hole)
   };
   if(num===1){
    s.moveTo(.098,0);s.lineTo(.098,.083);
    s.lineTo(.265,.113);s.lineTo(.265,.826);
    s.lineTo(.096,.761);s.lineTo(.066,.85);
    s.lineTo(.334,1);s.lineTo(.419,1);
    s.lineTo(.419,.113);s.lineTo(.579,.083);s.lineTo(.579,0)
   }else if(num===3){
    s.moveTo(.021,.783);
    s.bezierCurveTo(.059,.93,.17,1.006,.336,1.006);
    s.bezierCurveTo(.503,1.006,.617,.91,.617,.764);
    s.bezierCurveTo(.617,.648,.55,.567,.443,.527);
    s.bezierCurveTo(.576,.499,.648,.407,.648,.279);
    s.bezierCurveTo(.648,.106,.506,-.01,.31,-.01);
    s.bezierCurveTo(.137,-.01,.03,.054,.004,.208);
    s.lineTo(.122,.247);
    s.bezierCurveTo(.148,.149,.212,.095,.314,.095);
    s.bezierCurveTo(.428,.095,.492,.174,.492,.285);
    s.bezierCurveTo(.492,.419,.413,.468,.244,.469);
    s.lineTo(.209,.469);s.lineTo(.209,.572);
    s.bezierCurveTo(.383,.574,.464,.627,.464,.759);
    s.bezierCurveTo(.464,.851,.416,.899,.326,.899);
    s.bezierCurveTo(.231,.899,.169,.841,.133,.746)
   }else if(num===4){
    s.moveTo(.004,.335);s.lineTo(.413,1);
    s.lineTo(.544,1);s.lineTo(.544,.356);
    s.lineTo(.657,.356);s.lineTo(.657,.239);
    s.lineTo(.544,.239);s.lineTo(.544,.087);
    s.lineTo(.63,.068);s.lineTo(.63,0);
    s.lineTo(.295,0);s.lineTo(.295,.068);
    s.lineTo(.397,.087);s.lineTo(.397,.239);s.lineTo(.004,.239);
    const hole=new T.Path();
    hole.moveTo(.147,.356);hole.lineTo(.397,.356);
    hole.lineTo(.397,.766);hole.closePath();s.holes.push(hole)
   }else if(num===5){
    s.moveTo(.082,1);s.lineTo(.621,1);
    s.lineTo(.587,.863);s.lineTo(.199,.863);s.lineTo(.176,.612);
    s.bezierCurveTo(.431,.714,.646,.585,.646,.326);
    s.bezierCurveTo(.646,.119,.504,-.01,.3,-.01);
    s.bezierCurveTo(.151,-.01,.045,.061,.009,.205);
    s.lineTo(.12,.247);
    s.bezierCurveTo(.159,.147,.214,.099,.309,.099);
    s.bezierCurveTo(.421,.099,.49,.19,.49,.323);
    s.bezierCurveTo(.49,.531,.309,.59,.13,.476);
    s.lineTo(.044,.51)
   }else if(num===6||num===9){
    // Rotate the six about the optical centre of the cell for the nine.
    const point=(x,y)=>num===6?[x,y]:[.652-x,1-y];
    const curve=(a,b,c,d,e,f)=>s.bezierCurveTo(...point(a,b),...point(c,d),...point(e,f));
    s.moveTo(...point(.594,.922));
    curve(.337,.899,.198,.766,.166,.528);
    curve(.209,.587,.292,.639,.376,.639);
    curve(.54,.639,.648,.514,.648,.325);
    curve(.648,.131,.516,-.009,.326,-.009);
    curve(.123,-.009,.005,.148,.005,.415);
    curve(.005,.78,.232,.998,.579,1.009);
    oval(...point(.331,.314),.165,.215)
   }else if(num===8){
    s.moveTo(.163,.534);
    s.bezierCurveTo(.08,.569,.033,.648,.033,.757);
    s.bezierCurveTo(.033,.905,.157,1.008,.326,1.008);
    s.bezierCurveTo(.495,1.008,.619,.905,.619,.757);
    s.bezierCurveTo(.619,.648,.572,.569,.489,.534);
    s.bezierCurveTo(.591,.492,.652,.403,.652,.279);
    s.bezierCurveTo(.652,.105,.513,-.01,.326,-.01);
    s.bezierCurveTo(.139,-.01,0,.105,0,.279);
    s.bezierCurveTo(0,.403,.061,.492,.163,.534);
    oval(.326,.755,.148,.153);
    oval(.326,.285,.171,.184)
   }else throw new RangeError('Expected a numeral from 0 to 9');
   s.closePath()
  }

  function numeral(num,x,y,z,h){
   const s=new T.Shape();
   if(num===2){
    s.moveTo(.014,0);s.lineTo(.014,.096);
    s.bezierCurveTo(.053,.214,.286,.409,.394,.529);
    s.bezierCurveTo(.463,.61,.497,.688,.486,.757);
    s.bezierCurveTo(.467,.939,.205,.963,.148,.749);
    s.lineTo(.031,.776);s.bezierCurveTo(.059,.924,.166,1.003,.333,1.003);
    s.bezierCurveTo(.523,1.003,.637,.9,.637,.756);
    s.bezierCurveTo(.639,.619,.553,.519,.444,.42);
    s.lineTo(.155,.133);s.lineTo(.502,.133);s.lineTo(.585,.235);
    s.lineTo(.655,.235);s.lineTo(.61,0);s.closePath()
   }else if(num===0){
    s.absellipse(.323,.495,.328,.509,0,tau,false);
    const hole=new T.Path();hole.absellipse(.323,.495,.18,.415,0,tau,true);s.holes.push(hole)
   }else if(num===7){
    s.moveTo(.026,1);s.lineTo(.667,1);s.lineTo(.667,.918);
    s.bezierCurveTo(.507,.629,.367,.327,.338,0);
    s.lineTo(.159,0);s.bezierCurveTo(.203,.294,.363,.637,.527,.863);
    s.lineTo(.162,.863);s.lineTo(.075,.741);s.lineTo(.005,.741);s.closePath()
   }else extraDigit(T,s,num);
   const g=new T.ExtrudeGeometry(s,{curveSegments:15,steps:1,depth:.132,bevelEnabled:true,bevelThickness:.019,bevelSize:.018,bevelSegments:3});
   const pos=g.attributes.position,n=g.attributes.normal,base=xyz.length/3;
   for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getY(i),w=pos.getZ(i);
    const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
    const sheen=.68+.34*v+.265*Math.pow(cos(5.5*v-2*u),4);
    const b=.42+.39*ny-.15*nx+.52*max(nz,0)+1.68*pow(max(0,.69*ny+.66*nz-.29*nx),13);
    vertex(x+h*(u-.326),y+h*v,z+h*w,nz>.94?champagne:0xd99a43,b*sheen,nz>.91?.479+.166*v:.039);
    idx.push(base+i)
   }
   g.dispose()
  }
  // Mount each ornament from its base. Keep the actual shelf, wall shadows
  // and hanging crystals fixed as the four digits change each season.
  const digits=Array.from('2027',Number),scale=0.7;
  function mount(anchor,position,factor){
   const first=xyz.length,light=halo.length,shadowStart=shade.length;
   const X=u=>position+(u-anchor)*factor;
   const Y=v=>top+(v-top)*factor;
   const Z=w=>cz+(w-cz)*factor;
   return ()=>{
    for(let i=first;i<xyz.length;i+=3){
     xyz[i]=X(xyz[i]);xyz[i+1]=Y(xyz[i+1]);xyz[i+2]=Z(xyz[i+2])
    }
    for(const [patches,begin] of [[halo,light],[shade,shadowStart]]){
     for(let i=begin;i<patches.length;i++){
      const p=patches[i];
      p[0]=X(p[0]);p[1]=Y(p[1]);
      if(patches===halo||p[6])p[2]=Z(p[2]);
      p[3]*=factor;p[4]*=factor
     }
    }
   }
  }
  const placeYear=mount(cx,cx,scale);
  const deck=top+.093;
  box(cx,top+.032,cz+.02,3.416,.064,.478,navy);
  box(cx,top+.072,cz+.018,3.312,.021,.446,honey);
  for(let j=0;j<4;j++){
   const xx=cx+(j-1.5)*.823;
   numeral(digits[j],xx,deck+.01,cz-.036,1.035);
   shadow(xx+.06,deck+.43,-4.864,.67,.92,.33);
   shadow(xx,deck-.009,cz,.479,.25,.53,true);
   halo.push([xx,deck+.58,cz-.08,.82,1.16,.193,false])
  }

  // The silhouette is a stepped band shell, with rolled edges and a fluted brass crown.
  const arc=(a,rx,ry,z)=>[cx+rx*sin(a),deck-.01+ry*cos(a),cz+z];
  function curve(fn,n,r,c){
   let a=fn(0);for(let i=1;i<=n;i++){const b=fn(i/n);wire(...a,...b,r,c);a=b}
  }
  function face(loop,c,base,em=0){
   const k=xyz.length/3;
   for(const a of loop)vertex(...a,c,base,em);
   for(let j=1;j<loop.length-1;j++)idx.push(k,k+j,k+j+1)
  }
  const enamel=0x112848,foil=0xffce65;
  for(let i=0;i<40;i++){
   const a=PI*(i-20)/40,b=a+PI/40;
   const tooth=i%2===0?.13:.042;
   const long=1+.12*pow(cos(a),2);
   face([arc(a,1.79,1.22,-.28),arc(a,2.21+tooth,1.49*long+tooth,-.27),
     arc(b,2.21+tooth,1.49*long+tooth,-.27),arc(b,1.79,1.22,-.28)],i%2?brass:honey,i%2?.68:1.21,.084);
   wire(...arc(a,1.91,1.32,-.26),...arc(a,2.24+tooth,1.52*long+tooth,-.26),.014,pearl);
   const l=arc(a,2.226+tooth,1.522*long+tooth,-.248);
   if(i%2===0){orb(...l,.026,pearl,.24,1.58);halo.push([...l,.145,.145,.25,false])}
  }
  const panel=[[cx-1.747,deck-.049],[cx-1.747,deck+.944],[cx-1.498,deck+.944],[cx-1.498,deck+1.171]];
  for(let i=0;i<=38;i++){
   const a=(i/38-.5)*PI;
   panel.push([cx+1.498*sin(a),deck+1.17+.37*cos(a)])
  }
  panel.push([cx+1.498,deck+.944],[cx+1.747,deck+.944],[cx+1.747,deck-.049]);
  const join=i=>[panel[i][0],panel[i][1],cz-.167];
  for(let i=1;i<panel.length;i++){
   face([[cx,deck,cz-.167],join(i-1),join(i)],enamel,1.07);
   face([join(i-1),join(i),[...panel[i],cz-.228],[...panel[i-1],cz-.228]],brass,.77);
   wire(...join(i-1),...join(i),.022,champagne)
  }
  for(let i=-9;i<=9;i++){
   const a=i/10*1.32;
   const x=cx+1.48*sin(a),y=deck+1.119+.359*cos(a);
   orb(x,y,cz-.139,.021,pearl,.28,1.27);
   halo.push([x,y,cz-.11,.112,.112,.28,false])
  }
  gem(cx,deck+1.293,cz-.102,.138,champagne,.467);
  for(const s of [-1,1]){
   const ang=s*.138;
   for(let i=0;i<2;i++){
    const off=.21+i*.17;
    gem(cx+s*off,deck+1.282-i*.027,cz-.12,.061-i*.014,pearl,.394,.9,ang)
   }
  }
  placeYear();
  for(const s of [-1,1]){
   // Two strings of suspended crystals, clear of the chimney and the reading light.
   for(const [u,len,r] of [[1.72,.386,.096],[2.303,.487,.122]]){
    const x=cx+s*u,y=top-len,z=cz+.146;
    wire(x,top-.144,z,x,y+.036,z,.008,honey);
    orb(x,y+.166,z,.031,pearl,.46,.54);
    gem(x,y,z,r,pearl,.593,.745);
    halo.push([x,y,z+.05,r*1.8,r*1.97,.24,false])
   }
  }
  // Parquet of tapered sun rays behind the dial.
  for(let j=0;j<60;j++){
   const a=j*tau/60,len=j%5===0?1.007:j%2?.791:.909;
   const dialPoint=(u,r,z=Z-.087)=>[X+r*sin(u),Y+r*cos(u),z];
   face([dialPoint(a-.04,.66),dialPoint(a,len),dialPoint(a,.697,Z-.056)],champagne,1.31,.124);
   face([dialPoint(a+.04,.66),dialPoint(a,len),dialPoint(a,.697,Z-.056)],honey,.752,.038);
   if(j%5===0)orb(...dialPoint(a,len),.03,pearl,.69,.76)
  }
  // A restrained cluster tethered to the upper newel. Window highlights are painted into the foil.
  const knot=[-3.342,5.602,-2.812],ivoryFoil=0xffebc5;
  function balloon(x,y,z,r,c,twist){
   const N=40,M=26,h=r*1.226;
   for(let j=0;j<=M;j++){
    const lat=(j/M-.5)*PI,d=sin(lat),k=cos(lat)*(1+.127*d);
    for(let i=0;i<=N;i++){
     const a=tau*i/N,xx=sin(a)*cos(lat),zz=cos(a)*cos(lat);
     const shine=pow(max(0,.814*zz-.413*xx+.407*d),82);
     const refl=pow(max(0,.67*zz+.708*xx+.216*d),39);
     const l=.31+.43*(1+d)+.26*max(0,-xx)+.338*pow(1-Math.abs(zz),2)+3.53*shine+.86*refl-.178*pow(cos(4*d),4);
     const i0=vertex(x+sin(a)*r*k+d*twist,y+h*d,z+r*k*cos(a),c,l,1.2*shine+.185*refl);
     if(i&&j)idx.push(i0-1,i0-N-2,i0,i0-N-2,i0-N-1,i0)
    }
   }
   const nx=x-twist,ny=y-h;
   orb(nx,ny,z,.037,c,.48);
   curve(t=>[nx+(knot[0]-nx)*t-.062*sin(t*PI),ny+(knot[1]-ny)*t,z+(knot[2]-z)*t+.037*sin(t*PI)],10,.0076,honey);
   shadow(x+.119,y-.168,-4.86,r*1.623,r*1.99,.205)
  }
  balloon(-3.891,7.08,-3.338,.391,foil,-.127);
  balloon(-3.199,6.848,-3.435,.337,ivoryFoil,.073);
  balloon(-3.767,6.56,-2.807,.349,0x284672,-.064);
  balloon(-3.193,6.221,-3.19,.249,0xd69957,.059);
  orb(...knot,.078,honey,.88,.115);
  curve(t=>[knot[0]-.1*t+.046*sin(10*t),knot[1]-.473*t,knot[2]+.035*cos(10*t)],16,.016,honey);

  // Paired Art Deco fans made from individual fluted foil folds.
  function fan(x,y,z,r,sign){
   const n=18;
   const at=(i,h)=>{const a=sign*(-.95+i*2.26/n);
    return [x+h*sin(a),y+h*cos(a),z+(i%2?.047:-.01)]};
   for(let i=0;i<n;i++){
    let b=i%2?.57:1.18;
    const k=vertex(x,y,z,brass,b);
    vertex(...at(i,r),champagne,b,.061);vertex(...at(i+1,r),champagne,b,.061);
    idx.push(k,k+1,k+2);
    const t=vertex(x,y,z+.019,navy,1);
    vertex(...at(i,r*.76).map((v,j)=>j===2?v+.027:v),blue,b);
    vertex(...at(i+1,r*.76).map((v,j)=>j===2?v+.027:v),blue,b);
    idx.push(t,t+1,t+2)
   }
   for(let i=0;i<=n;i+=2){
    const a=sign*(-.95+i*2.26/n);
    wire(x,y,z+.061,x+r*.805*sin(a),y+r*.805*cos(a),z+.039,.0075,honey)
   }
   medal(x,y,z+.083,.07,.055,honey,.56)
  }
  for(let sign of [-1,1]){
   const x=cx+sign*2.074;
   const placeFan=mount(x,cx+sign*(1.074+scale),.5+.5*scale);
   fan(x,top+.097,cz+.039,.471,sign);
   wire(x,top+.03,cz-.041,x,top+.858,cz-.041,.013,honey);
   gem(x,top+.864,cz,.197,pearl,.48,.81);
   gem(x+.293*sign,top+.667,cz,.081,champagne,.27);
   gem(x-.205*sign,top+.643,cz,.064,champagne,.26);
   shadow(x,top+.128,cz,.526,.307,.48,true);
   halo.push([x,top+.877,cz+.022,.474,.474,.346,false]);
   placeFan();
  }

  // Two asymmetrical branches of rice lights rise from the real planter.
  const from=ink.length/4;lamps.halo=halo.length;
  function bud(x,y,z,r){
   orb(x,y,z,r,pearl,.22,1.08);
   halo.push([x,y,z+r*1.02,r*4.75,r*4.75,.28,false])
  }
  function stem(tx,ty,tz,n,r,start){
   const x0=-8.45,y0=.845,z0=-3.09;
   const at=t=>[x0+(tx-x0)*t+.057*sin(t*5.5+start), y0+(ty-y0)*t,z0+(tz-z0)*t];
   for(let i=0;i<10;i++)wire(...at(i*.1),...at(i*.1+.1),.014-.00054*i,0x966233);
   for(let j=0;j<n;j++){
    const a=tau*j/n+start,l=r*(.71+.306*(j%3!==0));
    const u=tx+sin(a)*l,v=ty+cos(a)*l,w=tz+.32*r*sin(3*a);
    wire(tx,ty,tz,u,v,w,.008,brass);
    bud(u,v,w,.021+.013*(j%2));
    if(j%3===0)bud((u+tx)*.5,(v+ty)*.5,(w+tz)*.5,.019)
   }
   gem(tx,ty,tz+.021,r*.372,champagne,.67,.98,start)
  }
  stem(-8.361,3.153,-2.964,19,.462,0);
  stem(-7.789,2.73,-2.738,13,.295,.37);
  stem(-8.794,2.526,-2.59,11,.215,.18);
  lamps.start=from
 });

 return {
  setDial:village.userData.setDial,
  show(slot,on){
   study.visible=on&&(slot==='study'||slot==='house');
   garage.visible=on&&(slot==='garage'||slot==='house');
   village.visible=on&&['house','living','hearth','cinema'].includes(slot)
  },
  light(day,lit){study.userData.tint(day);garage.userData.tint(day);village.userData.tint(day,lit)}
 }
}


function makeNoel(T,scene){
 const {sin,cos,PI,sqrt,max,min,pow}=Math, tau=2*PI;
 let seed=281225;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pine=[0x214b39,0x38644b,0x335e40,0x497452,0x547956,0x29543a];
 const red=0xb5242d,velvet=0x8d1821,lip=0xe64639,gold=0xe3ae53,brass=0xaa6d2f,ivory=0xffefc6;
 const paints=new Map(),v=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0),Q=new T.Quaternion();
 const ball=new T.SphereGeometry(1,10,7),bead=new T.SphereGeometry(1,7,5),block=new T.BoxGeometry(1,1,1),stick=new T.CylinderGeometry(1,1,1,7);
 function room(name,make){
  const xyz=[],idx=[],ink=[],hands=[],halo=[],shade=[];
  // Shading stays in linear light. Bright glass points have a small emissive component.
  function vertex(x,y,z,c,b=1,e=0){
   if(!paints.has(c))paints.set(c,new T.Color(c));
   const C=paints.get(c),i=xyz.length/3;
   xyz.push(x,y,z);ink.push(C.r*b,C.g*b,C.b*b,e);
   return i
  }
  function shape(g,x,y,z,sx,sy,sz,c,metal=0,em=0,q=null){
   const a=g.attributes.position.array,n=g.attributes.normal.array,k=xyz.length/3;
   for(let i=0;i<a.length;i+=3){
    v.set(n[i],n[i+1],n[i+2]);if(q)v.applyQuaternion(q);
    let lum=.52+.48*max(0,.74*v.y-.34*v.x+.58*v.z)+.12*v.y;
    if(metal)lum+=metal*(1.9*pow(max(0,.525*v.y-.21*v.x+.824*v.z),18)+.26*max(0,v.x));
    v.set(a[i]*sx,a[i+1]*sy,a[i+2]*sz);if(q)v.applyQuaternion(q);
    vertex(x+v.x,y+v.y,z+v.z,c,lum,em)
   }
   for(const j of g.index.array)idx.push(k+j)
  }
  const box=(x,y,z,w,h,d,c,e=0)=>shape(block,x,y,z,w,h,d,c,0,e);
  const orb=(x,y,z,r,c,m=0,e=0)=>shape(r>.047?ball:bead,x,y,z,r,r,r,c,m,e);
  function wire(ax,ay,az,x,y,z,r,c){
   axis.set(x-ax,y-ay,z-az);const len=axis.length();
   if(len>.00001)shape(stick,(x+ax)/2,(y+ay)/2,(z+az)/2,r,len,r,c,.16,0,Q.setFromUnitVectors(up,axis.normalize()))
  }
  const shadow=(x,y,z,w,h,a=.46,floor=false)=>shade.push([x,y,z,w,h,a,floor]);
  function lamp(x,y,z,r){
   orb(x,y,z,r,0xffdf98,.1,1.35);
   halo.push([x,y,z+r*.92,r*4.6,r*4.6,.39,false])
  }
  function star(x,y,z,r,lit=.25){
   const k=vertex(x,y,z+.33*r,0xffda7b,1.22,lit);
   for(let j=0;j<10;j++){
    const a=j*PI/5,d=j%2?r*.44:r;
    vertex(x+d*sin(a),y+d*cos(a),z,gold,j%2?.53:1.15,lit);
    if(j)idx.push(k,k+j,k+j+1)
   }
   idx.push(k,k+10,k+1)
  }
  // Slightly folded, tapered evergreen sprays along a woody spine.
  function sprig(x,y,z,a,len,h,c){
   const X=cos(a)*len,Y=sin(a)*len,U=-sin(a)*h,V=cos(a)*h;
   const k=vertex(x,y,z,c,.33);
   vertex(x+.46*X+U,y+.46*Y+V,z+.009,c,.84);
   vertex(x+X,y+Y,z+len*.17,c,1.31);
   vertex(x+.43*X-U,y+.43*Y-V,z+.006,c,.61);
   vertex(x+.53*X,y+.53*Y,z+h*.98,c,1.03);
   idx.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4)
  }
  function fir(x,y,z,a,r){
   for(let j=-2;j<=2;j++){
    const c=pine[Math.floor(rand()*pine.length)];
    sprig(x,y,z+.019*rand(),a+j*.508+.28*(rand()-.5),r*(.96+.35*rand()),r*(.18+.07*rand()),c)
   }
  }
  function bow(x,y,z,r){
   // Curved strips with a rolled central fold, not crossed flat planes.
   for(const s of [-1,1]){
    const strip=(steps,point)=>{
     for(let i=0;i<=steps;i++){
      const k=xyz.length/3;
      for(let j=-1;j<=1;j++){
       const [a,b,d,l]=point(i/steps,j);
       vertex(x+s*a*r,y+b*r,z+d*r,j===1?lip:red,l);
       if(i&&j> -1){const o=k+j;idx.push(o-3,o,o+1,o-3,o+1,o-2)}
      }
     }
    };
    strip(16,(u,j)=>{
     const t=PI*u;
     return [.05+.87*sin(t),.36*sin(t)+.19*sin(2*t)+(.1+.21*sin(t))*j,.15+.29*cos(t)+.044*(1-Math.abs(j)),.77+.32*cos(t)+j*.07]
    });
    strip(10,(u,j)=>[.062+.59*u+.132*sin(5*u)+(.093+.078*u)*j,-.92*u-.21*u*u+.14*u*Math.abs(j),.05+.12*sin(u*7)+.05*j,.7+.23*cos(u*7)]);
   }
   shape(ball,x,y,z+.24*r,.245*r,.203*r,.22*r,lip,.17);
   shape(ball,x,y,z+.28*r,.116*r,.222*r,.205*r,red,.25)
  }
  function garland(x0,x1,y,z,sag,loops,r,wall){
   const len=x1-x0,N=Math.ceil(len/(r*.415)),at=t=>y-sag*Math.abs(sin(PI*t*loops));
   for(let i=0;i<=N;i++){
    const t=i/N,xx=x0+t*len,b=at(t);
    const angle=Math.atan2(at(t+.002)-at(t-.002),.004*len);
    fir(xx,b,z,angle+(t*loops%1>.5?PI:0),r*(.87+rand()*.24));
    if(i%2===0)shadow(xx,b-.038,wall,r*1.95,r*1.42,.23)
   }
   const n=loops*7;
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,xx=x0+len*t,h=at(t);
    lamp(xx,h+r*(i%2===0?-.35:.27),z+r*.54,r*.248);
    if(i%7===2||i%7===4){
     const bx=xx+.093;
     orb(bx,at(t+.093/len)-r*.21,z+r*.46,r*.485,i%7===2?red:gold,.87)
    }
   }
   for(let j=0;j<=loops;j++){
    const xx=x0+len*j/loops;
    if(j===0||j===loops){
     for(let i=0;i<3;i++)orb(xx+.042*(i-1),y-.026*(i%2),z+.072,r*.39,red,.48)
    }else bow(xx,y,z+.108,r*1.78)
   }
  }
  function chalet(x,y,z){
   // The cuckoo lives in the gable, above an enamel dial and three hanging weights.
   const walnut=0x64341f,oak=0xc37a3e,black=0x21191a,cream=0xffe6b5,scarlet=0xcc3026;
   const cyl=new T.CylinderGeometry(1,1,1,32),front=(u,v,d,w,h,t,c,e=0)=>box(x+u,y+v,z+d,w,h,t,c,e);
   const dial=(u,v,d,r,h,c,m=0,e=0)=>shape(cyl,x+u,y+v,z+d,r,h,r,c,m,e,Q.setFromAxisAngle(axis.set(1,0,0),PI/2));
   shadow(x+.047,y-.04,z-.132,.97,.88,.74);
   front(0,.02,0,1.04,.632,.29,oak);
   front(0,-.305,0,1.175,.081,.389,walnut);
   front(0,-.343,.015,1.075,.03,.349,gold);
   for(let s of [-1,1]){
    const k=vertex(x-.52,y+.33,z+s*.145,walnut,1.23);
    vertex(x+.52,y+.33,z+s*.145,walnut,1.23);
    vertex(x,y+.679,z+s*.145,oak,.81);idx.push(k,k+1,k+2);
    const turn=Q.setFromAxisAngle(axis.set(0,0,1),-s*.583);
    shape(block,x+s*.326,y+.487,z,.837,.092,.513,scarlet,.18,0,turn);
    shape(block,x+s*.319,y+.426,z+.237,.798,.039,.058,cream,.07,0,turn);
    for(let i=1;i<=6;i++)shape(block,x+s*i*.098,y+.736-i*.065,z,.019,.038,.477,0xee6841,.32,0,turn);
    front(s*.469,.009,.164,.058,.587,.053,walnut);
    const wx=s*.345;
    front(wx,.054,.152,.163,.24,.047,walnut);
    front(wx,.052,.179,.119,.202,.013,0xffc065,.81);
    front(wx,.052,.191,.014,.203,.013,oak);
    front(wx,.058,.191,.129,.018,.013,oak);
    front(wx,-.112,.187,.213,.067,.093,walnut);
    for(let i=-1;i<=1;i++){
     orb(x+wx+.052*i,y-.056,z+.192,.043,0x366849);
     orb(x+wx+.052*i,y-.065+.013*i*i,z+.224,.029,i?lip:ivory,.25);
    }
    const u=x+.241*s,b=y-.699+s*.046;
    wire(u,y-.344,z,u,b,z,.011,brass);
    shape(ball,u,b-.085,z,.062,.143,.062,0xa6622c,.67);
    for(let i=-1;i<=1;i++)shape(stick,u,b-.082+.052*i,z,.068-.009*i*i,.019,.068-.009*i*i,gold,.41)
   }
   // Turned pendulum and the tiny bird on its sill.
   wire(x,y-.33,z+.116,x,y-.903,z+.116,.022,gold);
   dial(0,-.903,.118,.126,.043,brass,.68);
   dial(0,-.903,.151,.099,.026,gold,.48);
   star(x,y-.903,z+.169,.068,.08);
   dial(0,.396,.158,.106,.04,black);
   front(0,.346,.158,.212,.108,.04,black);
   front(0,.292,.213,.267,.033,.18,cream);
   shape(ball,x+.006,y+.36,z+.233,.052,.058,.087,ivory,.2);
   orb(x-.033,y+.412,z+.263,.049,cream);
   orb(x-.052,y+.424,z+.304,.012,black);
   wire(x-.048,y+.403,z+.285,x-.102,y+.394,z+.319,.021,lip);
   dial(0,-.007,.175,.258,.065,walnut);
   dial(0,-.007,.214,.236,.024,gold,.48);
   dial(0,-.007,.233,.209,.019,0xffedbf,.08,.19);
   for(let i=0;i<12;i++){
    const a=tau*i/12;
    wire(x+.184*sin(a),y-.007+.184*cos(a),z+.25,x+.153*sin(a),y-.007+.153*cos(a),z+.25,i%3?.009:.016,black)
   }
   for(const [minute,len,r] of [[false,.112,.021],[true,.161,.014]]){
    const start=xyz.length,depth=z+(minute?.284:.264);
    wire(x,y-.035,depth,x,y-.007+len,depth,r,black);
    hands.push({x,y:y-.007,start,end:xyz.length,minute})
   }
   orb(x,y-.007,z+.302,.032,scarlet,.56);
   cyl.dispose()
  }
  function nutcracker(x,y,z,h){
   // Turned wood, with a lacquered red coat, brass parade buttons and a crown.
   const black=0x1c1921,coat=0xe02b24,skin=0xffc295;
   const peg=(u,b,d,r,len,c,m=0)=>shape(stick,x+u*h,y+b*h,z+d*h,r*h,len*h,r*h,c,m);
   const knob=(u,b,d,r,c,m=0)=>orb(x+u*h,y+b*h,z+d*h,r*h,c,m);
   shadow(x,y+.003,z,h*.24,h*.212,.53,true);
   peg(0,.032,0,.199,.064,0xac2223);
   peg(0,.055,0,.205,.023,gold,.43);
   peg(0,.441,0,.141,.267,coat,.15);
   peg(0,.384,0,.15,.061,black);
   box(x,y+.382*h,z+.145*h,h*.085,h*.061,h*.026,gold);
   peg(0,.698,0,.139,.232,skin);
   peg(0,.801,0,.15,.043,black);
   peg(0,.865,0,.157,.1,coat,.15);
   peg(0,.916,0,.167,.042,gold,.5);
   for(let i=0;i<8;i++){
    const a=i*PI/4;
    peg(.144*cos(a),.953,.144*sin(a),.026,.062,gold,.36);
    knob(.144*cos(a),.986,.144*sin(a),.028,gold,.6)
   }
   star(x,y+.859*h,z+.156*h,.059*h,.27);
   for(let s of [-1,1]){
    peg(.079*s,.199,0,.059,.267,0x173458);
    peg(.079*s,.135,0,.067,.151,black);
    peg(.079*s,.205,0,.07,.028,gold,.35);
    shape(bead,x+.079*s*h,y+.094*h,z+.04*h,h*.065,h*.053,h*.114,black,.25);
    peg(.183*s,.472,0,.055,.213,coat);
    peg(.183*s,.551,0,.069,.071,gold,.42);
    peg(.183*s,.392,0,.057,.041,black);
    knob(.183*s,.336,0,.05,skin);
    for(let i=0;i<3;i++)knob(.071*s,.439+i*.053,.122,.017,gold,.33);
    for(let i=0;i<3;i++)knob(.134*s,.733-.056*i,.01,.05,ivory);
    knob(.058*s,.724,.12,.021,black);
    knob(.089*s,.674,.109,.023,lip);
    shape(bead,x+.05*s*h,y+.649*h,z+.14*h,.064*h,.025*h,.023*h,black,0,0,Q.setFromAxisAngle(axis.set(0,0,1),s*.217))
   }
   knob(0,.684,.149,.032,skin);
   shape(bead,x,y+.577*h,z+.138*h,.065*h,.069*h,.039*h,ivory);
   peg(.245,.337,.049,.017,.565,brass,.42);
   knob(.245,.655,.049,.058,gold,.7)
  }

  function train(x,y,z){
   // Turned beech, painted tin and little brass pins. The three cars share the shelf plane.
   const firGreen=0x24664b,cranberry=0xcd3028,beech=0xe2a964,iron=0x252530;
   const round=new T.CylinderGeometry(1,1,1,12);
   const slab=(u,h,w,b,d,c)=>box(x+u,y+h,z,w,b,d,c);
   const disc=(u,h,t,r,depth,c,metal=0)=>shape(round,x+u,y+h,z+t,r,depth,r,c,metal,0,Q.setFromAxisAngle(axis.set(1,0,0),PI/2));
   const barrel=(u,w,r,c,m=0)=>shape(round,x+u,y+.309,z,r,w,r,c,m,0,Q.setFromAxisAngle(axis.set(0,0,1),PI/2));
   const frame=(u,w,axles)=>{
    shadow(x+u,y+.004,z,w*.75,.277,.62,true);
    slab(u,.125,w,.068,.299,beech);
    slab(u,.165,w+.02,.03,.353,cranberry);
    for(const [a,r] of axles)for(const s of [-1,1]){
     disc(a,r,s*.174,r,.046,iron);
     disc(a,r,s*.199,.709*r,.012,cranberry);
     disc(a,r,s*.21,.337*r,.017,gold,.55)
    }
   };
   frame(.482,.89,[[.153,.082],[.41,.117],[.706,.117]]);
   frame(1.36,.634,[[1.164,.086],[1.554,.086]]);
   frame(2.12,.628,[[1.934,.086],[2.307,.086]]);
   for(const u of [.986,1.742])slab(u,.112,.179,.032,.056,brass);
   for(const side of [-1,1]){
    const t=z+side*.221;
    wire(x+.41,y+.089,t,x+.706,y+.089,t,.015,beech)
   }
   // Locomotive with banded boiler, flared funnel and open cab.
   barrel(.36,.505,.135,firGreen);
   for(const u of [.16,.344,.534])barrel(u,.028,.14,gold,.31);
   barrel(.11,.056,.142,iron);
   barrel(.077,.018,.098,brass,.31);
   lamp(x+.051,y+.309,z,.041);
   shape(stick,x+.215,y+.495,z,.053,.133,.053,iron);
   shape(stick,x+.215,y+.449,z,.075,.031,.075,brass,.35);
   shape(stick,x+.215,y+.555,z,.087,.076,.087,iron);
   shape(stick,x+.215,y+.585,z,.092,.028,.092,gold,.42);
   shape(bead,x+.428,y+.445,z,.066,.076,.066,gold,.43);
   slab(.753,.257,.319,.155,.309,cranberry);
   slab(.753,.337,.332,.031,.337,beech);
   for(const s of [-1,1]){
    slab(.753+s*.136,.45,.048,.202,.303,cranberry);
    star(x+.753,y+.269,z+s*.159,.06,.13)
   }
   slab(.753,.542,.38,.027,.373,beech);
   slab(.753,.577,.406,.052,.405,firGreen);
   // Parcel wagon with a low green rail and contrasting ribbons.
   slab(1.36,.221,.626,.082,.32,firGreen);
   slab(1.36,.269,.644,.024,.342,beech);
   gift(x+1.157,y+.281,z,.167,.128,.181,ivory,red);
   gift(x+1.356,y+.281,z,.194,.233,.236,cranberry,gold);
   gift(x+1.559,y+.281,z,.173,.168,.19,firGreen,ivory);
   // Coach with recessed glowing windows and a gently barrelled roof.
   slab(2.12,.324,.572,.288,.305,cranberry);
   slab(2.12,.293,.578,.024,.32,gold);
   for(const a of [1.952,2.12,2.288]){
    slab(a,.381,.141,.132,.314,beech);
    box(x+a,y+.381,z,.102,.098,.318,0xffb257,.79)
   }
   slab(2.12,.47,.612,.026,.348,beech);
   shape(round,x+2.12,y+.488,z,.041,.648,.201,firGreen,.13,0,Q.setFromAxisAngle(axis.set(0,0,1),PI/2));
   round.dispose()
  }

  function tree(x,y,z,h){
   shadow(x,y+.004,z,h*.39,h*.247,.54,true);
   shape(stick,x,y+h*.101,z,.12*h,.204*h,.12*h,brass,.47);
   shape(stick,x,y+h*.167,z,.137*h,.04*h,.137*h,gold,.46);
   for(let i=0;i<5;i++){
    const r=(.324-.052*i)*h,base=y+h*(.183+i*.124),k=xyz.length/3;
    vertex(x,base+h*.323,z,pine[3],1.18);
    vertex(x,base+.029*h,z,0x123629,.49);
    for(let j=0;j<28;j++){
     const a=tau*j/28+i*.718,rad=(j%2?.793:1)*r;
     vertex(x+rad*cos(a),base+(j%2?.077:0)*h,z+rad*sin(a),pine[(j+2*i)%6],.65+.36*sin(a));
     const p=k+j+2,n=k+2+(j+1)%28;idx.push(k,p,n,k+1,n,p)
    }
    if(i<4)for(let j=0;j<5;j++){
     const a=(j+.38+.16*(i%2))*PI/5,X=x+r*.86*cos(a),Y=base+.051*h,Z=z+r*.86*sin(a);
     if((j+i)%3===0)lamp(X,Y,Z,h*.029);else orb(X,Y,Z,h*.041,(i+j)%2?red:gold,.7)
    }
   }
   star(x,y+.912*h,z,.109*h,.52)
  }
  function gift(x,y,z,w,h,d,wrap,band){
   shadow(x,y+.004,z,.86*w,.93*d,.53,true);
   box(x,y+h*.47,z,w,.94*h,d,wrap);
   box(x,y+.931*h,z,1.044*w,.138*h,1.04*d,wrap);
   box(x,y+.5*h,z,.156*w,h*1.014,d*1.061,band);
   box(x,y+.5*h,z,1.05*w,h*1.024,d*.16,band);
   for(let s of [-1,1]){
    const turn=Q.setFromAxisAngle(axis.set(0,0,1),s*.48);
    shape(bead,x+s*w*.114,y+h+w*.061,z,w*.16,w*.051,w*.098,band,.45,0,turn)
   }
   orb(x,y+h+.024,z,w*.063,band,.56)
  }
  function cabin(x,y,z,w,h,d,paint,roof){
   shadow(x,y+.005,z,w*.82,d*.96,.42,true);
   box(x,y+.31*h,z,w,h*.62,d,paint);
   const front=z+d*.5;
   for(let s of [-1,1]){
    const k=vertex(x-w*.5,y+h*.61,z+s*d*.5,paint,.93);
    vertex(x+w*.5,y+h*.61,z+s*d*.5,paint,.93);vertex(x,y+h,z+s*d*.5,paint,.75);idx.push(k,k+1,k+2);
    const angle=Math.atan2(.38*h,w*.5);
    shape(block,x+s*.25*w,y+h*.81,z,.59*w/cos(angle),.045,1.176*d,roof,.12,0,Q.setFromAxisAngle(axis.set(0,0,1),-s*angle))
   }
   box(x+.255*w,y+h*.854,z-.054,w*.117,h*.285,d*.186,0x935b44);
   box(x,y+h*.195,front+.006,w*.175,.39*h,.018,0x643927);
   for(let a of [-1,1]){
    const u=x+.282*w*a;
    box(u,y+.336*h,front+.005,.193*w,.23*h,.009,0xffc16a,1.24);
    box(u,y+.336*h,front+.012,.017*w,.26*h,.007,brass);
    box(u,y+.336*h,front+.012,.2*w,.014*h,.007,brass)
   }
   orb(x,y+.702*h,front,.063*w,0xffcb62,.1,1.1);
   halo.push([x,y+.41*h,front+.016,w*.79,h*.64,.18,false])
  }
  make({garland,chalet,nutcracker,train,star,wire,tree,gift,cabin,box,shadow,halo,orb});
  const geo=new T.BufferGeometry(),col=new T.BufferAttribute(new Float32Array(ink.length/4*3),3);
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx);geo.setAttribute('color',col);
  const obj=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  obj.name='Noel · '+name;obj.userData.staticProp=true;scene.add(obj);
  function patches(data,isGlow){
   const pos=[],uv=[],tri=[];
   for(const [x,y,z,w,h,a,horizontal] of data){
    const k=pos.length/3;
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     pos.push(x+i*w,y+(horizontal?0:j*h),z+(horizontal?j*h:0));uv.push(i,j,a)
    }
    tri.push(k,k+1,k+2,k,k+2,k+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('falloff',new T.Float32BufferAttribute(uv,3));g.setIndex(tri);
   const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
    blending:isGlow?T.AdditiveBlending:T.NormalBlending,uniforms:{lux:{value:1},hue:{value:new T.Vector3(...(isGlow?[1,.638,.24]:[.08,.043,.018]))}},
    vertexShader:'attribute vec3 falloff;varying vec3 v;void main(){v=falloff;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 hue;uniform float lux;varying vec3 v;void main(){float a=max(0.,1.-dot(v.xy,v.xy));gl_FragColor=vec4(hue,v.z*a*a*a*lux);}'});
   const plane=new T.Mesh(g,mat);plane.renderOrder=isGlow?4:1;obj.add(plane);return mat.uniforms.lux
  }
  const glow=patches(halo,true);patches(shade,false);
  if(hands.length){
   const positions=geo.attributes.position;
   for(const h of hands)h.rest=positions.array.slice(h.start,h.end);
   let shown=-1;
   obj.userData.setDial=hour=>{
    const time=Math.floor(hour*60+1e-6)%720;
    if(time===shown)return;
    shown=time;
    for(const h of hands){
     const a=tau*time/(h.minute?60:720),c=cos(a),s=sin(a);
     for(let i=h.start,j=0;i<h.end;i+=3,j+=3){
      const dx=h.rest[j]-h.x,dy=h.rest[j+1]-h.y;
      positions.array[i]=h.x+c*dx+s*dy;
      positions.array[i+1]=h.y-s*dx+c*dy
     }
    }
    positions.needsUpdate=true
   };
   obj.userData.setDial(10+10/60)
  }
  let previous=-1;
  obj.userData.tint=(sun)=>{
   if(sun===previous)return;previous=sun;glow.value=1-.89*sun;
   const r=.428+.64*sun,g=.319+.71*sun,b=.226+.745*sun;
   const a=col.array;
   for(let i=0,j=0;i<ink.length;i+=4,j+=3){
    const e=ink[i+3]*(1-.64*sun);
    a[j]=ink[i]*r+e;a[j+1]=ink[i+1]*g+.61*e;a[j+2]=ink[i+2]*b+.226*e
   }
   col.needsUpdate=true
  };
  return obj
 }
 const study=room('Study',({garland,chalet,nutcracker,gift,star,wire})=>{
  // Keep a clear strip above all three picture lamp stems.
  garland(3.14,8.935,9.998,-4.803,.213,3,.121,-4.933);
  chalet(1.808,7.715,-4.626);
  nutcracker(9.491,9.1585,-4.515,.778);
  gift(10.209,7.755,-4.453,.228,.18,.203,red,gold);
  // A cluster of folded brass stars at different heights behind the robot bench.
  for(const [x,y,r] of [[11.389,8.554,.162],[11.933,8.165,.247],[12.366,8.832,.113]]){
   wire(x,10.11,-4.735,x,y+r*.85,-4.735,.008,brass);star(x,y,-4.735,r,.36)
  }
 });
 const garage=room('Garage',({garland})=>{
  garland(5.548,10.343,3.192,-1.372,.073,2,.101,-1.412);
 });
 // The village fits the high plaster bay between the two oak posts. Build it
 // around the top of one ledge so every wheel and doorstep sits on the same plane.
 const village=room('Living',({cabin,tree,train,box,shadow,wire,halo,orb})=>{
  const walnut=0x84502d,edge=0xb07b4b;
  box(0,-.058,0,4.76,.116,.679,walnut);
  box(0,-.015,.009,4.81,.033,.694,edge);
  box(0,-.112,.018,4.676,.026,.602,0x633b24);
  for(let i=-5;i<=5;i++)shadow(i*.398,-.138,-.324,1.028,.47,.36);
  for(const s of [-1,1]){
   const x=s*1.905;
   box(x,-.249,-.293,.112,.326,.064,0x603623);
   wire(x,-.39,-.242,x,-.125,.223,.025,brass);
   orb(x,-.382,-.254,.037,gold,.34)
  }
  train(-2.303,0,.024);
  cabin(.646,0,-.02,.527,.675,.428,0xefd6a4,0xa92921);
  cabin(1.236,0,-.052,.428,.514,.379,0xd48354,0x295743);
  tree(1.789,0,-.052,.87);
  tree(2.154,0,.116,.443);
  for(const x of [-1.914,-.194,.63,1.211,1.838])
   halo.push([x,.273,-.319,.866,.849,.19,false])
 });
 village.scale.setScalar(1.134);
 village.position.set(-4.262,8.547,-4.551);
 return {
  setDial:study.userData.setDial,
  show(slot,on){
   study.visible=on&&(slot==='study'||slot==='house');
   garage.visible=on&&(slot==='garage'||slot==='house');
   village.visible=on&&['house','living','hearth','cinema'].includes(slot)
  },
  light(day){study.userData.tint(day);garage.userData.tint(day);village.userData.tint(day)}
 }
}


function assemble(T,data,defer){
 const {p,n,ix,tags,kinds,rigs,portals,days,night,seasonal,switches,keys,values,halos,finish}=data;
 const scene=new T.Scene(),count=p.length/3,geo=new T.BufferGeometry(),offset=new Float32Array(p.length);
 scene.userData.fixtures=switches;
 const colors=new Float32Array(p.length), B=new T.BufferAttribute(colors,3);
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setAttribute('normal',new T.BufferAttribute(n,3));
 geo.setAttribute('color',B);geo.setIndex(new T.BufferAttribute(ix,1));
 const mesh=new T.Mesh(geo,surface(T,geo,finish));
 mesh.userData.parts=tags;scene.add(mesh);
 const firSpots=switches.tree.spots,stemSpots=[[-8.361,3.153,-2.964]];
 let winter=null,stockings=null;
 switches.tree.spots=stemSpots;
 scene.userData.noel=false;
 scene.userData.setChristmas=on=>{
  if(on===scene.userData.noel)return;
  if(on&&!winter){
   winter=makeNoel(T,scene);stockings=mantelKnits(T,mesh)
  }
  switches.tree.spots=on?firSpots:stemSpots;
  switches.tree.title=on?'Christmas tree':'Starlight stems';
  scene.userData.noel=on
 };
 const christmas=addChristmas(T,scene);
 scene.userData.setDial=h=>{christmas.setDial(h);if(winter)winter.setDial(h)};
 scene.userData.sydneySky=(a,b,t)=>mesh.material.userData.exposure.solarFrame.value.set(a,b,t);
 scene.userData.light=(day=0,living=1-day,garage=1-day,research=1-day,court=garage,floorOn=1,deskOn=1)=>{
  mesh.material.userData.exposure.daytime.value=day;
  const f=1-day,adj=1,L=living*adj,G=garage*adj,R=research*adj,Yard=court*adj;
offset.fill(0);
  for(const [id,f] of Object.entries(switches)){
   const factor=[0,L,G*.845,R,Yard,L*floorOn,R*deskOn][f.zone];
   const d=(f.night?factor:0)+(f.day&&(id!=='tree'||scene.userData.festive)?.91*day:0)-factor;
   if(!d)continue;
   for(let b=0;b<f.blocks.length;b++){
    const a=f.blocks[b],end=Math.min(4096,f.n-b*4096)*4;
    for(let k=0;k<end;k+=4){const j=a[k];offset[j]+=a[k+1]*d;offset[j+1]+=a[k+2]*d;offset[j+2]+=a[k+3]*d}
   }
  }
  
  for(let i=0;i<colors.length;i++){
   let c=offset[i]+days[i]*day+night[i]*f+seasonal[i]*Yard;
   colors[i]=c<0?0:c>.675?.675+.325*(1-Math.exp(-3.08*(c-.675))):c
  }
  bikeDay=day;paintVehicles(true);
  aura.light((switches.table.night?R*deskOn:0)+(switches.table.day?.91*day:0));
  const shelfLight=(switches.tvLight.night?L:0)+(switches.tvLight.day?.91*day:0);
  mesh.material.userData.exposure.shelfLight.value=shelfLight;
  marshall.light(day,shelfLight);
  if(scene.userData.noel){winter.light(day);stockings.userData.tint(day,(switches.mantel.night?L:0)+(switches.mantel.day?.91*day:0))}else christmas.light(day,day>.5?switches.tree.day:switches.tree.night);

 };
 // Keep the original triangle order and matching picking IDs in each cutaway.
 const full=geo.index, cuts=new Map();
 const media=scene.userData.media=makeDetails(T,scene,mesh,tags,full.array);
 // Low beams use a broad reflected patch on the tiled floor. Only the original
 // optics and their immediate neighbours participate, with no extra shadow maps.
 const aura=addAura(T,scene,mesh.material.userData.exposure,media);
 const marshall=addMarshall(T,scene,mesh.material.userData.exposure,media);
 const bikeState=media.vehicleLights={z900:false,z500:false,like:false};
 const response=new Map(),flares=[];
 for(let k=0;k<keys.length;k++)response.set(keys[k],values.subarray(12*k,12*k+12));
 let bikeDay=0,bikeView=true;
 const haloPixels=new Uint8Array(64*64*4);
 for(let i=0;i<4096;i++){
  const d=((i%64-31.5)**2+(Math.floor(i/64)-31.5)**2)/1024;
  const v=Math.round(255*Math.max(0,Math.exp(-4.6*d)-.011));
  haloPixels.set([255,255,255,v],i*4)
 }
 const haloMap=new T.DataTexture(haloPixels,64,64);
 haloMap.magFilter=haloMap.minFilter=T.LinearFilter;haloMap.needsUpdate=true;
 function halo(id,x,y,z,w,h,tint,intensity){
   const glow=new T.Sprite(new T.SpriteMaterial({map:haloMap,color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   glow.position.set(x,y,z);glow.scale.set(w,h,1);glow.visible=false;
   glow.userData.vehicleGlow=true;scene.add(glow);flares.push({id,glow,intensity})
 }
 for(const args of halos)halo(...args);
 function refreshFlares(){
  for(const {id,glow,intensity} of flares){
    glow.visible=bikeView&&bikeState[id];
    glow.material.opacity=intensity*(1-.52*bikeDay)
  }
 }
 function paintVehicles(reset){
  const [a,b,c]=[+bikeState.z900,+bikeState.z500,+bikeState.like];
  for(const [i,s] of response){
   for(let j=0;j<3;j++){
    if(reset)s[j]=colors[i+j];
    colors[i+j]=Math.min(1,s[j]+s[3+j]*a+s[6+j]*b+s[9+j]*c)
   }
  }
  refreshFlares();B.needsUpdate=true
 }
 media.toggleVehicle=id=>{
  if(!Object.prototype.hasOwnProperty.call(bikeState,id))return false;
  bikeState[id]=!bikeState[id];paintVehicles(false);return bikeState[id]
 };
 
 let shown='';const sides=new Uint8Array(tags.length);
 for(const [side,a,b] of portals)sides.fill(side,a,b);
 scene.userData.focus=(view,holiday=true,azimuth=tours[view]?.[3]||0)=>{
  const side=azimuth>5?2:azimuth<-5?1:0;
  const noel=holiday&&scene.userData.noel;
  scene.userData.festive=holiday;media.focus(view,side);
  if(stockings)stockings.visible=noel&&['house','living','hearth','fireside','reading','chairs','cinema','zeno'].includes(view);
  mesh.material.userData.exposure.newYearSky.value.x=holiday&&!noel?1:0;
  const slot=({prints:'study',ct:'study',kit:'garage',chairs:'living',reading:'hearth',fireside:'hearth',cinema:'cinema',desk:'study',umi:'study',race:'garage',bikes:'garage',zeno:'living'})[view]||view;
  const key=slot+(slot==='study'?(side===2?2:0):slot==='records'?0:side)+((slot==='study'||slot==='garage'||slot==='records'||holiday)?'+':'-')+(noel?'c':'');
  christmas.show(slot,holiday&&!noel);if(winter)winter.show(slot,noel);
  aura(slot==='study'||slot==='house');
  marshall(slot==='cinema'||(side!==1&&(slot==='house'||slot==='living')));
  if(shown===key)return;
  bikeView=slot==="garage"||slot==="house";refreshFlares();
  shown=key;
  let cut=cuts.get(key);
  if(cut){cuts.delete(key);cuts.set(key,cut)}
  if(!cut){
   const keep=slot==='records'?[8,13,41]:slot==='cinema'?[8,41,9,10,13,27,28,29,35,36,37]:slot==='garage'?[5,25,26,6,7,16,17,14]:slot==='study'?[11,1,2,3,12,20,33,40,42,43,44]:slot==='hearth'?[8,9,10,13,21,35,36,37,39]:slot==='living'?[8,9,10,13,15,41,19,21,27,28,29,35,36,37,38,39]:null;
   const selected=keep&&new Set(keep),show=(t,i)=>!(sides[i]&side)&&!(side===1&&[27,28,29].includes(t)&&slot!=='cinema')&&(!selected||selected.has(t))&&(noel?t!==37:(t!==36&&!(holiday&&t===37&&p[3*full.array[3*i]]>-6.6)));
   let len=0;
   for(let i=0;i<tags.length;i++)if(show(tags[i],i))len++;
   const faces=new Uint32Array(len*3),partIds=new Uint8Array(len);
   let cursor=0;
   for(let i=0;i<tags.length;i++){
    let t=tags[i],j=i*3;
    if(!show(t,i))continue;
    const q=cursor*3;
    faces[q]=full.array[j];faces[q+1]=full.array[j+1];faces[q+2]=full.array[j+2];partIds[cursor++]=t
   }
   cut={index:new T.BufferAttribute(faces,1),parts:partIds};
   cuts.set(key,cut);
   if(cuts.size>3){
     const oldest=cuts.keys().next().value,prior=cuts.get(oldest);
     pieces.delete(prior.index);ranges.delete(prior.index);cuts.delete(oldest)
   }
  }
  geo.setIndex(cut.index);mesh.userData.parts=cut.parts
 };
 // Compact, cached bounds for chunks of adjacent triangles. Ray hits retain the original face IDs.
// Bind coordinates are immutable. Move just the moving ranges and keep the same
 // points in the raycaster, depth pass, and visible surface.
 const tracked=new Uint8Array(count);
  // The animated harbour is re-drawn against the retained room depth.
  for(let i=0;i<count;i++)if(kinds[i]===13)tracked[i]=1;
 const pos=geo.attributes.position,norm=geo.attributes.normal;
 for(let r of rigs){
   tracked.fill(1,r.a/3,r.b/3);
   r.orig=pos.array.slice(r.a,r.b);r.ori=norm.array.slice(r.a,r.b);
 }
 const vec=new T.Vector3();
 scene.userData.pose=(t,dance=1,pick=.44)=>{
   pos.clearUpdateRanges();norm.clearUpdateRanges();
   for(let r of rigs){
    if(r.id==='umi'&&!media.umi||r.id==='zeno'&&!media.zeno||r.id==='bed'&&!media.scanner&&!media.ended||r.id==='vinyl'&&!media.recordView)continue;
    const m=r.id==='bed'?new T.Matrix4().makeTranslation(0,0,-media.travel):
        r.id==='vinyl'?new T.Matrix4().makeTranslation(-.124,0,0).multiply(new T.Matrix4().makeRotationY(media.spin)).multiply(new T.Matrix4().makeTranslation(.124,0,0)):
        r.id==='umi'?umiPose(T,r.seq,media.armClock??(t-(media.armShift||0)),pick):zenoPose(T,r.seq,t,dance,media.zenoStart,media.looking);
    if(typeof m==='function'){
     for(let at=r.a;at<r.b;at+=3){
      vec.fromArray(r.orig,at-r.a).applyMatrix4(r.inv);
      const local=m(vec.x,vec.y,vec.z);
      vec.fromArray(local).applyMatrix4(r.frame).toArray(pos.array,at)
     }
    }else{
     const transform=r.frame.clone().multiply(m).multiply(r.inv);
     for(let at=r.a;at<r.b;at+=3){
      vec.fromArray(r.orig,at-r.a).applyMatrix4(transform).toArray(pos.array,at);
      vec.fromArray(r.ori,at-r.a).transformDirection(transform).toArray(norm.array,at)
     }
    }
    for(let attr of [pos,norm])attr.addUpdateRange(r.a,r.b-r.a);
   }
   pos.needsUpdate=norm.needsUpdate=true;
 };
 const pieces=new WeakMap();
 const moving=new T.BufferGeometry();
 for(const key in geo.attributes)moving.setAttribute(key,geo.attributes[key]);
 const limbs=new T.Mesh(moving,mesh.material);limbs.frustumCulled=false;
 media.pass.add(limbs);media.limbs=limbs;
 scene.userData.separate=()=>{
   const key=geo.index;let piecesForView=pieces.get(key);
   if(!piecesForView){
    const list=key.array;let n=0;
    for(let i=0;i<list.length;i+=3)if(tracked[list[i]])n+=3;
    const a=new Uint32Array(list.length-n),b=new Uint32Array(n);let ia=0,ib=0;
    for(let i=0;i<list.length;i+=3){
     if(tracked[list[i]]){b[ib++]=list[i];b[ib++]=list[i+1];b[ib++]=list[i+2]}
     else{a[ia++]=list[i];a[ia++]=list[i+1];a[ia++]=list[i+2]}
    }
    piecesForView={base:new T.BufferAttribute(a,1),dynamic:new T.BufferAttribute(b,1)};pieces.set(key,piecesForView)
   }
   moving.setIndex(piecesForView.dynamic);
   geo.setIndex(piecesForView.base);
   return ()=>geo.setIndex(key)
 };

 const ranges=new WeakMap(),A=new T.Vector3(),Bv=new T.Vector3(),C=new T.Vector3(),hit=new T.Vector3();
 scene.userData.nearest=ray=>{
  const key=geo.index,indices=key.array,xyz=geo.attributes.position.array;
  let boxes=ranges.get(key);
  if(!boxes){
   boxes=[];
   for(let i=0;i<indices.length;i+=384){
    const end=Math.min(i+384,indices.length),box=new T.Box3();
    for(let j=i;j<end;j++)box.expandByPoint(A.fromArray(xyz,indices[j]*3));
    for(let j=i;j<end;j++)if(tracked[indices[j]]){box.expandByScalar(1.65);break}
    boxes.push([box,i,end]);
   }
   ranges.set(key,boxes);
  }
  let best=Infinity,id=-1;
  for(let [box,i,end] of boxes){
   if(!ray.intersectsBox(box))continue;
   for(let j=i;j<end;j+=3){
    A.fromArray(xyz,indices[j]*3);Bv.fromArray(xyz,indices[j+1]*3);C.fromArray(xyz,indices[j+2]*3);
    if(!ray.intersectTriangle(A,Bv,C,false,hit))continue;
    const d=hit.distanceToSquared(ray.origin);
    if(d<best){best=d;id=j/3}
   }
  }
  return id<0?null:{faceIndex:id,object:mesh,point:ray.at(Math.sqrt(best),new T.Vector3())}
 };
 if(!defer)scene.userData.light();return scene;
}




// Radiant sheets at three separate depths inside the actual log grate.
function emberFlow(T,scene){
 const lut=new Float32Array(65536);
 let seed=112211;
 for(let i=0;i<lut.length;i++)lut[i]=((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1;
 const sat=x=>x<0?0:x>1?1:x,fade=(x,a,b)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
 function n(x,y){
  let i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
  const r=(j&255)<<8,s=((j+1)&255)<<8,a=i&255,b=(i+1)&255;
  return (lut[r+a]*(1-x)+lut[r+b]*x)*(1-y)+(lut[s+a]*(1-x)+lut[s+b]*x)*y
 }
 const defs=[[0,.962,.574,1.624,1.148,212,150],[0,.757,.862,1.383,.642,170,82],[-.08,.64,1.014,.882,.363,116,48]];
 return defs.map(([cx,cy,cz,w,h,W,H],l)=>{
  const a=new Uint8Array(W*H*4);
  const map=new T.DataTexture(a,W,H,T.RGBAFormat);map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.LinearFilter;
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:true,side:T.FrontSide,toneMapped:false});
  const m=new T.Mesh(new T.PlaneGeometry(w,h),material);
  m.position.set(-5.632+cx,cy,-4.914+cz);m.renderOrder=20+l;m.userData.ember=l+1;
  scene.add(m);
  function frame(t){
   const tx=t+18.91*l;
   for(let j=0;j<H;j++){
    let y=(j+.5)/H,f=1-y,wave=y*(.94+.33*y),drift=.038*y*Math.sin(tx*3.7-y*3.1),wind=n(tx*1.86-y*3.11,3.661)*wave*.111;
    let v=y*3.64-tx*2.63,edge=fade(y,0,.132)*fade(y,1,.82);
    for(let i=0;i<W;i++){
     let x=(i+.5)/W,k=(j*W+i)*4,u=x*5.3+tx*.269;
     let lo=n(u,v),b=n(u*1.963+lo,v*2.19),c=n(u*5.81+b*.682,v*4.9);
     let z=x+wind+drift+(.024+.087*wave)*(lo+.524*b+.177*c);
     let vent=n(z*8.4+.23*lo,tx*2.27-y*1.48+3.817);
     let jet=.5+.5*Math.cos(33.7*z+7*lo*.18+2.3*vent+1.72*l+.4*Math.sin(tx*4));
     let source=.331+.216*jet+.244*vent+.113*n(z*15.93,tx*3.83-y*2.1)+.086*n(z*25.93,v*.67);
     let range=Math.abs(2*z-1);
     source+=.139*(1-range*1.91)-.178*range*range;
     source-=.19*fade(y,.18,.59)*(1-jet);
     let d=source-y+(.053+wave*.104)*lo+.08*b+.041*c+.024*n(51*z,5*v);
     let fine=n(z*20.2+lo*1.53,v*1.49+1.43)+.44*n(z*37.1+b,v*2.3);
     d+=fine*(.095+.069*wave);
     if(l===1)d-=.085+.109*Math.cos(z*16);
     if(l===2)d-=.181;
     let s=fade(d,-.09,.115),hot=fade(d,.009,.43)*(.91+.09*c);
     let lick=.44*fade(Math.abs(d-.033),.085,.002);
     let bright=sat(hot+.20*s+lick*.90);
     let alpha=sat((.56*s+.25*hot+lick)*edge*fade(x,0,.116)*fade(x,1,.88));
     alpha*=l===0?.939:l===1?.71:.43;
     const glow=fade(d,-.33,.09)*edge*fade(x,0,.12)*fade(x,1,.88);
     a[k]=253;a[k+1]=Math.floor(73+175*bright);a[k+2]=Math.floor(9+144*bright*bright*bright);
     a[k+3]=Math.round(255*sat(alpha+glow*.104))
    }
   }
   if(l===0){
     for(let i=0;i<19;i++){
      const p=(t*(.48+.016*i)+i*.3733)%1;
      const x0=Math.floor(W*(.168+.647*((i*71%67)/67)+.056*Math.sin(6*p+i)));
      const y0=Math.floor(H*(.275+p*.703));
      for(let y=0;y<3;y++){
        const k=((y0-y)*W+x0)*4;
        a[k]=255;a[k+1]=211;a[k+2]=101;a[k+3]=Math.max(a[k+3],Math.floor(158*Math.sin(p*Math.PI)*(1-y/3)))
      }
     }
   }
   map.needsUpdate=true
  }
  frame(3.43);
  return {mesh:m,frame}
 })
}

// A small second pass draws the hearth against the retained depth buffer.
function makeDetails(T,scene,mesh,ids,indices){
 const g=mesh.geometry, lit=[], pos=g.attributes.position.array;
 const time=mesh.material.userData.exposure;
 for(let j=0;j<ids.length;j++){
   const k=indices[j*3],i=k*3;
   if((ids[j]===35&&pos[i+1]<2.29)||(ids[j]===8&&pos[i]>-7.9&&pos[i]<-3.5&&pos[i+1]<.16&&pos[i+2]<-1.22))
     lit.push(k,indices[j*3+1],indices[j*3+2])
 }
 const pass=new T.Scene(), cut=new T.BufferGeometry();
 for(const name in g.attributes)cut.setAttribute(name,g.attributes[name]);
 cut.setIndex(lit);const area=new T.Mesh(cut,mesh.material);pass.add(area);
 const embers=emberFlow(T,scene);
 for(const e of embers){const m=e.mesh.clone();e.twin=m;pass.add(m)}
 const api={
  zenoStart:null,looking:false,
  greetZeno(t){return api.cueZeno(t,false)},
  lookAround(t){return api.cueZeno(t,true)},
  cueZeno(t,looking){
    if(!Number.isFinite(t)||(api.zenoStart!==null&&t-api.zenoStart<(api.looking?3:6)))return false;
    api.zenoStart=t;api.looking=looking;return true
  },
  pass,active:true,dance:1,pick:.44,spin:0,travel:0,scanStart:null,disc:false,previous:null,
  assets(land,profile,prints,noon,late){time.vista.value=land;time.profileMap.value=profile;time.noonMap.value=noon;time.lateMap.value=late;time.prints.value=prints},
  workshopLight(a,b){time.workshop.value.set(a,b)},
  focus(key,side=0){
    api.warm=['house','living','hearth','fireside','reading','chairs','zeno'].includes(key);
    area.visible=api.warm;api.zeno=['house','living','zeno','chairs'].includes(key);api.umi=['house','study','umi','desk'].includes(key);
    api.scanner=key==='ct'||key==='study'||key==='house';
    api.recordView=['house','living','cinema','records','chairs','zeno'].includes(key);
    api.motion=api.zeno||api.umi||(api.scanner&&api.scanStart!==null)||(api.recordView&&api.disc);
    api.viewSky=scene.userData.festive&&!scene.userData.noel&&['house','living','reading','hearth','cinema','chairs','zeno'].includes(key);
    api.active=api.warm||api.motion||api.viewSky;
    for(const e of embers)e.mesh.visible=e.twin.visible=api.warm
  },
  tick(t,paused=false){
   if(!paused){
    if(api.disc&&api.previous!==null)api.spin=(api.spin-(t-api.previous)*Math.PI*10/9)%(Math.PI*2);
    api.previous=t;
    if(api.scanStart!==null){
     const dt=Math.max(0,t-api.scanStart);
     const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
     api.travel=.846*(smooth(dt/2.35)-smooth((dt-3.07)/2.35));
     if(dt>5.44){api.scanStart=null;api.travel=0;api.ended=true}
    }
    if(api.zenoStart!==null&&t-api.zenoStart>=(api.looking?3:6)){api.zenoStart=null;api.looking=false}
    if(api.motion||api.ended)scene.userData.pose(t,api.dance,api.pick)
   }
   if(api.warm&&!paused)for(let e of embers)e.frame(t);
   time.newYearSky.value.y=t;
    time.pulse.value=paused?0:.068*Math.sin(7.6*t)+.048*Math.sin(18*t)+.051*Math.sin(12.73*t+.512);
  }
 };
 return api
}


// This script doubles as the dedicated scene worker. Resolve all imports
// relative to its own URL, so the site can also live under a project path.
if(typeof root.importScripts==='function'&&!root.document){
 try{
  root.importScripts('./three.js','./light.js');
  if(!root.LabLight)throw Error('Missing light map');
  const data=complete(root.THREE);
  const buffers=new Set();
  function scan(value){
   if(!value||typeof value!=='object')return;
   if(ArrayBuffer.isView(value)){buffers.add(value.buffer);return}
   for(const v of Object.values(value))scan(v)
  }
  scan(data);
  root.postMessage(data,Array.from(buffers))
 }catch(err){
  root.postMessage({failure:String(err)})
 }
 root.close();
 return
}
function makeLab(T){return assemble(T,complete(T),false)}
const script=root.document?.currentScript?.src;
function start(){
 if(!script||!/^https?:/i.test(script)||!root.Worker)return null;
 let worker;
 try{worker=new root.Worker(script,{name:'Studio preparation'})}
 catch{return null}
 return new Promise(resolve=>{
  function done(value){
   worker.terminate();resolve(value)
  }
  worker.onerror=e=>{e.preventDefault?.();done(null)};
  worker.onmessageerror=()=>done(null);
  worker.onmessage=e=>done(e.data?.p&&e.data?.switches?e.data:null)
 })
}
let preparing=start(),lightFile;
function restoreRig(T,rig){
 // The structured clone of Matrix4 retains elements but not its prototype.
 const mat=m=>new T.Matrix4().fromArray(m.elements);
 rig.frame=mat(rig.frame);rig.inv=mat(rig.inv);
 if(rig.seq.hinge){rig.seq.hinge=mat(rig.seq.hinge);rig.seq.back=mat(rig.seq.back)}
}
function loadLocalLight(){
 if(root.LabLight||typeof module==='object')return;
 if(!lightFile)lightFile=new Promise((resolve,reject)=>{
  const s=root.document.createElement('script');
  s.src=script?new URL('light.js',script).href:'assets/light.js';
  s.onload=resolve;s.onerror=reject;root.document.head.append(s)
 });
 return lightFile
}
async function makeLabAsync(T,deferLight=false){
 let job=preparing;preparing=null;
 let data=job&&await job;
 const path=data?'worker':'local';
 if(data){
  for(const rig of data.rigs)restoreRig(T,rig)
 }else{
  // Local files and browsers blocking workers retain the same scene. Yield
  // during the lighting pass on these browsers to let the loader repaint.
  if(!root.LabLight)await loadLocalLight();
  if(!script)data=complete(T);
  else{
   const steps=prepare(T);
   let step;
   do{
    step=steps.next();
    if(!step.done)await new Promise(resolve=>setTimeout(resolve,0))
   }while(!step.done);
   data=step.value
  }
 }
 const scene=assemble(T,data,deferLight);
 scene.userData.preparation=path;
 root.performance?.mark?.('studio-prepared-'+path);
 return scene
}
const api={makeLabAsync,makeLab,source,view,tours};

if(typeof module==="object")module.exports=api;else root.Studio=api;
})(globalThis);

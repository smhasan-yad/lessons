(()=>{var Jn="radyssey",ic=typeof document<"u",Li=Jn==="radyssey"&&ic&&document.documentElement.dataset.theme==="dark",ou={magnet:"#B5622B",cryo:"#1F93BD",gx:"#D4453C",gy:"#2A9A57",gz:"#2E6BD6",rf:"#C28500",rx:"#7B4BC4"},ep={atlas:{room:"#E7ECEF",paper:"#F6F8F9",ink:"#15212C",ink2:"#4B5C6A",ink3:"#7C8B97",line:"#C7D0D7",film:"#0B1015",...ou,track:"#E3E9ED",body1:"#DDE4E9",body2:"#C9D3DA",bar:"#AEBAC3",mid:"#9AA6B0",floor:"#D3DADF",grid1:"#BAC5CD",grid2:"#CBD4DA",guide:"#AEBAC3",guide2:"#C7D0D7"},light:{room:"#EEF2F1",paper:"#FFFFFF",ink:"#152029",ink2:"#51606B",ink3:"#5F6E78",line:"#D3DBDA",film:"#0B1014",...ou,track:"#E4EAE9",body1:"#DFE6E5",body2:"#CBD5D4",bar:"#AEB9BC",mid:"#9AA6B0",floor:"#D9E0DF",grid1:"#C3CDCC",grid2:"#D0D8D7",guide:"#AEB9BC",guide2:"#C9D2D1"},dark:{room:"#10171C",paper:"#172128",ink:"#E6ECEB",ink2:"#9AA8B0",ink3:"#8493A0",line:"#2E3C45",film:"#0B1014",magnet:"#E0935A",cryo:"#4DB8DE",gx:"#F0655C",gy:"#4CC27F",gz:"#6C9FEF",rf:"#F0A92A",rx:"#A98DF0",track:"#222E36",body1:"#2A3740",body2:"#36454F",bar:"#4A5A64",mid:"#7E8D96",floor:"#141C22",grid1:"#26333B",grid2:"#1D282F",guide:"#4A5A64",guide2:"#34424C"}},j=ep[Jn==="radyssey"?Li?"dark":"light":"atlas"];if(ic&&Jn==="radyssey")for(let i of["magnet","cryo","gx","gy","gz","rf","rx","ink3"])document.documentElement.style.setProperty("--"+i,j[i]);var Ia=Jn==="radyssey"&&!Li?{rf:"#8A5600",gx:"#B4232F",gy:"#1E7F4F",cryo:"#12708F",magnet:"#96501F"}:{},ci=i=>{for(let e in Ia)if(j[e]===i)return Ia[e];return i};if(ic)for(let i in Ia)document.documentElement.style.setProperty("--"+i+"-t",Ia[i]);var is=(i,e)=>`rgba(${parseInt(i.slice(1,3),16)},${parseInt(i.slice(3,5),16)},${parseInt(i.slice(5,7),16)},${e})`,sc=Jn==="radyssey"?'"Barlow Condensed","Arial Narrow",sans-serif':'Bahnschrift,"Segoe UI",sans-serif',Sn=(i,e)=>Jn==="radyssey"?`${e||500} ${Math.round(i*12.2)/10}px ${sc}`:`${e?e+" ":""}${i}px "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif`;var lu=(i,e,t)=>i+(e-i)*t,mt=Math.PI*2,La=42.577,cu=()=>window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;function E(i,e={},...t){let n=i.match(/^([a-z0-9]+)?(.*)$/i),s=document.createElement(n[1]||"div");(n[2].match(/[.#][^.#]+/g)||[]).forEach(r=>r[0]==="."?s.classList.add(r.slice(1)):s.id=r.slice(1));for(let[r,a]of Object.entries(e||{}))if(!(a==null||a===!1))if(r==="html")s.innerHTML=a;else if(r==="text")s.textContent=a;else if(r==="style"&&typeof a=="object")for(let[o,l]of Object.entries(a))o.startsWith("--")?s.style.setProperty(o,l):s.style[o]=l;else r.startsWith("on")?s.addEventListener(r.slice(2),a):s.setAttribute(r,a===!0?"":a);for(let r of t.flat())r!=null&&r!==!1&&s.append(r.nodeType?r:document.createTextNode(r));return s}function Ze(i){let e=E("output"),t=E("input",{type:"range",min:i.min,max:i.max,step:i.step??1,value:i.value}),n=()=>{e.textContent=(i.fmt?i.fmt(+t.value):t.value)+(i.unit?" "+i.unit:"")};t.addEventListener("input",()=>{n(),i.onInput&&i.onInput(+t.value)}),n();let s=E("label.ctl",{},E("span.ctl-l",{},i.label),e,t);return i.color&&s.style.setProperty("--c",i.color),{el:s,get value(){return+t.value},set(r,a){t.value=r,n(),a&&i.onInput&&i.onInput(+t.value)},range(r,a){t.min=r,t.max=a,n()}}}function Pt(i,e,t,n){let s=E("div.seg",{role:"radiogroup","aria-label":n||""}),r,a=i.map(([l,c])=>{let h=E("button",{type:"button",role:"radio"},c);return h.addEventListener("click",()=>o(l,!0)),s.append(h),[l,h]});function o(l,c){r=l,a.forEach(([h,d])=>d.setAttribute("aria-checked",String(h===l))),c&&t(l)}return o(e),{el:s,set:o,get value(){return r}}}function gn(i,e,t,n){let s=E("button.chip",{type:"button","aria-pressed":String(!!e)},E("i"),i);return n&&s.style.setProperty("--c",n),s.addEventListener("click",()=>{let r=s.getAttribute("aria-pressed")!=="true";s.setAttribute("aria-pressed",String(r)),t(r)}),{el:s,set(r){s.setAttribute("aria-pressed",String(!!r))},get value(){return s.getAttribute("aria-pressed")==="true"}}}function ut(i,e,t=""){return E("button.btn"+(t?"."+t:""),{type:"button",onclick:e},i)}function Kt(i,e){let t=i.getContext("2d"),n=0,s=0,r=()=>{let a=i.getBoundingClientRect();if(a.width<2||a.height<2)return;let o=Math.min(window.devicePixelRatio||1,2);n=a.width,s=a.height,i.width=Math.round(n*o),i.height=Math.round(s*o),t.setTransform(o,0,0,o,0,0),e(t,n,s)};return new ResizeObserver(r).observe(i),{ctx:t,redraw(){n?e(t,n,s):r()},get w(){return n},get h(){return s}}}function Da(i){let e=0,t=0,n=!1,s=r=>{if(!n)return;let a=Math.min(.05,(r-t)/1e3||0);t=r,i(a,r/1e3),e=requestAnimationFrame(s)};return{start(){n||(n=!0,t=performance.now(),e=requestAnimationFrame(s))},stop(){n=!1,cancelAnimationFrame(e)},get running(){return n}}}function jt(i,e,t){let n=r=>e.x+(r-t.xmin)/(t.xmax-t.xmin)*e.w,s=r=>e.y+e.h-(r-t.ymin)/(t.ymax-t.ymin)*e.h;i.save(),i.font=Sn(11.5),i.lineWidth=1,i.strokeStyle=j.line,i.fillStyle=j.ink3,i.textAlign="center",i.textBaseline="top";for(let r of t.xticks||[]){let a=Math.round(n(r))+.5;i.beginPath(),i.moveTo(a,e.y),i.lineTo(a,e.y+e.h),i.stroke(),i.fillText(t.xfmt?t.xfmt(r):String(r),a,e.y+e.h+5)}i.textAlign="right",i.textBaseline="middle";for(let r of t.yticks||[]){let a=Math.round(s(r))+.5;i.beginPath(),i.moveTo(e.x,a),i.lineTo(e.x+e.w,a),i.stroke(),i.fillText(t.yfmt?t.yfmt(r):String(r),e.x-6,a)}return i.strokeStyle=j.ink2,i.beginPath(),i.moveTo(e.x+.5,e.y),i.lineTo(e.x+.5,e.y+e.h+.5),i.lineTo(e.x+e.w,e.y+e.h+.5),i.stroke(),i.fillStyle=j.ink2,t.xlabel&&(i.textAlign="right",i.textBaseline="top",i.fillText(t.xlabel,e.x+e.w,e.y+e.h+20)),t.ylabel&&(i.textAlign="left",i.textBaseline="bottom",i.fillText(t.ylabel,e.x-4,e.y-6)),i.restore(),{X:n,Y:s}}function Dt(i,e,t,n=2,s){i.save(),i.strokeStyle=t,i.lineWidth=n,i.lineJoin="round",s&&i.setLineDash(s),i.beginPath(),e.forEach((r,a)=>a?i.lineTo(r[0],r[1]):i.moveTo(r[0],r[1])),i.stroke(),i.restore()}function ur(i,e,t,n,s,r,a=2,o=7){let l=Math.atan2(s-t,n-e),c=Math.hypot(n-e,s-t);if(c<.5)return;let h=Math.min(o,c*.6);i.save(),i.strokeStyle=r,i.fillStyle=r,i.lineWidth=a,i.lineCap="round",i.beginPath(),i.moveTo(e,t),i.lineTo(n-Math.cos(l)*h*.8,s-Math.sin(l)*h*.8),i.stroke(),i.beginPath(),i.moveTo(n,s),i.lineTo(n-Math.cos(l-.42)*h,s-Math.sin(l-.42)*h),i.lineTo(n-Math.cos(l+.42)*h,s-Math.sin(l+.42)*h),i.closePath(),i.fill(),i.restore()}var je=(i,e=0)=>Number(i).toFixed(e);function Na(i){let e=i>>>0;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function dr(i){let e=0,t=0;for(;e===0;)e=i();return t=i(),Math.sqrt(-2*Math.log(e))*Math.cos(mt*t)}function Wt(i,e){let t=E("div.eq",{html:i});return e&&t.style.setProperty("--c",e),t}function Qt(i){let e=E("ol.try");return i.forEach(t=>e.append(E("li",{html:t}))),E("section.block",{},E("h2",{},"Predict, then test"),e)}function en(i,e){return E("section.block",{},i?E("h2",{},i):null,E("div",{html:e}))}var qi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Xi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ed=0,Wc=1,td=2;var ha=1,nd=2,Ks=3,si=0,Zt=1,fn=2,us=0,js=1,qc=2,Xc=3,Yc=4,id=5;var ds=100,sd=101,rd=102,ad=103,od=104,ld=200,cd=201,hd=202,ud=203,Zc=204,$c=205,dd=206,fd=207,pd=208,md=209,gd=210,yd=211,_d=212,xd=213,vd=214,mo=0,go=1,yo=2,Os=3,_o=4,xo=5,vo=6,bo=7,el=0,bd=1,Md=2,Fn=0,Jc=1,Kc=2,jc=3,Qc=4,eh=5,th=6,nh=7;var ih=300,fs=301,Qs=302,tl=303,nl=304,Bs=1e3,jn=1001,Mo=1002,Xt=1003,Sd=1004;var ua=1005;var cn=1006,il=1007;var Ti=1008;var vn=1009,sh=1010,rh=1011,er=1012,sl=1013,qn=1014,Un=1015,Xn=1016,rl=1017,al=1018,ps=1020,ah=35902,oh=35899,lh=1021,ch=1022,Yn=1023,yi=1026,Ei=1027,ol=1028,ll=1029,Yi=1030,cl=1031;var hl=1033,da=33776,fa=33777,pa=33778,ma=33779,ul=35840,dl=35841,fl=35842,pl=35843,ml=36196,gl=37492,yl=37496,_l=37488,xl=37489,ga=37490,vl=37491,bl=37808,Ml=37809,Sl=37810,wl=37811,Tl=37812,El=37813,Al=37814,Rl=37815,Cl=37816,Pl=37817,Il=37818,Ll=37819,Dl=37820,Nl=37821,Fl=36492,Ul=36494,Ol=36495,Bl=36283,kl=36284,ya=36285,zl=36286;var Cr=2300,So=2301,fo=2302,Ic=2303,Lc=2400,Dc=2401,Nc=2402;var wd=3200;var _a=0,Td=1,Ai="",Bt="srgb",Pr="srgb-linear",Ir="linear",ft="srgb";var po=7680;var Ed=519,Ad=512,Rd=513,Cd=514,hh=515,Pd=516,Id=517,uh=518,dh=519,fh=35044;var ph="300 es",In=2e3,ks=2001;function tp(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function np(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Lr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ld(){let i=Lr("canvas");return i.style.display="block",i}var hu={},zs=null;function Dr(...i){let e="THREE."+i.shift();zs?zs("log",e,...i):console.log(e,...i)}function Dd(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function He(...i){i=Dd(i);let e="THREE."+i.shift();if(zs)zs("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function We(...i){i=Dd(i);let e="THREE."+i.shift();if(zs)zs("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function wr(...i){let e=i.join(" ");e in hu||(hu[e]=!0,He(...i))}function Nd(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Fd={[mo]:mo,[yo]:vo,[_o]:_o,[Os]:xo,[go]:go,[vo]:yo,[bo]:bo,[xo]:Os},Vn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},tn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],uu=1234567,Tr=Math.PI/180,Hs=180/Math.PI;function Zi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(tn[i&255]+tn[i>>8&255]+tn[i>>16&255]+tn[i>>24&255]+"-"+tn[e&255]+tn[e>>8&255]+"-"+tn[e>>16&15|64]+tn[e>>24&255]+"-"+tn[t&63|128]+tn[t>>8&255]+"-"+tn[t>>16&255]+tn[t>>24&255]+tn[n&255]+tn[n>>8&255]+tn[n>>16&255]+tn[n>>24&255]).toLowerCase()}function $e(i,e,t){return Math.max(e,Math.min(t,i))}function mh(i,e){return(i%e+e)%e}function ip(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function sp(i,e,t){return i!==e?(t-i)/(e-i):0}function Er(i,e,t){return(1-t)*i+t*e}function rp(i,e,t,n){return Er(i,e,1-Math.exp(-t*n))}function ap(i,e=1){return e-Math.abs(mh(i,e*2)-e)}function op(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function lp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function cp(i,e){return i+Math.floor(Math.random()*(e-i+1))}function hp(i,e){return i+Math.random()*(e-i)}function up(i){return i*(.5-Math.random())}function dp(i){i!==void 0&&(uu=i);let e=uu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function fp(i){return i*Tr}function pp(i){return i*Hs}function mp(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function gp(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function gh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function yp(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),d=r((e-n)/2),f=a((e-n)/2),u=r((n-e)/2),x=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*d,l*f,o*c);break;case"YZY":i.set(l*f,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*f,o*h,o*c);break;case"XZX":i.set(o*h,l*x,l*u,o*c);break;case"YXY":i.set(l*u,o*h,l*x,o*c);break;case"ZYZ":i.set(l*x,l*u,o*h,o*c);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Hl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function yh(i,e){if(e.constructor===Float32Array)return i;let t=Hl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function _h(i,e){if(e.constructor===Float32Array)return i;let t=Hl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var xh={DEG2RAD:Tr,RAD2DEG:Hs,generateUUID:Zi,clamp:$e,euclideanModulo:mh,mapLinear:ip,inverseLerp:sp,lerp:Er,damp:rp,pingpong:ap,smoothstep:op,smootherstep:lp,randInt:cp,randFloat:hp,randFloatSpread:up,seededRandom:dp,degToRad:fp,radToDeg:pp,isPowerOfTwo:mp,ceilPowerOfTwo:gp,floorPowerOfTwo:gh,setQuaternionFromProperEuler:yp,normalize:_h,denormalize:yh},Th=class Th{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Th.prototype.isVector2=!0;var Me=Th,hn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],f=r[a+0],u=r[a+1],x=r[a+2],b=r[a+3];if(d!==b||l!==f||c!==u||h!==x){let g=l*f+c*u+h*x+d*b;g<0&&(f=-f,u=-u,x=-x,b=-b,g=-g);let y=1-o;if(g<.9995){let M=Math.acos(g),v=Math.sin(M);y=Math.sin(y*M)/v,o=Math.sin(o*M)/v,l=l*y+f*o,c=c*y+u*o,h=h*y+x*o,d=d*y+b*o}else{l=l*y+f*o,c=c*y+u*o,h=h*y+x*o,d=d*y+b*o;let M=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=M,c*=M,h*=M,d*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],f=r[a+1],u=r[a+2],x=r[a+3];return e[t]=o*x+h*d+l*u-c*f,e[t+1]=l*x+h*f+c*d-o*u,e[t+2]=c*x+h*u+o*f-l*d,e[t+3]=h*x-o*d-l*f-c*u,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),f=l(n/2),u=l(s/2),x=l(r/2);switch(a){case"XYZ":this._x=f*h*d+c*u*x,this._y=c*u*d-f*h*x,this._z=c*h*x+f*u*d,this._w=c*h*d-f*u*x;break;case"YXZ":this._x=f*h*d+c*u*x,this._y=c*u*d-f*h*x,this._z=c*h*x-f*u*d,this._w=c*h*d+f*u*x;break;case"ZXY":this._x=f*h*d-c*u*x,this._y=c*u*d+f*h*x,this._z=c*h*x+f*u*d,this._w=c*h*d-f*u*x;break;case"ZYX":this._x=f*h*d-c*u*x,this._y=c*u*d+f*h*x,this._z=c*h*x-f*u*d,this._w=c*h*d+f*u*x;break;case"YZX":this._x=f*h*d+c*u*x,this._y=c*u*d+f*h*x,this._z=c*h*x-f*u*d,this._w=c*h*d-f*u*x;break;case"XZY":this._x=f*h*d-c*u*x,this._y=c*u*d-f*h*x,this._z=c*h*x+f*u*d,this._w=c*h*d+f*u*x;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],f=n+o+d;if(f>0){let u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(a-s)*u}else if(n>o&&n>d){let u=2*Math.sqrt(1+n-o-d);this._w=(h-l)/u,this._x=.25*u,this._y=(s+a)/u,this._z=(r+c)/u}else if(o>d){let u=2*Math.sqrt(1+o-n-d);this._w=(r-c)/u,this._x=(s+a)/u,this._y=.25*u,this._z=(l+h)/u}else{let u=2*Math.sqrt(1+d-n-o);this._w=(a-s)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Eh=class Eh{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(du.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(du.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return rc.copy(this).projectOnVector(e),this.sub(rc)}reflect(e){return this.sub(rc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Eh.prototype.isVector3=!0;var H=Eh,rc=new H,du=new hn,Ah=class Ah{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],f=n[2],u=n[5],x=n[8],b=s[0],g=s[3],y=s[6],M=s[1],v=s[4],m=s[7],P=s[2],_=s[5],p=s[8];return r[0]=a*b+o*M+l*P,r[3]=a*g+o*v+l*_,r[6]=a*y+o*m+l*p,r[1]=c*b+h*M+d*P,r[4]=c*g+h*v+d*_,r[7]=c*y+h*m+d*p,r[2]=f*b+u*M+x*P,r[5]=f*g+u*v+x*_,r[8]=f*y+u*m+x*p,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,f=o*l-h*r,u=c*r-a*l,x=t*d+n*f+s*u;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/x;return e[0]=d*b,e[1]=(s*c-h*n)*b,e[2]=(o*n-s*a)*b,e[3]=f*b,e[4]=(h*t-s*l)*b,e[5]=(s*r-o*t)*b,e[6]=u*b,e[7]=(n*l-c*t)*b,e[8]=(a*t-n*r)*b,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return wr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ac.makeScale(e,t)),this}rotate(e){return wr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ac.makeRotation(-e)),this}translate(e,t){return wr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ac.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Ah.prototype.isMatrix3=!0;var qe=Ah,ac=new qe,fu=new qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),pu=new qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function _p(){let i={enabled:!0,workingColorSpace:Pr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ft&&(s.r=gi(s.r),s.g=gi(s.g),s.b=gi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ft&&(s.r=Us(s.r),s.g=Us(s.g),s.b=Us(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ai?Ir:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Pr]:{primaries:e,whitePoint:n,transfer:Ir,toXYZ:fu,fromXYZ:pu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Bt},outputColorSpaceConfig:{drawingBufferColorSpace:Bt}},[Bt]:{primaries:e,whitePoint:n,transfer:ft,toXYZ:fu,fromXYZ:pu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Bt}}}),i}var it=_p();function gi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Us(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _s,wo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{_s===void 0&&(_s=Lr("canvas")),_s.width=e.width,_s.height=e.height;let s=_s.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=_s}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Lr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=gi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(gi(t[n]/255)*255):t[n]=gi(t[n]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},xp=0,Gs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xp++}),this.uuid=Zi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(oc(s[a].image)):r.push(oc(s[a]))}else r=oc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function oc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?wo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var vp=0,lc=new H,un=class i extends Vn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=jn,s=jn,r=cn,a=Ti,o=Yn,l=vn,c=i.DEFAULT_ANISOTROPY,h=Ai){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vp++}),this.uuid=Zi(),this.name="",this.source=new Gs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Me(0,0),this.repeat=new Me(1,1),this.center=new Me(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(lc).x}get height(){return this.source.getSize(lc).y}get depth(){return this.source.getSize(lc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ih)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Bs:e.x=e.x-Math.floor(e.x);break;case jn:e.x=e.x<0?0:1;break;case Mo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Bs:e.y=e.y-Math.floor(e.y);break;case jn:e.y=e.y<0?0:1;break;case Mo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};un.DEFAULT_IMAGE=null;un.DEFAULT_MAPPING=ih;un.DEFAULT_ANISOTROPY=1;var Rh=class Rh{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],f=l[1],u=l[5],x=l[9],b=l[2],g=l[6],y=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-b)<.01&&Math.abs(x-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+b)<.1&&Math.abs(x+g)<.1&&Math.abs(c+u+y-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(c+1)/2,m=(u+1)/2,P=(y+1)/2,_=(h+f)/4,p=(d+b)/4,S=(x+g)/4;return v>m&&v>P?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=_/n,r=p/n):m>P?m<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(m),n=_/s,r=S/s):P<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),n=p/r,s=S/r),this.set(n,s,r,t),this}let M=Math.sqrt((g-x)*(g-x)+(d-b)*(d-b)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(g-x)/M,this.y=(d-b)/M,this.z=(f-h)/M,this.w=Math.acos((c+u+y-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Rh.prototype.isVector4=!0;var Tt=Rh,To=class extends Vn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Tt(0,0,e,t),this.scissorTest=!1,this.viewport=new Tt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new un({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:cn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Gs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},An=class extends To{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Nr=class extends un{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Xt,this.minFilter=Xt,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Eo=class extends un{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Xt,this.minFilter=Xt,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Qo=class Qo{constructor(e,t,n,s,r,a,o,l,c,h,d,f,u,x,b,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,d,f,u,x,b,g)}set(e,t,n,s,r,a,o,l,c,h,d,f,u,x,b,g){let y=this.elements;return y[0]=e,y[4]=t,y[8]=n,y[12]=s,y[1]=r,y[5]=a,y[9]=o,y[13]=l,y[2]=c,y[6]=h,y[10]=d,y[14]=f,y[3]=u,y[7]=x,y[11]=b,y[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qo().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/xs.setFromMatrixColumn(e,0).length(),r=1/xs.setFromMatrixColumn(e,1).length(),a=1/xs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let f=a*h,u=a*d,x=o*h,b=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=u+x*c,t[5]=f-b*c,t[9]=-o*l,t[2]=b-f*c,t[6]=x+u*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,u=l*d,x=c*h,b=c*d;t[0]=f+b*o,t[4]=x*o-u,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=u*o-x,t[6]=b+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,u=l*d,x=c*h,b=c*d;t[0]=f-b*o,t[4]=-a*d,t[8]=x+u*o,t[1]=u+x*o,t[5]=a*h,t[9]=b-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,u=a*d,x=o*h,b=o*d;t[0]=l*h,t[4]=x*c-u,t[8]=f*c+b,t[1]=l*d,t[5]=b*c+f,t[9]=u*c-x,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,u=a*c,x=o*l,b=o*c;t[0]=l*h,t[4]=b-f*d,t[8]=x*d+u,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=u*d+x,t[10]=f-b*d}else if(e.order==="XZY"){let f=a*l,u=a*c,x=o*l,b=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=f*d+b,t[5]=a*h,t[9]=u*d-x,t[2]=x*d-u,t[6]=o*h,t[10]=b*d+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(bp,e,Mp)}lookAt(e,t,n){let s=this.elements;return wn.subVectors(e,t),wn.lengthSq()===0&&(wn.z=1),wn.normalize(),Di.crossVectors(n,wn),Di.lengthSq()===0&&(Math.abs(n.z)===1?wn.x+=1e-4:wn.z+=1e-4,wn.normalize(),Di.crossVectors(n,wn)),Di.normalize(),Fa.crossVectors(wn,Di),s[0]=Di.x,s[4]=Fa.x,s[8]=wn.x,s[1]=Di.y,s[5]=Fa.y,s[9]=wn.y,s[2]=Di.z,s[6]=Fa.z,s[10]=wn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],f=n[9],u=n[13],x=n[2],b=n[6],g=n[10],y=n[14],M=n[3],v=n[7],m=n[11],P=n[15],_=s[0],p=s[4],S=s[8],N=s[12],C=s[1],B=s[5],V=s[9],k=s[13],D=s[2],R=s[6],A=s[10],U=s[14],F=s[3],G=s[7],X=s[11],Y=s[15];return r[0]=a*_+o*C+l*D+c*F,r[4]=a*p+o*B+l*R+c*G,r[8]=a*S+o*V+l*A+c*X,r[12]=a*N+o*k+l*U+c*Y,r[1]=h*_+d*C+f*D+u*F,r[5]=h*p+d*B+f*R+u*G,r[9]=h*S+d*V+f*A+u*X,r[13]=h*N+d*k+f*U+u*Y,r[2]=x*_+b*C+g*D+y*F,r[6]=x*p+b*B+g*R+y*G,r[10]=x*S+b*V+g*A+y*X,r[14]=x*N+b*k+g*U+y*Y,r[3]=M*_+v*C+m*D+P*F,r[7]=M*p+v*B+m*R+P*G,r[11]=M*S+v*V+m*A+P*X,r[15]=M*N+v*k+m*U+P*Y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],f=e[10],u=e[14],x=e[3],b=e[7],g=e[11],y=e[15],M=l*u-c*f,v=o*u-c*d,m=o*f-l*d,P=a*u-c*h,_=a*f-l*h,p=a*d-o*h;return t*(b*M-g*v+y*m)-n*(x*M-g*P+y*_)+s*(x*v-b*P+y*p)-r*(x*m-b*_+g*p)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],f=e[10],u=e[11],x=e[12],b=e[13],g=e[14],y=e[15],M=t*o-n*a,v=t*l-s*a,m=t*c-r*a,P=n*l-s*o,_=n*c-r*o,p=s*c-r*l,S=h*b-d*x,N=h*g-f*x,C=h*y-u*x,B=d*g-f*b,V=d*y-u*b,k=f*y-u*g,D=M*k-v*V+m*B+P*C-_*N+p*S;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/D;return e[0]=(o*k-l*V+c*B)*R,e[1]=(s*V-n*k-r*B)*R,e[2]=(b*p-g*_+y*P)*R,e[3]=(f*_-d*p-u*P)*R,e[4]=(l*C-a*k-c*N)*R,e[5]=(t*k-s*C+r*N)*R,e[6]=(g*m-x*p-y*v)*R,e[7]=(h*p-f*m+u*v)*R,e[8]=(a*V-o*C+c*S)*R,e[9]=(n*C-t*V-r*S)*R,e[10]=(x*_-b*m+y*M)*R,e[11]=(d*m-h*_-u*M)*R,e[12]=(o*N-a*B-l*S)*R,e[13]=(t*B-n*N+s*S)*R,e[14]=(b*v-x*P-g*M)*R,e[15]=(h*P-d*v+f*M)*R,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,f=r*c,u=r*h,x=r*d,b=a*h,g=a*d,y=o*d,M=l*c,v=l*h,m=l*d,P=n.x,_=n.y,p=n.z;return s[0]=(1-(b+y))*P,s[1]=(u+m)*P,s[2]=(x-v)*P,s[3]=0,s[4]=(u-m)*_,s[5]=(1-(f+y))*_,s[6]=(g+M)*_,s[7]=0,s[8]=(x+v)*p,s[9]=(g-M)*p,s[10]=(1-(f+b))*p,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=xs.set(s[0],s[1],s[2]).length(),o=xs.set(s[4],s[5],s[6]).length(),l=xs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),zn.copy(this);let c=1/a,h=1/o,d=1/l;return zn.elements[0]*=c,zn.elements[1]*=c,zn.elements[2]*=c,zn.elements[4]*=h,zn.elements[5]*=h,zn.elements[6]*=h,zn.elements[8]*=d,zn.elements[9]*=d,zn.elements[10]*=d,t.setFromRotationMatrix(zn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=In,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(n-s),f=(t+e)/(t-e),u=(n+s)/(n-s),x,b;if(l)x=r/(a-r),b=a*r/(a-r);else if(o===In)x=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===ks)x=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=b,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=In,l=!1){let c=this.elements,h=2/(t-e),d=2/(n-s),f=-(t+e)/(t-e),u=-(n+s)/(n-s),x,b;if(l)x=1/(a-r),b=a/(a-r);else if(o===In)x=-2/(a-r),b=-(a+r)/(a-r);else if(o===ks)x=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=d,c[9]=0,c[13]=u,c[2]=0,c[6]=0,c[10]=x,c[14]=b,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Qo.prototype.isMatrix4=!0;var rt=Qo,xs=new H,zn=new rt,bp=new H(0,0,0),Mp=new H(1,1,1),Di=new H,Fa=new H,wn=new H,mu=new rt,gu=new hn,Qn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],u=s[10];switch(t){case"XYZ":this._y=Math.asin($e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin($e(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-$e(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin($e(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-$e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return mu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(mu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return gu.setFromEuler(this),this.setFromQuaternion(gu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qn.DEFAULT_ORDER="XYZ";var Vs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Sp=0,yu=new H,vs=new hn,hi=new rt,Ua=new H,fr=new H,wp=new H,Tp=new hn,_u=new H(1,0,0),xu=new H(0,1,0),vu=new H(0,0,1),bu={type:"added"},Ep={type:"removed"},bs={type:"childadded",child:null},cc={type:"childremoved",child:null},St=class i extends Vn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=Zi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new H,t=new Qn,n=new hn,s=new H(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new rt},normalMatrix:{value:new qe}}),this.matrix=new rt,this.matrixWorld=new rt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Vs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vs.setFromAxisAngle(e,t),this.quaternion.multiply(vs),this}rotateOnWorldAxis(e,t){return vs.setFromAxisAngle(e,t),this.quaternion.premultiply(vs),this}rotateX(e){return this.rotateOnAxis(_u,e)}rotateY(e){return this.rotateOnAxis(xu,e)}rotateZ(e){return this.rotateOnAxis(vu,e)}translateOnAxis(e,t){return yu.copy(e).applyQuaternion(this.quaternion),this.position.add(yu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(_u,e)}translateY(e){return this.translateOnAxis(xu,e)}translateZ(e){return this.translateOnAxis(vu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(hi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ua.copy(e):Ua.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hi.lookAt(fr,Ua,this.up):hi.lookAt(Ua,fr,this.up),this.quaternion.setFromRotationMatrix(hi),s&&(hi.extractRotation(s.matrixWorld),vs.setFromRotationMatrix(hi),this.quaternion.premultiply(vs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(We("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(bu),bs.child=e,this.dispatchEvent(bs),bs.child=null):We("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ep),cc.child=e,this.dispatchEvent(cc),cc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),hi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),hi.multiply(e.parent.matrixWorld)),e.applyMatrix4(hi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(bu),bs.child=e,this.dispatchEvent(bs),bs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,e,wp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,Tp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),f=a(e.skeletons),u=a(e.animations),x=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),u.length>0&&(n.animations=u),x.length>0&&(n.nodes=x)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};St.DEFAULT_UP=new H(0,1,0);St.DEFAULT_MATRIX_AUTO_UPDATE=!0;St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Rt=class extends St{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ap={type:"move"},Ws=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Rt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Rt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Rt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let b of e.hand.values()){let g=t.getJointPose(b,n),y=this._getHandJoint(c,b);g!==null&&(y.matrix.fromArray(g.transform.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=g.radius),y.visible=g!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),u=.02,x=.005;c.inputState.pinching&&f>u+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=u-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ap)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Rt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ud={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ni={h:0,s:0,l:0},Oa={h:0,s:0,l:0};function hc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ge=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Bt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,it.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=it.workingColorSpace){return this.r=e,this.g=t,this.b=n,it.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=it.workingColorSpace){if(e=mh(e,1),t=$e(t,0,1),n=$e(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=hc(a,r,e+1/3),this.g=hc(a,r,e),this.b=hc(a,r,e-1/3)}return it.colorSpaceToWorking(this,s),this}setStyle(e,t=Bt){function n(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Bt){let n=Ud[e.toLowerCase()];return n!==void 0?this.setHex(n,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=gi(e.r),this.g=gi(e.g),this.b=gi(e.b),this}copyLinearToSRGB(e){return this.r=Us(e.r),this.g=Us(e.g),this.b=Us(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Bt){return it.workingToColorSpace(nn.copy(this),e),Math.round($e(nn.r*255,0,255))*65536+Math.round($e(nn.g*255,0,255))*256+Math.round($e(nn.b*255,0,255))}getHexString(e=Bt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=it.workingColorSpace){it.workingToColorSpace(nn.copy(this),t);let n=nn.r,s=nn.g,r=nn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=it.workingColorSpace){return it.workingToColorSpace(nn.copy(this),t),e.r=nn.r,e.g=nn.g,e.b=nn.b,e}getStyle(e=Bt){it.workingToColorSpace(nn.copy(this),e);let t=nn.r,n=nn.g,s=nn.b;return e!==Bt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Ni),this.setHSL(Ni.h+e,Ni.s+t,Ni.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ni),e.getHSL(Oa);let n=Er(Ni.h,Oa.h,t),s=Er(Ni.s,Oa.s,t),r=Er(Ni.l,Oa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},nn=new Ge;Ge.NAMES=Ud;var Fr=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ge(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Wn=class extends St{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qn,this.environmentIntensity=1,this.environmentRotation=new Qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Hn=new H,ui=new H,uc=new H,di=new H,Ms=new H,Ss=new H,Mu=new H,dc=new H,fc=new H,pc=new H,mc=new Tt,gc=new Tt,yc=new Tt,mi=class i{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Hn.subVectors(e,t),s.cross(Hn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Hn.subVectors(s,t),ui.subVectors(n,t),uc.subVectors(e,t);let a=Hn.dot(Hn),o=Hn.dot(ui),l=Hn.dot(uc),c=ui.dot(ui),h=ui.dot(uc),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let f=1/d,u=(c*l-o*h)*f,x=(a*h-o*l)*f;return r.set(1-u-x,x,u)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,di)===null?!1:di.x>=0&&di.y>=0&&di.x+di.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,di)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,di.x),l.addScaledVector(a,di.y),l.addScaledVector(o,di.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return mc.setScalar(0),gc.setScalar(0),yc.setScalar(0),mc.fromBufferAttribute(e,t),gc.fromBufferAttribute(e,n),yc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(mc,r.x),a.addScaledVector(gc,r.y),a.addScaledVector(yc,r.z),a}static isFrontFacing(e,t,n,s){return Hn.subVectors(n,t),ui.subVectors(e,t),Hn.cross(ui).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Hn.subVectors(this.c,this.b),ui.subVectors(this.a,this.b),Hn.cross(ui).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Ms.subVectors(s,n),Ss.subVectors(r,n),dc.subVectors(e,n);let l=Ms.dot(dc),c=Ss.dot(dc);if(l<=0&&c<=0)return t.copy(n);fc.subVectors(e,s);let h=Ms.dot(fc),d=Ss.dot(fc);if(h>=0&&d<=h)return t.copy(s);let f=l*d-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Ms,a);pc.subVectors(e,r);let u=Ms.dot(pc),x=Ss.dot(pc);if(x>=0&&u<=x)return t.copy(r);let b=u*c-l*x;if(b<=0&&c>=0&&x<=0)return o=c/(c-x),t.copy(n).addScaledVector(Ss,o);let g=h*x-u*d;if(g<=0&&d-h>=0&&u-x>=0)return Mu.subVectors(r,s),o=(d-h)/(d-h+(u-x)),t.copy(s).addScaledVector(Mu,o);let y=1/(g+b+f);return a=b*y,o=f*y,t.copy(n).addScaledVector(Ms,a).addScaledVector(Ss,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ei=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Gn):Gn.fromBufferAttribute(r,a),Gn.applyMatrix4(e.matrixWorld),this.expandByPoint(Gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ba.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ba.copy(n.boundingBox)),Ba.applyMatrix4(e.matrixWorld),this.union(Ba)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Gn),Gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(pr),ka.subVectors(this.max,pr),ws.subVectors(e.a,pr),Ts.subVectors(e.b,pr),Es.subVectors(e.c,pr),Fi.subVectors(Ts,ws),Ui.subVectors(Es,Ts),ss.subVectors(ws,Es);let t=[0,-Fi.z,Fi.y,0,-Ui.z,Ui.y,0,-ss.z,ss.y,Fi.z,0,-Fi.x,Ui.z,0,-Ui.x,ss.z,0,-ss.x,-Fi.y,Fi.x,0,-Ui.y,Ui.x,0,-ss.y,ss.x,0];return!_c(t,ws,Ts,Es,ka)||(t=[1,0,0,0,1,0,0,0,1],!_c(t,ws,Ts,Es,ka))?!1:(za.crossVectors(Fi,Ui),t=[za.x,za.y,za.z],_c(t,ws,Ts,Es,ka))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Gn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(fi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},fi=[new H,new H,new H,new H,new H,new H,new H,new H],Gn=new H,Ba=new ei,ws=new H,Ts=new H,Es=new H,Fi=new H,Ui=new H,ss=new H,pr=new H,ka=new H,za=new H,rs=new H;function _c(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){rs.fromArray(i,r);let o=s.x*Math.abs(rs.x)+s.y*Math.abs(rs.y)+s.z*Math.abs(rs.z),l=e.dot(rs),c=t.dot(rs),h=n.dot(rs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Nt=new H,Ha=new Me,Rp=0,yn=class extends Vn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=fh,this.updateRanges=[],this.gpuType=Un,this.version=0,this._normalizationScale=e!==void 0?Hl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ha.fromBufferAttribute(this,t),Ha.applyMatrix3(e),this.setXY(t,Ha.x,Ha.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix3(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix4(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.applyNormalMatrix(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.transformDirection(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):yh(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):_h(e,this.array)}};var Ur=class extends yn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Or=class extends yn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Je=class extends yn{constructor(e,t,n){super(new Float32Array(e),t,n)}},Cp=new ei,mr=new H,xc=new H,ti=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Cp.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;mr.subVectors(e,this.center);let t=mr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(mr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(xc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(mr.copy(e.center).add(xc)),this.expandByPoint(mr.copy(e.center).sub(xc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Pp=0,Pn=new rt,vc=new St,As=new H,Tn=new ei,gr=new ei,qt=new H,lt=class i extends Vn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pp++}),this.uuid=Zi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(tp(e)?Or:Ur)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new qe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Pn.makeRotationFromQuaternion(e),this.applyMatrix4(Pn),this}rotateX(e){return Pn.makeRotationX(e),this.applyMatrix4(Pn),this}rotateY(e){return Pn.makeRotationY(e),this.applyMatrix4(Pn),this}rotateZ(e){return Pn.makeRotationZ(e),this.applyMatrix4(Pn),this}translate(e,t,n){return Pn.makeTranslation(e,t,n),this.applyMatrix4(Pn),this}scale(e,t,n){return Pn.makeScale(e,t,n),this.applyMatrix4(Pn),this}lookAt(e){return vc.lookAt(e),vc.updateMatrix(),this.applyMatrix4(vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(As).negate(),this.translate(As.x,As.y,As.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Je(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ei);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Tn.setFromBufferAttribute(r),this.morphTargetsRelative?(qt.addVectors(this.boundingBox.min,Tn.min),this.boundingBox.expandByPoint(qt),qt.addVectors(this.boundingBox.max,Tn.max),this.boundingBox.expandByPoint(qt)):(this.boundingBox.expandByPoint(Tn.min),this.boundingBox.expandByPoint(Tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&We('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(e){let n=this.boundingSphere.center;if(Tn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];gr.setFromBufferAttribute(o),this.morphTargetsRelative?(qt.addVectors(Tn.min,gr.min),Tn.expandByPoint(qt),qt.addVectors(Tn.max,gr.max),Tn.expandByPoint(qt)):(Tn.expandByPoint(gr.min),Tn.expandByPoint(gr.max))}Tn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)qt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(qt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)qt.fromBufferAttribute(o,c),l&&(As.fromBufferAttribute(e,c),qt.add(As)),s=Math.max(s,n.distanceToSquared(qt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&We('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){We("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new yn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let N=0;N<n.count;N++)o[N]=new H,l[N]=new H;let h=new H,d=new H,f=new H,u=new Me,x=new Me,b=new Me,g=new H,y=new H;function M(N,C,B){c[N]=c[C]=c[B]=1,h.fromBufferAttribute(n,N),d.fromBufferAttribute(n,C),f.fromBufferAttribute(n,B),u.fromBufferAttribute(r,N),x.fromBufferAttribute(r,C),b.fromBufferAttribute(r,B),d.sub(h),f.sub(h),x.sub(u),b.sub(u);let V=1/(x.x*b.y-b.x*x.y);isFinite(V)&&(g.copy(d).multiplyScalar(b.y).addScaledVector(f,-x.y).multiplyScalar(V),y.copy(f).multiplyScalar(x.x).addScaledVector(d,-b.x).multiplyScalar(V),o[N].add(g),o[C].add(g),o[B].add(g),l[N].add(y),l[C].add(y),l[B].add(y))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let N=0,C=v.length;N<C;++N){let B=v[N],V=B.start,k=B.count;for(let D=V,R=V+k;D<R;D+=3)M(e.getX(D+0),e.getX(D+1),e.getX(D+2))}let m=new H,P=new H,_=new H,p=new H;function S(N){_.fromBufferAttribute(s,N),p.copy(_);let C=o[N];m.copy(C),m.sub(_.multiplyScalar(_.dot(C))).normalize(),P.crossVectors(p,C);let V=P.dot(l[N])<0?-1:1;a.setXYZW(N,m.x,m.y,m.z,V)}for(let N=0,C=n.count;N<C;++N)c[N]&&S(N);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new yn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,u=n.count;f<u;f++)n.setXYZ(f,0,0,0);let s=new H,r=new H,a=new H,o=new H,l=new H,c=new H,h=new H,d=new H;if(e)for(let f=0,u=e.count;f<u;f+=3){let x=e.getX(f+0),b=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,g),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,x),l.fromBufferAttribute(n,b),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(x,o.x,o.y,o.z),n.setXYZ(b,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,u=t.count;f<u;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)qt.fromBufferAttribute(e,t),qt.normalize(),e.setXYZ(t,qt.x,qt.y,qt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,f=new c.constructor(l.length*h),u=0,x=0;for(let b=0,g=l.length;b<g;b++){o.isInterleavedBufferAttribute?u=l[b]*o.data.stride+o.offset:u=l[b]*h;for(let y=0;y<h;y++)f[x++]=c[u++]}return new yn(f,h,d)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let f=c[h],u=e(f,n);l.push(u)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){let u=c[d];h.push(u.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let f=0,u=d.length;f<u;f++)h.push(d[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ao=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=fh,this.updateRanges=[],this.version=0,this.uuid=Zi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Su(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Su(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Su(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Zi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var ln=new H,Br=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Hl(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)ln.fromBufferAttribute(this,t),ln.applyMatrix4(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ln.fromBufferAttribute(this,t),ln.applyNormalMatrix(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ln.fromBufferAttribute(this,t),ln.transformDirection(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Dr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new yn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Dr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):yh(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):_h(e,this.data.array)}},bc=new H,Ip=new H,Lp=new qe,En=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=bc.subVectors(n,t).cross(Ip.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(bc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Lp.getNormalMatrix(e),s=this.coplanarPoint(bc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Dp=0,Ln=class extends Vn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Dp++}),this.uuid=Zi(),this.name="",this.type="Material",this.blending=js,this.side=si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zc,this.blendDst=$c,this.blendEquation=ds,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ge(0,0,0),this.blendAlpha=0,this.depthFunc=Os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ed,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=po,this.stencilZFail=po,this.stencilZPass=po,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ge().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new En().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Me().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Me().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Bi=class extends Ln{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ge(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Rs,yr=new H,Cs=new H,Ps=new H,Is=new Me,_r=new Me,Od=new rt,Ga=new H,xr=new H,Va=new H,wu=new Me,Mc=new Me,Tu=new Me,ls=class extends St{constructor(e=new Bi){if(super(),this.isSprite=!0,this.type="Sprite",Rs===void 0){Rs=new lt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Ao(t,5);Rs.setIndex([0,1,2,0,2,3]),Rs.setAttribute("position",new Br(n,3,0,!1)),Rs.setAttribute("uv",new Br(n,2,3,!1))}this.geometry=Rs,this.material=e,this.center=new Me(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&We('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Cs.setFromMatrixScale(this.matrixWorld),Od.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ps.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Cs.multiplyScalar(-Ps.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Wa(Ga.set(-.5,-.5,0),Ps,a,Cs,s,r),Wa(xr.set(.5,-.5,0),Ps,a,Cs,s,r),Wa(Va.set(.5,.5,0),Ps,a,Cs,s,r),wu.set(0,0),Mc.set(1,0),Tu.set(1,1);let o=e.ray.intersectTriangle(Ga,xr,Va,!1,yr);if(o===null&&(Wa(xr.set(-.5,.5,0),Ps,a,Cs,s,r),Mc.set(0,1),o=e.ray.intersectTriangle(Ga,Va,xr,!1,yr),o===null))return;let l=e.ray.origin.distanceTo(yr);l<e.near||l>e.far||t.push({distance:l,point:yr.clone(),uv:mi.getInterpolation(yr,Ga,xr,Va,wu,Mc,Tu,new Me),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Wa(i,e,t,n,s,r){Is.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(_r.x=r*Is.x-s*Is.y,_r.y=s*Is.x+r*Is.y):_r.copy(Is),i.copy(e),i.x+=_r.x,i.y+=_r.y,i.applyMatrix4(Od)}var pi=new H,Sc=new H,qa=new H,Xa=new H,_i=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,pi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=pi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(pi.copy(this.origin).addScaledVector(this.direction,t),pi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Sc.copy(e).add(t).multiplyScalar(.5),qa.copy(t).sub(e).normalize(),Xa.copy(this.origin).sub(Sc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(qa),o=Xa.dot(this.direction),l=-Xa.dot(qa),c=Xa.lengthSq(),h=Math.abs(1-a*a),d,f,u,x;if(h>0)if(d=a*l-o,f=a*o-l,x=r*h,d>=0)if(f>=-x)if(f<=x){let b=1/h;d*=b,f*=b,u=d*(d+a*f+2*o)+f*(a*d+f+2*l)+c}else f=r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;else f<=-x?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c):f<=x?(d=0,f=Math.min(Math.max(-r,-l),r),u=f*(f+2*l)+c):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Sc).addScaledVector(qa,f),u}intersectSphere(e,t){if(e.radius<0)return null;pi.subVectors(e.center,this.origin);let n=pi.dot(this.direction),s=pi.dot(pi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-f.z)*d,l=(e.max.z-f.z)*d):(o=(e.max.z-f.z)*d,l=(e.min.z-f.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,pi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,f=e.y-a.y,u=e.z-a.z,x=t.x-a.x,b=t.y-a.y,g=t.z-a.z,y=n.x-a.x,M=n.y-a.y,v=n.z-a.z,m=Math.abs(l),P=Math.abs(c),_=Math.abs(h),p,S,N,C,B,V,k,D,R,A,U,F;if(m>=P&&m>=_?(N=l,V=d,R=x,F=y,l>=0?(p=c,S=h,C=f,B=u,k=b,D=g,A=M,U=v):(p=h,S=c,C=u,B=f,k=g,D=b,A=v,U=M)):P>=_?(N=c,V=f,R=b,F=M,c>=0?(p=h,S=l,C=u,B=d,k=g,D=x,A=v,U=y):(p=l,S=h,C=d,B=u,k=x,D=g,A=y,U=v)):(N=h,V=u,R=g,F=v,h>=0?(p=l,S=c,C=d,B=f,k=x,D=b,A=y,U=M):(p=c,S=l,C=f,B=d,k=b,D=x,A=M,U=y)),N===0)return null;let G=p/N,X=S/N,Y=1/N,Q=C-G*V,se=B-X*V,Z=k-G*R,oe=D-X*R,ce=A-G*F,ee=U-X*F,le=ce*oe-ee*Z,Ee=Q*ee-se*ce,Fe=Z*se-oe*Q;if(s){if(le<0||Ee<0||Fe<0)return null}else if((le<0||Ee<0||Fe<0)&&(le>0||Ee>0||Fe>0))return null;let Se=le+Ee+Fe;if(Se===0)return null;let ze=Y*(le*V+Ee*R+Fe*F);return(Se>0?ze<0:ze>0)?null:this.at(ze/Se,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Dn=class extends Ln{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=el,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Eu=new rt,as=new _i,Ya=new ti,Au=new H,Za=new H,$a=new H,Ja=new H,wc=new H,Ka=new H,Ru=new H,ja=new H,Ue=class extends St{constructor(e=new lt,t=new Dn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Ka.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],d=r[l];h!==0&&(wc.fromBufferAttribute(d,e),a?Ka.addScaledVector(wc,h):Ka.addScaledVector(wc.sub(t),h))}t.add(Ka)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ya.copy(n.boundingSphere),Ya.applyMatrix4(r),as.copy(e.ray).recast(e.near),!(Ya.containsPoint(as.origin)===!1&&(as.intersectSphere(Ya,Au)===null||as.origin.distanceToSquared(Au)>(e.far-e.near)**2))&&(Eu.copy(r).invert(),as.copy(e.ray).applyMatrix4(Eu),!(n.boundingBox!==null&&as.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,as)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,b=f.length;x<b;x++){let g=f[x],y=a[g.materialIndex],M=Math.max(g.start,u.start),v=Math.min(o.count,Math.min(g.start+g.count,u.start+u.count));for(let m=M,P=v;m<P;m+=3){let _=o.getX(m),p=o.getX(m+1),S=o.getX(m+2);s=Qa(this,y,e,n,c,h,d,_,p,S),s&&(s.faceIndex=Math.floor(m/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,u.start),b=Math.min(o.count,u.start+u.count);for(let g=x,y=b;g<y;g+=3){let M=o.getX(g),v=o.getX(g+1),m=o.getX(g+2);s=Qa(this,a,e,n,c,h,d,M,v,m),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let x=0,b=f.length;x<b;x++){let g=f[x],y=a[g.materialIndex],M=Math.max(g.start,u.start),v=Math.min(l.count,Math.min(g.start+g.count,u.start+u.count));for(let m=M,P=v;m<P;m+=3){let _=m,p=m+1,S=m+2;s=Qa(this,y,e,n,c,h,d,_,p,S),s&&(s.faceIndex=Math.floor(m/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,u.start),b=Math.min(l.count,u.start+u.count);for(let g=x,y=b;g<y;g+=3){let M=g,v=g+1,m=g+2;s=Qa(this,a,e,n,c,h,d,M,v,m),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Np(i,e,t,n,s,r,a,o){let l;if(e.side===Zt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===si,o),l===null)return null;ja.copy(o),ja.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(ja);return c<t.near||c>t.far?null:{distance:c,point:ja.clone(),object:i}}function Qa(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Za),i.getVertexPosition(l,$a),i.getVertexPosition(c,Ja);let h=Np(i,e,t,n,Za,$a,Ja,Ru);if(h){let d=new H;mi.getBarycoord(Ru,Za,$a,Ja,d),s&&(h.uv=mi.getInterpolatedAttribute(s,o,l,c,d,new Me)),r&&(h.uv1=mi.getInterpolatedAttribute(r,o,l,c,d,new Me)),a&&(h.normal=mi.getInterpolatedAttribute(a,o,l,c,d,new H),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new H,materialIndex:0};mi.getNormal(Za,$a,Ja,f.normal),h.face=f,h.barycoord=d}return h}var kr=class extends un{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Xt,h=Xt,d,f){super(null,a,o,l,c,h,s,r,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zr=class extends yn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ls=new rt,Cu=new rt,eo=[],Pu=new ei,Fp=new rt,vr=new Ue,br=new ti,Hr=class extends Ue{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new zr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Fp)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ei),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),Pu.copy(e.boundingBox).applyMatrix4(Ls),this.boundingBox.union(Pu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ti),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),br.copy(e.boundingSphere).applyMatrix4(Ls),this.boundingSphere.union(br)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(vr.geometry=this.geometry,vr.material=this.material,vr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),br.copy(this.boundingSphere),br.applyMatrix4(n),e.ray.intersectsSphere(br)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ls),Cu.multiplyMatrices(n,Ls),vr.matrixWorld=Cu,vr.raycast(e,eo);for(let a=0,o=eo.length;a<o;a++){let l=eo[a];l.instanceId=r,l.object=this,t.push(l)}eo.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new zr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new kr(new Float32Array(s*this.count),s,this.count,ol,Un));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},os=new ti,Up=new Me(.5,.5),to=new H,ki=class{constructor(e=new En,t=new En,n=new En,s=new En,r=new En,a=new En){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=In,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],f=r[6],u=r[7],x=r[8],b=r[9],g=r[10],y=r[11],M=r[12],v=r[13],m=r[14],P=r[15];if(s[0].setComponents(c-a,u-h,y-x,P-M).normalize(),s[1].setComponents(c+a,u+h,y+x,P+M).normalize(),s[2].setComponents(c+o,u+d,y+b,P+v).normalize(),s[3].setComponents(c-o,u-d,y-b,P-v).normalize(),n)s[4].setComponents(l,f,g,m).normalize(),s[5].setComponents(c-l,u-f,y-g,P-m).normalize();else if(s[4].setComponents(c-l,u-f,y-g,P-m).normalize(),t===In)s[5].setComponents(c+l,u+f,y+g,P+m).normalize();else if(t===ks)s[5].setComponents(l,f,g,m).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),os.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),os.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(os)}intersectsSprite(e){os.center.set(0,0,0);let t=Up.distanceTo(e.center);return os.radius=.7071067811865476+t,os.applyMatrix4(e.matrixWorld),this.intersectsSphere(os)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(to.x=s.normal.x>0?e.max.x:e.min.x,to.y=s.normal.y>0?e.max.y:e.min.y,to.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(to)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Iu=new rt,Ro=class i{constructor(){this.coordinateSystem=In,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Iu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ki),n[s].setFromProjectionMatrix(Iu,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ki),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var sn=class extends Ln{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ge(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Co=new H,Po=new H,Lu=new rt,Mr=new _i,no=new ti,Tc=new H,Du=new H,dn=class extends St{constructor(e=new lt,t=new sn){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Co.fromBufferAttribute(t,s-1),Po.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Co.distanceTo(Po);e.setAttribute("lineDistance",new Je(n,1))}else He("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),no.copy(n.boundingSphere),no.applyMatrix4(s),no.radius+=r,e.ray.intersectsSphere(no)===!1)return;Lu.copy(s).invert(),Mr.copy(e.ray).applyMatrix4(Lu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),x=Math.min(h.count,a.start+a.count);for(let b=u,g=x-1;b<g;b+=c){let y=h.getX(b),M=h.getX(b+1),v=io(this,e,Mr,l,y,M,b);v&&t.push(v)}if(this.isLineLoop){let b=h.getX(x-1),g=h.getX(u),y=io(this,e,Mr,l,b,g,x-1);y&&t.push(y)}}else{let u=Math.max(0,a.start),x=Math.min(f.count,a.start+a.count);for(let b=u,g=x-1;b<g;b+=c){let y=io(this,e,Mr,l,b,b+1,b);y&&t.push(y)}if(this.isLineLoop){let b=io(this,e,Mr,l,x-1,u,x-1);b&&t.push(b)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function io(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(Co.fromBufferAttribute(o,s),Po.fromBufferAttribute(o,r),t.distanceSqToSegment(Co,Po,Tc,Du)>n)return;Tc.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Tc);if(!(c<e.near||c>e.far))return{distance:c,point:Du.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Nu=new H,Fu=new H,Io=class extends dn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Nu.fromBufferAttribute(t,s),Fu.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Nu.distanceTo(Fu);e.setAttribute("lineDistance",new Je(n,1))}else He("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var qs=class extends Ln{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ge(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Uu=new rt,Fc=new _i,so=new ti,ro=new H,Gr=class extends St{constructor(e=new lt,t=new qs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),so.copy(n.boundingSphere),so.applyMatrix4(s),so.radius+=r,e.ray.intersectsSphere(so)===!1)return;Uu.copy(s).invert(),Fc.copy(e.ray).applyMatrix4(Uu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),u=Math.min(c.count,a.start+a.count);for(let x=f,b=u;x<b;x++){let g=c.getX(x);ro.fromBufferAttribute(d,g),Ou(ro,g,l,s,e,t,this)}}else{let f=Math.max(0,a.start),u=Math.min(d.count,a.start+a.count);for(let x=f,b=u;x<b;x++)ro.fromBufferAttribute(d,x),Ou(ro,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Ou(i,e,t,n,s,r,a){let o=Fc.distanceSqToPoint(i);if(o<t){let l=new H;Fc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Vr=class extends un{constructor(e=[],t=fs,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},xi=class extends un{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var vi=class extends un{constructor(e,t,n=qn,s,r,a,o=Xt,l=Xt,c,h=yi,d=1){if(h!==yi&&h!==Ei)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:d};super(f,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Gs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Wr=class extends vi{constructor(e,t=qn,n=fs,s,r,a=Xt,o=Xt,l,c=yi){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},qr=class extends un{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Rn=class i extends lt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],f=0,u=0;x("z","y","x",-1,-1,n,t,e,a,r,0),x("z","y","x",1,-1,n,t,-e,a,r,1),x("x","z","y",1,1,e,n,t,s,a,2),x("x","z","y",1,-1,e,n,-t,s,a,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Je(c,3)),this.setAttribute("normal",new Je(h,3)),this.setAttribute("uv",new Je(d,2));function x(b,g,y,M,v,m,P,_,p,S,N){let C=m/p,B=P/S,V=m/2,k=P/2,D=_/2,R=p+1,A=S+1,U=0,F=0,G=new H;for(let X=0;X<A;X++){let Y=X*B-k;for(let Q=0;Q<R;Q++){let se=Q*C-V;G[b]=se*M,G[g]=Y*v,G[y]=D,c.push(G.x,G.y,G.z),G[b]=0,G[g]=0,G[y]=_>0?1:-1,h.push(G.x,G.y,G.z),d.push(Q/p),d.push(1-X/S),U+=1}}for(let X=0;X<S;X++)for(let Y=0;Y<p;Y++){let Q=f+Y+R*X,se=f+Y+R*(X+1),Z=f+(Y+1)+R*(X+1),oe=f+(Y+1)+R*X;l.push(Q,se,oe),l.push(se,Z,oe),F+=6}o.addGroup(u,F,N),u+=F,f+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Xr=class i extends lt{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,d=Math.PI/2*e,f=t,u=2*d+f,x=n*2+r,b=s+1,g=new H,y=new H;for(let M=0;M<=x;M++){let v=0,m=0,P=0,_=0;if(M<=n){let N=M/n,C=N*Math.PI/2;m=-h-e*Math.cos(C),P=e*Math.sin(C),_=-e*Math.cos(C),v=N*d}else if(M<=n+r){let N=(M-n)/r;m=-h+N*t,P=e,_=0,v=d+N*f}else{let N=(M-n-r)/n,C=N*Math.PI/2;m=h+e*Math.sin(C),P=e*Math.cos(C),_=e*Math.sin(C),v=d+f+N*d}let p=Math.max(0,Math.min(1,v/u)),S=0;M===0?S=.5/s:M===x&&(S=-.5/s);for(let N=0;N<=s;N++){let C=N/s,B=C*Math.PI*2,V=Math.sin(B),k=Math.cos(B);y.x=-P*k,y.y=m,y.z=P*V,o.push(y.x,y.y,y.z),g.set(-P*k,_,P*V),g.normalize(),l.push(g.x,g.y,g.z),c.push(C+S,p)}if(M>0){let N=(M-1)*b;for(let C=0;C<s;C++){let B=N+C,V=N+C+1,k=M*b+C,D=M*b+C+1;a.push(B,V,k),a.push(V,D,k)}}}this.setIndex(a),this.setAttribute("position",new Je(o,3)),this.setAttribute("normal",new Je(l,3)),this.setAttribute("uv",new Je(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},zi=class i extends lt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new H,h=new Me;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,f=3;d<=t;d++,f+=3){let u=n+d/t*s;c.x=e*Math.cos(u),c.y=e*Math.sin(u),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Je(a,3)),this.setAttribute("normal",new Je(o,3)),this.setAttribute("uv",new Je(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Nn=class i extends lt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],f=[],u=[],x=0,b=[],g=n/2,y=0;M(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new Je(d,3)),this.setAttribute("normal",new Je(f,3)),this.setAttribute("uv",new Je(u,2));function M(){let m=new H,P=new H,_=0,p=(t-e)/n;for(let S=0;S<=r;S++){let N=[],C=S/r,B=C*(t-e)+e;for(let V=0;V<=s;V++){let k=V/s,D=k*l+o,R=Math.sin(D),A=Math.cos(D);P.x=B*R,P.y=-C*n+g,P.z=B*A,d.push(P.x,P.y,P.z),m.set(R,p,A).normalize(),f.push(m.x,m.y,m.z),u.push(k,1-C),N.push(x++)}b.push(N)}for(let S=0;S<s;S++)for(let N=0;N<r;N++){let C=b[N][S],B=b[N+1][S],V=b[N+1][S+1],k=b[N][S+1];(e>0||N!==0)&&(h.push(C,B,k),_+=3),(t>0||N!==r-1)&&(h.push(B,V,k),_+=3)}c.addGroup(y,_,0),y+=_}function v(m){let P=x,_=new Me,p=new H,S=0,N=m===!0?e:t,C=m===!0?1:-1;for(let V=1;V<=s;V++)d.push(0,g*C,0),f.push(0,C,0),u.push(.5,.5),x++;let B=x;for(let V=0;V<=s;V++){let D=V/s*l+o,R=Math.cos(D),A=Math.sin(D);p.x=N*A,p.y=g*C,p.z=N*R,d.push(p.x,p.y,p.z),f.push(0,C,0),_.x=R*.5+.5,_.y=A*.5*C+.5,u.push(_.x,_.y),x++}for(let V=0;V<s;V++){let k=P+V,D=B+V;m===!0?h.push(D,D+1,k):h.push(D+1,D,k),S+=3}c.addGroup(y,S,m===!0?1:2),y+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},bi=class i extends Nn{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var _n=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){He("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,u=(a-h)/f;return(s+u)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Me:new H);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new H,s=[],r=[],a=[],o=new H,l=new rt;for(let u=0;u<=e;u++){let x=u/e;s[u]=this.getTangentAt(x,new H)}r[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let u=1;u<=e;u++){if(r[u]=r[u-1].clone(),a[u]=a[u-1].clone(),o.crossVectors(s[u-1],s[u]),o.length()>Number.EPSILON){o.normalize();let x=Math.acos($e(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(l.makeRotationAxis(o,x))}a[u].crossVectors(s[u],r[u])}if(t===!0){let u=Math.acos($e(r[0].dot(r[e]),-1,1));u/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(u=-u);for(let x=1;x<=e;x++)r[x].applyMatrix4(l.makeRotationAxis(s[x],u*x)),a[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Yr=class extends _n{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Me){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),f=l-this.aX,u=c-this.aY;l=f*h-u*d+this.aX,c=f*d+u*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Lo=class extends Yr{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function vh(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,u=(o-a)/h-(l-a)/(h+d)+(l-o)/d;f*=h,u*=h,s(a,o,f,u)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Bu=new H,ku=new H,Ec=new vh,Ac=new vh,Rc=new vh,Mi=class extends _n{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new H){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(ku.subVectors(s[0],s[1]).add(s[0]),c=ku);let d=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Bu.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Bu),this.curveType==="centripetal"||this.curveType==="chordal"){let u=this.curveType==="chordal"?.5:.25,x=Math.pow(c.distanceToSquared(d),u),b=Math.pow(d.distanceToSquared(f),u),g=Math.pow(f.distanceToSquared(h),u);b<1e-4&&(b=1),x<1e-4&&(x=b),g<1e-4&&(g=b),Ec.initNonuniformCatmullRom(c.x,d.x,f.x,h.x,x,b,g),Ac.initNonuniformCatmullRom(c.y,d.y,f.y,h.y,x,b,g),Rc.initNonuniformCatmullRom(c.z,d.z,f.z,h.z,x,b,g)}else this.curveType==="catmullrom"&&(Ec.initCatmullRom(c.x,d.x,f.x,h.x,this.tension),Ac.initCatmullRom(c.y,d.y,f.y,h.y,this.tension),Rc.initCatmullRom(c.z,d.z,f.z,h.z,this.tension));return n.set(Ec.calc(l),Ac.calc(l),Rc.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new H().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function zu(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function Op(i,e){let t=1-i;return t*t*e}function Bp(i,e){return 2*(1-i)*i*e}function kp(i,e){return i*i*e}function Ar(i,e,t,n){return Op(i,e)+Bp(i,t)+kp(i,n)}function zp(i,e){let t=1-i;return t*t*t*e}function Hp(i,e){let t=1-i;return 3*t*t*i*e}function Gp(i,e){return 3*(1-i)*i*i*e}function Vp(i,e){return i*i*i*e}function Rr(i,e,t,n,s){return zp(i,e)+Hp(i,t)+Gp(i,n)+Vp(i,s)}var Do=class extends _n{constructor(e=new Me,t=new Me,n=new Me,s=new Me){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Me){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Rr(e,s.x,r.x,a.x,o.x),Rr(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},No=class extends _n{constructor(e=new H,t=new H,n=new H,s=new H){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new H){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Rr(e,s.x,r.x,a.x,o.x),Rr(e,s.y,r.y,a.y,o.y),Rr(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Fo=class extends _n{constructor(e=new Me,t=new Me){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Me){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Me){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Uo=class extends _n{constructor(e=new H,t=new H){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new H){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oo=class extends _n{constructor(e=new Me,t=new Me,n=new Me){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Me){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Ar(e,s.x,r.x,a.x),Ar(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zr=class extends _n{constructor(e=new H,t=new H,n=new H){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new H){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Ar(e,s.x,r.x,a.x),Ar(e,s.y,r.y,a.y),Ar(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bo=class extends _n{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Me){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(zu(o,l.x,c.x,h.x,d.x),zu(o,l.y,c.y,h.y,d.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Me().fromArray(s))}return this}},Wp=Object.freeze({__proto__:null,ArcCurve:Lo,CatmullRomCurve3:Mi,CubicBezierCurve:Do,CubicBezierCurve3:No,EllipseCurve:Yr,LineCurve:Fo,LineCurve3:Uo,QuadraticBezierCurve:Oo,QuadraticBezierCurve3:Zr,SplineCurve:Bo});function qp(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=Bd(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=Jp(i,e,r,t)),i.length>80*t){o=i[0],l=i[1];let h=o,d=l;for(let f=t;f<s;f+=t){let u=i[f],x=i[f+1];u<o&&(o=u),x<l&&(l=x),u>h&&(h=u),x>d&&(d=x)}c=Math.max(h-o,d-l),c=c!==0?32767/c:0}return $r(r,a,t,o,l,c,0),a}function Bd(i,e,t,n,s){let r;if(s===om(i,e,t,n)>0)for(let a=e;a<t;a+=n)r=Hu(a/n|0,i[a],i[a+1],r);else for(let a=t-n;a>=e;a-=n)r=Hu(a/n|0,i[a],i[a+1],r);return r&&Xs(r,r.next)&&(Kr(r),r=r.next),r}function cs(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Xs(t,t.next)||At(t.prev,t,t.next)===0)){if(Kr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function $r(i,e,t,n,s,r,a){if(!i)return;!a&&r&&tm(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Yp(i,n,s,r):Xp(i)){e.push(l.i,i.i,c.i),Kr(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Zp(cs(i),e),$r(i,e,t,n,s,r,2)):a===2&&$p(i,e,t,n,s,r):$r(cs(i),e,t,n,s,r,1);break}}}function Xp(i){let e=i.prev,t=i,n=i.next;if(At(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(s,r,a),d=Math.min(o,l,c),f=Math.max(s,r,a),u=Math.max(o,l,c),x=n.next;for(;x!==e;){if(x.x>=h&&x.x<=f&&x.y>=d&&x.y<=u&&Sr(s,o,r,l,a,c,x.x,x.y)&&At(x.prev,x,x.next)>=0)return!1;x=x.next}return!0}function Yp(i,e,t,n){let s=i.prev,r=i,a=i.next;if(At(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,d=r.y,f=a.y,u=Math.min(o,l,c),x=Math.min(h,d,f),b=Math.max(o,l,c),g=Math.max(h,d,f),y=Uc(u,x,e,t,n),M=Uc(b,g,e,t,n),v=i.prevZ,m=i.nextZ;for(;v&&v.z>=y&&m&&m.z<=M;){if(v.x>=u&&v.x<=b&&v.y>=x&&v.y<=g&&v!==s&&v!==a&&Sr(o,h,l,d,c,f,v.x,v.y)&&At(v.prev,v,v.next)>=0||(v=v.prevZ,m.x>=u&&m.x<=b&&m.y>=x&&m.y<=g&&m!==s&&m!==a&&Sr(o,h,l,d,c,f,m.x,m.y)&&At(m.prev,m,m.next)>=0))return!1;m=m.nextZ}for(;v&&v.z>=y;){if(v.x>=u&&v.x<=b&&v.y>=x&&v.y<=g&&v!==s&&v!==a&&Sr(o,h,l,d,c,f,v.x,v.y)&&At(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;m&&m.z<=M;){if(m.x>=u&&m.x<=b&&m.y>=x&&m.y<=g&&m!==s&&m!==a&&Sr(o,h,l,d,c,f,m.x,m.y)&&At(m.prev,m,m.next)>=0)return!1;m=m.nextZ}return!0}function Zp(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Xs(n,s)&&zd(n,t,t.next,s)&&Jr(n,s)&&Jr(s,n)&&(e.push(n.i,t.i,s.i),Kr(t),Kr(t.next),t=i=s),t=t.next}while(t!==i);return cs(t)}function $p(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&sm(a,o)){let l=Hd(a,o);a=cs(a,a.next),l=cs(l,l.next),$r(a,e,t,n,s,r,0),$r(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Jp(i,e,t,n){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=Bd(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(im(c))}s.sort(Kp);for(let r=0;r<s.length;r++)t=jp(s[r],t);return t}function Kp(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function jp(i,e){let t=Qp(i,e);if(!t)return e;let n=Hd(t,i);return cs(n,n.next),cs(t,t.next)}function Qp(i,e){let t=e,n=i.x,s=i.y,r=-1/0,a;if(Xs(i,t))return t;do{if(Xs(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let d=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=n&&d>r&&(r=d,a=t.x<t.next.x?t:t.next,d===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&kd(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let d=Math.abs(s-t.y)/(n-t.x);Jr(t,i)&&(d<h||d===h&&(t.x>a.x||t.x===a.x&&em(a,t)))&&(a=t,h=d)}t=t.next}while(t!==o);return a}function em(i,e){return At(i.prev,i,e.prev)<0&&At(e.next,i,i.next)<0}function tm(i,e,t,n){let s=i;do s.z===0&&(s.z=Uc(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,nm(s)}function nm(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,t*=2}while(e>1);return i}function Uc(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function im(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function kd(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function Sr(i,e,t,n,s,r,a,o){return!(i===a&&e===o)&&kd(i,e,t,n,s,r,a,o)}function sm(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!rm(i,e)&&(Jr(i,e)&&Jr(e,i)&&am(i,e)&&(At(i.prev,i,e.prev)||At(i,e.prev,e))||Xs(i,e)&&At(i.prev,i,i.next)>0&&At(e.prev,e,e.next)>0)}function At(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Xs(i,e){return i.x===e.x&&i.y===e.y}function zd(i,e,t,n){let s=oo(At(i,e,t)),r=oo(At(i,e,n)),a=oo(At(t,n,i)),o=oo(At(t,n,e));return!!(s!==r&&a!==o||s===0&&ao(i,t,e)||r===0&&ao(i,n,e)||a===0&&ao(t,i,n)||o===0&&ao(t,e,n))}function ao(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function oo(i){return i>0?1:i<0?-1:0}function rm(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&zd(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Jr(i,e){return At(i.prev,i,i.next)<0?At(i,e,i.next)>=0&&At(i,i.prev,e)>=0:At(i,e,i.prev)<0||At(i,i.next,e)<0}function am(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Hd(i,e){let t=Oc(i.i,i.x,i.y),n=Oc(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Hu(i,e,t,n){let s=Oc(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Kr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Oc(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function om(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Bc=class{static triangulate(e,t,n=2){return qp(e,t,n)}},jr=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];Gu(e),Vu(n,e);let a=e.length;t.forEach(Gu);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Vu(n,t[l]);let o=Bc.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Gu(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Vu(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Qr=class i extends lt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,f=t/l,u=[],x=[],b=[],g=[];for(let y=0;y<h;y++){let M=y*f-a;for(let v=0;v<c;v++){let m=v*d-r;x.push(m,-M,0),b.push(0,0,1),g.push(v/o),g.push(1-y/l)}}for(let y=0;y<l;y++)for(let M=0;M<o;M++){let v=M+c*y,m=M+c*(y+1),P=M+1+c*(y+1),_=M+1+c*y;u.push(v,m,_),u.push(m,P,_)}this.setIndex(u),this.setAttribute("position",new Je(x,3)),this.setAttribute("normal",new Je(b,3)),this.setAttribute("uv",new Je(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var hs=class i extends lt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new H,f=new H,u=[],x=[],b=[],g=[];for(let y=0;y<=n;y++){let M=[],v=y/n,m=a+v*o,P=e*Math.cos(m),_=Math.sqrt(e*e-P*P),p=0;y===0&&a===0?p=.5/t:y===n&&l===Math.PI&&(p=-.5/t);for(let S=0;S<=t;S++){let N=S/t,C=s+N*r;d.x=-_*Math.cos(C),d.y=P,d.z=_*Math.sin(C),x.push(d.x,d.y,d.z),f.copy(d).normalize(),b.push(f.x,f.y,f.z),g.push(N+p,1-v),M.push(c++)}h.push(M)}for(let y=0;y<n;y++)for(let M=0;M<t;M++){let v=h[y][M+1],m=h[y][M],P=h[y+1][M],_=h[y+1][M+1];(y!==0||a>0)&&u.push(v,m,_),(y!==n-1||l<Math.PI)&&u.push(m,P,_)}this.setIndex(u),this.setAttribute("position",new Je(x,3)),this.setAttribute("normal",new Je(b,3)),this.setAttribute("uv",new Je(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ni=class i extends lt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],d=[],f=new H,u=new H,x=new H;for(let b=0;b<=n;b++){let g=a+b/n*o;for(let y=0;y<=s;y++){let M=y/s*r;u.x=(e+t*Math.cos(g))*Math.cos(M),u.y=(e+t*Math.cos(g))*Math.sin(M),u.z=t*Math.sin(g),c.push(u.x,u.y,u.z),f.x=e*Math.cos(M),f.y=e*Math.sin(M),x.subVectors(u,f).normalize(),h.push(x.x,x.y,x.z),d.push(y/s),d.push(b/n)}}for(let b=1;b<=n;b++)for(let g=1;g<=s;g++){let y=(s+1)*b+g-1,M=(s+1)*(b-1)+g-1,v=(s+1)*(b-1)+g,m=(s+1)*b+g;l.push(y,M,m),l.push(M,v,m)}this.setIndex(l),this.setAttribute("position",new Je(c,3)),this.setAttribute("normal",new Je(h,3)),this.setAttribute("uv",new Je(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var Hi=class i extends lt{constructor(e=new Zr(new H(-1,-1,0),new H(-1,1,0),new H(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new H,l=new H,c=new Me,h=new H,d=[],f=[],u=[],x=[];b(),this.setIndex(x),this.setAttribute("position",new Je(d,3)),this.setAttribute("normal",new Je(f,3)),this.setAttribute("uv",new Je(u,2));function b(){for(let v=0;v<t;v++)g(v);g(r===!1?t:0),M(),y()}function g(v){h=e.getPointAt(v/t,h);let m=a.normals[v],P=a.binormals[v];for(let _=0;_<=s;_++){let p=_/s*Math.PI*2,S=Math.sin(p),N=-Math.cos(p);l.x=N*m.x+S*P.x,l.y=N*m.y+S*P.y,l.z=N*m.z+S*P.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,d.push(o.x,o.y,o.z)}}function y(){for(let v=1;v<=t;v++)for(let m=1;m<=s;m++){let P=(s+1)*(v-1)+(m-1),_=(s+1)*v+(m-1),p=(s+1)*v+m,S=(s+1)*(v-1)+m;x.push(P,_,S),x.push(_,p,S)}}function M(){for(let v=0;v<=t;v++)for(let m=0;m<=s;m++)c.x=v/t,c.y=m/s,u.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new Wp[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function ms(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Wu(s))s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Wu(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function rn(i){let e={};for(let t=0;t<i.length;t++){let n=ms(i[t]);for(let s in n)e[s]=n[s]}return e}function Wu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function lm(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function bh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:it.workingColorSpace}var Gd={clone:ms,merge:rn},cm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,hm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ii=class extends Ln{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=cm,this.fragmentShader=hm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ms(e.uniforms),this.uniformsGroups=lm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ge().setHex(s.value);break;case"v2":this.uniforms[n].value=new Me().fromArray(s.value);break;case"v3":this.uniforms[n].value=new H().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Tt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new qe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new rt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ko=class extends ii{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},xn=class extends Ln{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ge(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ge(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_a,this.normalScale=new Me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var ea=class extends Ln{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ge(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_a,this.normalScale=new Me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=el,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},zo=class extends Ln{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ho=class extends Ln{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var ta=class extends sn{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function Ds(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function lo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Gi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Go=class extends Gi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Lc,endingEnd:Lc}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Dc:r=e,o=2*t-n;break;case Nc:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Dc:a=e,l=2*n-t;break;case Nc:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,u=this._weightNext,x=(n-t)/(s-t),b=x*x,g=b*x,y=-f*g+2*f*b-f*x,M=(1+f)*g+(-1.5-2*f)*b+(-.5+f)*x+1,v=(-1-u)*g+(1.5+u)*b+.5*x,m=u*g-u*b;for(let P=0;P!==o;++P)r[P]=y*a[h+P]+M*a[c+P]+v*a[l+P]+m*a[d+P];return r}},Vo=class extends Gi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),d=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*d+a[l+f]*h;return r}},Wo=class extends Gi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},qo=class extends Gi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let x=(n-t)/(s-t),b=1-x;for(let g=0;g!==o;++g)r[g]=a[c+g]*b+a[l+g]*x;return r}let f=o*2,u=e-1;for(let x=0;x!==o;++x){let b=a[c+x],g=a[l+x],y=u*f+x*2,M=d[y],v=d[y+1],m=e*f+x*2,P=h[m],_=h[m+1],p=dm(n,t,M,P,s);r[x]=Vd(p,b,v,_,g)}return r}};function Vd(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function um(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function dm(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Vd(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=um(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Cn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ds(t,this.TimeBufferType),this.values=Ds(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ds(e.times,Array),values:Ds(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),lo(e.settings)&&(n.settings={inTangents:Ds(e.settings.inTangents,Array),outTangents:Ds(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Wo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Vo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Go(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new qo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Cr:t=this.InterpolantFactoryMethodDiscrete;break;case So:t=this.InterpolantFactoryMethodLinear;break;case fo:t=this.InterpolantFactoryMethodSmooth;break;case Ic:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return He("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Cr;case this.InterpolantFactoryMethodLinear:return So;case this.InterpolantFactoryMethodSmooth:return fo;case this.InterpolantFactoryMethodBezier:return Ic}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;lo(this.settings)&&(qu(this.settings.inTangents,e),qu(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;lo(this.settings)&&(Xu(this.settings.inTangents,e),Xu(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(We("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(We("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){We("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){We("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&np(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){We("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===fo,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*n,f=d-n,u=d+n;for(let x=0;x!==n;++x){let b=t[d+x];if(b!==t[f+x]||b!==t[u+x]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*n,f=a*n;for(let u=0;u!==n;++u)t[f+u]=t[d+u]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,lo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function qu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Xu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Cn.prototype.ValueTypeName="";Cn.prototype.TimeBufferType=Float32Array;Cn.prototype.ValueBufferType=Float32Array;Cn.prototype.DefaultInterpolation=So;var Vi=class extends Cn{constructor(e,t,n){super(e,t,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=Cr;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Xo=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Xo.prototype.ValueTypeName="color";var Yo=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Yo.prototype.ValueTypeName="number";var Zo=class extends Gi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)hn.slerpFlat(r,0,a,c-o,a,c,l);return r}},na=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Zo(this.times,this.values,this.getValueSize(),e)}};na.prototype.ValueTypeName="quaternion";na.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends Cn{constructor(e,t,n){super(e,t,n)}};Wi.prototype.ValueTypeName="string";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=Cr;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var $o=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};$o.prototype.ValueTypeName="vector";var Jo=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=c.length;d<f;d+=2){let u=c[d],x=c[d+1];if(u.global&&(u.lastIndex=0),u.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Wd=new Jo,Ko=class{constructor(e){this.manager=e!==void 0?e:Wd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Ko.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ys=class extends St{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ge(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Si=class extends Ys{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ge(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Cc=new rt,Yu=new H,Zu=new H,ia=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Me(512,512),this.mapType=vn,this.map=null,this.mapPass=null,this.matrix=new rt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ki,this._frameExtents=new Me(1,1),this._viewportCount=1,this._viewports=[new Tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Yu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Yu),Zu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Zu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Cc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Cc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===ks||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Cc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},co=new H,ho=new hn,Kn=new H,sa=class extends St{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new rt,this.projectionMatrix=new rt,this.projectionMatrixInverse=new rt,this.coordinateSystem=In,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(co,ho,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(co,ho,Kn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(co,ho,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(co,ho,Kn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Oi=new H,$u=new Me,Ju=new Me,Ft=class extends sa{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Hs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Tr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Hs*2*Math.atan(Math.tan(Tr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Oi.x,Oi.y).multiplyScalar(-e/Oi.z),Oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Oi.x,Oi.y).multiplyScalar(-e/Oi.z)}getViewSize(e,t){return this.getViewBounds(e,$u,Ju),t.subVectors(Ju,$u)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Tr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var kc=class extends ia{constructor(){super(new Ft(90,1,.5,500)),this.isPointLightShadow=!0}},ra=class extends Ys{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new kc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},aa=class extends sa{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},zc=class extends ia{constructor(){super(new aa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},wi=class extends Ys{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.shadow=new zc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ns=-90,Fs=1,Zs=class extends St{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ft(Ns,Fs,e,t);s.layers=this.layers,this.add(s);let r=new Ft(Ns,Fs,e,t);r.layers=this.layers,this.add(r);let a=new Ft(Ns,Fs,e,t);a.layers=this.layers,this.add(a);let o=new Ft(Ns,Fs,e,t);o.layers=this.layers,this.add(o);let l=new Ft(Ns,Fs,e,t);l.layers=this.layers,this.add(l);let c=new Ft(Ns,Fs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===In)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ks)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),f=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let b=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=b,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,f,u),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},jo=class extends Ft{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Mh="\\[\\]\\.:\\/",fm=new RegExp("["+Mh+"]","g"),Sh="[^"+Mh+"]",pm="[^"+Mh.replace("\\.","")+"]",mm=/((?:WC+[\/:])*)/.source.replace("WC",Sh),gm=/(WCOD+)?/.source.replace("WCOD",pm),ym=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Sh),_m=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Sh),xm=new RegExp("^"+mm+gm+ym+_m+"$"),vm=["material","materials","bones","map"],Hc=class{constructor(e,t,n){let s=n||Mt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Mt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(fm,"")}static parseTrackName(e){let t=xm.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);vm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){We("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){We("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){We("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){We("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){We("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;We("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Mt.Composite=Hc;Mt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Mt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Mt.prototype.GetterByBindingType=[Mt.prototype._getValue_direct,Mt.prototype._getValue_array,Mt.prototype._getValue_arrayElement,Mt.prototype._getValue_toArray];Mt.prototype.SetterByBindingTypeAndVersioning=[[Mt.prototype._setValue_direct,Mt.prototype._setValue_direct_setNeedsUpdate,Mt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Mt.prototype._setValue_array,Mt.prototype._setValue_array_setNeedsUpdate,Mt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Mt.prototype._setValue_arrayElement,Mt.prototype._setValue_arrayElement_setNeedsUpdate,Mt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Mt.prototype._setValue_fromArray,Mt.prototype._setValue_fromArray_setNeedsUpdate,Mt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Yx=new Float32Array(1);var Ku=new rt,$s=class{constructor(e,t,n=0,s=1/0){this.ray=new _i(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Vs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):We("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ku.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ku),this}intersectObject(e,t=!0,n=[]){return Gc(e,this,n,t),n.sort(ju),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Gc(e[s],this,n,t);return n.sort(ju),n}};function ju(i,e){return i.distance-e.distance}function Gc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Gc(r[a],e,t,!0)}}var Js=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=$e(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos($e(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Ch=class Ch{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Ch.prototype.isMatrix2=!0;var Vc=Ch;var oa=class extends Io{constructor(e=10,t=10,n=4473924,s=8947848){n=new Ge(n),s=new Ge(s);let r=t/2,a=e/t,o=e/2,l=[],c=[];for(let f=0,u=0,x=-o;f<=t;f++,x+=a){l.push(-o,0,x,o,0,x),l.push(x,0,-o,x,0,o);let b=f===r?n:s;b.toArray(c,u),u+=3,b.toArray(c,u),u+=3,b.toArray(c,u),u+=3,b.toArray(c,u),u+=3}let h=new lt;h.setAttribute("position",new Je(l,3)),h.setAttribute("color",new Je(c,3));let d=new sn({vertexColors:!0,toneMapped:!1});super(h,d),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};var Qu=new H,uo,Pc,la=class extends St{constructor(e=new H(0,0,1),t=new H(0,0,0),n=1,s=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",uo===void 0&&(uo=new lt,uo.setAttribute("position",new Je([0,0,0,0,1,0],3)),Pc=new bi(.5,1,5,1),Pc.translate(0,-.5,0)),this.position.copy(t),this.line=new dn(uo,new sn({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new Ue(Pc,new Dn({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(e),this.setLength(n,r,a)}setDirection(e){if(e.y>.99999)this.quaternion.set(0,0,0,1);else if(e.y<-.99999)this.quaternion.set(1,0,0,0);else{Qu.set(e.z,0,-e.x).normalize();let t=Math.acos(e.y);this.quaternion.setFromAxisAngle(Qu,t)}}setLength(e,t=e*.2,n=t*.2){this.line.scale.set(1,Math.max(1e-4,e-t),1),this.line.updateMatrix(),this.cone.scale.set(n,t,n),this.cone.position.y=e,this.cone.updateMatrix()}setColor(e){this.line.material.color.set(e),this.cone.material.color.set(e)}copy(e){return super.copy(e,!1),this.line.copy(e.line),this.cone.copy(e.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};var ca=class extends Vn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function wh(i,e,t,n){let s=bm(n);switch(t){case lh:return i*e;case ol:return i*e/s.components*s.byteLength;case ll:return i*e/s.components*s.byteLength;case Yi:return i*e*2/s.components*s.byteLength;case cl:return i*e*2/s.components*s.byteLength;case ch:return i*e*3/s.components*s.byteLength;case Yn:return i*e*4/s.components*s.byteLength;case hl:return i*e*4/s.components*s.byteLength;case da:case fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case pa:case ma:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case dl:case pl:return Math.max(i,16)*Math.max(e,8)/4;case ul:case fl:return Math.max(i,8)*Math.max(e,8)/2;case ml:case gl:case _l:case xl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case yl:case ga:case vl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ml:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Sl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case wl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Tl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case El:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Al:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Rl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Cl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Pl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Il:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Dl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Nl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Fl:case Ul:case Ol:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Bl:case kl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ya:case zl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function bm(i){switch(i){case vn:case sh:return{byteLength:1,components:1};case er:case rh:case Xn:return{byteLength:2,components:1};case rl:case al:return{byteLength:2,components:4};case qn:case sl:case Un:return{byteLength:4,components:1};case ah:case oh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function ff(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Sm(i){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,d=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),o.onUploadCallback();let u;if(c instanceof Float32Array)u=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)u=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)u=i.SHORT;else if(c instanceof Uint32Array)u=i.UNSIGNED_INT;else if(c instanceof Int32Array)u=i.INT;else if(c instanceof Int8Array)u=i.BYTE;else if(c instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:u,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,o),d.length===0)i.bufferSubData(c,0,h);else{d.sort((u,x)=>u.start-x.start);let f=0;for(let u=1;u<d.length;u++){let x=d[f],b=d[u];b.start<=x.start+x.count+1?x.count=Math.max(x.count,b.start+b.count-x.start):(++f,d[f]=b)}d.length=f+1;for(let u=0,x=d.length;u<x;u++){let b=d[u];i.bufferSubData(c,b.start*h.BYTES_PER_ELEMENT,h,b.start,b.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var wm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Tm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Em=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Am=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Cm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Pm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Im=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Lm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Dm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Nm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Fm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Um=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Om=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,zm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Wm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,qm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Xm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ym=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,$m=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Jm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Km=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,jm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Qm="gl_FragColor = linearToOutputTexel( gl_FragColor );",eg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,tg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,ng=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ig=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,sg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,rg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ag=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,og=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,lg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,cg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,hg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ug=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,dg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,fg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,pg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,mg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,gg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_g=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,xg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,bg=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Mg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Sg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,wg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Tg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Eg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ag=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Pg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ig=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Lg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Dg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ng=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Fg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ug=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Og=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Bg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,kg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,zg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Gg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Vg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Wg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Xg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Yg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Zg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$g=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Jg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Kg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,jg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Qg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,e0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,t0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,n0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,i0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,s0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,r0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,a0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,o0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,l0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,c0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,h0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,u0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,d0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,f0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,p0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,m0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,g0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,y0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,_0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,x0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,v0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,b0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,M0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,S0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,w0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,T0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,E0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,A0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,R0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,C0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,P0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,I0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,L0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,D0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,N0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,F0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,U0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,O0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,B0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,k0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,z0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,G0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,V0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,W0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,q0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,X0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Y0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Z0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,J0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,K0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,j0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Q0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ey=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ty=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ny=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ke={alphahash_fragment:wm,alphahash_pars_fragment:Tm,alphamap_fragment:Em,alphamap_pars_fragment:Am,alphatest_fragment:Rm,alphatest_pars_fragment:Cm,aomap_fragment:Pm,aomap_pars_fragment:Im,batching_pars_vertex:Lm,batching_vertex:Dm,begin_vertex:Nm,beginnormal_vertex:Fm,bsdfs:Um,iridescence_fragment:Om,bumpmap_pars_fragment:Bm,clipping_planes_fragment:km,clipping_planes_pars_fragment:zm,clipping_planes_pars_vertex:Hm,clipping_planes_vertex:Gm,color_fragment:Vm,color_pars_fragment:Wm,color_pars_vertex:qm,color_vertex:Xm,common:Ym,defaultnormal_vertex:Zm,displacementmap_pars_vertex:$m,displacementmap_vertex:Jm,emissivemap_fragment:Km,emissivemap_pars_fragment:jm,colorspace_fragment:Qm,colorspace_pars_fragment:eg,envmap_fragment:tg,envmap_common_pars_fragment:ng,envmap_pars_fragment:ig,envmap_pars_vertex:sg,envmap_physical_pars_fragment:mg,envmap_vertex:rg,fog_vertex:ag,fog_pars_vertex:og,fog_fragment:lg,fog_pars_fragment:cg,gradientmap_pars_fragment:hg,lightmap_pars_fragment:ug,lights_lambert_fragment:dg,lights_lambert_pars_fragment:fg,lights_pars_begin:pg,lights_toon_fragment:gg,lights_toon_pars_fragment:yg,lights_phong_fragment:_g,lights_phong_pars_fragment:xg,lights_physical_fragment:vg,lights_physical_pars_fragment:bg,lights_fragment_begin:Mg,lights_fragment_maps:Sg,lights_fragment_end:wg,lightprobes_pars_fragment:Tg,logdepthbuf_fragment:Eg,logdepthbuf_pars_fragment:Ag,logdepthbuf_pars_vertex:Rg,logdepthbuf_vertex:Cg,map_fragment:Pg,map_pars_fragment:Ig,map_particle_fragment:Lg,map_particle_pars_fragment:Dg,metalnessmap_fragment:Ng,metalnessmap_pars_fragment:Fg,morphinstance_vertex:Ug,morphcolor_vertex:Og,morphnormal_vertex:Bg,morphtarget_pars_vertex:kg,morphtarget_vertex:zg,normal_fragment_begin:Hg,normal_fragment_maps:Gg,normal_pars_fragment:Vg,normal_pars_vertex:Wg,normal_vertex:qg,normalmap_pars_fragment:Xg,clearcoat_normal_fragment_begin:Yg,clearcoat_normal_fragment_maps:Zg,clearcoat_pars_fragment:$g,iridescence_pars_fragment:Jg,opaque_fragment:Kg,packing:jg,premultiplied_alpha_fragment:Qg,project_vertex:e0,dithering_fragment:t0,dithering_pars_fragment:n0,roughnessmap_fragment:i0,roughnessmap_pars_fragment:s0,shadowmap_pars_fragment:r0,shadowmap_pars_vertex:a0,shadowmap_vertex:o0,shadowmask_pars_fragment:l0,skinbase_vertex:c0,skinning_pars_vertex:h0,skinning_vertex:u0,skinnormal_vertex:d0,specularmap_fragment:f0,specularmap_pars_fragment:p0,tonemapping_fragment:m0,tonemapping_pars_fragment:g0,transmission_fragment:y0,transmission_pars_fragment:_0,uv_pars_fragment:x0,uv_pars_vertex:v0,uv_vertex:b0,worldpos_vertex:M0,background_vert:S0,background_frag:w0,backgroundCube_vert:T0,backgroundCube_frag:E0,cube_vert:A0,cube_frag:R0,depth_vert:C0,depth_frag:P0,distance_vert:I0,distance_frag:L0,equirect_vert:D0,equirect_frag:N0,linedashed_vert:F0,linedashed_frag:U0,meshbasic_vert:O0,meshbasic_frag:B0,meshlambert_vert:k0,meshlambert_frag:z0,meshmatcap_vert:H0,meshmatcap_frag:G0,meshnormal_vert:V0,meshnormal_frag:W0,meshphong_vert:q0,meshphong_frag:X0,meshphysical_vert:Y0,meshphysical_frag:Z0,meshtoon_vert:$0,meshtoon_frag:J0,points_vert:K0,points_frag:j0,shadow_vert:Q0,shadow_frag:ey,sprite_vert:ty,sprite_frag:ny},we={common:{diffuse:{value:new Ge(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qe}},envmap:{envMap:{value:null},envMapRotation:{value:new qe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qe},normalScale:{value:new Me(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ge(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ge(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0},uvTransform:{value:new qe}},sprite:{diffuse:{value:new Ge(16777215)},opacity:{value:1},center:{value:new Me(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}}},ai={basic:{uniforms:rn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:Ke.meshbasic_vert,fragmentShader:Ke.meshbasic_frag},lambert:{uniforms:rn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Ge(0)},envMapIntensity:{value:1}}]),vertexShader:Ke.meshlambert_vert,fragmentShader:Ke.meshlambert_frag},phong:{uniforms:rn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Ge(0)},specular:{value:new Ge(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphong_vert,fragmentShader:Ke.meshphong_frag},standard:{uniforms:rn([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new Ge(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag},toon:{uniforms:rn([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new Ge(0)}}]),vertexShader:Ke.meshtoon_vert,fragmentShader:Ke.meshtoon_frag},matcap:{uniforms:rn([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:Ke.meshmatcap_vert,fragmentShader:Ke.meshmatcap_frag},points:{uniforms:rn([we.points,we.fog]),vertexShader:Ke.points_vert,fragmentShader:Ke.points_frag},dashed:{uniforms:rn([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ke.linedashed_vert,fragmentShader:Ke.linedashed_frag},depth:{uniforms:rn([we.common,we.displacementmap]),vertexShader:Ke.depth_vert,fragmentShader:Ke.depth_frag},normal:{uniforms:rn([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:Ke.meshnormal_vert,fragmentShader:Ke.meshnormal_frag},sprite:{uniforms:rn([we.sprite,we.fog]),vertexShader:Ke.sprite_vert,fragmentShader:Ke.sprite_frag},background:{uniforms:{uvTransform:{value:new qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ke.background_vert,fragmentShader:Ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qe}},vertexShader:Ke.backgroundCube_vert,fragmentShader:Ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ke.cube_vert,fragmentShader:Ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ke.equirect_vert,fragmentShader:Ke.equirect_frag},distance:{uniforms:rn([we.common,we.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ke.distance_vert,fragmentShader:Ke.distance_frag},shadow:{uniforms:rn([we.lights,we.fog,{color:{value:new Ge(0)},opacity:{value:1}}]),vertexShader:Ke.shadow_vert,fragmentShader:Ke.shadow_frag}};ai.physical={uniforms:rn([ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qe},clearcoatNormalScale:{value:new Me(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new qe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qe},sheen:{value:0},sheenColor:{value:new Ge(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qe},transmissionSamplerSize:{value:new Me},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qe},attenuationDistance:{value:0},attenuationColor:{value:new Ge(0)},specularColor:{value:new Ge(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qe},anisotropyVector:{value:new Me},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qe}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag};var Gl={r:0,b:0,g:0},iy=new rt,pf=new qe;pf.set(-1,0,0,0,1,0,0,0,1);function sy(i,e,t,n,s,r){let a=new Ge(0),o=s===!0?0:1,l,c,h=null,d=0,f=null;function u(M){let v=M.isScene===!0?M.background:null;if(v&&v.isTexture){let m=M.backgroundBlurriness>0;v=e.get(v,m)}return v}function x(M){let v=!1,m=u(M);m===null?g(a,o):m&&m.isColor&&(g(m,1),v=!0);let P=i.xr.getEnvironmentBlendMode();P==="additive"?t.buffers.color.setClear(0,0,0,1,r):P==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||v)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function b(M,v){let m=u(v);m&&m.isCubeTexture?(c===void 0&&(c=new Ue(new Rn(1,1,1),new ii({name:"BackgroundCubeMaterial",uniforms:ms(ai.backgroundCube.uniforms),vertexShader:ai.backgroundCube.vertexShader,fragmentShader:ai.backgroundCube.fragmentShader,side:Zt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(P,_,p){this.matrixWorld.copyPosition(p.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=m,c.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(iy.makeRotationFromEuler(v.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(pf),c.material.toneMapped=it.getTransfer(m.colorSpace)!==ft,(h!==m||d!==m.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=m,d=m.version,f=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null)):m&&m.isTexture&&(l===void 0&&(l=new Ue(new Qr(2,2),new ii({name:"BackgroundMaterial",uniforms:ms(ai.background.uniforms),vertexShader:ai.background.vertexShader,fragmentShader:ai.background.fragmentShader,side:si,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=m,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=it.getTransfer(m.colorSpace)!==ft,m.matrixAutoUpdate===!0&&m.updateMatrix(),l.material.uniforms.uvTransform.value.copy(m.matrix),(h!==m||d!==m.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=m,d=m.version,f=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function g(M,v){M.getRGB(Gl,bh(i)),t.buffers.color.setClear(Gl.r,Gl.g,Gl.b,v,r)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,v=1){a.set(M),o=v,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(M){o=M,g(a,o)},render:x,addToRenderList:b,dispose:y}}function ry(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(B,V,k,D,R){let A=!1,U=d(B,D,k,V);r!==U&&(r=U,c(r.object)),A=u(B,D,k,R),A&&x(B,D,k,R),R!==null&&e.update(R,i.ELEMENT_ARRAY_BUFFER),(A||a)&&(a=!1,m(B,V,k,D),R!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(R).buffer))}function l(){return i.createVertexArray()}function c(B){return i.bindVertexArray(B)}function h(B){return i.deleteVertexArray(B)}function d(B,V,k,D){let R=D.wireframe===!0,A=n[V.id];A===void 0&&(A={},n[V.id]=A);let U=B.isInstancedMesh===!0?B.id:0,F=A[U];F===void 0&&(F={},A[U]=F);let G=F[k.id];G===void 0&&(G={},F[k.id]=G);let X=G[R];return X===void 0&&(X=f(l()),G[R]=X),X}function f(B){let V=[],k=[],D=[];for(let R=0;R<t;R++)V[R]=0,k[R]=0,D[R]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:V,enabledAttributes:k,attributeDivisors:D,object:B,attributes:{},index:null}}function u(B,V,k,D){let R=r.attributes,A=V.attributes,U=0,F=k.getAttributes();for(let G in F)if(F[G].location>=0){let Y=R[G],Q=A[G];if(Q===void 0&&(G==="instanceMatrix"&&B.instanceMatrix&&(Q=B.instanceMatrix),G==="instanceColor"&&B.instanceColor&&(Q=B.instanceColor)),Y===void 0||Y.attribute!==Q||Q&&Y.data!==Q.data)return!0;U++}return r.attributesNum!==U||r.index!==D}function x(B,V,k,D){let R={},A=V.attributes,U=0,F=k.getAttributes();for(let G in F)if(F[G].location>=0){let Y=A[G];Y===void 0&&(G==="instanceMatrix"&&B.instanceMatrix&&(Y=B.instanceMatrix),G==="instanceColor"&&B.instanceColor&&(Y=B.instanceColor));let Q={};Q.attribute=Y,Y&&Y.data&&(Q.data=Y.data),R[G]=Q,U++}r.attributes=R,r.attributesNum=U,r.index=D}function b(){let B=r.newAttributes;for(let V=0,k=B.length;V<k;V++)B[V]=0}function g(B){y(B,0)}function y(B,V){let k=r.newAttributes,D=r.enabledAttributes,R=r.attributeDivisors;k[B]=1,D[B]===0&&(i.enableVertexAttribArray(B),D[B]=1),R[B]!==V&&(i.vertexAttribDivisor(B,V),R[B]=V)}function M(){let B=r.newAttributes,V=r.enabledAttributes;for(let k=0,D=V.length;k<D;k++)V[k]!==B[k]&&(i.disableVertexAttribArray(k),V[k]=0)}function v(B,V,k,D,R,A,U){U===!0?i.vertexAttribIPointer(B,V,k,R,A):i.vertexAttribPointer(B,V,k,D,R,A)}function m(B,V,k,D){b();let R=D.attributes,A=k.getAttributes(),U=V.defaultAttributeValues;for(let F in A){let G=A[F];if(G.location>=0){let X=R[F];if(X===void 0&&(F==="instanceMatrix"&&B.instanceMatrix&&(X=B.instanceMatrix),F==="instanceColor"&&B.instanceColor&&(X=B.instanceColor)),X!==void 0){let Y=X.normalized,Q=X.itemSize,se=e.get(X);if(se===void 0)continue;let Z=se.buffer,oe=se.type,ce=se.bytesPerElement,ee=oe===i.INT||oe===i.UNSIGNED_INT||X.gpuType===sl;if(X.isInterleavedBufferAttribute){let le=X.data,Ee=le.isInterleavedBuffer===!0?le.stride:le.itemSize,Fe=X.offset;if(le.isInstancedInterleavedBuffer||le.isInstancedBufferAttribute){for(let Se=0;Se<G.locationSize;Se++)y(G.location+Se,le.meshPerAttribute);B.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let Se=0;Se<G.locationSize;Se++)g(G.location+Se);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Se=0;Se<G.locationSize;Se++)v(G.location+Se,Q/G.locationSize,oe,Y,Ee*ce,(Fe+Q/G.locationSize*Se)*ce,ee)}else{if(X.isInstancedBufferAttribute){for(let le=0;le<G.locationSize;le++)y(G.location+le,X.meshPerAttribute);B.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let le=0;le<G.locationSize;le++)g(G.location+le);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let le=0;le<G.locationSize;le++)v(G.location+le,Q/G.locationSize,oe,Y,Q*ce,Q/G.locationSize*le*ce,ee)}}else if(U!==void 0){let Y=U[F];if(Y!==void 0)switch(Y.length){case 2:i.vertexAttrib2fv(G.location,Y);break;case 3:i.vertexAttrib3fv(G.location,Y);break;case 4:i.vertexAttrib4fv(G.location,Y);break;default:i.vertexAttrib1fv(G.location,Y)}}}}M()}function P(){N();for(let B in n){let V=n[B];for(let k in V){let D=V[k];for(let R in D){let A=D[R];for(let U in A)h(A[U].object),delete A[U];delete D[R]}}delete n[B]}}function _(B){if(n[B.id]===void 0)return;let V=n[B.id];for(let k in V){let D=V[k];for(let R in D){let A=D[R];for(let U in A)h(A[U].object),delete A[U];delete D[R]}}delete n[B.id]}function p(B){for(let V in n){let k=n[V];for(let D in k){let R=k[D];if(R[B.id]===void 0)continue;let A=R[B.id];for(let U in A)h(A[U].object),delete A[U];delete R[B.id]}}}function S(B){for(let V in n){let k=n[V],D=B.isInstancedMesh===!0?B.id:0,R=k[D];if(R!==void 0){for(let A in R){let U=R[A];for(let F in U)h(U[F].object),delete U[F];delete R[A]}delete k[D],Object.keys(k).length===0&&delete n[V]}}}function N(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:N,resetDefaultState:C,dispose:P,releaseStatesOfGeometry:_,releaseStatesOfObject:S,releaseStatesOfProgram:p,initAttributes:b,enableAttribute:g,disableUnusedAttributes:M}}function ay(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let f=0;for(let u=0;u<h;u++)f+=c[u];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function oy(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let p=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(p){return!(p!==Yn&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(p){let S=p===Xn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==vn&&p!==Un&&!S&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),y=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),m=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=i.getParameter(i.MAX_SAMPLES),_=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:u,maxVertexTextures:x,maxTextureSize:b,maxCubemapSize:g,maxAttributes:y,maxVertexUniforms:M,maxVaryings:v,maxFragmentUniforms:m,maxSamples:P,samples:_}}function ly(i){let e=this,t=null,n=0,s=!1,r=!1,a=new En,o=new qe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let u=d.length!==0||f||n!==0||s;return s=f,n=d.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){t=h(d,f,0)},this.setState=function(d,f,u){let x=d.clippingPlanes,b=d.clipIntersection,g=d.clipShadows,y=i.get(d);if(!s||x===null||x.length===0||r&&!g)r?h(null):c();else{let M=r?0:n,v=M*4,m=y.clippingState||null;l.value=m,m=h(x,f,v,u);for(let P=0;P!==v;++P)m[P]=t[P];y.clippingState=m,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,f,u,x){let b=d!==null?d.length:0,g=null;if(b!==0){if(g=l.value,x!==!0||g===null){let y=u+b*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<y)&&(g=new Float32Array(y));for(let v=0,m=u;v!==b;++v,m+=4)a.copy(d[v]).applyMatrix4(M,o),a.normal.toArray(g,m),g[m+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,g}}var ba=class extends An{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Vr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Rn(5,5,5),r=new ii({name:"CubemapFromEquirect",uniforms:ms(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Zt,blending:us});r.uniforms.tEquirect.value=t;let a=new Ue(s,r),o=t.minFilter;return t.minFilter===Ti&&(t.minFilter=cn),new Zs(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},qd=256,cy=3,hy=20,mf=256,gf=16,uy=3,dy=new H,fy=new Ge,nr=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Zs(1,10,null),this._boxMesh=new Ue(new Rn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=dy}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,f=l.autoClearColor,u=l.autoClearDepth,x=l.autoClearStencil,b=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,b===null&&(e.background=l.getClearColor(fy));let g=new Zs(n,s,h);return g.position.copy(o),g.update(l,e),l.autoClear=d,l.autoClearColor=f,l.autoClearDepth=u,l.autoClearStencil=x,e.background=b,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Yd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(qd,gh(e))}_fromTexture(e,t){e.mapping===fs||e.mapping===Qs?this._setSize(e.image.length===0?qd:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Xd(e,!1,!1),n=Math.log2(e)-cy;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Xd(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===fs||e.mapping===Qs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zd()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Yd()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=py(),this._integrationMaterial=my());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/gf);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-uy)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(mf*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=gy());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function Xd(i,e,t){return new ba(i,{minFilter:Ti,generateMipmaps:e,type:Xn,colorSpace:Pr,depthBuffer:t})}function Ma(i,e,t){return new ii({name:i,uniforms:e,vertexShader:Ke.cube_vert,fragmentShader:t,side:Zt,blending:us,depthTest:!1,depthWrite:!1})}function py(){return Ma("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${mf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function my(){return Ma("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:gf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gy(){return Ma("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${hy}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Yd(){return Ma("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Zd(){return Ma("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function yy(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,u=!1){return f==null?null:u?a(f):r(f)}function r(f){if(f&&f.isTexture){let u=f.mapping;if(u===tl||u===nl)if(e.has(f)){let x=e.get(f).texture;return o(x,f.mapping)}else{let x=f.image;if(x&&x.height>0){let b=new ba(x.height);return b.fromEquirectangularTexture(i,f),e.set(f,b),f.addEventListener("dispose",c),o(b.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let u=f.mapping,x=u===tl||u===nl,b=u===fs||u===Qs;if(x||b){let g=t.get(f),y=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==y)return n===null&&(n=new nr(i)),g=x?n.fromEquirectangular(f,g):n.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let M=f.image;return x&&M&&M.height>0||b&&M&&l(M)?(n===null&&(n=new nr(i)),g=x?n.fromEquirectangular(f):n.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function o(f,u){return u===tl?f.mapping=fs:u===nl&&(f.mapping=Qs),f}function l(f){let u=0,x=6;for(let b=0;b<x;b++)f[b]!==void 0&&u++;return u===x}function c(f){let u=f.target;u.removeEventListener("dispose",c);let x=e.get(u);x!==void 0&&(e.delete(u),x.dispose())}function h(f){let u=f.target;u.removeEventListener("dispose",h);let x=t.get(u);x!==void 0&&(t.delete(u),x.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function _y(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&wr("WebGLRenderer: "+n+" extension not supported."),s}}}function xy(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(x=>delete s[x]);function o(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(let g in x.attributes)e.remove(x.attributes[g]);x.removeEventListener("dispose",o),delete s[x.id],a.unregister(x);let b=r.get(x);b&&(e.remove(b),r.delete(x)),n.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,b){return s[b.id]!==void 0||(b.addEventListener("dispose",o),s[b.id]=new WeakRef(b),a.register(b,b.id,b),t.memory.geometries++),b}function h(x){let b=x.attributes;for(let g in b)e.update(b[g],i.ARRAY_BUFFER)}function d(x){let b=x.index,g=x.attributes.position,y=0;if(g===void 0)return;let M=b!==null?b.array.length:g.array.length/3-1,v=g.count>=65535?Or:Ur,m=new v(Math.ceil(M/3)*6,1),P=m.array;if(b!==null){let p=b.array;y=b.version;for(let S=0,N=0;S<M;S+=3){let C=p[S+0],B=p[S+1],V=p[S+2];P[N++]=C,P[N++]=B,P[N++]=B,P[N++]=V,P[N++]=V,P[N++]=C}}else{y=g.version;for(let p=0,S=0;p<M;p+=3){let N=p+0,C=p+1,B=p+2;P[S++]=N,P[S++]=C,P[S++]=C,P[S++]=B,P[S++]=B,P[S++]=N}}m.version=y;let _=r.get(x);_&&e.remove(_),r.set(x,m)}function f(x){let b=r.get(x);if(b){let g=x.index;g!==null&&b.version<g.version&&d(x)}else d(x);return r.get(x)}function u(){for(let x in s){let b=s[x].deref();b!==void 0&&l(b)}}return{get:c,update:h,getWireframeAttribute:f,dispose:u}}function vy(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),t.update(f,n,1)}function c(d,f,u){u!==0&&(i.drawElementsInstanced(n,f,r,d*a,u),t.update(f,n,u))}function h(d,f,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,u);let b=0;for(let g=0;g<u;g++)b+=f[g];t.update(b,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function by(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:We("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function My(i,e,t){let n=new WeakMap,s=new Tt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==d){let N=function(){p.dispose(),n.delete(o),o.removeEventListener("dispose",N)};f!==void 0&&f.texture.dispose();let u=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,b=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],v=0;u===!0&&(v=1),x===!0&&(v=2),b===!0&&(v=3);let m=o.attributes.position.count*v,P=1;m>e.maxTextureSize&&(P=Math.ceil(m/e.maxTextureSize),m=e.maxTextureSize);let _=new Float32Array(m*P*4*d),p=new Nr(_,m,P,d);p.type=Un,p.needsUpdate=!0;let S=v*4;for(let C=0;C<d;C++){let B=g[C],V=y[C],k=M[C],D=m*P*4*C;for(let R=0;R<B.count;R++){let A=R*S;u===!0&&(s.fromBufferAttribute(B,R),_[D+A+0]=s.x,_[D+A+1]=s.y,_[D+A+2]=s.z,_[D+A+3]=0),x===!0&&(s.fromBufferAttribute(V,R),_[D+A+4]=s.x,_[D+A+5]=s.y,_[D+A+6]=s.z,_[D+A+7]=0),b===!0&&(s.fromBufferAttribute(k,R),_[D+A+8]=s.x,_[D+A+9]=s.y,_[D+A+10]=s.z,_[D+A+11]=k.itemSize===4?s.w:1)}}f={count:d,texture:p,size:new Me(m,P)},n.set(o,f),o.addEventListener("dispose",N)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let u=0;for(let b=0;b<c.length;b++)u+=c[b];let x=o.morphTargetsRelative?1:1-u;l.getUniforms().setValue(i,"morphTargetBaseInfluence",x),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Sy(i,e,t,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,f=e.get(c,d);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let u=c.skeleton;r.get(u)!==h&&(u.update(),r.set(u,h))}return f}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var wy={[Jc]:"LINEAR_TONE_MAPPING",[Kc]:"REINHARD_TONE_MAPPING",[jc]:"CINEON_TONE_MAPPING",[Qc]:"ACES_FILMIC_TONE_MAPPING",[th]:"AGX_TONE_MAPPING",[nh]:"NEUTRAL_TONE_MAPPING",[eh]:"CUSTOM_TONE_MAPPING"};function Ty(i,e,t,n,s,r){let a=new An(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new lt;h.setAttribute("position",new Je([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Je([0,2,0,0,2,0],2));let d=new ko({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ue(h,d),u=new aa(-1,1,1,-1,0,1),x=null,b=null,g=!1,y,M=null,v=[],m=!1;this.setSize=function(P,_){a.setSize(P,_),o!==null&&o.setSize(P,_),l!==null&&l.setSize(P,_);for(let p=0;p<v.length;p++){let S=v[p];S.setSize&&S.setSize(P,_)}},this.setEffects=function(P){v=P,m=v.length>0&&v[0].isRenderPass===!0;let _=a.width,p=a.height;v.length>0&&o===null&&(o=new An(_,p,{type:Xn,depthBuffer:!1,stencilBuffer:!1}),l=new An(_,p,{type:Xn,depthBuffer:!1,stencilBuffer:!1}));let S=s===!0&&v.some(N=>N.needsDepthTexture===!0);S!==(a.depthTexture!==null)&&(S===!0&&c===null&&(c=new vi(_,p),r===!0&&(c.format=Ei,c.type=ps)),a.dispose(),a.depthTexture=S?c:null,a.resolveDepthBuffer=S,a.storeMultisampledDepthBuffer=S);for(let N=0;N<v.length;N++){let C=v[N];C.setSize&&C.setSize(_,p),S&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(P,_){if(g||P.toneMapping===Fn&&v.length===0)return!1;if(M=_,_!==null){let p=_.width,S=_.height;(a.width!==p||a.height!==S)&&this.setSize(p,S)}return m===!1&&P.setRenderTarget(a),y=P.toneMapping,P.toneMapping=Fn,!0},this.hasRenderPass=function(){return m},this.end=function(P,_){P.toneMapping=y,g=!0;let p=a,S=o;for(let N=0;N<v.length;N++){let C=v[N];C.enabled!==!1&&(C.render(P,S,p,_),C.needsSwap!==!1&&(p=S,S=S===o?l:o))}if(x!==P.outputColorSpace||b!==P.toneMapping){x=P.outputColorSpace,b=P.toneMapping,d.defines={},it.getTransfer(x)===ft&&(d.defines.SRGB_TRANSFER="");let N=wy[b];N&&(d.defines[N]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=p.texture,P.setRenderTarget(M),P.render(f,u),M=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}var yf=new un,_f=new vi(1,1),xf=new Wr(1),vf=new Nr,bf=new Eo,Mf=new Vr,$d=[],Jd=[],Kd=new Float32Array(16),jd=new Float32Array(9),Qd=new Float32Array(4);function ir(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=$d[s];if(r===void 0&&(r=new Float32Array(s),$d[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function kt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function zt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Wl(i,e){let t=Jd[e];t===void 0&&(t=new Int32Array(e),Jd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Ey(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Ay(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(kt(t,e))return;i.uniform2fv(this.addr,e),zt(t,e)}}function Ry(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(kt(t,e))return;i.uniform3fv(this.addr,e),zt(t,e)}}function Cy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(kt(t,e))return;i.uniform4fv(this.addr,e),zt(t,e)}}function Py(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(kt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),zt(t,e)}else{if(kt(t,n))return;Qd.set(n),i.uniformMatrix2fv(this.addr,!1,Qd),zt(t,n)}}function Iy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(kt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),zt(t,e)}else{if(kt(t,n))return;jd.set(n),i.uniformMatrix3fv(this.addr,!1,jd),zt(t,n)}}function Ly(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(kt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),zt(t,e)}else{if(kt(t,n))return;Kd.set(n),i.uniformMatrix4fv(this.addr,!1,Kd),zt(t,n)}}function Dy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ny(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(kt(t,e))return;i.uniform2iv(this.addr,e),zt(t,e)}}function Fy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(kt(t,e))return;i.uniform3iv(this.addr,e),zt(t,e)}}function Uy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(kt(t,e))return;i.uniform4iv(this.addr,e),zt(t,e)}}function Oy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function By(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(kt(t,e))return;i.uniform2uiv(this.addr,e),zt(t,e)}}function ky(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(kt(t,e))return;i.uniform3uiv(this.addr,e),zt(t,e)}}function zy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(kt(t,e))return;i.uniform4uiv(this.addr,e),zt(t,e)}}function ql(i){return i.version===0&&(i.compareFunction=dh,i.needsUpdate=!0),i}function Hy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=ql(_f):r=yf,t.setTexture2D(e||r,s)}function Gy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||bf,s)}function Vy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=ql(xf):r=Mf,t.setTextureCube(e||r,s)}function Wy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||vf,s)}function qy(i){switch(i){case 5126:return Ey;case 35664:return Ay;case 35665:return Ry;case 35666:return Cy;case 35674:return Py;case 35675:return Iy;case 35676:return Ly;case 5124:case 35670:return Dy;case 35667:case 35671:return Ny;case 35668:case 35672:return Fy;case 35669:case 35673:return Uy;case 5125:return Oy;case 36294:return By;case 36295:return ky;case 36296:return zy;case 35678:case 36198:case 36298:case 36306:case 35682:return Hy;case 35679:case 36299:case 36307:return Gy;case 35680:case 36300:case 36308:case 36293:return Vy;case 36289:case 36303:case 36311:case 36292:return Wy}}function Xy(i,e){i.uniform1fv(this.addr,e)}function Yy(i,e){let t=ir(e,this.size,2);i.uniform2fv(this.addr,t)}function Zy(i,e){let t=ir(e,this.size,3);i.uniform3fv(this.addr,t)}function $y(i,e){let t=ir(e,this.size,4);i.uniform4fv(this.addr,t)}function Jy(i,e){let t=ir(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Ky(i,e){let t=ir(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function jy(i,e){let t=ir(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Qy(i,e){i.uniform1iv(this.addr,e)}function e_(i,e){i.uniform2iv(this.addr,e)}function t_(i,e){i.uniform3iv(this.addr,e)}function n_(i,e){i.uniform4iv(this.addr,e)}function i_(i,e){i.uniform1uiv(this.addr,e)}function s_(i,e){i.uniform2uiv(this.addr,e)}function r_(i,e){i.uniform3uiv(this.addr,e)}function a_(i,e){i.uniform4uiv(this.addr,e)}function o_(i,e,t){let n=this.cache,s=e.length,r=Wl(t,s);kt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=ql(_f):a=yf;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function l_(i,e,t){let n=this.cache,s=e.length,r=Wl(t,s);kt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||bf,r[a])}function c_(i,e,t){let n=this.cache,s=e.length,r=Wl(t,s);kt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=ql(xf):a=Mf;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function h_(i,e,t){let n=this.cache,s=e.length,r=Wl(t,s);kt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||vf,r[a])}function u_(i){switch(i){case 5126:return Xy;case 35664:return Yy;case 35665:return Zy;case 35666:return $y;case 35674:return Jy;case 35675:return Ky;case 35676:return jy;case 5124:case 35670:return Qy;case 35667:case 35671:return e_;case 35668:case 35672:return t_;case 35669:case 35673:return n_;case 5125:return i_;case 36294:return s_;case 36295:return r_;case 36296:return a_;case 35678:case 36198:case 36298:case 36306:case 35682:return o_;case 35679:case 36299:case 36307:return l_;case 35680:case 36300:case 36308:case 36293:return c_;case 36289:case 36303:case 36311:case 36292:return h_}}var Lh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=qy(t.type)}},Dh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=u_(t.type)}},Nh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Ph=/(\w+)(\])?(\[|\.)?/g;function ef(i,e){i.seq.push(e),i.map[e.id]=e}function d_(i,e,t){let n=i.name,s=n.length;for(Ph.lastIndex=0;;){let r=Ph.exec(n),a=Ph.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){ef(t,c===void 0?new Lh(o,i,e):new Dh(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new Nh(o),ef(t,d)),t=d}}}var tr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);d_(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function tf(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var f_=37297,p_=0;function m_(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var nf=new qe;function g_(i){it._getMatrix(nf,it.workingColorSpace,i);let e=`mat3( ${nf.elements.map(t=>t.toFixed(4))} )`;switch(it.getTransfer(i)){case Ir:return[e,"LinearTransferOETF"];case ft:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function sf(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+m_(i.getShaderSource(e),o)}else return r}function y_(i,e){let t=g_(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var __={[Jc]:"Linear",[Kc]:"Reinhard",[jc]:"Cineon",[Qc]:"ACESFilmic",[th]:"AgX",[nh]:"Neutral",[eh]:"Custom"};function x_(i,e){let t=__[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Vl=new H;function v_(){it.getLuminanceCoefficients(Vl);let i=Vl.x.toFixed(4),e=Vl.y.toFixed(4),t=Vl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function b_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(va).join(`
`)}function M_(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function S_(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function va(i){return i!==""}function rf(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function af(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var w_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fh(i){return i.replace(w_,T_)}function T_(i,e){let t=Ke[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Fh(t)}var E_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function of(i){return i.replace(E_,A_)}function A_(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function lf(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var R_={[ha]:"SHADOWMAP_TYPE_PCF",[Ks]:"SHADOWMAP_TYPE_VSM"};function C_(i){return R_[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var P_={[Qs]:"ENVMAP_MODE_REFRACTION"};function I_(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":P_[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var L_={[el]:"ENVMAP_BLENDING_MULTIPLY",[bd]:"ENVMAP_BLENDING_MIX",[Md]:"ENVMAP_BLENDING_ADD"};function D_(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":L_[i.combine]||"ENVMAP_BLENDING_NONE"}function N_(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=C_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=I_(t),d=D_(t),f=b_(t),u=M_(r),x=s.createProgram(),b,g,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(b=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(va).join(`
`),b.length>0&&(b+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(va).join(`
`),g.length>0&&(g+=`
`)):(b=[lf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(va).join(`
`),g=[lf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Fn?"#define TONE_MAPPING":"",t.toneMapping!==Fn?Ke.tonemapping_pars_fragment:"",t.toneMapping!==Fn?x_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ke.colorspace_pars_fragment,y_("linearToOutputTexel",t.outputColorSpace),v_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(va).join(`
`)),a=Fh(a),a=rf(a,t),a=af(a,t),o=Fh(o),o=rf(o,t),o=af(o,t),a=of(a),o=of(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,b=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+b,g=["#define varying in",t.glslVersion===ph?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ph?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let M=y+b+a,v=y+g+o,m=tf(s,s.VERTEX_SHADER,M),P=tf(s,s.FRAGMENT_SHADER,v);s.attachShader(x,m),s.attachShader(x,P),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function _(C){if(i.debug.checkShaderErrors){let B=s.getProgramInfoLog(x)||"",V=s.getShaderInfoLog(m)||"",k=s.getShaderInfoLog(P)||"",D=B.trim(),R=V.trim(),A=k.trim(),U=!0,F=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(U=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,m,P);else{let G=sf(s,m,"vertex"),X=sf(s,P,"fragment");We("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+D+`
`+G+`
`+X)}else D!==""?He("WebGLProgram: Program Info Log:",D):(R===""||A==="")&&(F=!1);F&&(C.diagnostics={runnable:U,programLog:D,vertexShader:{log:R,prefix:b},fragmentShader:{log:A,prefix:g}})}s.deleteShader(m),s.deleteShader(P),p=new tr(s,x),S=S_(s,x)}let p;this.getUniforms=function(){return p===void 0&&_(this),p};let S;this.getAttributes=function(){return S===void 0&&_(this),S};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(x,f_)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=p_++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=m,this.fragmentShader=P,this}var F_=0,Uh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Oh(e),t.set(e,n)),n}},Oh=class{constructor(e){this.id=F_++,this.code=e,this.usedTimes=0}};function U_(i){return i===Yi||i===ga||i===ya}function O_(i,e,t,n,s,r){let a=new Vs,o=new Uh,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(p){return l.add(p),p===0?"uv":`uv${p}`}function x(p,S,N,C,B,V){let k=C.fog,D=B.geometry,R=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?C.environment:null,A=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,U=e.get(p.envMap||R,A),F=f[p.type],G=n.precision;p.precision!==null&&(G=n.getMaxPrecision(p.precision),G!==p.precision&&He("WebGLProgram.getParameters:",p.precision,"not supported, using",G,"instead."));let X=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,Y=X!==void 0?X.length:0,Q=0;D.morphAttributes.position!==void 0&&(Q=1),D.morphAttributes.normal!==void 0&&(Q=2),D.morphAttributes.color!==void 0&&(Q=3);let se,Z,oe,ce;if(F){let _e=ai[F];se=_e.vertexShader,Z=_e.fragmentShader}else{se=p.vertexShader,Z=p.fragmentShader;let _e=o.getVertexShaderStage(p),st=o.getFragmentShaderStage(p);o.update(p,_e,st),oe=_e.id,ce=st.id}let ee=i.getRenderTarget(),le=i.state.buffers.depth.getReversed(),Ee=B.isInstancedMesh===!0,Fe=B.isBatchedMesh===!0,Se=!!p.map,ze=!!p.matcap,ke=!!U,Oe=ke&&U.isPMREMTexture===!0,Qe=!!p.aoMap,at=!!p.lightMap,xt=!!p.bumpMap&&p.wireframe===!1,Ye=!!p.normalMap,et=!!p.displacementMap,pt=!!p.emissiveMap,wt=!!p.metalnessMap,Gt=!!p.roughnessMap,Ct=p.anisotropy>0,K=p.clearcoat>0,mn=p.diffuseRoughness>0,gt=p.dispersion>0,yt=p.retroreflectivity>0,ve=p.iridescence>0,bt=p.sheen>0,Be=p.transmission>0,Ie=Ct&&!!p.anisotropyMap,z=K&&!!p.clearcoatMap,w=K&&!!p.clearcoatNormalMap,te=K&&!!p.clearcoatRoughnessMap,pe=mn&&!!p.diffuseRoughnessMap,de=ve&&!!p.iridescenceMap,me=ve&&!!p.iridescenceThicknessMap,ye=bt&&!!p.sheenColorMap,L=bt&&!!p.sheenRoughnessMap,O=!!p.specularMap,$=!!p.specularColorMap,I=!!p.specularIntensityMap,J=Be&&!!p.transmissionMap,W=Be&&!!p.thicknessMap,ae=!!p.gradientMap,ue=!!p.alphaMap,he=p.alphaTest>0,ge=!!p.alphaHash,Ce=!!p.extensions,fe=Fn;p.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(fe=i.toneMapping);let Ae=Oe?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,Ve={shaderID:F,shaderType:p.type,shaderName:p.name,vertexShader:se,fragmentShader:Z,defines:p.defines,customVertexShaderID:oe,customFragmentShaderID:ce,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:G,batching:Fe,batchingColor:Fe&&B._colorsTexture!==null,instancing:Ee,instancingColor:Ee&&B.instanceColor!==null,instancingMorph:Ee&&B.morphTexture!==null,outputColorSpace:ee===null?i.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:it.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:Se,matcap:ze,envMap:ke,envMapMode:ke&&U.mapping,envMapPMREM:Oe,envMapMaxLod:Oe?Ae.length-1:null,envMapSize:Oe?Ae[0].width:null,aoMap:Qe,lightMap:at,bumpMap:xt,normalMap:Ye,displacementMap:et,emissiveMap:pt,normalMapObjectSpace:Ye&&p.normalMapType===Td,normalMapTangentSpace:Ye&&p.normalMapType===_a,packedNormalMap:Ye&&p.normalMapType===_a&&U_(p.normalMap.format),metalnessMap:wt,roughnessMap:Gt,anisotropy:Ct,anisotropyMap:Ie,clearcoat:K,clearcoatMap:z,clearcoatNormalMap:w,clearcoatRoughnessMap:te,diffuseRoughness:mn,diffuseRoughnessMap:pe,dispersion:gt,retroreflection:yt,iridescence:ve,iridescenceMap:de,iridescenceThicknessMap:me,sheen:bt,sheenColorMap:ye,sheenRoughnessMap:L,specularMap:O,specularColorMap:$,specularIntensityMap:I,transmission:Be,transmissionMap:J,thicknessMap:W,gradientMap:ae,opaque:p.transparent===!1&&p.blending===js&&p.alphaToCoverage===!1,alphaMap:ue,alphaTest:he,alphaHash:ge,combine:p.combine,mapUv:Se&&u(p.map.channel),aoMapUv:Qe&&u(p.aoMap.channel),lightMapUv:at&&u(p.lightMap.channel),bumpMapUv:xt&&u(p.bumpMap.channel),normalMapUv:Ye&&u(p.normalMap.channel),displacementMapUv:et&&u(p.displacementMap.channel),emissiveMapUv:pt&&u(p.emissiveMap.channel),metalnessMapUv:wt&&u(p.metalnessMap.channel),roughnessMapUv:Gt&&u(p.roughnessMap.channel),anisotropyMapUv:Ie&&u(p.anisotropyMap.channel),clearcoatMapUv:z&&u(p.clearcoatMap.channel),clearcoatNormalMapUv:w&&u(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:te&&u(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:pe&&u(p.diffuseRoughnessMap.channel),iridescenceMapUv:de&&u(p.iridescenceMap.channel),iridescenceThicknessMapUv:me&&u(p.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&u(p.sheenColorMap.channel),sheenRoughnessMapUv:L&&u(p.sheenRoughnessMap.channel),specularMapUv:O&&u(p.specularMap.channel),specularColorMapUv:$&&u(p.specularColorMap.channel),specularIntensityMapUv:I&&u(p.specularIntensityMap.channel),transmissionMapUv:J&&u(p.transmissionMap.channel),thicknessMapUv:W&&u(p.thicknessMap.channel),alphaMapUv:ue&&u(p.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(Ye||Ct),vertexNormals:!!D.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!D.attributes.uv&&(Se||ue),fog:!!k,useFog:p.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||D.attributes.normal===void 0&&Ye===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:le,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:Q,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:V.filter(_e=>_e.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:fe,decodeVideoTexture:Se&&p.map.isVideoTexture===!0&&it.getTransfer(p.map.colorSpace)===ft,decodeVideoTextureEmissive:pt&&p.emissiveMap.isVideoTexture===!0&&it.getTransfer(p.emissiveMap.colorSpace)===ft,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===fn,flipSided:p.side===Zt,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:Ce&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ce&&p.extensions.multiDraw===!0||Fe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Ve.vertexUv1s=l.has(1),Ve.vertexUv2s=l.has(2),Ve.vertexUv3s=l.has(3),l.clear(),Ve}function b(p){let S=[];if(p.shaderID?S.push(p.shaderID):(S.push(p.customVertexShaderID),S.push(p.customFragmentShaderID)),p.defines!==void 0)for(let N in p.defines)S.push(N),S.push(p.defines[N]);return p.isRawShaderMaterial===!1&&(g(S,p),y(S,p),S.push(i.outputColorSpace)),S.push(p.customProgramCacheKey),S.join()}function g(p,S){p.push(S.precision),p.push(S.outputColorSpace),p.push(S.envMapMode),p.push(S.envMapPMREM),p.push(S.envMapMaxLod),p.push(S.envMapSize),p.push(S.mapUv),p.push(S.alphaMapUv),p.push(S.lightMapUv),p.push(S.aoMapUv),p.push(S.bumpMapUv),p.push(S.normalMapUv),p.push(S.displacementMapUv),p.push(S.emissiveMapUv),p.push(S.metalnessMapUv),p.push(S.roughnessMapUv),p.push(S.anisotropyMapUv),p.push(S.clearcoatMapUv),p.push(S.clearcoatNormalMapUv),p.push(S.clearcoatRoughnessMapUv),p.push(S.diffuseRoughnessMapUv),p.push(S.iridescenceMapUv),p.push(S.iridescenceThicknessMapUv),p.push(S.sheenColorMapUv),p.push(S.sheenRoughnessMapUv),p.push(S.specularMapUv),p.push(S.specularColorMapUv),p.push(S.specularIntensityMapUv),p.push(S.transmissionMapUv),p.push(S.thicknessMapUv),p.push(S.combine),p.push(S.fogExp2),p.push(S.sizeAttenuation),p.push(S.morphTargetsCount),p.push(S.numSunLights),p.push(S.numDirLights),p.push(S.numPointLights),p.push(S.numSpotLights),p.push(S.numSpotLightMaps),p.push(S.numHemiLights),p.push(S.numRectAreaLights),p.push(S.numSunLightShadows),p.push(S.numDirLightShadows),p.push(S.numPointLightShadows),p.push(S.numSpotLightShadows),p.push(S.numSpotLightShadowsWithMaps),p.push(S.numLightProbes),p.push(S.numLightProbeGrids),p.push(S.shadowMapType),p.push(S.toneMapping),p.push(S.numClippingPlanes),p.push(S.numClipIntersection),p.push(S.depthPacking)}function y(p,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),p.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),p.push(a.mask)}function M(p){let S=f[p.type],N;if(S){let C=ai[S];N=Gd.clone(C.uniforms)}else N=p.uniforms;return N}function v(p,S){let N=h.get(S);return N!==void 0?++N.usedTimes:(N=new N_(i,S,p,s),c.push(N),h.set(S,N)),N}function m(p){if(--p.usedTimes===0){let S=c.indexOf(p);c[S]=c[c.length-1],c.pop(),h.delete(p.cacheKey),p.destroy()}}function P(p){o.remove(p)}function _(){o.dispose()}return{getParameters:x,getProgramCacheKey:b,getUniforms:M,acquireProgram:v,releaseProgram:m,releaseShaderCache:P,programs:c,dispose:_}}function B_(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function k_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function cf(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function hf(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f){let u=0;return f.isInstancedMesh&&(u+=2),f.isSkinnedMesh&&(u+=1),u}function o(f,u,x,b,g,y){let M=i[e];return M===void 0?(M={id:f.id,object:f,geometry:u,material:x,materialVariant:a(f),groupOrder:b,renderOrder:f.renderOrder,z:g,group:y},i[e]=M):(M.id=f.id,M.object=f,M.geometry=u,M.material=x,M.materialVariant=a(f),M.groupOrder=b,M.renderOrder=f.renderOrder,M.z=g,M.group=y),e++,M}function l(f,u,x,b,g,y,M){M.reversedDepth===!0&&(g=-g);let v=o(f,u,x,b,g,y);x.transmission>0?n.push(v):x.transparent===!0?s.push(v):t.push(v)}function c(f,u,x,b,g,y){let M=o(f,u,x,b,g,y);x.transmission>0?n.unshift(M):x.transparent===!0?s.unshift(M):t.unshift(M)}function h(f,u){t.length>1&&t.sort(f||k_),n.length>1&&n.sort(u||cf),s.length>1&&s.sort(u||cf)}function d(){for(let f=e,u=i.length;f<u;f++){let x=i[f];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function z_(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new hf,i.set(n,[a])):s>=r.length?(a=new hf,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function H_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new H,color:new Ge};break;case"SpotLight":t={position:new H,direction:new H,color:new Ge,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new H,color:new Ge,distance:0,decay:0};break;case"HemisphereLight":t={direction:new H,skyColor:new Ge,groundColor:new Ge};break;case"RectAreaLight":t={color:new Ge,position:new H,halfWidth:new H,halfHeight:new H};break}return i[e.id]=t,t}}}function G_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var V_=0;function W_(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function q_(i){let e=new H_,t=G_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new H);let s=new H,r=new rt,a=new rt;function o(c){let h=0,d=0,f=0;for(let V=0;V<9;V++)n.probe[V].set(0,0,0);let u=0,x=0,b=0,g=0,y=0,M=0,v=0,m=0,P=0,_=0,p=0,S=0,N=0,C=0;c.sort(W_);for(let V=0,k=c.length;V<k;V++){let D=c[V],R=D.color,A=D.intensity,U=D.distance,F=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Yi?F=D.shadow.map.texture:F=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=R.r*A,d+=R.g*A,f+=R.b*A;else if(D.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(D.sh.coefficients[G],A);C++}else if(D.isSunLight){let G=e.get(D);if(G.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let X=D.shadow,Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[x]=Y,n.sunShadowMap[x]=F;let Q=X.getViewportCount();for(let se=0;se<Q;se++)n.sunShadowMatrix[b+se]=X.getMatrix(se),n.sunShadowCascade[b+se]=X._cascadeData[se];b+=Q,x++}n.sun[u]=G,u++}else if(D.isDirectionalLight){let G=e.get(D);if(G.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let X=D.shadow,Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize=X.mapSize,n.directionalShadow[g]=Y,n.directionalShadowMap[g]=F,n.directionalShadowMatrix[g]=D.shadow.matrix,P++}n.directional[g]=G,g++}else if(D.isSpotLight){let G=e.get(D);G.position.setFromMatrixPosition(D.matrixWorld),G.color.copy(R).multiplyScalar(A),G.distance=U,G.coneCos=Math.cos(D.angle),G.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),G.decay=D.decay,n.spot[M]=G;let X=D.shadow;if(D.map&&(n.spotLightMap[S]=D.map,S++,X.updateMatrices(D),D.castShadow&&N++),n.spotLightMatrix[M]=X.matrix,D.castShadow){let Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize=X.mapSize,n.spotShadow[M]=Y,n.spotShadowMap[M]=F,p++}M++}else if(D.isRectAreaLight){let G=e.get(D);G.color.copy(R).multiplyScalar(A),G.halfWidth.set(D.width*.5,0,0),G.halfHeight.set(0,D.height*.5,0),n.rectArea[v]=G,v++}else if(D.isPointLight){let G=e.get(D);if(G.color.copy(D.color).multiplyScalar(D.intensity),G.distance=D.distance,G.decay=D.decay,D.castShadow){let X=D.shadow,Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize=X.mapSize,Y.shadowCameraNear=X.camera.near,Y.shadowCameraFar=X.camera.far,n.pointShadow[y]=Y,n.pointShadowMap[y]=F,n.pointShadowMatrix[y]=D.shadow.matrix,_++}n.point[y]=G,y++}else if(D.isHemisphereLight){let G=e.get(D);G.skyColor.copy(D.color).multiplyScalar(A),G.groundColor.copy(D.groundColor).multiplyScalar(A),n.hemi[m]=G,m++}}v>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=we.LTC_FLOAT_1,n.rectAreaLTC2=we.LTC_FLOAT_2):(n.rectAreaLTC1=we.LTC_HALF_1,n.rectAreaLTC2=we.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;let B=n.hash;(B.sunLength!==u||B.directionalLength!==g||B.pointLength!==y||B.spotLength!==M||B.rectAreaLength!==v||B.hemiLength!==m||B.numSunShadows!==x||B.numDirectionalShadows!==P||B.numPointShadows!==_||B.numSpotShadows!==p||B.numSpotMaps!==S||B.numLightProbes!==C)&&(n.sun.length=u,n.directional.length=g,n.spot.length=M,n.rectArea.length=v,n.point.length=y,n.hemi.length=m,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=b,n.sunShadowCascade.length=b,n.directionalShadow.length=P,n.directionalShadowMap.length=P,n.directionalShadowMatrix.length=P,n.pointShadow.length=_,n.pointShadowMap.length=_,n.pointShadowMatrix.length=_,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+S-N,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=N,n.numLightProbes=C,B.sunLength=u,B.directionalLength=g,B.pointLength=y,B.spotLength=M,B.rectAreaLength=v,B.hemiLength=m,B.numSunShadows=x,B.numDirectionalShadows=P,B.numPointShadows=_,B.numSpotShadows=p,B.numSpotMaps=S,B.numLightProbes=C,n.version=V_++)}function l(c,h){let d=0,f=0,u=0,x=0,b=0,g=0,y=h.matrixWorldInverse;for(let M=0,v=c.length;M<v;M++){let m=c[M];if(m.isSunLight){let P=n.sun[d];P.direction.setFromMatrixPosition(m.matrixWorld),P.direction.transformDirection(y),d++}else if(m.isDirectionalLight){let P=n.directional[f];P.direction.setFromMatrixPosition(m.matrixWorld),s.setFromMatrixPosition(m.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(y),f++}else if(m.isSpotLight){let P=n.spot[x];P.position.setFromMatrixPosition(m.matrixWorld),P.position.applyMatrix4(y),P.direction.setFromMatrixPosition(m.matrixWorld),s.setFromMatrixPosition(m.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(y),x++}else if(m.isRectAreaLight){let P=n.rectArea[b];P.position.setFromMatrixPosition(m.matrixWorld),P.position.applyMatrix4(y),a.identity(),r.copy(m.matrixWorld),r.premultiply(y),a.extractRotation(r),P.halfWidth.set(m.width*.5,0,0),P.halfHeight.set(0,m.height*.5,0),P.halfWidth.applyMatrix4(a),P.halfHeight.applyMatrix4(a),b++}else if(m.isPointLight){let P=n.point[u];P.position.setFromMatrixPosition(m.matrixWorld),P.position.applyMatrix4(y),u++}else if(m.isHemisphereLight){let P=n.hemi[g];P.direction.setFromMatrixPosition(m.matrixWorld),P.direction.transformDirection(y),g++}}}return{setup:o,setupView:l,state:n}}function uf(i){let e=new q_(i),t=[],n=[],s=[];function r(d){h.camera=d,t.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){n.push(d)}function l(){e.setup(t),s.sort((d,f)=>d.priority-f.priority||d.id-f.id)}function c(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function X_(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new uf(i),e.set(s,[o])):r>=a.length?(o=new uf(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Y_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Z_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,$_=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],J_=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],df=new rt,xa=new H,Ih=new H;function K_(i,e,t){let n=new ki,s=new Me,r=new Me,a=new Tt,o=new zo,l=new Ho,c={},h=t.maxTextureSize,d={[si]:Zt,[Zt]:si,[fn]:fn},f=new ii({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Me},radius:{value:4}},vertexShader:Y_,fragmentShader:Z_}),u=f.clone();u.defines.HORIZONTAL_PASS=1;let x=new lt;x.setAttribute("position",new yn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new Ue(x,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ha;let y=this.type;this.render=function(_,p,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||_.length===0)return;this.type===nd&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ha);let N=i.getRenderTarget(),C=i.getActiveCubeFace(),B=i.getActiveMipmapLevel(),V=i.state;V.setBlending(us),V.buffers.depth.getReversed()===!0?V.buffers.color.setClear(0,0,0,0):V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);let k=y!==this.type;k&&p.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(R=>R.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,R=_.length;D<R;D++){let A=_[D],U=A.shadow;if(U===void 0){He("WebGLShadowMap:",A,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);let F=U.getFrameExtents();s.multiply(F),r.copy(U.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/F.x),s.x=r.x*F.x,U.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/F.y),s.y=r.y*F.y,U.mapSize.y=r.y));let G=i.state.buffers.depth.getReversed();if(U.camera._reversedDepth=G,U.map===null||k===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===Ks){if(A.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new An(s.x,s.y,{format:Yi,type:Xn,minFilter:cn,magFilter:cn,generateMipmaps:!1}),U.map.texture.name=A.name+".shadowMap",U.map.depthTexture=new vi(s.x,s.y,Un),U.map.depthTexture.name=A.name+".shadowMapDepth",U.map.depthTexture.format=yi,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Xt,U.map.depthTexture.magFilter=Xt}else A.isPointLight?(U.map=new ba(s.x),U.map.depthTexture=new Wr(s.x,qn)):(U.map=new An(s.x,s.y),U.map.depthTexture=new vi(s.x,s.y,qn)),U.map.depthTexture.name=A.name+".shadowMap",U.map.depthTexture.format=yi,this.type===ha?(U.map.depthTexture.compareFunction=G?uh:hh,U.map.depthTexture.minFilter=cn,U.map.depthTexture.magFilter=cn):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Xt,U.map.depthTexture.magFilter=Xt);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==s.x||U.map.height!==s.y)&&U.map.setSize(s.x,s.y);let X=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();A.isPointLight!==!0&&U.updateMatrices(A,S);let Y=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:S.layers;for(let Q=0;Q<X;Q++){let se=U.getCamera(Q);if(A.isPointLight){let Z=U.camera,oe=U.matrix,ce=A.distance||Z.far;ce!==Z.far&&(Z.far=ce,Z.updateProjectionMatrix()),xa.setFromMatrixPosition(A.matrixWorld),Z.position.copy(xa),Ih.copy(Z.position),Ih.add($_[Q]),Z.up.copy(J_[Q]),Z.lookAt(Ih),Z.updateMatrixWorld(),oe.makeTranslation(-xa.x,-xa.y,-xa.z),df.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),U._frustum.setFromProjectionMatrix(df,Z.coordinateSystem,Z.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)i.setRenderTarget(U.map,Q),i.clear();else{Q===0&&(i.setRenderTarget(U.map),i.clear());let Z=U.getViewport(Q);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),V.viewport(a)}n=U.getFrustum(Q),m(p,S,se,A,Y,this.type)}U.isPointLightShadow!==!0&&this.type===Ks&&M(U,S),U.needsUpdate=!1}y=this.type,g.needsUpdate=!1,i.setRenderTarget(N,C,B)};function M(_,p){let S=e.update(b);f.defines.VSM_SAMPLES!==_.blurSamples&&(f.defines.VSM_SAMPLES=_.blurSamples,u.defines.VSM_SAMPLES=_.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),_.mapPass===null?_.mapPass=new An(s.x,s.y,{format:Yi,type:Xn}):(_.mapPass.width!==_.map.width||_.mapPass.height!==_.map.height)&&_.mapPass.setSize(_.map.width,_.map.height),f.uniforms.shadow_pass.value=_.map.depthTexture,f.uniforms.resolution.value.set(_.map.width,_.map.height),f.uniforms.radius.value=_.radius,i.setRenderTarget(_.mapPass),i.clear(),i.renderBufferDirect(p,null,S,f,b,null),u.uniforms.shadow_pass.value=_.mapPass.texture,u.uniforms.resolution.value.set(_.map.width,_.map.height),u.uniforms.radius.value=_.radius,i.setRenderTarget(_.map),i.clear(),i.renderBufferDirect(p,null,S,u,b,null)}function v(_,p,S,N){let C=null,B=S.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(B!==void 0)C=B;else if(C=S.isPointLight===!0?l:o,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let V=C.uuid,k=p.uuid,D=c[V];D===void 0&&(D={},c[V]=D);let R=D[k];R===void 0&&(R=C.clone(),D[k]=R,p.addEventListener("dispose",P)),C=R}if(C.visible=p.visible,C.wireframe=p.wireframe,N===Ks?C.side=p.shadowSide!==null?p.shadowSide:p.side:C.side=p.shadowSide!==null?p.shadowSide:d[p.side],C.alphaMap=p.alphaMap,C.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,C.map=p.map,C.clipShadows=p.clipShadows,C.clippingPlanes=p.clippingPlanes,C.clipIntersection=p.clipIntersection,C.displacementMap=p.displacementMap,C.displacementScale=p.displacementScale,C.displacementBias=p.displacementBias,C.wireframeLinewidth=p.wireframeLinewidth,C.linewidth=p.linewidth,S.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let V=i.properties.get(C);V.light=S}return C}function m(_,p,S,N,C,B){if(_.visible===!1)return;if(_.layers.test(C)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&B===Ks)&&(!_.frustumCulled||_.intersectsFrustum(n))){_.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,_.matrixWorld);let D=e.update(_),R=_.material;if(Array.isArray(R)){let A=D.groups;for(let U=0,F=A.length;U<F;U++){let G=A[U],X=R[G.materialIndex];if(X&&X.visible){let Y=v(_,X,N,B);_.onBeforeShadow(i,_,p,S,D,Y,G),i.renderBufferDirect(S,null,D,Y,_,G),_.onAfterShadow(i,_,p,S,D,Y,G)}}}else if(R.visible){let A=v(_,R,N,B);_.onBeforeShadow(i,_,p,S,D,A,null),i.renderBufferDirect(S,null,D,A,_,null),_.onAfterShadow(i,_,p,S,D,A,null)}}let k=_.children;for(let D=0,R=k.length;D<R;D++)m(k[D],p,S,N,C,B)}function P(_){_.target.removeEventListener("dispose",P);for(let S in c){let N=c[S],C=_.target.uuid;C in N&&(N[C].dispose(),delete N[C])}}}function j_(i,e){function t(){let I=!1,J=new Tt,W=null,ae=new Tt(0,0,0,0);return{setMask:function(ue){W!==ue&&!I&&(i.colorMask(ue,ue,ue,ue),W=ue)},setLocked:function(ue){I=ue},setClear:function(ue,he,ge,Ce,fe){fe===!0&&(ue*=Ce,he*=Ce,ge*=Ce),J.set(ue,he,ge,Ce),ae.equals(J)===!1&&(i.clearColor(ue,he,ge,Ce),ae.copy(J))},reset:function(){I=!1,W=null,ae.set(-1,0,0,0)}}}function n(){let I=!1,J=!1,W=null,ae=null,ue=null;return{setReversed:function(he){if(J!==he){let ge=e.get("EXT_clip_control");he?ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.ZERO_TO_ONE_EXT):ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.NEGATIVE_ONE_TO_ONE_EXT),J=he;let Ce=ue;ue=null,this.setClear(Ce)}},getReversed:function(){return J},setTest:function(he){he?le(i.DEPTH_TEST):Ee(i.DEPTH_TEST)},setMask:function(he){W!==he&&!I&&(i.depthMask(he),W=he)},setFunc:function(he){if(J&&(he=Fd[he]),ae!==he){switch(he){case mo:i.depthFunc(i.NEVER);break;case go:i.depthFunc(i.ALWAYS);break;case yo:i.depthFunc(i.LESS);break;case Os:i.depthFunc(i.LEQUAL);break;case _o:i.depthFunc(i.EQUAL);break;case xo:i.depthFunc(i.GEQUAL);break;case vo:i.depthFunc(i.GREATER);break;case bo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ae=he}},setLocked:function(he){I=he},setClear:function(he){ue!==he&&(ue=he,J&&(he=1-he),i.clearDepth(he))},reset:function(){I=!1,W=null,ae=null,ue=null,J=!1}}}function s(){let I=!1,J=null,W=null,ae=null,ue=null,he=null,ge=null,Ce=null,fe=null;return{setTest:function(Ae){I||(Ae?le(i.STENCIL_TEST):Ee(i.STENCIL_TEST))},setMask:function(Ae){J!==Ae&&!I&&(i.stencilMask(Ae),J=Ae)},setFunc:function(Ae,Ve,_e){(W!==Ae||ae!==Ve||ue!==_e)&&(i.stencilFunc(Ae,Ve,_e),W=Ae,ae=Ve,ue=_e)},setOp:function(Ae,Ve,_e){(he!==Ae||ge!==Ve||Ce!==_e)&&(i.stencilOp(Ae,Ve,_e),he=Ae,ge=Ve,Ce=_e)},setLocked:function(Ae){I=Ae},setClear:function(Ae){fe!==Ae&&(i.clearStencil(Ae),fe=Ae)},reset:function(){I=!1,J=null,W=null,ae=null,ue=null,he=null,ge=null,Ce=null,fe=null}}}let r=new t,a=new n,o=new s,l={},c=new WeakMap,h={},d={},f={},u=new WeakMap,x=[],b=null,g=!1,y=null,M=null,v=null,m=null,P=null,_=null,p=null,S=new Ge(0,0,0),N=0,C=!1,B=null,V=null,k=null,D=null,R=null,A=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,F=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(G)[1]),U=F>=1):G.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),U=F>=2);let X=null,Y={},Q=i.getParameter(i.SCISSOR_BOX),se=i.getParameter(i.VIEWPORT),Z=new Tt().fromArray(Q),oe=new Tt().fromArray(se);function ce(I,J,W,ae){let ue=new Uint8Array(4),he=i.createTexture();i.bindTexture(I,he),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ge=0;ge<W;ge++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,ae,0,i.RGBA,i.UNSIGNED_BYTE,ue):i.texImage2D(J+ge,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ue);return he}let ee={};ee[i.TEXTURE_2D]=ce(i.TEXTURE_2D,i.TEXTURE_2D,1),ee[i.TEXTURE_CUBE_MAP]=ce(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ee[i.TEXTURE_2D_ARRAY]=ce(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ee[i.TEXTURE_3D]=ce(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),le(i.DEPTH_TEST),a.setFunc(Os),xt(!1),Ye(Wc),le(i.CULL_FACE),Qe(us);function le(I){h[I]!==!0&&(i.enable(I),h[I]=!0)}function Ee(I){h[I]!==!1&&(i.disable(I),h[I]=!1)}function Fe(I,J){return f[I]!==J?(i.bindFramebuffer(I,J),f[I]=J,I===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=J),I===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=J),!0):!1}function Se(I,J){let W=x,ae=!1;if(I){W=u.get(J),W===void 0&&(W=[],u.set(J,W));let ue=I.textures;if(W.length!==ue.length||W[0]!==i.COLOR_ATTACHMENT0){for(let he=0,ge=ue.length;he<ge;he++)W[he]=i.COLOR_ATTACHMENT0+he;W.length=ue.length,ae=!0}}else W[0]!==i.BACK&&(W[0]=i.BACK,ae=!0);ae&&i.drawBuffers(W)}function ze(I){return b!==I?(i.useProgram(I),b=I,!0):!1}let ke={[ds]:i.FUNC_ADD,[sd]:i.FUNC_SUBTRACT,[rd]:i.FUNC_REVERSE_SUBTRACT};ke[ad]=i.MIN,ke[od]=i.MAX;let Oe={[ld]:i.ZERO,[cd]:i.ONE,[hd]:i.SRC_COLOR,[Zc]:i.SRC_ALPHA,[gd]:i.SRC_ALPHA_SATURATE,[pd]:i.DST_COLOR,[dd]:i.DST_ALPHA,[ud]:i.ONE_MINUS_SRC_COLOR,[$c]:i.ONE_MINUS_SRC_ALPHA,[md]:i.ONE_MINUS_DST_COLOR,[fd]:i.ONE_MINUS_DST_ALPHA,[yd]:i.CONSTANT_COLOR,[_d]:i.ONE_MINUS_CONSTANT_COLOR,[xd]:i.CONSTANT_ALPHA,[vd]:i.ONE_MINUS_CONSTANT_ALPHA};function Qe(I,J,W,ae,ue,he,ge,Ce,fe,Ae){if(I===us){g===!0&&(Ee(i.BLEND),g=!1);return}if(g===!1&&(le(i.BLEND),g=!0),I!==id){if(I!==y||Ae!==C){if((M!==ds||P!==ds)&&(i.blendEquation(i.FUNC_ADD),M=ds,P=ds),Ae)switch(I){case js:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case qc:i.blendFunc(i.ONE,i.ONE);break;case Xc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Yc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:We("WebGLState: Invalid blending: ",I);break}else switch(I){case js:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case qc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Xc:We("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Yc:We("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:We("WebGLState: Invalid blending: ",I);break}v=null,m=null,_=null,p=null,S.set(0,0,0),N=0,y=I,C=Ae}return}ue=ue||J,he=he||W,ge=ge||ae,(J!==M||ue!==P)&&(i.blendEquationSeparate(ke[J],ke[ue]),M=J,P=ue),(W!==v||ae!==m||he!==_||ge!==p)&&(i.blendFuncSeparate(Oe[W],Oe[ae],Oe[he],Oe[ge]),v=W,m=ae,_=he,p=ge),(Ce.equals(S)===!1||fe!==N)&&(i.blendColor(Ce.r,Ce.g,Ce.b,fe),S.copy(Ce),N=fe),y=I,C=!1}function at(I,J){I.side===fn?Ee(i.CULL_FACE):le(i.CULL_FACE);let W=I.side===Zt;J&&(W=!W),xt(W),I.blending===js&&I.transparent===!1?Qe(us):Qe(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let ae=I.stencilWrite;o.setTest(ae),ae&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),pt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?le(i.SAMPLE_ALPHA_TO_COVERAGE):Ee(i.SAMPLE_ALPHA_TO_COVERAGE)}function xt(I){B!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),B=I)}function Ye(I){I!==ed?(le(i.CULL_FACE),I!==V&&(I===Wc?i.cullFace(i.BACK):I===td?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ee(i.CULL_FACE),V=I}function et(I){I!==k&&(U&&i.lineWidth(I),k=I)}function pt(I,J,W){I?(le(i.POLYGON_OFFSET_FILL),(D!==J||R!==W)&&(D=J,R=W,a.getReversed()&&(J=-J,W=-W),i.polygonOffset(J,W))):Ee(i.POLYGON_OFFSET_FILL)}function wt(I){I?le(i.SCISSOR_TEST):Ee(i.SCISSOR_TEST)}function Gt(I){I===void 0&&(I=i.TEXTURE0+A-1),X!==I&&(i.activeTexture(I),X=I)}function Ct(I,J,W){W===void 0&&(X===null?W=i.TEXTURE0+A-1:W=X);let ae=Y[W];ae===void 0&&(ae={type:void 0,texture:void 0},Y[W]=ae),(ae.type!==I||ae.texture!==J)&&(X!==W&&(i.activeTexture(W),X=W),i.bindTexture(I,J||ee[I]),ae.type=I,ae.texture=J)}function K(){let I=Y[X];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function mn(){try{i.compressedTexImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function gt(){try{i.compressedTexImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function yt(){try{i.texSubImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function ve(){try{i.texSubImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function bt(){try{i.compressedTexSubImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function Be(){try{i.compressedTexSubImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function Ie(){try{i.texStorage2D(...arguments)}catch(I){We("WebGLState:",I)}}function z(){try{i.texStorage3D(...arguments)}catch(I){We("WebGLState:",I)}}function w(){try{i.texImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function te(){try{i.texImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function pe(I){return d[I]!==void 0?d[I]:i.getParameter(I)}function de(I,J){d[I]!==J&&(i.pixelStorei(I,J),d[I]=J)}function me(I){Z.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),Z.copy(I))}function ye(I){oe.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),oe.copy(I))}function L(I,J){let W=c.get(J);W===void 0&&(W=new WeakMap,c.set(J,W));let ae=W.get(I);ae===void 0&&(ae=i.getUniformBlockIndex(J,I.name),i.uniformBlockBinding(J,ae,ae),W.set(I,ae))}function O(I,J,W){let ue=c.get(J).get(I);l[ue]!==W&&(i.bindBufferBase(i.UNIFORM_BUFFER,ue,W),l[ue]=W)}function $(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},X=null,Y={},f={},l={},u=new WeakMap,x=[],b=null,g=!1,y=null,M=null,v=null,m=null,P=null,_=null,p=null,S=new Ge(0,0,0),N=0,C=!1,B=null,V=null,k=null,D=null,R=null,Z.set(0,0,i.canvas.width,i.canvas.height),oe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:le,disable:Ee,bindFramebuffer:Fe,drawBuffers:Se,useProgram:ze,setBlending:Qe,setMaterial:at,setFlipSided:xt,setCullFace:Ye,setLineWidth:et,setPolygonOffset:pt,setScissorTest:wt,activeTexture:Gt,bindTexture:Ct,unbindTexture:K,compressedTexImage2D:mn,compressedTexImage3D:gt,texImage2D:w,texImage3D:te,pixelStorei:de,getParameter:pe,updateUBOMapping:L,uniformBlockBinding:O,texStorage2D:Ie,texStorage3D:z,texSubImage2D:yt,texSubImage3D:ve,compressedTexSubImage2D:bt,compressedTexSubImage3D:Be,scissor:me,viewport:ye,reset:$}}function Q_(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Me,h=new WeakMap,d=new Set,f,u=new WeakMap,x=new Set,b=new FinalizationRegistry(z=>x.delete(z)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(z,w){return g?new OffscreenCanvas(z,w):Lr("canvas")}function M(z,w,te){let pe=1,de=Ie(z);if((de.width>te||de.height>te)&&(pe=te/Math.max(de.width,de.height)),pe<1)if(typeof HTMLImageElement<"u"&&z instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&z instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&z instanceof ImageBitmap||typeof VideoFrame<"u"&&z instanceof VideoFrame){let me=Math.floor(pe*de.width),ye=Math.floor(pe*de.height);f===void 0&&(f=y(me,ye));let L=w?y(me,ye):f;return L.width=me,L.height=ye,L.getContext("2d").drawImage(z,0,0,me,ye),He("WebGLRenderer: Texture has been resized from ("+de.width+"x"+de.height+") to ("+me+"x"+ye+")."),L}else return"data"in z&&He("WebGLRenderer: Image in DataTexture is too big ("+de.width+"x"+de.height+")."),z;return z}function v(z){return z.generateMipmaps}function m(z){i.generateMipmap(z)}function P(z){return z.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:z.isWebGL3DRenderTarget?i.TEXTURE_3D:z.isWebGLArrayRenderTarget||z.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(z,w,te,pe,de,me=!1){if(z!==null){if(i[z]!==void 0)return i[z];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+z+"'")}let ye;pe&&(ye=e.get("EXT_texture_norm16"),ye||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let L=w;if(w===i.RED&&(te===i.FLOAT&&(L=i.R32F),te===i.HALF_FLOAT&&(L=i.R16F),te===i.UNSIGNED_BYTE&&(L=i.R8),te===i.UNSIGNED_SHORT&&ye&&(L=ye.R16_EXT),te===i.SHORT&&ye&&(L=ye.R16_SNORM_EXT)),w===i.RED_INTEGER&&(te===i.UNSIGNED_BYTE&&(L=i.R8UI),te===i.UNSIGNED_SHORT&&(L=i.R16UI),te===i.UNSIGNED_INT&&(L=i.R32UI),te===i.BYTE&&(L=i.R8I),te===i.SHORT&&(L=i.R16I),te===i.INT&&(L=i.R32I)),w===i.RG&&(te===i.FLOAT&&(L=i.RG32F),te===i.HALF_FLOAT&&(L=i.RG16F),te===i.UNSIGNED_BYTE&&(L=i.RG8),te===i.UNSIGNED_SHORT&&ye&&(L=ye.RG16_EXT),te===i.SHORT&&ye&&(L=ye.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(te===i.UNSIGNED_BYTE&&(L=i.RG8UI),te===i.UNSIGNED_SHORT&&(L=i.RG16UI),te===i.UNSIGNED_INT&&(L=i.RG32UI),te===i.BYTE&&(L=i.RG8I),te===i.SHORT&&(L=i.RG16I),te===i.INT&&(L=i.RG32I)),w===i.RGB_INTEGER&&(te===i.UNSIGNED_BYTE&&(L=i.RGB8UI),te===i.UNSIGNED_SHORT&&(L=i.RGB16UI),te===i.UNSIGNED_INT&&(L=i.RGB32UI),te===i.BYTE&&(L=i.RGB8I),te===i.SHORT&&(L=i.RGB16I),te===i.INT&&(L=i.RGB32I)),w===i.RGBA_INTEGER&&(te===i.UNSIGNED_BYTE&&(L=i.RGBA8UI),te===i.UNSIGNED_SHORT&&(L=i.RGBA16UI),te===i.UNSIGNED_INT&&(L=i.RGBA32UI),te===i.BYTE&&(L=i.RGBA8I),te===i.SHORT&&(L=i.RGBA16I),te===i.INT&&(L=i.RGBA32I)),w===i.RGB&&(te===i.UNSIGNED_SHORT&&ye&&(L=ye.RGB16_EXT),te===i.SHORT&&ye&&(L=ye.RGB16_SNORM_EXT),te===i.UNSIGNED_INT_5_9_9_9_REV&&(L=i.RGB9_E5),te===i.UNSIGNED_INT_10F_11F_11F_REV&&(L=i.R11F_G11F_B10F)),w===i.RGBA){let O=me?Ir:it.getTransfer(de);te===i.FLOAT&&(L=i.RGBA32F),te===i.HALF_FLOAT&&(L=i.RGBA16F),te===i.UNSIGNED_BYTE&&(L=O===ft?i.SRGB8_ALPHA8:i.RGBA8),te===i.UNSIGNED_SHORT&&ye&&(L=ye.RGBA16_EXT),te===i.SHORT&&ye&&(L=ye.RGBA16_SNORM_EXT),te===i.UNSIGNED_SHORT_4_4_4_4&&(L=i.RGBA4),te===i.UNSIGNED_SHORT_5_5_5_1&&(L=i.RGB5_A1)}return(L===i.R16F||L===i.R32F||L===i.RG16F||L===i.RG32F||L===i.RGBA16F||L===i.RGBA32F)&&e.get("EXT_color_buffer_float"),L}function p(z,w){let te;return z?w===null||w===qn||w===ps?te=i.DEPTH24_STENCIL8:w===Un?te=i.DEPTH32F_STENCIL8:w===er&&(te=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===qn||w===ps?te=i.DEPTH_COMPONENT24:w===Un?te=i.DEPTH_COMPONENT32F:w===er&&(te=i.DEPTH_COMPONENT16),te}function S(z,w){return v(z)===!0||z.isFramebufferTexture&&z.minFilter!==Xt&&z.minFilter!==cn?Math.log2(Math.max(w.width,w.height))+1:z.mipmaps.length>0?z.mipmaps.length:z.isCompressedTexture&&Array.isArray(z.image)?w.mipmaps.length:1}function N(z){let w=new WeakRef(z);n.get(z).__ref=w,x.add(w),b.register(z,w,w)}function C(z){let w=n.get(z).__ref;w!==void 0&&(x.delete(w),b.unregister(w))}function B(z){k(z.target)}function V(z){D(z.target)}function k(z){z.removeEventListener("dispose",B),C(z),A(z),z.isVideoTexture&&h.delete(z),z.isHTMLTexture&&d.delete(z)}function D(z){z.removeEventListener("dispose",V),C(z),F(z)}function R(){for(let z of x){let w=z.deref();w!==void 0&&(w.isRenderTarget===!0?D(w):k(w))}x.clear(),d.clear()}function A(z){let w=n.get(z);if(w.__webglInit===void 0)return;let te=z.source,pe=u.get(te);if(pe){let de=pe[w.__cacheKey];de.usedTimes--,de.usedTimes===0&&U(z),Object.keys(pe).length===0&&u.delete(te)}n.remove(z)}function U(z){let w=n.get(z);i.deleteTexture(w.__webglTexture);let te=z.source,pe=u.get(te);delete pe[w.__cacheKey],a.memory.textures--}function F(z){let w=n.get(z);w.__depthDisposeCallback&&w.__depthDisposeCallback();let te=z.depthTexture;if(te&&te.renderTarget===z&&k(te),z.isWebGLCubeRenderTarget)for(let de=0;de<6;de++){if(Array.isArray(w.__webglFramebuffer[de]))for(let me=0;me<w.__webglFramebuffer[de].length;me++)i.deleteFramebuffer(w.__webglFramebuffer[de][me]);else i.deleteFramebuffer(w.__webglFramebuffer[de]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[de])}else{if(Array.isArray(w.__webglFramebuffer))for(let de=0;de<w.__webglFramebuffer.length;de++)i.deleteFramebuffer(w.__webglFramebuffer[de]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let de=0;de<w.__webglColorRenderbuffer.length;de++)w.__webglColorRenderbuffer[de]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[de]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let pe=z.textures;for(let de=0,me=pe.length;de<me;de++){let ye=n.get(pe[de]);ye.__webglTexture&&(i.deleteTexture(ye.__webglTexture),a.memory.textures--),n.remove(pe[de])}n.remove(z)}let G=0;function X(){G=0}function Y(){return G}function Q(z){G=z}function se(){let z=G;return z>=s.maxTextures&&He("WebGLTextures: Trying to use "+(z+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,z}function Z(z){let w=[];return w.push(z.wrapS),w.push(z.wrapT),w.push(z.wrapR||0),w.push(z.magFilter),w.push(z.minFilter),w.push(z.anisotropy),w.push(z.internalFormat),w.push(z.format),w.push(z.type),w.push(z.generateMipmaps),w.push(z.mipmapsAutoUpdate),w.push(z.premultiplyAlpha),w.push(z.flipY),w.push(z.unpackAlignment),w.push(z.colorSpace),w.join()}function oe(z,w){let te=n.get(z);if(z.isVideoTexture&&bt(z),z.isRenderTargetTexture===!1&&z.isExternalTexture!==!0&&z.version>0&&te.__version!==z.version){let pe=z.image;if(pe===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(pe.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{at(te,z,w);return}}else z.isExternalTexture&&(te.__webglTexture=z.sourceTexture?z.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,te.__webglTexture,i.TEXTURE0+w)}function ce(z,w){let te=n.get(z);if(z.isRenderTargetTexture===!1&&z.version>0&&te.__version!==z.version){at(te,z,w);return}else z.isExternalTexture&&(te.__webglTexture=z.sourceTexture?z.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,te.__webglTexture,i.TEXTURE0+w)}function ee(z,w){let te=n.get(z);if(z.isRenderTargetTexture===!1&&z.version>0&&te.__version!==z.version){at(te,z,w);return}t.bindTexture(i.TEXTURE_3D,te.__webglTexture,i.TEXTURE0+w)}function le(z,w){let te=n.get(z);if(z.version>0&&te.__version!==z.version){xt(te,z,w);return}t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture,i.TEXTURE0+w)}let Ee={[Bs]:i.REPEAT,[jn]:i.CLAMP_TO_EDGE,[Mo]:i.MIRRORED_REPEAT},Fe={[Xt]:i.NEAREST,[Sd]:i.NEAREST_MIPMAP_NEAREST,[ua]:i.NEAREST_MIPMAP_LINEAR,[cn]:i.LINEAR,[il]:i.LINEAR_MIPMAP_NEAREST,[Ti]:i.LINEAR_MIPMAP_LINEAR},Se={[Ad]:i.NEVER,[dh]:i.ALWAYS,[Rd]:i.LESS,[hh]:i.LEQUAL,[Cd]:i.EQUAL,[uh]:i.GEQUAL,[Pd]:i.GREATER,[Id]:i.NOTEQUAL};function ze(z,w){if(w.type===Un&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===cn||w.magFilter===il||w.magFilter===ua||w.magFilter===Ti||w.minFilter===cn||w.minFilter===il||w.minFilter===ua||w.minFilter===Ti)&&He("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(z,i.TEXTURE_WRAP_S,Ee[w.wrapS]),i.texParameteri(z,i.TEXTURE_WRAP_T,Ee[w.wrapT]),(z===i.TEXTURE_3D||z===i.TEXTURE_2D_ARRAY)&&i.texParameteri(z,i.TEXTURE_WRAP_R,Ee[w.wrapR]),i.texParameteri(z,i.TEXTURE_MAG_FILTER,Fe[w.magFilter]),i.texParameteri(z,i.TEXTURE_MIN_FILTER,Fe[w.minFilter]),w.compareFunction&&(i.texParameteri(z,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(z,i.TEXTURE_COMPARE_FUNC,Se[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Xt||w.minFilter!==ua&&w.minFilter!==Ti||w.type===Un&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let te=e.get("EXT_texture_filter_anisotropic");i.texParameterf(z,te.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function ke(z,w){let te=!1;z.__webglInit===void 0&&(z.__webglInit=!0,w.addEventListener("dispose",B),N(w));let pe=w.source,de=u.get(pe);de===void 0&&(de={},u.set(pe,de));let me=Z(w);if(me!==z.__cacheKey){de[me]===void 0&&(de[me]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,te=!0),de[me].usedTimes++;let ye=de[z.__cacheKey];ye!==void 0&&(de[z.__cacheKey].usedTimes--,ye.usedTimes===0&&U(w)),z.__cacheKey=me,z.__webglTexture=de[me].texture}return te}function Oe(z,w,te){return Math.floor(Math.floor(z/te)/w)}function Qe(z,w,te,pe){let me=z.updateRanges;if(me.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,te,pe,w.data);else{me.sort((I,J)=>I.start-J.start);let ye=0;for(let I=1;I<me.length;I++){let J=me[ye],W=me[I],ae=J.start+J.count,ue=Oe(W.start,w.width,4),he=Oe(J.start,w.width,4);W.start<=ae+1&&ue===he&&Oe(W.start+W.count-1,w.width,4)===ue?J.count=Math.max(J.count,W.start+W.count-J.start):(++ye,me[ye]=W)}me.length=ye+1;let L=t.getParameter(i.UNPACK_ROW_LENGTH),O=t.getParameter(i.UNPACK_SKIP_PIXELS),$=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let I=0,J=me.length;I<J;I++){let W=me[I],ae=Math.floor(W.start/4),ue=Math.ceil(W.count/4),he=ae%w.width,ge=Math.floor(ae/w.width),Ce=ue,fe=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,he),t.pixelStorei(i.UNPACK_SKIP_ROWS,ge),t.texSubImage2D(i.TEXTURE_2D,0,he,ge,Ce,fe,te,pe,w.data)}z.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,L),t.pixelStorei(i.UNPACK_SKIP_PIXELS,O),t.pixelStorei(i.UNPACK_SKIP_ROWS,$)}}function at(z,w,te){let pe=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(pe=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(pe=i.TEXTURE_3D);let de=ke(z,w),me=w.source;t.bindTexture(pe,z.__webglTexture,i.TEXTURE0+te);let ye=n.get(me);if(me.version!==ye.__version||de===!0){if(t.activeTexture(i.TEXTURE0+te),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let fe=it.getPrimaries(it.workingColorSpace),Ae=w.colorSpace===Ai?null:it.getPrimaries(w.colorSpace),Ve=w.colorSpace===Ai||fe===Ae?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ve)}t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let O=M(w.image,!1,s.maxTextureSize);O=Be(w,O);let $=r.convert(w.format,w.colorSpace),I=r.convert(w.type),J=_(w.internalFormat,$,I,w.normalized,w.colorSpace,w.isVideoTexture);ze(pe,w);let W,ae=w.mipmaps,ue=w.isVideoTexture!==!0,he=ye.__version===void 0||de===!0,ge=me.dataReady,Ce=S(w,O);if(w.isDepthTexture)J=p(w.format===Ei,w.type),he&&(ue?t.texStorage2D(i.TEXTURE_2D,1,J,O.width,O.height):t.texImage2D(i.TEXTURE_2D,0,J,O.width,O.height,0,$,I,null));else if(w.isDataTexture)if(ae.length>0){ue&&he&&t.texStorage2D(i.TEXTURE_2D,Ce,J,ae[0].width,ae[0].height);for(let fe=0,Ae=ae.length;fe<Ae;fe++)W=ae[fe],ue?ge&&t.texSubImage2D(i.TEXTURE_2D,fe,0,0,W.width,W.height,$,I,W.data):t.texImage2D(i.TEXTURE_2D,fe,J,W.width,W.height,0,$,I,W.data);w.generateMipmaps=!1}else ue?(he&&t.texStorage2D(i.TEXTURE_2D,Ce,J,O.width,O.height),ge&&Qe(w,O,$,I)):t.texImage2D(i.TEXTURE_2D,0,J,O.width,O.height,0,$,I,O.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ue&&he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,J,ae[0].width,ae[0].height,O.depth);for(let fe=0,Ae=ae.length;fe<Ae;fe++)if(W=ae[fe],w.format!==Yn)if($!==null)if(ue){if(ge)if(w.layerUpdates.size>0){let Ve=wh(W.width,W.height,w.format,w.type);for(let _e of w.layerUpdates){let st=W.data.subarray(_e*Ve/W.data.BYTES_PER_ELEMENT,(_e+1)*Ve/W.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,fe,0,0,_e,W.width,W.height,1,$,st)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,fe,0,0,0,W.width,W.height,O.depth,$,W.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,fe,J,W.width,W.height,O.depth,0,W.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ue?ge&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,fe,0,0,0,W.width,W.height,O.depth,$,I,W.data):t.texImage3D(i.TEXTURE_2D_ARRAY,fe,J,W.width,W.height,O.depth,0,$,I,W.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{ue&&he&&t.texStorage2D(i.TEXTURE_2D,Ce,J,ae[0].width,ae[0].height);for(let fe=0,Ae=ae.length;fe<Ae;fe++)W=ae[fe],w.format!==Yn?$!==null?ue?ge&&t.compressedTexSubImage2D(i.TEXTURE_2D,fe,0,0,W.width,W.height,$,W.data):t.compressedTexImage2D(i.TEXTURE_2D,fe,J,W.width,W.height,0,W.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ue?ge&&t.texSubImage2D(i.TEXTURE_2D,fe,0,0,W.width,W.height,$,I,W.data):t.texImage2D(i.TEXTURE_2D,fe,J,W.width,W.height,0,$,I,W.data)}else if(w.isDataArrayTexture)if(ue){if(he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,J,O.width,O.height,O.depth),ge)if(w.layerUpdates.size>0){let fe=wh(O.width,O.height,w.format,w.type);for(let Ae of w.layerUpdates){let Ve=O.data.subarray(Ae*fe/O.data.BYTES_PER_ELEMENT,(Ae+1)*fe/O.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ae,O.width,O.height,1,$,I,Ve)}w.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,O.width,O.height,O.depth,$,I,O.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,J,O.width,O.height,O.depth,0,$,I,O.data);else if(w.isData3DTexture)ue?(he&&t.texStorage3D(i.TEXTURE_3D,Ce,J,O.width,O.height,O.depth),ge&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,O.width,O.height,O.depth,$,I,O.data)):t.texImage3D(i.TEXTURE_3D,0,J,O.width,O.height,O.depth,0,$,I,O.data);else if(w.isFramebufferTexture){if(he)if(ue)t.texStorage2D(i.TEXTURE_2D,Ce,J,O.width,O.height);else{let fe=O.width,Ae=O.height;for(let Ve=0;Ve<Ce;Ve++)t.texImage2D(i.TEXTURE_2D,Ve,J,fe,Ae,0,$,I,null),fe>>=1,Ae>>=1}}else if(w.isHTMLTexture){if("texElementImage2D"in i){let fe=i.canvas;if(fe.hasAttribute("layoutsubtree")||fe.setAttribute("layoutsubtree","true"),O.parentNode!==fe){fe.appendChild(O),d.add(w),fe.onpaint=Ae=>{let Ve=Ae.changedElements;for(let _e of d)Ve.includes(_e.image)&&(_e.needsUpdate=!0)},fe.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,O);else{let Ve=i.RGBA,_e=i.RGBA,st=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ve,_e,st,O)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ae.length>0){if(ue&&he){let fe=Ie(ae[0]);t.texStorage2D(i.TEXTURE_2D,Ce,J,fe.width,fe.height)}for(let fe=0,Ae=ae.length;fe<Ae;fe++)W=ae[fe],ue?ge&&t.texSubImage2D(i.TEXTURE_2D,fe,0,0,$,I,W):t.texImage2D(i.TEXTURE_2D,fe,J,$,I,W);w.generateMipmaps=!1}else if(ue){if(he){let fe=Ie(O);t.texStorage2D(i.TEXTURE_2D,Ce,J,fe.width,fe.height)}ge&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,$,I,O)}else t.texImage2D(i.TEXTURE_2D,0,J,$,I,O);v(w)&&w.mipmapsAutoUpdate===!0&&m(pe),ye.__version=me.version,w.onUpdate&&w.onUpdate(w)}z.__version=w.version}function xt(z,w,te){if(w.image.length!==6)return;let pe=ke(z,w),de=w.source;t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+te);let me=n.get(de);if(de.version!==me.__version||pe===!0){t.activeTexture(i.TEXTURE0+te);let ye=it.getPrimaries(it.workingColorSpace),L=w.colorSpace===Ai?null:it.getPrimaries(w.colorSpace),O=w.colorSpace===Ai||ye===L?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,O);let $=w.isCompressedTexture||w.image[0].isCompressedTexture,I=w.image[0]&&w.image[0].isDataTexture,J=[];for(let _e=0;_e<6;_e++)!$&&!I?J[_e]=M(w.image[_e],!0,s.maxCubemapSize):J[_e]=I?w.image[_e].image:w.image[_e],J[_e]=Be(w,J[_e]);let W=J[0],ae=r.convert(w.format,w.colorSpace),ue=r.convert(w.type),he=_(w.internalFormat,ae,ue,w.normalized,w.colorSpace),ge=w.isVideoTexture!==!0,Ce=me.__version===void 0||pe===!0,fe=de.dataReady,Ae=S(w,W);ze(i.TEXTURE_CUBE_MAP,w);let Ve;if(w.isDepthTexture){if(he=p(w.format===Ei,w.type),Ce)if(ge)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,he,W.width,W.height);else for(let _e=0;_e<6;_e++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,he,W.width,W.height,0,ae,ue,null)}else if($){ge&&Ce&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ae,he,W.width,W.height);for(let _e=0;_e<6;_e++){Ve=J[_e].mipmaps;for(let st=0;st<Ve.length;st++){let It=Ve[st];w.format!==Yn?ae!==null?ge?fe&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st,0,0,It.width,It.height,ae,It.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st,he,It.width,It.height,0,It.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ge?fe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st,0,0,It.width,It.height,ae,ue,It.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st,he,It.width,It.height,0,ae,ue,It.data)}}}else{if(Ve=w.mipmaps,ge&&Ce){Ve.length>0&&Ae++;let _e=Ie(J[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ae,he,_e.width,_e.height)}for(let _e=0;_e<6;_e++)if(I){ge?fe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,J[_e].width,J[_e].height,ae,ue,J[_e].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,he,J[_e].width,J[_e].height,0,ae,ue,J[_e].data);for(let st=0;st<Ve.length;st++){let Pi=Ve[st].image[_e].image;ge?fe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st+1,0,0,Pi.width,Pi.height,ae,ue,Pi.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st+1,he,Pi.width,Pi.height,0,ae,ue,Pi.data)}}else{ge?fe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,ae,ue,J[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,he,ae,ue,J[_e]);for(let st=0;st<Ve.length;st++){let It=Ve[st];ge?fe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st+1,0,0,ae,ue,It.image[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,st+1,he,ae,ue,It.image[_e])}}}v(w)&&w.mipmapsAutoUpdate===!0&&m(i.TEXTURE_CUBE_MAP),me.__version=de.version,w.onUpdate&&w.onUpdate(w)}z.__version=w.version}function Ye(z,w,te,pe,de,me){let ye=r.convert(te.format,te.colorSpace),L=r.convert(te.type),O=_(te.internalFormat,ye,L,te.normalized,te.colorSpace),$=n.get(w),I=n.get(te);if(I.__renderTarget=w,!$.__hasExternalTextures){let J=Math.max(1,w.width>>me),W=Math.max(1,w.height>>me);de===i.TEXTURE_3D||de===i.TEXTURE_2D_ARRAY?t.texImage3D(de,me,O,J,W,w.depth,0,ye,L,null):t.texImage2D(de,me,O,J,W,0,ye,L,null)}t.bindFramebuffer(i.FRAMEBUFFER,z),ve(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,de,I.__webglTexture,0,yt(w)):(de===i.TEXTURE_2D||de>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&de<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,pe,de,I.__webglTexture,me),t.bindFramebuffer(i.FRAMEBUFFER,null)}function et(z,w,te){if(i.bindRenderbuffer(i.RENDERBUFFER,z),w.depthBuffer){let pe=w.depthTexture,de=pe&&pe.isDepthTexture?pe.type:null,me=p(w.stencilBuffer,de),ye=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ve(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,yt(w),me,w.width,w.height):te?i.renderbufferStorageMultisample(i.RENDERBUFFER,yt(w),me,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,me,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ye,i.RENDERBUFFER,z)}else{let pe=w.textures;for(let de=0;de<pe.length;de++){let me=pe[de],ye=r.convert(me.format,me.colorSpace),L=r.convert(me.type),O=_(me.internalFormat,ye,L,me.normalized,me.colorSpace);ve(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,yt(w),O,w.width,w.height):te?i.renderbufferStorageMultisample(i.RENDERBUFFER,yt(w),O,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,O,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function pt(z,w,te){let pe=w.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,z),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let de=n.get(w.depthTexture);de.__renderTarget=w;let me=pe?w.depthTexture.image[0]:w.depthTexture.image;(!de.__webglTexture||me.width!==w.width||me.height!==w.height)&&(me.width=w.width,me.height=w.height,w.depthTexture.needsUpdate=!0),pe?le(w.depthTexture,0):oe(w.depthTexture,0);let ye=de.__webglTexture,L=yt(w),O=pe?i.TEXTURE_CUBE_MAP_POSITIVE_X+te:i.TEXTURE_2D,$=w.depthTexture.format===Ei?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===yi)ve(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,$,O,ye,0,L):i.framebufferTexture2D(i.FRAMEBUFFER,$,O,ye,0);else if(w.depthTexture.format===Ei)ve(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,$,O,ye,0,L):i.framebufferTexture2D(i.FRAMEBUFFER,$,O,ye,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function wt(z){let w=n.get(z),te=z.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==z.depthTexture){let pe=z.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),pe){let de=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,pe.removeEventListener("dispose",de)};pe.addEventListener("dispose",de),w.__depthDisposeCallback=de}w.__boundDepthTexture=pe}if(z.depthTexture&&!w.__autoAllocateDepthBuffer)if(te)for(let pe=0;pe<6;pe++)pt(w.__webglFramebuffer[pe],z,pe);else z.texture.mipmaps.length>0?pt(w.__webglFramebuffer[0],z,0):pt(w.__webglFramebuffer,z,0);else if(te){w.__webglDepthbuffer=[];for(let pe=0;pe<6;pe++)if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[pe]),w.__webglDepthbuffer[pe]===void 0)w.__webglDepthbuffer[pe]=i.createRenderbuffer(),et(w.__webglDepthbuffer[pe],z,!1);else{let de=z.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,me=w.__webglDepthbuffer[pe];i.bindRenderbuffer(i.RENDERBUFFER,me),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,me)}}else if(z.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),et(w.__webglDepthbuffer,z,!1);else{let de=z.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,me=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,me),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,me)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Gt(z,w,te){let pe=n.get(z);w!==void 0&&Ye(pe.__webglFramebuffer,z,z.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),te!==void 0&&wt(z)}function Ct(z){let w=z.texture,te=n.get(z),pe=n.get(w);z.addEventListener("dispose",V),N(z);let de=z.textures,me=z.isWebGLCubeRenderTarget===!0,ye=de.length>1;if(ye||(pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture()),pe.__version=w.version,a.memory.textures++),me){te.__webglFramebuffer=[];for(let L=0;L<6;L++)if(w.mipmaps.length>0){te.__webglFramebuffer[L]=[];for(let O=0;O<w.mipmaps.length;O++)te.__webglFramebuffer[L][O]=i.createFramebuffer()}else te.__webglFramebuffer[L]=i.createFramebuffer()}else{if(w.mipmaps.length>0){te.__webglFramebuffer=[];for(let L=0;L<w.mipmaps.length;L++)te.__webglFramebuffer[L]=i.createFramebuffer()}else te.__webglFramebuffer=i.createFramebuffer();if(ye)for(let L=0,O=de.length;L<O;L++){let $=n.get(de[L]);$.__webglTexture===void 0&&($.__webglTexture=i.createTexture(),a.memory.textures++)}if(z.samples>0&&ve(z)===!1){te.__webglMultisampledFramebuffer=i.createFramebuffer(),te.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,te.__webglMultisampledFramebuffer);for(let L=0;L<de.length;L++){let O=de[L];te.__webglColorRenderbuffer[L]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,te.__webglColorRenderbuffer[L]);let $=r.convert(O.format,O.colorSpace),I=r.convert(O.type),J=_(O.internalFormat,$,I,O.normalized,O.colorSpace,z.isXRRenderTarget===!0),W=yt(z);i.renderbufferStorageMultisample(i.RENDERBUFFER,W,J,z.width,z.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+L,i.RENDERBUFFER,te.__webglColorRenderbuffer[L])}i.bindRenderbuffer(i.RENDERBUFFER,null),z.depthBuffer&&(te.__webglDepthRenderbuffer=i.createRenderbuffer(),et(te.__webglDepthRenderbuffer,z,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(me){t.bindTexture(i.TEXTURE_CUBE_MAP,pe.__webglTexture),ze(i.TEXTURE_CUBE_MAP,w);for(let L=0;L<6;L++)if(w.mipmaps.length>0)for(let O=0;O<w.mipmaps.length;O++)Ye(te.__webglFramebuffer[L][O],z,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+L,O);else Ye(te.__webglFramebuffer[L],z,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+L,0);v(w)?m(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}else if(ye){for(let L=0,O=de.length;L<O;L++){let $=de[L],I=n.get($),J=i.TEXTURE_2D;(z.isWebGL3DRenderTarget||z.isWebGLArrayRenderTarget)&&(J=z.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(J,I.__webglTexture),ze(J,$),Ye(te.__webglFramebuffer,z,$,i.COLOR_ATTACHMENT0+L,J,0),v($)&&m(J)}t.unbindTexture()}else{let L=i.TEXTURE_2D;if((z.isWebGL3DRenderTarget||z.isWebGLArrayRenderTarget)&&(L=z.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(L,pe.__webglTexture),ze(L,w),w.mipmaps.length>0)for(let O=0;O<w.mipmaps.length;O++)Ye(te.__webglFramebuffer[O],z,w,i.COLOR_ATTACHMENT0,L,O);else Ye(te.__webglFramebuffer,z,w,i.COLOR_ATTACHMENT0,L,0);v(w)?m(L):w.mipmaps.length>0&&i.texParameteri(L,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}z.depthBuffer&&wt(z)}function K(z){let w=z.textures;for(let te=0,pe=w.length;te<pe;te++){let de=w[te];if(v(de)&&de.mipmapsAutoUpdate===!0){let me=P(z),ye=n.get(de).__webglTexture;t.bindTexture(me,ye),m(me),t.unbindTexture()}}}let mn=[];function gt(z){if(z.samples>0){if(ve(z)===!1){let w=z.textures,te=z.width,pe=z.height,de=i.COLOR_BUFFER_BIT,me=z.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=n.get(z),L=w.length>1;if(L)for(let $=0;$<w.length;$++)t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer),z.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let $=0;$<w.length;$++){if(z.resolveDepthBuffer&&(z.depthBuffer&&(de|=i.DEPTH_BUFFER_BIT),z.stencilBuffer&&z.resolveStencilBuffer&&(de|=i.STENCIL_BUFFER_BIT)),L){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ye.__webglColorRenderbuffer[$]);let I=n.get(w[$]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,I,0)}i.blitFramebuffer(0,0,te,pe,0,0,te,pe,de,i.NEAREST),l===!0&&(mn.length=0,mn.push(i.COLOR_ATTACHMENT0+$),z.depthBuffer&&z.storeMultisampledDepthBuffer===!1&&mn.push(me),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,mn))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),L)for(let $=0;$<w.length;$++){t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,ye.__webglColorRenderbuffer[$]);let I=n.get(w[$]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.TEXTURE_2D,I,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(z.depthBuffer&&z.storeMultisampledDepthBuffer===!1&&l){let w=z.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function yt(z){return Math.min(s.maxSamples,z.samples)}function ve(z){let w=n.get(z);return z.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function bt(z){let w=a.render.frame;h.get(z)!==w&&(h.set(z,w),z.update())}function Be(z,w){let te=z.colorSpace,pe=z.format,de=z.type;return z.isCompressedTexture===!0||z.isVideoTexture===!0||te!==Pr&&te!==Ai&&(it.getTransfer(te)===ft?(pe!==Yn||de!==vn)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):We("WebGLTextures: Unsupported texture color space:",te)),w}function Ie(z){return typeof HTMLImageElement<"u"&&z instanceof HTMLImageElement?(c.width=z.naturalWidth||z.width,c.height=z.naturalHeight||z.height):typeof VideoFrame<"u"&&z instanceof VideoFrame?(c.width=z.displayWidth,c.height=z.displayHeight):(c.width=z.width,c.height=z.height),c}this.allocateTextureUnit=se,this.resetTextureUnits=X,this.getTextureUnits=Y,this.setTextureUnits=Q,this.setTexture2D=oe,this.setTexture2DArray=ce,this.setTexture3D=ee,this.setTextureCube=le,this.rebindTextures=Gt,this.setupRenderTarget=Ct,this.updateRenderTargetMipmap=K,this.updateMultisampleRenderTarget=gt,this.setupDepthRenderbuffer=wt,this.setupFrameBufferTexture=Ye,this.useMultisampledRTT=ve,this.dispose=R}function ex(i,e){function t(n,s=Ai){let r,a=it.getTransfer(s);if(n===vn)return i.UNSIGNED_BYTE;if(n===rl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===al)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ah)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===oh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===sh)return i.BYTE;if(n===rh)return i.SHORT;if(n===er)return i.UNSIGNED_SHORT;if(n===sl)return i.INT;if(n===qn)return i.UNSIGNED_INT;if(n===Un)return i.FLOAT;if(n===Xn)return i.HALF_FLOAT;if(n===lh)return i.ALPHA;if(n===ch)return i.RGB;if(n===Yn)return i.RGBA;if(n===yi)return i.DEPTH_COMPONENT;if(n===Ei)return i.DEPTH_STENCIL;if(n===ol)return i.RED;if(n===ll)return i.RED_INTEGER;if(n===Yi)return i.RG;if(n===cl)return i.RG_INTEGER;if(n===hl)return i.RGBA_INTEGER;if(n===da||n===fa||n===pa||n===ma)if(a===ft)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===da)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===da)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ma)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ul||n===dl||n===fl||n===pl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ul)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===dl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===fl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===pl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ml||n===gl||n===yl||n===_l||n===xl||n===ga||n===vl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ml||n===gl)return a===ft?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===yl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===_l)return r.COMPRESSED_R11_EAC;if(n===xl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ga)return r.COMPRESSED_RG11_EAC;if(n===vl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===bl||n===Ml||n===Sl||n===wl||n===Tl||n===El||n===Al||n===Rl||n===Cl||n===Pl||n===Il||n===Ll||n===Dl||n===Nl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===bl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ml)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Sl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Tl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===El)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Al)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Rl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Cl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Pl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Il)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ll)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Dl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Nl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Fl||n===Ul||n===Ol)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Fl)return a===ft?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ul)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ol)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Bl||n===kl||n===ya||n===zl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Bl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ya)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===zl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ps?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var tx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,nx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Bh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new qr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ii({vertexShader:tx,fragmentShader:nx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ue(new Qr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},kh=class extends Vn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,f=null,u=null,x=null,b=typeof XRWebGLBinding<"u",g=new Bh,y={},M=t.getContextAttributes(),v=null,m=null,P=[],_=[],p=new Me,S=null,N=null,C=new Ft;C.viewport=new Tt;let B=new Ft;B.viewport=new Tt;let V=[C,B],k=new jo,D=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let oe=P[Z];return oe===void 0&&(oe=new Ws,P[Z]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(Z){let oe=P[Z];return oe===void 0&&(oe=new Ws,P[Z]=oe),oe.getGripSpace()},this.getHand=function(Z){let oe=P[Z];return oe===void 0&&(oe=new Ws,P[Z]=oe),oe.getHandSpace()};function A(Z){let oe=_.indexOf(Z.inputSource);if(oe===-1)return;let ce=P[oe];ce!==void 0&&(ce.update(Z.inputSource,Z.frame,c||a),ce.dispatchEvent({type:Z.type,data:Z.inputSource}))}function U(){s.removeEventListener("select",A),s.removeEventListener("selectstart",A),s.removeEventListener("selectend",A),s.removeEventListener("squeeze",A),s.removeEventListener("squeezestart",A),s.removeEventListener("squeezeend",A),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",F);for(let Z=0;Z<P.length;Z++){let oe=_[Z];oe!==null&&(_[Z]=null,P[Z].disconnect(oe))}D=null,R=null,g.reset();for(let Z in y)delete y[Z];if(e.setRenderTarget(v),u=null,f=null,d=null,s=null,m=null,se.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(p.width,p.height,!1),N!==null){let Z=N.camera;Z.fov=N.fov,Z.zoom=N.zoom,Z.updateProjectionMatrix(),N=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return d===null&&b&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",A),s.addEventListener("selectstart",A),s.addEventListener("selectend",A),s.addEventListener("squeeze",A),s.addEventListener("squeezestart",A),s.addEventListener("squeezeend",A),s.addEventListener("end",U),s.addEventListener("inputsourceschange",F),M.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(p),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let ce=null,ee=null,le=null;M.depth&&(le=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ce=M.stencil?Ei:yi,ee=M.stencil?ps:qn);let Ee={colorFormat:t.RGBA8,depthFormat:le,scaleFactor:r};d=this.getBinding(),f=d.createProjectionLayer(Ee),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),m=new An(f.textureWidth,f.textureHeight,{format:Yn,type:vn,depthTexture:new vi(f.textureWidth,f.textureHeight,ee,void 0,void 0,void 0,void 0,void 0,void 0,ce),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let ce={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,t,ce),s.updateRenderState({baseLayer:u}),e.setPixelRatio(1),e.setSize(u.framebufferWidth,u.framebufferHeight,!1),m=new An(u.framebufferWidth,u.framebufferHeight,{format:Yn,type:vn,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}m.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),se.setContext(s),se.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function F(Z){for(let oe=0;oe<Z.removed.length;oe++){let ce=Z.removed[oe],ee=_.indexOf(ce);ee>=0&&(_[ee]=null,P[ee].disconnect(ce))}for(let oe=0;oe<Z.added.length;oe++){let ce=Z.added[oe],ee=_.indexOf(ce);if(ee===-1){for(let Ee=0;Ee<P.length;Ee++)if(Ee>=_.length){_.push(ce),ee=Ee;break}else if(_[Ee]===null){_[Ee]=ce,ee=Ee;break}if(ee===-1)break}let le=P[ee];le&&le.connect(ce)}}function G(Z,oe){oe===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(oe.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let oe=Z.near,ce=Z.far;g.texture!==null&&(g.depthNear>0&&(oe=g.depthNear),g.depthFar>0&&(ce=g.depthFar)),k.near=B.near=C.near=oe,k.far=B.far=C.far=ce,(D!==k.near||R!==k.far)&&(s.updateRenderState({depthNear:k.near,depthFar:k.far}),D=k.near,R=k.far),k.layers.mask=Z.layers.mask|6,C.layers.mask=k.layers.mask&-5,B.layers.mask=k.layers.mask&-3;let ee=Z.parent,le=k.cameras;G(k,ee);for(let Ee=0;Ee<le.length;Ee++)G(le[Ee],ee);k.projectionMatrix.copy(C.projectionMatrix),k.projectionMatrixInverse.copy(C.projectionMatrixInverse),N===null&&Z.isPerspectiveCamera&&(N={camera:Z,fov:Z.fov,zoom:Z.zoom}),X(Z,k,ee)};function X(Z,oe,ce){ce===null?Z.matrix.copy(oe.matrixWorld):(Z.matrix.copy(ce.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(oe.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(oe.projectionMatrix),Z.projectionMatrixInverse.copy(oe.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Hs*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(f===null&&u===null))return l},this.setFoveation=function(Z){l=Z,f!==null&&(f.fixedFoveation=Z),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=Z)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(k)},this.getCameraTexture=function(Z){return y[Z]};let Y=null;function Q(Z,oe){if(h=oe.getViewerPose(c||a),x=oe,h!==null){let ce=h.views;u!==null&&(e.setRenderTargetFramebuffer(m,u.framebuffer),e.setRenderTarget(m));let ee=!1;ce.length!==k.cameras.length&&(k.cameras.length=0,ee=!0);for(let Se=0;Se<ce.length;Se++){let ze=ce[Se],ke=null;if(u!==null)ke=u.getViewport(ze);else{let Qe=d.getViewSubImage(f,ze);ke=Qe.viewport,Se===0&&(e.setRenderTargetTextures(m,Qe.colorTexture,Qe.depthStencilTexture),e.setRenderTarget(m))}let Oe=V[Se];Oe===void 0&&(Oe=new Ft,Oe.layers.enable(Se),Oe.viewport=new Tt,V[Se]=Oe),Oe.matrix.fromArray(ze.transform.matrix),Oe.matrix.decompose(Oe.position,Oe.quaternion,Oe.scale),Oe.projectionMatrix.fromArray(ze.projectionMatrix),Oe.projectionMatrixInverse.copy(Oe.projectionMatrix).invert(),Oe.viewport.set(ke.x,ke.y,ke.width,ke.height),Se===0&&(k.matrix.copy(Oe.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),ee===!0&&k.cameras.push(Oe)}let le=s.enabledFeatures;if(le&&le.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){d=n.getBinding();let Se=d.getDepthInformation(ce[0]);Se&&Se.isValid&&Se.texture&&g.init(Se,s.renderState)}if(le&&le.includes("camera-access")&&b){e.state.unbindTexture(),d=n.getBinding();for(let Se=0;Se<ce.length;Se++){let ze=ce[Se].camera;if(ze){let ke=y[ze];ke||(ke=new qr,y[ze]=ke);let Oe=d.getCameraImage(ze);ke.sourceTexture=Oe}}}}for(let ce=0;ce<P.length;ce++){let ee=_[ce],le=P[ce];ee!==null&&le!==void 0&&le.update(ee,oe,c||a)}Y&&Y(Z,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),x=null}let se=new ff;se.setAnimationLoop(Q),this.setAnimationLoop=function(Z){Y=Z},this.dispose=function(){}}},ix=new rt,Sf=new qe;Sf.set(-1,0,0,0,1,0,0,0,1);function sx(i,e){function t(g,y){g.matrixAutoUpdate===!0&&g.updateMatrix(),y.value.copy(g.matrix)}function n(g,y){y.color.getRGB(g.fogColor.value,bh(i)),y.isFog?(g.fogNear.value=y.near,g.fogFar.value=y.far):y.isFogExp2&&(g.fogDensity.value=y.density)}function s(g,y,M,v,m){y.isNodeMaterial?y.uniformsNeedUpdate=!1:y.isMeshBasicMaterial?r(g,y):y.isMeshLambertMaterial?(r(g,y),y.envMap&&(g.envMapIntensity.value=y.envMapIntensity)):y.isMeshToonMaterial?(r(g,y),d(g,y)):y.isMeshPhongMaterial?(r(g,y),h(g,y),y.envMap&&(g.envMapIntensity.value=y.envMapIntensity)):y.isMeshStandardMaterial?(r(g,y),f(g,y),y.isMeshPhysicalMaterial&&u(g,y,m)):y.isMeshMatcapMaterial?(r(g,y),x(g,y)):y.isMeshDepthMaterial?r(g,y):y.isMeshDistanceMaterial?(r(g,y),b(g,y)):y.isMeshNormalMaterial?r(g,y):y.isLineBasicMaterial?(a(g,y),y.isLineDashedMaterial&&o(g,y)):y.isPointsMaterial?l(g,y,M,v):y.isSpriteMaterial?c(g,y):y.isShadowMaterial?(g.color.value.copy(y.color),g.opacity.value=y.opacity):y.isShaderMaterial&&(y.uniformsNeedUpdate=!1)}function r(g,y){g.opacity.value=y.opacity,y.color&&g.diffuse.value.copy(y.color),y.emissive&&g.emissive.value.copy(y.emissive).multiplyScalar(y.emissiveIntensity),y.map&&(g.map.value=y.map,t(y.map,g.mapTransform)),y.alphaMap&&(g.alphaMap.value=y.alphaMap,t(y.alphaMap,g.alphaMapTransform)),y.bumpMap&&(g.bumpMap.value=y.bumpMap,t(y.bumpMap,g.bumpMapTransform),g.bumpScale.value=y.bumpScale,y.side===Zt&&(g.bumpScale.value*=-1)),y.normalMap&&(g.normalMap.value=y.normalMap,t(y.normalMap,g.normalMapTransform),g.normalScale.value.copy(y.normalScale),y.side===Zt&&g.normalScale.value.negate()),y.displacementMap&&(g.displacementMap.value=y.displacementMap,t(y.displacementMap,g.displacementMapTransform),g.displacementScale.value=y.displacementScale,g.displacementBias.value=y.displacementBias),y.emissiveMap&&(g.emissiveMap.value=y.emissiveMap,t(y.emissiveMap,g.emissiveMapTransform)),y.specularMap&&(g.specularMap.value=y.specularMap,t(y.specularMap,g.specularMapTransform)),y.alphaTest>0&&(g.alphaTest.value=y.alphaTest);let M=e.get(y),v=M.envMap,m=M.envMapRotation;v&&(g.envMap.value=v,g.envMapRotation.value.setFromMatrix4(ix.makeRotationFromEuler(m)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Sf),g.reflectivity.value=y.reflectivity,g.ior.value=y.ior,g.refractionRatio.value=y.refractionRatio),y.lightMap&&(g.lightMap.value=y.lightMap,g.lightMapIntensity.value=y.lightMapIntensity,t(y.lightMap,g.lightMapTransform)),y.aoMap&&(g.aoMap.value=y.aoMap,g.aoMapIntensity.value=y.aoMapIntensity,t(y.aoMap,g.aoMapTransform))}function a(g,y){g.diffuse.value.copy(y.color),g.opacity.value=y.opacity,y.map&&(g.map.value=y.map,t(y.map,g.mapTransform))}function o(g,y){g.dashSize.value=y.dashSize,g.totalSize.value=y.dashSize+y.gapSize,g.scale.value=y.scale}function l(g,y,M,v){g.diffuse.value.copy(y.color),g.opacity.value=y.opacity,g.size.value=y.size*M,g.scale.value=v*.5,y.map&&(g.map.value=y.map,t(y.map,g.uvTransform)),y.alphaMap&&(g.alphaMap.value=y.alphaMap,t(y.alphaMap,g.alphaMapTransform)),y.alphaTest>0&&(g.alphaTest.value=y.alphaTest)}function c(g,y){g.diffuse.value.copy(y.color),g.opacity.value=y.opacity,g.rotation.value=y.rotation,y.map&&(g.map.value=y.map,t(y.map,g.mapTransform)),y.alphaMap&&(g.alphaMap.value=y.alphaMap,t(y.alphaMap,g.alphaMapTransform)),y.alphaTest>0&&(g.alphaTest.value=y.alphaTest)}function h(g,y){g.specular.value.copy(y.specular),g.shininess.value=Math.max(y.shininess,1e-4)}function d(g,y){y.gradientMap&&(g.gradientMap.value=y.gradientMap)}function f(g,y){g.metalness.value=y.metalness,y.metalnessMap&&(g.metalnessMap.value=y.metalnessMap,t(y.metalnessMap,g.metalnessMapTransform)),g.roughness.value=y.roughness,y.roughnessMap&&(g.roughnessMap.value=y.roughnessMap,t(y.roughnessMap,g.roughnessMapTransform)),y.envMap&&(g.envMapIntensity.value=y.envMapIntensity)}function u(g,y,M){g.ior.value=y.ior,y.diffuseRoughness>0&&(g.diffuseRoughness.value=y.diffuseRoughness,y.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=y.diffuseRoughnessMap,t(y.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),y.sheen>0&&(g.sheenColor.value.copy(y.sheenColor).multiplyScalar(y.sheen),g.sheenRoughness.value=y.sheenRoughness,y.sheenColorMap&&(g.sheenColorMap.value=y.sheenColorMap,t(y.sheenColorMap,g.sheenColorMapTransform)),y.sheenRoughnessMap&&(g.sheenRoughnessMap.value=y.sheenRoughnessMap,t(y.sheenRoughnessMap,g.sheenRoughnessMapTransform))),y.clearcoat>0&&(g.clearcoat.value=y.clearcoat,g.clearcoatRoughness.value=y.clearcoatRoughness,y.clearcoatMap&&(g.clearcoatMap.value=y.clearcoatMap,t(y.clearcoatMap,g.clearcoatMapTransform)),y.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=y.clearcoatRoughnessMap,t(y.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),y.clearcoatNormalMap&&(g.clearcoatNormalMap.value=y.clearcoatNormalMap,t(y.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(y.clearcoatNormalScale),y.side===Zt&&g.clearcoatNormalScale.value.negate())),y.dispersion>0&&(g.dispersion.value=y.dispersion),y.retroreflectivity>0&&(g.retroreflectivity.value=y.retroreflectivity),y.iridescence>0&&(g.iridescence.value=y.iridescence,g.iridescenceIOR.value=y.iridescenceIOR,g.iridescenceThicknessMinimum.value=y.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=y.iridescenceThicknessMaximum,y.iridescenceMap&&(g.iridescenceMap.value=y.iridescenceMap,t(y.iridescenceMap,g.iridescenceMapTransform)),y.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=y.iridescenceThicknessMap,t(y.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),y.transmission>0&&(g.transmission.value=y.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),y.transmissionMap&&(g.transmissionMap.value=y.transmissionMap,t(y.transmissionMap,g.transmissionMapTransform)),g.thickness.value=y.thickness,y.thicknessMap&&(g.thicknessMap.value=y.thicknessMap,t(y.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=y.attenuationDistance,g.attenuationColor.value.copy(y.attenuationColor)),y.anisotropy>0&&(g.anisotropyVector.value.set(y.anisotropy*Math.cos(y.anisotropyRotation),y.anisotropy*Math.sin(y.anisotropyRotation)),y.anisotropyMap&&(g.anisotropyMap.value=y.anisotropyMap,t(y.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=y.specularIntensity,g.specularColor.value.copy(y.specularColor),y.specularColorMap&&(g.specularColorMap.value=y.specularColorMap,t(y.specularColorMap,g.specularColorMapTransform)),y.specularIntensityMap&&(g.specularIntensityMap.value=y.specularIntensityMap,t(y.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,y){y.matcap&&(g.matcap.value=y.matcap)}function b(g,y){let M=e.get(y).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function rx(i,e,t,n){let s={},r={};function a(M,v){let m=v.program;n.uniformBlockBinding(M,m,s[M.id])}function o(M,v){let m=s[M.id];m===void 0&&(x(M),m=l(M),s[M.id]=m,M.addEventListener("dispose",g));let P=v.program;n.updateUBOMapping(M,P);let _=e.render.frame;r[M.id]!==_&&(c(M),r[M.id]=_)}function l(M){let v=i.createBuffer(),m=M.__size,P=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,m,P),i.bindBuffer(i.UNIFORM_BUFFER,null),v}function c(M){let v=s[M.id],m=M.uniforms,P=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let _=0,p=m.length;_<p;_++){let S=m[_];if(Array.isArray(S))for(let N=0,C=S.length;N<C;N++)h(S[N],_,N,P);else h(S,_,0,P)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(M,v,m,P){if(f(M,v,m,P)===!0){let _=M.__offset,p=M.value;if(Array.isArray(p)){let S=0;for(let N=0;N<p.length;N++){let C=p[N],B=b(C,!0);d(C,M.__data,S),S+=B.storage/Float32Array.BYTES_PER_ELEMENT}}else d(p,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,_,M.__data)}}function d(M,v,m){typeof M=="number"||typeof M=="boolean"?v[m]=M:M.isMatrix3?(v[m]=M.elements[0],v[m+1]=M.elements[1],v[m+2]=M.elements[2],v[m+3]=0,v[m+4]=M.elements[3],v[m+5]=M.elements[4],v[m+6]=M.elements[5],v[m+7]=0,v[m+8]=M.elements[6],v[m+9]=M.elements[7],v[m+10]=M.elements[8],v[m+11]=0):ArrayBuffer.isView(M)?v.set(M.subarray(0,v.length-m),m):M.toArray(v,m)}function f(M,v,m,P){let _=M.value,p=v+"_"+m;if(Array.isArray(_)){P[p]===void 0&&(P[p]=[]);let S=P[p],N=!1;for(let C=0;C<_.length;C++)u(_[C],S,C)===!0&&(N=!0);return N}return u(_,P,p)}function u(M,v,m){if(v[m]===void 0)return typeof M=="number"||typeof M=="boolean"?v[m]=M:ArrayBuffer.isView(M)?v[m]=M.slice():v[m]=M.clone(),!0;{let P=v[m];if(typeof M=="number"||typeof M=="boolean"){if(P!==M)return v[m]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(P.equals(M)===!1)return P.copy(M),!0}}return!1}function x(M){let v=M.uniforms,m=0,P=16;for(let p=0,S=v.length;p<S;p++){let N=Array.isArray(v[p])?v[p]:[v[p]];for(let C=0,B=N.length;C<B;C++){let V=N[C],k=Array.isArray(V.value)?V.value:[V.value],D=Array.isArray(v[p])||Array.isArray(V.value),R=m;for(let U=0,F=k.length;U<F;U++){let G=k[U],X=b(G,D),Y=m%P,Q=Y%X.boundary,se=Y+Q;m+=Q,se!==0&&P-se<X.storage&&(m+=P-se),U===0&&(R=m),m+=X.storage}let A=V.type==="int"?Int32Array:V.type==="uint"?Uint32Array:Float32Array;V.__data=new A((m-R)/Float32Array.BYTES_PER_ELEMENT),V.__offset=R}}let _=m%P;return _>0&&(m+=P-_),M.__size=m,M.__cache={},this}function b(M,v){let m={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(m.boundary=4,m.storage=4):M.isVector2?(m.boundary=8,m.storage=8):M.isVector3||M.isColor?(m.boundary=16,m.storage=12):M.isVector4?(m.boundary=16,m.storage=16):M.isMatrix3?(m.boundary=16,m.storage=48):M.isMatrix4?(m.boundary=16,m.storage=64):M.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(m.boundary=16,m.storage=M.byteLength):He("WebGLRenderer: Unsupported uniform value type.",M),v===!0&&(m.boundary=16,m.storage=Math.ceil(m.storage/16)*16),m}function g(M){let v=M.target;v.removeEventListener("dispose",g),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function y(){for(let M in s)i.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:y}}var ax=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ri=null;function ox(){return ri===null&&(ri=new kr(ax,16,16,Yi,Xn),ri.name="DFG_LUT",ri.minFilter=cn,ri.magFilter=cn,ri.wrapS=jn,ri.wrapT=jn,ri.generateMipmaps=!1,ri.needsUpdate=!0),ri}var $i=class{constructor(e={}){let{canvas:t=Ld(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:u=vn}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=a;let b=u,g=new Set([hl,cl,ll]),y=new Set([vn,qn,er,ps,rl,al]),M=new Uint32Array(4),v=new Int32Array(4),m={textures:[],min:[],max:[],resolution:[]},P=null,_=null,p=[],S=[],N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Fn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,B=!1,V=null,k=null,D=null,R=null;this._outputColorSpace=Bt;let A=0,U=0,F=null,G=-1,X=null,Y=new Tt,Q=new Tt,se=null,Z=new Ge(0),oe=0,ce=t.width,ee=t.height,le=1,Ee=null,Fe=null,Se=new Tt(0,0,ce,ee),ze=new Tt(0,0,ce,ee),ke=!1,Oe=new ki,Qe=new Ro,at=!1,xt=!1,Ye=new rt,et=new H,pt=new Tt,wt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Gt=!1;function Ct(){return F===null?le:1}let K=n;function mn(T,q){return t.getContext(T,q)}let gt,yt,ve,bt,Be,Ie,z,w,te,pe,de,me,ye,L,O,$,I,J,W,ae,ue,he,ge;try{let T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ae,!1),t.addEventListener("webglcontextrestored",Ve,!1),t.addEventListener("webglcontextcreationerror",_e,!1),K===null){let q="webgl2";if(K=mn(q,T),K===null)throw mn(q)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ce()}catch(T){throw t.removeEventListener("webglcontextlost",Ae,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),We("WebGLRenderer: "+T.message),T}function Ce(){gt=new _y(K),gt.init(),ue=new ex(K,gt),yt=new oy(K,gt,e,ue),ve=new j_(K,gt),yt.reversedDepthBuffer&&f&&ve.buffers.depth.setReversed(!0),k=K.createFramebuffer(),D=K.createFramebuffer(),R=K.createFramebuffer(),bt=new by(K),Be=new B_,Ie=new Q_(K,gt,ve,Be,yt,ue,bt),z=new yy(C),w=new Sm(K),he=new ry(K,w),te=new xy(K,w,bt,he),pe=new Sy(K,te,w,he,bt),J=new My(K,yt,Ie),O=new ly(Be),de=new O_(C,z,gt,yt,he,O),me=new sx(C,Be),ye=new z_,L=new X_(gt),I=new sy(C,z,ve,pe,x,l),$=new K_(C,pe,yt),ge=new rx(K,bt,yt,ve),W=new ay(K,gt,bt),ae=new vy(K,gt,bt),bt.programs=de.programs,C.capabilities=yt,C.extensions=gt,C.properties=Be,C.renderLists=ye,C.shadowMap=$,C.state=ve,C.info=bt}b!==vn&&(N=new Ty(b,t.width,t.height,o,s,r));let fe=new kh(C,K);this.xr=fe,this.getContext=function(){return K},this.getContextAttributes=function(){return K.getContextAttributes()},this.forceContextLoss=function(){let T=gt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=gt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return le},this.setPixelRatio=function(T){T!==void 0&&(le=T,this.setSize(ce,ee,!1))},this.getSize=function(T){return T.set(ce,ee)},this.setSize=function(T,q,re=!0){if(fe.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}ce=T,ee=q,t.width=Math.floor(T*le),t.height=Math.floor(q*le),re===!0&&(t.style.width=T+"px",t.style.height=q+"px"),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,T,q)},this.getDrawingBufferSize=function(T){return T.set(ce*le,ee*le).floor()},this.setDrawingBufferSize=function(T,q,re){ce=T,ee=q,le=re,t.width=Math.floor(T*re),t.height=Math.floor(q*re),this.setViewport(0,0,T,q)},this.setEffects=function(T){if(b===vn){We("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let q=0;q<T.length;q++)if(T[q].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(Y)},this.getViewport=function(T){return T.copy(Se)},this.setViewport=function(T,q,re,ne){T.isVector4?Se.set(T.x,T.y,T.z,T.w):Se.set(T,q,re,ne),ve.viewport(Y.copy(Se).multiplyScalar(Ct()).round())},this.getScissor=function(T){return T.copy(ze)},this.setScissor=function(T,q,re,ne){T.isVector4?ze.set(T.x,T.y,T.z,T.w):ze.set(T,q,re,ne),ve.scissor(Q.copy(ze).multiplyScalar(Ct()).round())},this.getScissorTest=function(){return ke},this.setScissorTest=function(T){ve.setScissorTest(ke=T)},this.setOpaqueSort=function(T){Ee=T},this.setTransparentSort=function(T){Fe=T},this.getClearColor=function(T){return T.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(T=!0,q=!0,re=!0){let ne=0;if(T){let ie=!1;if(F!==null){let be=F.texture.format;ie=g.has(be)}if(ie){let be=F.texture.type,Pe=y.has(be),xe=I.getClearColor(),Te=I.getClearAlpha(),Ne=xe.r,Xe=xe.g,tt=xe.b;Pe?(M[0]=Ne,M[1]=Xe,M[2]=tt,M[3]=Te,K.clearBufferuiv(K.COLOR,0,M)):(v[0]=Ne,v[1]=Xe,v[2]=tt,v[3]=Te,K.clearBufferiv(K.COLOR,0,v))}else ne|=K.COLOR_BUFFER_BIT}q&&(ne|=K.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),re&&(ne|=K.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ne!==0&&K.clear(ne)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),V=T},this.dispose=function(){t.removeEventListener("webglcontextlost",Ae,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),I.dispose(),ye.dispose(),L.dispose(),Ie.dispose(),Be.dispose(),z.dispose(),pe.dispose(),te.dispose(),he.dispose(),ge.dispose(),de.dispose(),fe.dispose(),fe.removeEventListener("sessionstart",Kh),fe.removeEventListener("sessionend",jh),es.stop()};function Ae(T){T.preventDefault(),Dr("WebGLRenderer: Context Lost."),B=!0}function Ve(){Dr("WebGLRenderer: Context Restored."),B=!1;let T=bt.autoReset,q=$.enabled,re=$.autoUpdate,ne=$.needsUpdate,ie=$.type;Ce(),bt.autoReset=T,$.enabled=q,$.autoUpdate=re,$.needsUpdate=ne,$.type=ie}function _e(T){We("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function st(T){let q=T.target;q.removeEventListener("dispose",st),It(q)}function It(T){Pi(T),Be.remove(T)}function Pi(T){let q=Be.get(T).programs;q!==void 0&&(q.forEach(function(re){de.releaseProgram(re)}),T.isShaderMaterial&&de.releaseShaderCache(T))}this.renderBufferDirect=function(T,q,re,ne,ie,be){q===null&&(q=wt);let Pe=ie.isMesh&&ie.matrixWorld.determinantAffine()<0,xe=Kf(T,q,re,ne,ie);ve.setMaterial(ne,Pe);let Te=re.index,Ne=1;if(ne.wireframe===!0){if(Te=te.getWireframeAttribute(re),Te===void 0)return;Ne=2}let Xe=re.drawRange,tt=re.attributes.position,Le=Xe.start*Ne,nt=(Xe.start+Xe.count)*Ne;be!==null&&(Le=Math.max(Le,be.start*Ne),nt=Math.min(nt,(be.start+be.count)*Ne)),Te!==null?(Le=Math.max(Le,0),nt=Math.min(nt,Te.count)):tt!=null&&(Le=Math.max(Le,0),nt=Math.min(nt,tt.count));let Lt=nt-Le;if(Lt<0||Lt===1/0)return;he.setup(ie,ne,xe,re,Te);let vt,_t=W;if(Te!==null&&(vt=w.get(Te),_t=ae,_t.setIndex(vt)),ie.isMesh)ne.wireframe===!0?(ve.setLineWidth(ne.wireframeLinewidth*Ct()),_t.setMode(K.LINES)):_t.setMode(K.TRIANGLES);else if(ie.isLine){let $t=ne.linewidth;$t===void 0&&($t=1),ve.setLineWidth($t*Ct()),ie.isLineSegments?_t.setMode(K.LINES):ie.isLineLoop?_t.setMode(K.LINE_LOOP):_t.setMode(K.LINE_STRIP)}else ie.isPoints?_t.setMode(K.POINTS):ie.isSprite&&_t.setMode(K.TRIANGLES);if(ie.isBatchedMesh)if(gt.get("WEBGL_multi_draw"))_t.renderMultiDraw(ie._multiDrawStarts,ie._multiDrawCounts,ie._multiDrawCount);else{let $t=ie._multiDrawStarts,De=ie._multiDrawCounts,on=ie._multiDrawCount,ht=Te?w.get(Te).bytesPerElement:1,ts=Be.get(ne).currentProgram.getUniforms();for(let Jt=0;Jt<on;Jt++)ts.setValue(K,"_gl_DrawID",Jt),_t.render($t[Jt]/ht,De[Jt])}else if(ie.isInstancedMesh)_t.renderInstances(Le,Lt,ie.count);else if(re.isInstancedBufferGeometry){let $t=re._maxInstanceCount!==void 0?re._maxInstanceCount:1/0,De=Math.min(re.instanceCount,$t);_t.renderInstances(Le,Lt,De)}else _t.render(Le,Lt)};function Jh(T,q,re,ne){V!==null&&T.isNodeMaterial&&V.setObject(ne,T),at===!0&&O.setState(T,re,!1),T.transparent===!0&&T.side===fn&&T.forceSinglePass===!1?(T.side=Zt,T.needsUpdate=!0,hr(T,q,ne),T.side=si,T.needsUpdate=!0,hr(T,q,ne),T.side=fn):hr(T,q,ne)}this.compile=function(T,q,re=null){re===null&&(re=T),V!==null&&V.renderStart(T,q,re),_=L.get(re),_.init(q),S.push(_),re.traverseVisible(function(ie){ie.isLight&&ie.layers.test(q.layers)&&(_.pushLight(ie),ie.castShadow&&_.pushShadow(ie))}),T!==re&&T.traverseVisible(function(ie){ie.isLight&&ie.layers.test(q.layers)&&(_.pushLight(ie),ie.castShadow&&_.pushShadow(ie))}),_.setupLights(),V!==null&&V.updateLights(_.state.lightsArray),xt=this.localClippingEnabled,at=O.init(this.clippingPlanes,xt),at===!0&&O.setGlobalState(this.clippingPlanes,q),V!==null&&$.render(_.state.shadowsArray,re,q);let ne=new Set;return T.traverse(function(ie){if(!(ie.isMesh||ie.isPoints||ie.isLine||ie.isSprite))return;let be=ie.material;if(be)if(Array.isArray(be))for(let Pe=0;Pe<be.length;Pe++){let xe=be[Pe];Jh(xe,re,q,ie),ne.add(xe)}else Jh(be,re,q,ie),ne.add(be)}),_=S.pop(),V!==null&&V.renderEnd(),ne},this.compileAsync=function(T,q,re=null){let ne=this.compile(T,q,re);return new Promise(ie=>{function be(){if(ne.forEach(function(Pe){let Te=Be.get(Pe).currentProgram;(Te===void 0||Te.isReady())&&ne.delete(Pe)}),ne.size===0){ie(T);return}setTimeout(be,10)}gt.get("KHR_parallel_shader_compile")!==null?be():setTimeout(be,10)})};let tc=null;function $f(T){tc&&tc(T)}function Kh(){es.stop()}function jh(){es.start()}let es=new ff;es.setAnimationLoop($f),typeof self<"u"&&es.setContext(self),this.setAnimationLoop=function(T){tc=T,fe.setAnimationLoop(T),T===null?es.stop():es.start()},fe.addEventListener("sessionstart",Kh),fe.addEventListener("sessionend",jh),this.render=function(T,q){if(q!==void 0&&q.isCamera!==!0){We("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(B===!0)return;V!==null&&V.renderStart(T,q);let re=fe.enabled===!0&&fe.isPresenting===!0,ne=N!==null&&(F===null||re)&&N.begin(C,F);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),q.parent===null&&q.matrixWorldAutoUpdate===!0&&q.updateMatrixWorld(),fe.enabled===!0&&fe.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(fe.cameraAutoUpdate===!0&&fe.updateCamera(q),q=fe.getCamera()),T.isScene===!0&&T.onBeforeRender(C,T,q,F),_=L.get(T,S.length),_.init(q),_.state.textureUnits=Ie.getTextureUnits(),S.push(_),Ye.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),q.isArrayCamera?Qe.setFromArrayCamera(q):Oe.setFromProjectionMatrix(Ye,In,q.reversedDepth),xt=this.localClippingEnabled,at=O.init(this.clippingPlanes,xt),P=ye.get(T,p.length),P.init(),p.push(P),this.info.render.frame++,fe.enabled===!0&&fe.isPresenting===!0){let Pe=C.xr.getDepthSensingMesh();Pe!==null&&nc(Pe,q,-1/0,C.sortObjects)}nc(T,q,0,C.sortObjects),P.finish(),V!==null&&V.updateLights(_.state.lightsArray),C.sortObjects===!0&&P.sort(Ee,Fe),Gt=fe.enabled===!1||fe.isPresenting===!1||fe.hasDepthSensing()===!1,Gt&&I.addToRenderList(P,T),this.info.autoReset===!0&&this.info.reset(),at===!0&&O.beginShadows();let ie=_.state.shadowsArray;if($.render(ie,T,q),at===!0&&O.endShadows(),(ne&&N.hasRenderPass())===!1){let Pe=P.opaque,xe=P.transmissive;if(_.setupLights(),q.isArrayCamera){let Te=q.cameras;if(xe.length>0)for(let Ne=0,Xe=Te.length;Ne<Xe;Ne++){let tt=Te[Ne];eu(Pe,xe,T,tt)}Gt&&I.render(T);for(let Ne=0,Xe=Te.length;Ne<Xe;Ne++){let tt=Te[Ne];Qh(P,T,tt,tt.viewport)}}else xe.length>0&&eu(Pe,xe,T,q),Gt&&I.render(T),Qh(P,T,q)}F!==null&&U===0&&(Ie.updateMultisampleRenderTarget(F),Ie.updateRenderTargetMipmap(F)),ne&&N.end(C),T.isScene===!0&&T.onAfterRender(C,T,q),he.resetDefaultState(),G=-1,X=null,S.pop(),S.length>0?(_=S[S.length-1],Ie.setTextureUnits(_.state.textureUnits),at===!0&&O.setGlobalState(C.clippingPlanes,_.state.camera)):_=null,p.pop(),p.length>0?P=p[p.length-1]:P=null,V!==null&&V.renderEnd()};function nc(T,q,re,ne){if(T.visible===!1)return;if(T.layers.test(q.layers)){if(T.isGroup)re=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(q);else if(T.isLight)_.pushLight(T),T.castShadow&&_.pushShadow(T);else if(T.isSprite){let Pe=q.isArrayCamera?Qe:Oe;if(!T.frustumCulled||T.intersectsFrustum(Pe)){ne&&pt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Ye);let xe=pe.update(T),Te=T.material;Te.visible&&P.push(T,xe,Te,re,pt.z,null,q)}}else if(T.isMesh||T.isLine||T.isPoints){let Pe=q.isArrayCamera?Qe:Oe;if(!T.frustumCulled||T.intersectsFrustum(Pe)){let xe=pe.update(T),Te=T.material;if(ne&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),pt.copy(T.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),pt.copy(xe.boundingSphere.center)),pt.applyMatrix4(T.matrixWorld).applyMatrix4(Ye)),Array.isArray(Te)){let Ne=xe.groups;for(let Xe=0,tt=Ne.length;Xe<tt;Xe++){let Le=Ne[Xe],nt=Te[Le.materialIndex];nt&&nt.visible&&P.push(T,xe,nt,re,pt.z,Le,q)}}else Te.visible&&P.push(T,xe,Te,re,pt.z,null,q)}}}let be=T.children;for(let Pe=0,xe=be.length;Pe<xe;Pe++)nc(be[Pe],q,re,ne)}function Qh(T,q,re,ne){let{opaque:ie,transmissive:be,transparent:Pe}=T;_.setupLightsView(re),at===!0&&O.setGlobalState(C.clippingPlanes,re),ne&&ve.viewport(Y.copy(ne)),ie.length>0&&Ca(ie,q,re),be.length>0&&Ca(be,q,re),Pe.length>0&&Ca(Pe,q,re),ve.buffers.depth.setTest(!0),ve.buffers.depth.setMask(!0),ve.buffers.color.setMask(!0),ve.setPolygonOffset(!1)}function eu(T,q,re,ne){if((re.isScene===!0?re.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[ne.id]===void 0){let Le=gt.has("EXT_color_buffer_half_float")||gt.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[ne.id]=new An(1,1,{generateMipmaps:!0,type:Le?Xn:vn,minFilter:Ti,samples:Math.max(4,yt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:it.workingColorSpace})}let be=_.state.transmissionRenderTarget[ne.id],Pe=ne.viewport||Y;be.setSize(Pe.z*C.transmissionResolutionScale,Pe.w*C.transmissionResolutionScale);let xe=C.getRenderTarget(),Te=C.getActiveCubeFace(),Ne=C.getActiveMipmapLevel();C.setRenderTarget(be),C.getClearColor(Z),oe=C.getClearAlpha(),oe<1&&C.setClearColor(16777215,.5),C.clear(),Gt&&I.render(re);let Xe=C.toneMapping;C.toneMapping=Fn;let tt=ne.viewport;if(ne.viewport!==void 0&&(ne.viewport=void 0),_.setupLightsView(ne),at===!0&&O.setGlobalState(C.clippingPlanes,ne),Ca(T,re,ne),Ie.updateMultisampleRenderTarget(be),Ie.updateRenderTargetMipmap(be),gt.has("WEBGL_multisampled_render_to_texture")===!1){let Le=!1;for(let nt=0,Lt=q.length;nt<Lt;nt++){let vt=q[nt],{object:_t,geometry:$t,material:De,group:on}=vt;if(De.side===fn&&_t.layers.test(ne.layers)){let ht=De.side;De.side=Zt,De.needsUpdate=!0,tu(_t,re,ne,$t,De,on),De.side=ht,De.needsUpdate=!0,Le=!0}}Le===!0&&(Ie.updateMultisampleRenderTarget(be),Ie.updateRenderTargetMipmap(be))}C.setRenderTarget(xe,Te,Ne),C.setClearColor(Z,oe),tt!==void 0&&(ne.viewport=tt),C.toneMapping=Xe}function Ca(T,q,re){let ne=q.isScene===!0?q.overrideMaterial:null;for(let ie=0,be=T.length;ie<be;ie++){let Pe=T[ie],{object:xe,geometry:Te,group:Ne}=Pe,Xe=Pe.material;Xe.allowOverride===!0&&ne!==null&&(Xe=ne),xe.layers.test(re.layers)&&tu(xe,q,re,Te,Xe,Ne)}}function tu(T,q,re,ne,ie,be){V!==null&&ie.isNodeMaterial&&V.setObject(T,ie),T.onBeforeRender(C,q,re,ne,ie,be),T.modelViewMatrix.multiplyMatrices(re.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),ie.onBeforeRender(C,q,re,ne,T,be),ie.transparent===!0&&ie.side===fn&&ie.forceSinglePass===!1?(ie.side=Zt,ie.needsUpdate=!0,C.renderBufferDirect(re,q,ne,ie,T,be),ie.side=si,ie.needsUpdate=!0,C.renderBufferDirect(re,q,ne,ie,T,be),ie.side=fn):C.renderBufferDirect(re,q,ne,ie,T,be),T.onAfterRender(C,q,re,ne,ie,be)}function nu(T){let q=0;for(let re of T)re.texture!==null&&q++;return q}function hr(T,q,re){q.isScene!==!0&&(q=wt);let ne=Be.get(T),ie=_.state.lights,be=_.state.shadowsArray,Pe=ie.state.version,xe=de.getParameters(T,ie.state,be,q,re,_.state.lightProbeGridArray),Te=de.getProgramCacheKey(xe),Ne=ne.programs;ne.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?q.environment:null,ne.fog=q.fog;let Xe=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;ne.envMap=z.get(T.envMap||ne.environment,Xe),ne.envMapRotation=ne.environment!==null&&T.envMap===null?q.environmentRotation:T.envMapRotation,Ne===void 0&&(T.addEventListener("dispose",st),Ne=new Map,ne.programs=Ne,ne.programVariants=new Map);let tt=Ne.get(Te);if(tt!==void 0){if(ne.currentProgram===tt&&ne.lightsStateVersion===Pe)return su(T,xe),tt}else xe.uniforms=de.getUniforms(T),V!==null&&T.isNodeMaterial&&V.build(T,re,xe),T.onBeforeCompile(xe,C),tt=de.acquireProgram(xe,Te),Ne.set(Te,tt),ne.uniforms=xe.uniforms;let Le=ne.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Le.clippingPlanes=O.uniform),su(T,xe),ne.needsLights=Qf(T),ne.lightsStateVersion=Pe,ne.needsLights&&(Le.ambientLightColor.value=ie.state.ambient,Le.lightProbe.value=ie.state.probe,Le.sunLights.value=ie.state.sun,Le.sunLightShadows.value=ie.state.sunShadow,Le.directionalLights.value=ie.state.directional,Le.directionalLightShadows.value=ie.state.directionalShadow,Le.spotLights.value=ie.state.spot,Le.spotLightShadows.value=ie.state.spotShadow,Le.rectAreaLights.value=ie.state.rectArea,Le.ltc_1.value=ie.state.rectAreaLTC1,Le.ltc_2.value=ie.state.rectAreaLTC2,Le.pointLights.value=ie.state.point,Le.pointLightShadows.value=ie.state.pointShadow,Le.hemisphereLights.value=ie.state.hemi,Le.sunShadowMatrix.value=ie.state.sunShadowMatrix,Le.sunShadowCascade.value=ie.state.sunShadowCascade,Le.directionalShadowMatrix.value=ie.state.directionalShadowMatrix,Le.spotLightMatrix.value=ie.state.spotLightMatrix,Le.spotLightMap.value=ie.state.spotLightMap,Le.pointShadowMatrix.value=ie.state.pointShadowMatrix),ne.numLightProbeGrids=nu(_.state.lightProbeGridArray),ne.currentProgram=tt,ne.uniformsList=null,tt}function Jf(T,q,re,ne,ie){let be=Be.get(T),Pe=be.currentProgram.id+","+ne+","+ie,xe=be.programVariants.get(Pe);return xe===void 0?(xe=hr(T,q,re),be.programVariants.set(Pe,xe)):(be.currentProgram=xe,be.uniformsList=null,be.outputColorSpace=ne,be.toneMapping=ie),xe}function iu(T){if(T.uniformsList===null){let q=T.currentProgram.getUniforms();T.uniformsList=tr.seqWithValue(q.seq,T.uniforms)}return T.uniformsList}function su(T,q){let re=Be.get(T);re.outputColorSpace=q.outputColorSpace,re.batching=q.batching,re.batchingColor=q.batchingColor,re.instancing=q.instancing,re.instancingColor=q.instancingColor,re.instancingMorph=q.instancingMorph,re.skinning=q.skinning,re.morphTargets=q.morphTargets,re.morphNormals=q.morphNormals,re.morphColors=q.morphColors,re.morphTargetsCount=q.morphTargetsCount,re.numClippingPlanes=q.numClippingPlanes,re.numIntersection=q.numClipIntersection,re.vertexAlphas=q.vertexAlphas,re.vertexTangents=q.vertexTangents,re.toneMapping=q.toneMapping}function Kf(T,q,re,ne,ie){q.isScene!==!0&&(q=wt),Ie.resetTextureUnits();let be=q.fog,Pe=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial?q.environment:null,xe=F===null?C.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:it.workingColorSpace,Te=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial&&!ne.envMap||ne.isMeshPhongMaterial&&!ne.envMap,Ne=z.get(ne.envMap||Pe,Te),Xe=ne.vertexColors===!0&&!!re.attributes.color&&re.attributes.color.itemSize===4,tt=!!re.attributes.tangent&&(!!ne.normalMap||ne.anisotropy>0),Le=!!re.morphAttributes.position,nt=!!re.morphAttributes.normal,Lt=!!re.morphAttributes.color,vt=Fn;ne.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(vt=C.toneMapping);let _t=re.morphAttributes.position||re.morphAttributes.normal||re.morphAttributes.color,$t=_t!==void 0?_t.length:0,De=Be.get(ne),on=_.state.lights;if(at===!0&&(xt===!0||T!==X)){let Et=T===X&&ne.id===G;O.setState(ne,T,Et)}let ht=!1,ts=!1;ne.version===De.__version?De.needsLights&&De.lightsStateVersion!==on.state.version||ie.isBatchedMesh&&De.batching===!1||!ie.isBatchedMesh&&De.batching===!0||ie.isBatchedMesh&&De.batchingColor===!0&&ie._colorsTexture===null||ie.isBatchedMesh&&De.batchingColor===!1&&ie._colorsTexture!==null||ie.isInstancedMesh&&De.instancing===!1||!ie.isInstancedMesh&&De.instancing===!0||ie.isSkinnedMesh&&De.skinning===!1||!ie.isSkinnedMesh&&De.skinning===!0||ie.isInstancedMesh&&De.instancingColor===!0&&ie.instanceColor===null||ie.isInstancedMesh&&De.instancingColor===!1&&ie.instanceColor!==null||ie.isInstancedMesh&&De.instancingMorph===!0&&ie.morphTexture===null||ie.isInstancedMesh&&De.instancingMorph===!1&&ie.morphTexture!==null||De.envMap!==Ne||ne.fog===!0&&De.fog!==be||De.numClippingPlanes!==void 0&&(De.numClippingPlanes!==O.numPlanes||De.numIntersection!==O.numIntersection)||De.vertexAlphas!==Xe||De.vertexTangents!==tt||De.morphTargets!==Le||De.morphNormals!==nt||De.morphColors!==Lt||De.morphTargetsCount!==$t||De.numLightProbeGrids!==nu(_.state.lightProbeGridArray)?ht=!0:(De.outputColorSpace!==xe||De.toneMapping!==vt)&&(ts=!0):(ht=!0,De.__version=ne.version);let Jt=De.currentProgram;(ht===!0||ts===!0)&&(Jt=ts===!0?Jf(ne,q,ie,xe,vt):hr(ne,q,ie),V&&ne.isNodeMaterial&&V.onUpdateProgram(ne,Jt,De));let Pa=!1,Ii=!1,ns=!1,ot=Jt.getUniforms(),Yt=De.uniforms;if(ve.useProgram(Jt.program)&&(Pa=!0,Ii=!0,ns=!0),ne.id!==G&&(G=ne.id,Ii=!0),Pa||X!==T){ve.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),ot.setValue(K,"projectionMatrix",T.projectionMatrix),ot.setValue(K,"viewMatrix",T.matrixWorldInverse);let Vt=ot.map.cameraPosition;Vt!==void 0&&Vt.setValue(K,et.setFromMatrixPosition(T.matrixWorld)),yt.logarithmicDepthBuffer&&ot.setValue(K,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(ne.isMeshPhongMaterial||ne.isMeshToonMaterial||ne.isMeshLambertMaterial||ne.isMeshBasicMaterial||ne.isMeshStandardMaterial||ne.isShaderMaterial)&&ot.setValue(K,"isOrthographic",T.isOrthographicCamera===!0),X!==T&&(X=T,Ii=!0,ns=!0)}if(De.needsLights&&(on.state.sunShadowMap.length>0&&ot.setValue(K,"sunShadowMap",on.state.sunShadowMap,Ie),on.state.directionalShadowMap.length>0&&ot.setValue(K,"directionalShadowMap",on.state.directionalShadowMap,Ie),on.state.spotShadowMap.length>0&&ot.setValue(K,"spotShadowMap",on.state.spotShadowMap,Ie),on.state.pointShadowMap.length>0&&ot.setValue(K,"pointShadowMap",on.state.pointShadowMap,Ie)),ie.isSkinnedMesh){ot.setOptional(K,ie,"bindMatrix"),ot.setOptional(K,ie,"bindMatrixInverse");let Et=ie.skeleton;Et&&(Et.boneTexture===null&&Et.computeBoneTexture(),ot.setValue(K,"boneTexture",Et.boneTexture,Ie))}ie.isBatchedMesh&&(ot.setOptional(K,ie,"batchingTexture"),ot.setValue(K,"batchingTexture",ie._matricesTexture,Ie),ot.setOptional(K,ie,"batchingIdTexture"),ot.setValue(K,"batchingIdTexture",ie._indirectTexture,Ie),ot.setOptional(K,ie,"batchingColorTexture"),ie._colorsTexture!==null&&ot.setValue(K,"batchingColorTexture",ie._colorsTexture,Ie));let kn=re.morphAttributes;if((kn.position!==void 0||kn.normal!==void 0||kn.color!==void 0)&&J.update(ie,re,Jt),(Ii||De.receiveShadow!==ie.receiveShadow)&&(De.receiveShadow=ie.receiveShadow,ot.setValue(K,"receiveShadow",ie.receiveShadow)),(ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial)&&ne.envMap===null&&q.environment!==null&&(Yt.envMapIntensity.value=q.environmentIntensity),Yt.dfgLUT!==void 0&&(Yt.dfgLUT.value=ox()),Ii){if(ot.setValue(K,"toneMappingExposure",C.toneMappingExposure),De.needsLights&&jf(Yt,ns),be&&ne.fog===!0&&me.refreshFogUniforms(Yt,be),me.refreshMaterialUniforms(Yt,ne,le,ee,_.state.transmissionRenderTarget[T.id]),De.needsLights&&De.numLightProbeGrids>0){let Et=m,Vt=0;for(let li of _.state.lightProbeGridArray)li.texture!==null&&(Et.textures[Vt]=li.texture,Et.min[Vt]=li.boundingBox.min,Et.max[Vt]=li.boundingBox.max,Et.resolution[Vt]=li.resolution,Vt++);for(let li in Et)Et[li].length=Vt;Yt.probesSH.value=Et.textures,Yt.probesMin.value=Et.min,Yt.probesMax.value=Et.max,Yt.probesResolution.value=Et.resolution}tr.upload(K,iu(De),Yt,Ie)}if(ne.isShaderMaterial&&ne.uniformsNeedUpdate===!0&&(tr.upload(K,iu(De),Yt,Ie),ne.uniformsNeedUpdate=!1),ne.isSpriteMaterial&&ot.setValue(K,"center",ie.center),ot.setValue(K,"modelViewMatrix",ie.modelViewMatrix),ot.setValue(K,"normalMatrix",ie.normalMatrix),ot.setValue(K,"modelMatrix",ie.matrixWorld),ne.uniformsGroups!==void 0){let Et=ne.uniformsGroups;for(let Vt=0,li=Et.length;Vt<li;Vt++){let au=Et[Vt];ge.update(au,Jt),ge.bind(au,Jt)}}return Jt}function jf(T,q){T.ambientLightColor.needsUpdate=q,T.lightProbe.needsUpdate=q,T.sunLights.needsUpdate=q,T.sunLightShadows.needsUpdate=q,T.directionalLights.needsUpdate=q,T.directionalLightShadows.needsUpdate=q,T.pointLights.needsUpdate=q,T.pointLightShadows.needsUpdate=q,T.spotLights.needsUpdate=q,T.spotLightShadows.needsUpdate=q,T.rectAreaLights.needsUpdate=q,T.hemisphereLights.needsUpdate=q}function Qf(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(T,q,re){let ne=Be.get(T);ne.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,ne.__autoAllocateDepthBuffer===!1&&(ne.__useRenderToTexture=!1),Be.get(T.texture).__webglTexture=q,Be.get(T.depthTexture).__webglTexture=ne.__autoAllocateDepthBuffer?void 0:re,ne.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,q){let re=Be.get(T);re.__webglFramebuffer=q,re.__useDefaultFramebuffer=q===void 0},this.setRenderTarget=function(T,q=0,re=0){F=T,A=q,U=re;let ne=null,ie=!1,be=!1;if(T){let xe=Be.get(T);if(xe.__useDefaultFramebuffer!==void 0){ve.bindFramebuffer(K.FRAMEBUFFER,xe.__webglFramebuffer),Y.copy(T.viewport),Q.copy(T.scissor),se=T.scissorTest,ve.viewport(Y),ve.scissor(Q),ve.setScissorTest(se),G=-1;return}else if(xe.__webglFramebuffer===void 0)Ie.setupRenderTarget(T);else if(xe.__hasExternalTextures)Ie.rebindTextures(T,Be.get(T.texture).__webglTexture,Be.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Xe=T.depthTexture;if(xe.__boundDepthTexture!==Xe){if(Xe!==null&&Be.has(Xe)&&(T.width!==Xe.image.width||T.height!==Xe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ie.setupDepthRenderbuffer(T)}}let Te=T.texture;(Te.isData3DTexture||Te.isDataArrayTexture||Te.isCompressedArrayTexture)&&(be=!0);let Ne=Be.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ne[q])?ne=Ne[q][re]:ne=Ne[q],ie=!0):T.samples>0&&Ie.useMultisampledRTT(T)===!1?ne=Be.get(T).__webglMultisampledFramebuffer:Array.isArray(Ne)?ne=Ne[re]:ne=Ne,Y.copy(T.viewport),Q.copy(T.scissor),se=T.scissorTest}else Y.copy(Se).multiplyScalar(le).floor(),Q.copy(ze).multiplyScalar(le).floor(),se=ke;if(re!==0&&(ne=k),ve.bindFramebuffer(K.FRAMEBUFFER,ne)&&ve.drawBuffers(T,ne),ve.viewport(Y),ve.scissor(Q),ve.setScissorTest(se),ie){let xe=Be.get(T.texture);K.framebufferTexture2D(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_CUBE_MAP_POSITIVE_X+q,xe.__webglTexture,re)}else if(be){let xe=q;for(let Te=0;Te<T.textures.length;Te++){let Ne=Be.get(T.textures[Te]);K.framebufferTextureLayer(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0+Te,Ne.__webglTexture,re,xe)}}else if(T!==null&&re!==0){let xe=Be.get(T.texture);K.framebufferTexture2D(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_2D,xe.__webglTexture,re)}G=-1};function ru(T){let q=Be.get(T);return(q.__readFormat!==T.format||q.__readType!==T.type)&&(q.__readFormat=T.format,q.__readType=T.type,q.__formatReadable=yt.textureFormatReadable(T.format),q.__typeReadable=yt.textureTypeReadable(T.type)),q}this.readRenderTargetPixels=function(T,q,re,ne,ie,be,Pe,xe=0){if(!(T&&T.isWebGLRenderTarget)){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Te=Be.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Pe!==void 0&&(Te=Te[Pe],Array.isArray(Te)&&(Te=Te[0])),Te){ve.bindFramebuffer(K.FRAMEBUFFER,Te);try{let Ne=T.textures[xe],Xe=Ne.format,tt=Ne.type;T.textures.length>1&&K.readBuffer(K.COLOR_ATTACHMENT0+xe);let Le=ru(Ne);if(Le.__formatReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Le.__typeReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}q>=0&&q<=T.width-ne&&re>=0&&re<=T.height-ie&&K.readPixels(q,re,ne,ie,ue.convert(Xe),ue.convert(tt),be)}finally{let Ne=F!==null?Be.get(F).__webglFramebuffer:null;ve.bindFramebuffer(K.FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(T,q,re,ne,ie,be,Pe,xe=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Te=Be.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Pe!==void 0&&(Te=Te[Pe],Array.isArray(Te)&&(Te=Te[0])),Te)if(q>=0&&q<=T.width-ne&&re>=0&&re<=T.height-ie){ve.bindFramebuffer(K.FRAMEBUFFER,Te);let Ne=T.textures[xe],Xe=Ne.format,tt=Ne.type;T.textures.length>1&&K.readBuffer(K.COLOR_ATTACHMENT0+xe);let Le=ru(Ne);if(Le.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Le.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let nt=K.createBuffer();K.bindBuffer(K.PIXEL_PACK_BUFFER,nt),K.bufferData(K.PIXEL_PACK_BUFFER,be.byteLength,K.STREAM_READ),K.readPixels(q,re,ne,ie,ue.convert(Xe),ue.convert(tt),0),K.bindBuffer(K.PIXEL_PACK_BUFFER,null);let Lt=F!==null?Be.get(F).__webglFramebuffer:null;ve.bindFramebuffer(K.FRAMEBUFFER,Lt);let vt=K.fenceSync(K.SYNC_GPU_COMMANDS_COMPLETE,0);return K.flush(),await Nd(K,vt,4),K.bindBuffer(K.PIXEL_PACK_BUFFER,nt),K.getBufferSubData(K.PIXEL_PACK_BUFFER,0,be),K.bindBuffer(K.PIXEL_PACK_BUFFER,null),K.deleteBuffer(nt),K.deleteSync(vt),be}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,q=null,re=0){let ne=Math.pow(2,-re),ie=Math.floor(T.image.width*ne),be=Math.floor(T.image.height*ne),Pe=q!==null?q.x:0,xe=q!==null?q.y:0;Ie.setTexture2D(T,0),K.copyTexSubImage2D(K.TEXTURE_2D,re,0,0,Pe,xe,ie,be),ve.unbindTexture()},this.copyTextureToTexture=function(T,q,re=null,ne=null,ie=0,be=0){let Pe,xe,Te,Ne,Xe,tt,Le,nt,Lt,vt=T.isCompressedTexture?T.mipmaps[be]:T.image;if(re!==null)Pe=re.max.x-re.min.x,xe=re.max.y-re.min.y,Te=re.isBox3?re.max.z-re.min.z:1,Ne=re.min.x,Xe=re.min.y,tt=re.isBox3?re.min.z:0;else{let ot=Math.pow(2,-ie);Pe=Math.floor(vt.width*ot),xe=Math.floor(vt.height*ot),T.isDataArrayTexture?Te=vt.depth:T.isData3DTexture?Te=Math.floor(vt.depth*ot):Te=1,Ne=0,Xe=0,tt=0}ne!==null?(Le=ne.x,nt=ne.y,Lt=ne.z):(Le=0,nt=0,Lt=0);let _t=ue.convert(q.format),$t=ue.convert(q.type),De;q.isData3DTexture?(Ie.setTexture3D(q,0),De=K.TEXTURE_3D):q.isDataArrayTexture||q.isCompressedArrayTexture?(Ie.setTexture2DArray(q,0),De=K.TEXTURE_2D_ARRAY):(Ie.setTexture2D(q,0),De=K.TEXTURE_2D),ve.activeTexture(K.TEXTURE0),ve.pixelStorei(K.UNPACK_FLIP_Y_WEBGL,q.flipY),ve.pixelStorei(K.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),ve.pixelStorei(K.UNPACK_ALIGNMENT,q.unpackAlignment);let on=ve.getParameter(K.UNPACK_ROW_LENGTH),ht=ve.getParameter(K.UNPACK_IMAGE_HEIGHT),ts=ve.getParameter(K.UNPACK_SKIP_PIXELS),Jt=ve.getParameter(K.UNPACK_SKIP_ROWS),Pa=ve.getParameter(K.UNPACK_SKIP_IMAGES);ve.pixelStorei(K.UNPACK_ROW_LENGTH,vt.width),ve.pixelStorei(K.UNPACK_IMAGE_HEIGHT,vt.height),ve.pixelStorei(K.UNPACK_SKIP_PIXELS,Ne),ve.pixelStorei(K.UNPACK_SKIP_ROWS,Xe),ve.pixelStorei(K.UNPACK_SKIP_IMAGES,tt);let Ii=T.isDataArrayTexture||T.isData3DTexture,ns=q.isDataArrayTexture||q.isData3DTexture;if(T.isDepthTexture){let ot=Be.get(T),Yt=Be.get(q),kn=Be.get(ot.__renderTarget),Et=Be.get(Yt.__renderTarget);ve.bindFramebuffer(K.READ_FRAMEBUFFER,kn.__webglFramebuffer),ve.bindFramebuffer(K.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let Vt=0;Vt<Te;Vt++)Ii&&(K.framebufferTextureLayer(K.READ_FRAMEBUFFER,K.COLOR_ATTACHMENT0,Be.get(T).__webglTexture,ie,tt+Vt),K.framebufferTextureLayer(K.DRAW_FRAMEBUFFER,K.COLOR_ATTACHMENT0,Be.get(q).__webglTexture,be,Lt+Vt)),K.blitFramebuffer(Ne,Xe,Ne+Pe,Xe+xe,Le,nt,Le+Pe,nt+xe,K.DEPTH_BUFFER_BIT,K.NEAREST);ve.bindFramebuffer(K.READ_FRAMEBUFFER,null),ve.bindFramebuffer(K.DRAW_FRAMEBUFFER,null)}else if(ie!==0||T.isRenderTargetTexture||Be.has(T)){let ot=Be.get(T),Yt=Be.get(q);ve.bindFramebuffer(K.READ_FRAMEBUFFER,D),ve.bindFramebuffer(K.DRAW_FRAMEBUFFER,R);for(let kn=0;kn<Te;kn++)Ii?K.framebufferTextureLayer(K.READ_FRAMEBUFFER,K.COLOR_ATTACHMENT0,ot.__webglTexture,ie,tt+kn):K.framebufferTexture2D(K.READ_FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_2D,ot.__webglTexture,ie),ns?K.framebufferTextureLayer(K.DRAW_FRAMEBUFFER,K.COLOR_ATTACHMENT0,Yt.__webglTexture,be,Lt+kn):K.framebufferTexture2D(K.DRAW_FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_2D,Yt.__webglTexture,be),ie!==0?K.blitFramebuffer(Ne,Xe,Ne+Pe,Xe+xe,Le,nt,Le+Pe,nt+xe,K.COLOR_BUFFER_BIT,K.NEAREST):ns?K.copyTexSubImage3D(De,be,Le,nt,Lt+kn,Ne,Xe,Pe,xe):K.copyTexSubImage2D(De,be,Le,nt,Ne,Xe,Pe,xe);ve.bindFramebuffer(K.READ_FRAMEBUFFER,null),ve.bindFramebuffer(K.DRAW_FRAMEBUFFER,null)}else ns?T.isDataTexture||T.isData3DTexture?K.texSubImage3D(De,be,Le,nt,Lt,Pe,xe,Te,_t,$t,vt.data):q.isCompressedArrayTexture?K.compressedTexSubImage3D(De,be,Le,nt,Lt,Pe,xe,Te,_t,vt.data):K.texSubImage3D(De,be,Le,nt,Lt,Pe,xe,Te,_t,$t,vt):T.isDataTexture?K.texSubImage2D(K.TEXTURE_2D,be,Le,nt,Pe,xe,_t,$t,vt.data):T.isCompressedTexture?K.compressedTexSubImage2D(K.TEXTURE_2D,be,Le,nt,vt.width,vt.height,_t,vt.data):K.texSubImage2D(K.TEXTURE_2D,be,Le,nt,Pe,xe,_t,$t,vt);ve.pixelStorei(K.UNPACK_ROW_LENGTH,on),ve.pixelStorei(K.UNPACK_IMAGE_HEIGHT,ht),ve.pixelStorei(K.UNPACK_SKIP_PIXELS,ts),ve.pixelStorei(K.UNPACK_SKIP_ROWS,Jt),ve.pixelStorei(K.UNPACK_SKIP_IMAGES,Pa),be===0&&q.generateMipmaps===!0&&q.mipmapsAutoUpdate===!0&&K.generateMipmap(De),ve.unbindTexture()},this.initRenderTarget=function(T){Be.get(T).__webglFramebuffer===void 0&&Ie.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Ie.setTextureCube(T,0):T.isData3DTexture?Ie.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Ie.setTexture2DArray(T,0):Ie.setTexture2D(T,0),ve.unbindTexture()},this.resetState=function(){A=0,U=0,F=null,ve.reset(),he.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return In}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=it._getDrawingBufferColorSpace(e),t.unpackColorSpace=it._getUnpackColorSpace()}};var wf={type:"change"},Gh={type:"start"},Ef={type:"end"},Xl=new _i,Tf=new En,lx=Math.cos(70*xh.DEG2RAD),Ht=new H,bn=2*Math.PI,dt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Hh=1e-6,Ji=class extends ca{constructor(e,t=null){super(e,t),this.state=dt.NONE,this.target=new H,this.cursor=new H,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:qi.ROTATE,MIDDLE:qi.DOLLY,RIGHT:qi.PAN},this.touches={ONE:Xi.ROTATE,TWO:Xi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new H,this._lastQuaternion=new hn,this._lastTargetPosition=new H,this._quat=new hn().setFromUnitVectors(e.up,new H(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Js,this._sphericalDelta=new Js,this._scale=1,this._panOffset=new H,this._rotateStart=new Me,this._rotateEnd=new Me,this._rotateDelta=new Me,this._panStart=new Me,this._panEnd=new Me,this._panDelta=new Me,this._dollyStart=new Me,this._dollyEnd=new Me,this._dollyDelta=new Me,this._dollyDirection=new H,this._mouse=new Me,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=hx.bind(this),this._onPointerDown=cx.bind(this),this._onPointerUp=ux.bind(this),this._onContextMenu=_x.bind(this),this._onMouseWheel=px.bind(this),this._onKeyDown=mx.bind(this),this._onTouchStart=gx.bind(this),this._onTouchMove=yx.bind(this),this._onMouseDown=dx.bind(this),this._onMouseMove=fx.bind(this),this._interceptControlDown=xx.bind(this),this._interceptControlUp=vx.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=dt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(wf),this.update(),this.state=dt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;Ht.copy(t).sub(this.target),Ht.applyQuaternion(this._quat),this._spherical.setFromVector3(Ht),this.autoRotate&&this.state===dt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=bn:n>Math.PI&&(n-=bn),s<-Math.PI?s+=bn:s>Math.PI&&(s-=bn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Ht.setFromSpherical(this._spherical),Ht.applyQuaternion(this._quatInverse),t.copy(this.target).add(Ht),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Ht.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new H(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new H(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Ht.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Xl.origin.copy(this.object.position),Xl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Xl.direction))<lx?this.object.lookAt(this.target):(Tf.setFromNormalAndCoplanarPoint(this.object.up,this.target),Xl.intersectPlane(Tf,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Hh||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Hh||this._lastTargetPosition.distanceToSquared(this.target)>Hh?(this.dispatchEvent(wf),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?bn/60*this.autoRotateSpeed*e:bn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Ht.setFromMatrixColumn(t,0),Ht.multiplyScalar(-e),this._panOffset.add(Ht)}_panUp(e,t){this.screenSpacePanning===!0?Ht.setFromMatrixColumn(t,1):(Ht.setFromMatrixColumn(t,0),Ht.crossVectors(this.object.up,Ht)),Ht.multiplyScalar(e),this._panOffset.add(Ht)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Ht.copy(s).sub(this.target);let r=Ht.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(bn*this._rotateDelta.x/t.clientHeight),this._rotateUp(bn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(bn*this._rotateDelta.x/t.clientHeight),this._rotateUp(bn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Me,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function cx(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function hx(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function ux(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Ef),this.state=dt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function dx(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case qi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=dt.DOLLY;break;case qi.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=dt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=dt.ROTATE}break;case qi.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=dt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=dt.PAN}break;default:this.state=dt.NONE}this.state!==dt.NONE&&this.dispatchEvent(Gh)}function fx(i){switch(this.state){case dt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case dt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case dt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function px(i){this.enabled===!1||this.enableZoom===!1||this.state!==dt.NONE||(i.preventDefault(),this.dispatchEvent(Gh),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Ef))}function mx(i){this.enabled!==!1&&this._handleKeyDown(i)}function gx(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Xi.ROTATE:if(this.enableRotate===!1){this.state=dt.NONE;break}this._handleTouchStartRotate(i),this.state=dt.TOUCH_ROTATE;break;case Xi.PAN:if(this.enablePan===!1){this.state=dt.NONE;break}this._handleTouchStartPan(i),this.state=dt.TOUCH_PAN;break;default:this.state=dt.NONE}break;case 2:switch(this.touches.TWO){case Xi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=dt.TOUCH_DOLLY_PAN;break;case Xi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=dt.TOUCH_DOLLY_ROTATE;break;default:this.state=dt.NONE}break;default:this.state=dt.NONE}this.state!==dt.NONE&&this.dispatchEvent(Gh)}function yx(i){switch(this._trackPointer(i),this.state){case dt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case dt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case dt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case dt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=dt.NONE}}function _x(i){this.enabled!==!1&&i.preventDefault()}function xx(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function vx(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Yl=class extends Wn{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new Rn;e.deleteAttribute("uv");let t=new xn({side:Zt}),n=new xn,s=new ra(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Ue(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new Hr(e,n,6),o=new St;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let l=new Ue(e,sr(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new Ue(e,sr(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new Ue(e,sr(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let d=new Ue(e,sr(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let f=new Ue(e,sr(20));f.position.set(3.235,11.486,-12.541),f.scale.set(2.5,2,.1),this.add(f);let u=new Ue(e,sr(100));u.position.set(0,20,0),u.scale.set(1,.1,1),this.add(u)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function sr(i){return new ea({color:0,emissive:16777215,emissiveIntensity:i})}var Sa=new H;function On(i,e,t,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;Sa.copy(e),Sa[n]=0,Sa.normalize();let c=.5*a/(a+o),h=1-Sa.angleTo(i)/l;return Math.sign(Sa[t])===1?h*c:o/(a+o)+c+c*(1-h)}var Ri=class i extends Rn{constructor(e=1,t=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new H,c=new H,h=new H(e,t,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,f=this.attributes.normal.array,u=this.attributes.uv.array,x=d.length/6,b=new H,g=.5/a;for(let y=0,M=0;y<d.length;y+=3,M+=2)switch(l.fromArray(d,y),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),d[y+0]=h.x*Math.sign(l.x)+c.x*r,d[y+1]=h.y*Math.sign(l.y)+c.y*r,d[y+2]=h.z*Math.sign(l.z)+c.z*r,f[y+0]=c.x,f[y+1]=c.y,f[y+2]=c.z,Math.floor(y/x)){case 0:b.set(1,0,0),u[M+0]=On(b,c,"z","y",r,n),u[M+1]=1-On(b,c,"y","z",r,t);break;case 1:b.set(-1,0,0),u[M+0]=1-On(b,c,"z","y",r,n),u[M+1]=1-On(b,c,"y","z",r,t);break;case 2:b.set(0,1,0),u[M+0]=1-On(b,c,"x","z",r,e),u[M+1]=On(b,c,"z","x",r,n);break;case 3:b.set(0,-1,0),u[M+0]=1-On(b,c,"x","z",r,e),u[M+1]=1-On(b,c,"z","x",r,n);break;case 4:b.set(0,0,1),u[M+0]=1-On(b,c,"x","y",r,e),u[M+1]=1-On(b,c,"y","x",r,t);break;case 5:b.set(0,0,-1),u[M+0]=On(b,c,"x","y",r,e),u[M+1]=1-On(b,c,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};var Mn=Math.PI*2,gs=Math.PI/180,Ki=-1.1,bx=80*gs,Mx=-1.25,Rf=i=>{let e=0;for(let t=0;t<i.length;t++){let n=i[(t+1)%i.length];e+=i[t][0]*n[1]-n[0]*i[t][1]}return e/2},Sx=i=>Rf(i)>0?i:i.slice().reverse(),wx=i=>Rf(i)<0?i:i.slice().reverse(),Ci=(i,e,t,n)=>[[i,t],[e,t],[e,n],[i,n]];function Tx(i,e,t=5){let n=[],s=i.length;for(let r=0;r<s;r++){let a=i[r];if(r===0||r===s-1){n.push(a);continue}let o=i[r-1],l=i[r+1],c=Math.hypot(o[0]-a[0],o[1]-a[1]),h=Math.hypot(l[0]-a[0],l[1]-a[1]),d=Math.min(e,c*.45,h*.45),f=[a[0]+(o[0]-a[0])*d/c,a[1]+(o[1]-a[1])*d/c],u=[a[0]+(l[0]-a[0])*d/h,a[1]+(l[1]-a[1])*d/h];for(let x=0;x<=t;x++){let b=x/t,g=1-b;n.push([g*g*f[0]+2*g*b*a[0]+b*b*u[0],g*g*f[1]+2*g*b*a[1]+b*b*u[1]])}}return n}function Ex(i,e){let t=i.length,n=[],s=[];for(let r=0;r<t;r++){let a=i[Math.max(0,r-1)],o=i[Math.min(t-1,r+1)],l=o[0]-a[0],c=o[1]-a[1],h=Math.hypot(l,c)||1;l/=h,c/=h,n.push([i[r][0]-c*e/2,i[r][1]+l*e/2]),s.push([i[r][0]+c*e/2,i[r][1]-l*e/2])}return n.concat(s.reverse())}function Af(i,e=[],t=0,n=Mn,s=96){let r=[Sx(i),...e.map(wx)],a=[],o=[],l=[],c=[],h=n>Mn-1e-4,d=Math.max(2,Math.ceil(s*n/Mn)),f=(x,b)=>{if(x[0]*b[0]+x[1]*b[1]>.6){let y=x[0]+b[0],M=x[1]+b[1],v=Math.hypot(y,M);return[y/v,M/v]}return x};for(let x of r){let b=x.length,g=[];for(let M=0;M<b;M++){let v=x[M],m=x[(M+1)%b],P=m[0]-v[0],_=m[1]-v[1],p=Math.hypot(P,_)||1;g.push([_/p,-P/p])}let y=0;for(let M=0;M<b;M++){let v=x[M],m=x[(M+1)%b],P=f(g[M],g[(M-1+b)%b]),_=f(g[M],g[(M+1)%b]),p=Math.hypot(m[0]-v[0],m[1]-v[1]),S=a.length/3;for(let N=0;N<=d;N++){let C=t+n*N/d,B=Math.cos(C),V=Math.sin(C);a.push(v[0]*B,v[0]*V,v[1],m[0]*B,m[0]*V,m[1]),o.push(P[0]*B,P[0]*V,P[1],_[0]*B,_[0]*V,_[1]);let k=N/d*n/Mn;l.push(k,y,k,y+p)}for(let N=0;N<d;N++){let C=S+N*2;c.push(C,C+2,C+1,C+1,C+2,C+3)}y+=p}}if(!h){let x=r.flat(),b=jr.triangulateShape(r[0].map(g=>new Me(g[0],g[1])),r.slice(1).map(g=>g.map(y=>new Me(y[0],y[1]))));for(let g of[0,1]){let y=t+(g?n:0),M=Math.cos(y),v=Math.sin(y),m=g?1:-1,P=a.length/3;for(let _ of x)a.push(_[0]*M,_[0]*v,_[1]),o.push(-v*m,M*m,0),l.push(0,0);for(let _ of b){let p=x[_[0]],S=x[_[1]],N=x[_[2]];(S[0]-p[0])*(N[1]-p[1])-(N[0]-p[0])*(S[1]-p[1])>0!==!!g?c.push(P+_[0],P+_[1],P+_[2]):c.push(P+_[0],P+_[2],P+_[1])}}}let u=new lt;return u.setAttribute("position",new Je(a,3)),u.setAttribute("normal",new Je(o,3)),u.setAttribute("uv",new Je(l,2)),u.setIndex(c),u}var Vh=class extends _n{constructor(e,t,n,s,r){super(),Object.assign(this,{r:e,phi0:t,z0:n,a:s,b:r})}getPoint(e,t=new H){let n=e*Mn,s=Math.cos(n),r=Math.sin(n),a=.55,o=this.phi0+this.a*Math.sign(s)*Math.pow(Math.abs(s),a),l=this.z0+this.b*Math.sign(r)*Math.pow(Math.abs(r),a);return t.set(this.r*Math.cos(o),this.r*Math.sin(o),l)}};function Ax(){let i=document.createElement("canvas");i.width=4,i.height=16;let e=i.getContext("2d");e.fillStyle="#ffffff",e.fillRect(0,0,4,16),e.fillStyle="#b9a79a",e.fillRect(0,0,4,5);let t=new xi(i);return t.wrapS=t.wrapT=Bs,t.repeat.set(1,90),t.colorSpace=Bt,t}function Cf(i,e={}){let t=new $i({antialias:!0,powerPreference:"high-performance"});t.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),t.shadowMap.enabled=!0,t.toneMapping=Fn,i.appendChild(t.domElement);let n=E("div.labels");i.appendChild(n);let s=j.room,r=new Wn;r.background=new Ge(s),r.fog=new Fr(s,16,38);let a=new nr(t);r.environment=a.fromScene(new Yl,.04).texture,r.environmentIntensity=.32;let o=new Ft(34,1,.1,80);o.position.set(4.6,1.5,5.4);let l=new Ji(o,t.domElement);l.target.set(0,-.15,.7),l.enableDamping=!0,l.dampingFactor=.08,l.minDistance=.7,l.maxDistance=18,l.maxPolarAngle=Math.PI/2+.12,r.add(new Si(16777215,10465468,.75));let c=new wi(16777215,1.55);c.position.set(4,7,5),c.castShadow=!0,c.shadow.mapSize.set(2048,2048),Object.assign(c.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:22}),c.shadow.bias=-4e-4,c.shadow.normalBias=.02,r.add(c);let h=new Ue(new zi(40,64),new xn({color:j.floor,roughness:.95}));h.rotation.x=-Math.PI/2,h.position.y=Ki,h.receiveShadow=!0,r.add(h);let d=new oa(40,40,j.grid1,j.grid2);d.position.y=Ki+.002,r.add(d);let f=new Rt;r.add(f);let u=new Rt;f.add(u);let x=new Map,b=[],g=0,y=0,M=0,v=!1,m=null,P=null,_=!0;function p(L,O={}){let $=new xn({color:L,metalness:O.metal??0,roughness:O.rough??.6,map:O.map??null,side:O.side??si});return $.userData.base=O.opacity??1,$.userData.keepDepth=O.opacity==null,$.opacity=$.userData.base,$.transparent=$.opacity<1,$.depthWrite=$.opacity>=1,$}function S(L,O,$,I=[0,0,0],J=!1){let W=new Rt;W.name=L,f.add(W);let ae={id:L,name:O,tint:new Ge($),group:W,mats:new Set,meshes:[],cuts:[],explode:new H(...I),anchor:new St,visible:!0,ghostable:J};return W.add(ae.anchor),x.set(L,ae),ae}function N(L,O,$={}){return O.userData.partId=L.id,O.userData.shadow=$.shadow??!0,O.castShadow=O.userData.shadow,O.receiveShadow=!0,($.parent||L.group).add(O),(Array.isArray(O.material)?O.material:[O.material]).forEach(I=>L.mats.add(I)),L.meshes.push(O),$.pick!==!1&&b.push(O),O}function C(L){let O=L.userData.rev;L.geometry.dispose(),L.geometry=O.cut&&g>.5*gs?Af(O.outer,O.holes,bx,Mn-g,O.seg):Af(O.outer,O.holes,0,Mn,O.seg)}function B(L,O,$,I,J={}){let W=new Ue(new lt,I);return W.userData.rev={outer:O,holes:$||[],cut:J.cut??!0,seg:J.seg??96},C(W),W.userData.rev.cut&&L.cuts.push(W),N(L,W,J)}let V=(L,O,$,I,J)=>[Ci(L,O,$,I),[Ci(L+J,O-J,$+J,I-J)]],k=(L,O,$,I=84)=>L.anchor.position.set(O*Math.cos(I*gs),O*Math.sin(I*gs),$);{let L=S("cover","Covers and bore funnel",9413555,[0,0,0],!0),O=Tx([[.352,.72],[.6,1],[.96,1],[1.06,.9],[1.06,-.9],[.96,-1],[.5,-1],[.352,-.8]],.09,6);B(L,Ex(O,.016),[],p(15330800,{rough:.36}),{seg:128});let $=new Ri(.42,.18,1.5,3,.04);for(let I of[-1,1])N(L,new Ue($,p(9345700,{rough:.5}))).position.set(I*.5,Ki+.09,0);L.anchor.position.set(-.62,.86,.92)}{let L=S("ovc","Outer vacuum chamber",8885408,[0,0,0],!0),[O,$]=V(.49,.985,-.8,.8,.018);B(L,O,$,p(10200751,{metal:.85,rough:.38})),k(L,.976,.66)}{let L=S("shield","Thermal radiation shield",13218411,[0,0,0],!0),[O,$]=V(.515,.955,-.765,.765,.012);B(L,O,$,p(14272908,{metal:.95,rough:.28})),k(L,.949,.36)}{let L=S("hevessel","Helium vessel",2069437,[0,0,0],!0),[O,$]=V(.545,.92,-.73,.73,.014);B(L,O,$,p(12174540,{metal:.9,rough:.3}));let I=B(L,Ci(.559,.906,-.716,.716),[],p(6079722,{opacity:.2,rough:.2}),{shadow:!1,pick:!1});I.renderOrder=3,k(L,.913,.05)}let D=Ax();{let L=S("maincoils","Main superconducting coils",11887147),O=p(13204029,{metal:.75,rough:.42,map:D});for(let[$,I,J]of[[.1,.1,.6],[.34,.11,.61],[.62,.14,.64]])for(let W of[-1,1])B(L,Ci(.572,J,W*$-I/2,W*$+I/2),[],O,{cut:!1});B(L,Ci(.561,.572,-.7,.7),[],p(11187130,{metal:.8,rough:.45})),k(L,.61,.34,60)}{let L=S("shieldcoils","Active shield coils",9194014),O=p(10114343,{metal:.75,rough:.42,map:D});for(let $ of[-1,1])B(L,Ci(.83,.87,$*.58-.065,$*.58+.065),[],O,{cut:!1});k(L,.87,-.58,50)}let R={x:[],y:[],z:[]};{let L=S("gradient","Gradient coil assembly",8085159,[0,0,-1.25]);B(L,Ci(.385,.475,-.68,.68),[],p(5916208,{opacity:.34,rough:.35}),{shadow:!1}).renderOrder=2;let O=ae=>p(ae,{metal:.3,rough:.45}),$=O(13911356),I=O(2792023),J=O(3042262),W=(ae,ue,he,ge)=>{for(let Ce of[-1,1])for(let fe=0;fe<5;fe++){let Ae=(16+fe*12)*gs,Ve=.06+fe*.058,_e=Ce*(.36-(4-fe)*.012),st=N(L,new Ue(new Hi(new Vh(ae,ue,_e,Ae,Ve),96,.0042,5,!0),he),{shadow:!1});ge.push(st)}};W(.4,0,$,R.x),W(.4,Math.PI,$,R.x),W(.414,Math.PI/2,I,R.y),W(.414,-Math.PI/2,I,R.y);for(let ae of[.1,.19,.27,.34,.4,.455,.505,.55,.59,.625])for(let ue of[-1,1]){let he=N(L,new Ue(new ni(.428,.0042,5,96),J),{shadow:!1});he.position.z=ue*ae,R.z.push(he)}L.grad={x:$,y:I,z:J},k(L,.474,.5,62)}{let L=S("shims","Passive shim trays",5595499,[0,0,-1.25]),O=new Rn(.05,.016,1.3),$=p(6713980,{metal:.9,rough:.35});for(let I=0;I<16;I++){let J=(I+.5)/16*Mn,W=N(L,new Ue(O,$),{shadow:!1});W.position.set(.452*Math.cos(J),.452*Math.sin(J),0),W.rotation.z=J+Math.PI/2}k(L,.452,-.3,33.75)}{let L=S("rfshield","RF shield",11039786,[0,0,-2.25]);B(L,Ci(.376,.379,-.5,.5),[],p(13081179,{metal:.9,rough:.35,side:fn}),{shadow:!1}),k(L,.379,.42)}let A=[];{let L=S("bodycoil","RF body coil (birdcage)",12748032,[0,0,-3.05]),O=.365,$=.56,I=16,J=new Nn(.008,.008,$,8);J.rotateX(Math.PI/2);for(let he=0;he<I;he++){let ge=he/I*Mn,Ce=p(14721562,{metal:.6,rough:.35});N(L,new Ue(J,Ce),{shadow:!1}).position.set(O*Math.cos(ge),O*Math.sin(ge),0),A.push({mat:Ce,a:ge})}let W=p(14721562,{metal:.6,rough:.35}),ae=p(2831936,{rough:.5}),ue=new Rn(.02,.03,.03);for(let he of[-1,1]){let ge=N(L,new Ue(new ni(O,.009,6,96),W),{shadow:!1});ge.position.z=he*$/2;for(let Ce=0;Ce<I;Ce++){let fe=(Ce+.5)/I*Mn,Ae=N(L,new Ue(ue,ae),{shadow:!1});Ae.position.set(O*Math.cos(fe),O*Math.sin(fe),he*$/2),Ae.rotation.z=fe}}k(L,O,.18,22)}{let L=S("liner","Patient bore liner",10135474,[0,0,-3.9]);B(L,Ci(.345,.352,-.82,.74),[],p(15856886,{rough:.5,side:fn}),{shadow:!1}),k(L,.35,-.55)}{let L=S("coldhead","Cold head and quench pipe",2069437,[0,.7,0]),O=p(11121852,{metal:.85,rough:.35}),$=p(3753038,{metal:.5,rough:.5}),I=-.17,J=-.3,W=(he,ge,Ce,fe,Ae=I,Ve=J)=>{let _e=N(L,new Ue(new Nn(he,he,Ce-ge,32),fe));return _e.position.set(Ae,(ge+Ce)/2,Ve),_e};W(.15,.93,1.2,O),W(.17,1.2,1.225,$),W(.075,1.225,1.5,$),W(.09,1.5,1.56,O),W(.05,.94,1.2,p(12755546,{metal:.9,rough:.3})),W(.03,.865,.94,p(7325670,{metal:.7,rough:.3}));let ae=he=>new Hi(new Mi([[I+he,1.45,J-.07],[I+he,1.52,J-.4],[I+he*2,1.25,-1.25],[I+he*3,-.2,-1.6],[I+he*3,Ki,-1.75]].map(ge=>new H(...ge))),48,.018,8);N(L,new Ue(ae(.05),$)),N(L,new Ue(ae(-.05),$));let ue=new Hi(new Mi([[.12,1,-.52],[.12,1.55,-.52],[.12,1.95,-.62],[.12,2.1,-1],[.12,2.12,-2.6]].map(he=>new H(...he)),!1,"catmullrom",.2),48,.085,16);N(L,new Ue(ue,O)),L.anchor.position.set(I,1.56,J)}{let L=S("table","Patient table",7307148),O=p(15659507,{rough:.4}),$=p(9345700,{rough:.5});N(L,new Ue(new Ri(.44,.74,1.5,3,.05),$)).position.set(0,Ki+.37,2.1),N(L,new Ue(new Ri(.62,.14,2.06,3,.05),O)).position.set(0,-.29,2.09),N(L,new Ue(new Ri(.52,.06,2.1,3,.025),O),{parent:u}).position.set(0,-.185,2.1),N(L,new Ue(new Ri(.46,.03,2,2,.012),p(4150632,{rough:.8})),{parent:u}).position.set(0,-.14,2.1),L.anchor.position.set(.31,-.26,2.75)}let U=1.25;{let L=S("patient","Patient: the signal source",6060697),O=new Rt;O.position.set(0,-.025,U),u.add(O);let $=p(11123917,{rough:.75}),I=(W,ae,ue,he,ge,Ce=1,fe=1)=>{let Ae=new Xr(W,ae,6,16);Ae.rotateX(Math.PI/2);let Ve=N(L,new Ue(Ae,$),{parent:O});return Ve.position.set(ue,he,ge),Ve.scale.set(Ce,fe,1),Ve};N(L,new Ue(new hs(.095,24,16),$),{parent:O}).scale.set(.86,1,1.08),I(.05,.06,0,-.01,.13),I(.15,.36,0,-.005,.5,1.18,.66),I(.14,.08,0,-.01,.86,1.2,.68);for(let W of[-1,1]){I(.066,.72,W*.092,-.03,1.36),I(.043,.56,W*.235,-.045,.53);let ae=I(.04,.1,W*.092,.02,1.8);ae.rotation.x=-Math.PI/2.3}O.add(L.anchor),L.anchor.position.set(0,.11,.55)}{let L=S("rxcoils","Receive coils (head and spine arrays)",8080324),O=new Rt;O.position.set(0,-.025,U),u.add(O);let $=p(8080324,{metal:.3,rough:.4}),I=.135;for(let ae of[-.13,0,.13]){let ue=N(L,new Ue(new ni(I,.009,6,64),$),{parent:O});ue.position.z=ae}let J=new Nn(.007,.007,.26,6);J.rotateX(Math.PI/2);for(let ae=0;ae<12;ae++){let ue=(ae+.5)/12*Mn;N(L,new Ue(J,$),{parent:O}).position.set(I*Math.cos(ue),I*Math.sin(ue),0)}N(L,new Ue(new Ri(.32,.03,.34,2,.012),p(14278370,{rough:.5})),{parent:O}).position.set(0,-.112,0);for(let ae=0;ae<6;ae++){let ue=.32+ae*.17,he=[];for(let ge=0;ge<24;ge++){let Ce=ge/24*Mn,fe=Math.cos(Ce),Ae=Math.sin(Ce);he.push(new H(.15*Math.sign(fe)*Math.pow(Math.abs(fe),.5),-.098,ue+.105*Math.sign(Ae)*Math.pow(Math.abs(Ae),.5)))}N(L,new Ue(new Hi(new Mi(he,!0),48,.005,5,!0),$),{parent:O,shadow:!1})}O.add(L.anchor),L.anchor.position.set(.1,.1,-.05)}let F={b0:new Rt,fringe:new Rt,grad:new Rt,b1:new Rt};Object.values(F).forEach(L=>{L.visible=!1,r.add(L)});let G=null,X=[];{let L=new sn({color:j.gz,transparent:!0,opacity:Li?.6:.38}),O=[[.08,2.7,2.3],[.19,2.05,1.85],[.29,1.5,1.5]];for(let W=0;W<8;W++)for(let[ae,ue,he]of O){let ge=W/8*Mn+.2,Ce=Math.cos(ge),fe=Math.sin(ge),Ae=[[ae,-.8],[ae,0],[ae,.8],[ae+.12,1.15],[.55*ue,.92*he],[.95*ue,.55*he],[ue,0],[.95*ue,-.55*he],[.55*ue,-.92*he],[ae+.12,-1.15]],_e=new Mi(Ae.map(([st,It])=>new H(st*Ce,st*fe,It)),!0,"catmullrom",.5).getSpacedPoints(240);F.b0.add(new dn(new lt().setFromPoints(_e),L)),X.push({pts:_e,n:Math.round(8+ue*3),off:Math.random()})}let $=[new H(0,0,-4.5),new H(0,0,4.5)];F.b0.add(new dn(new lt().setFromPoints($),L));let I=X.reduce((W,ae)=>W+ae.n,0),J=new lt;J.setAttribute("position",new Je(new Float32Array(I*3),3)),F.b0.userData.pts=new Gr(J,new qs({color:Li?j.gz:1789880,size:.05,sizeAttenuation:!0})),F.b0.userData.pts.frustumCulled=!1,F.b0.add(F.b0.userData.pts)}let Y=new St;Y.position.set(2.5,Ki,.4),r.add(Y);{let L=[];for(let I=0;I<=128;I++){let J=I/128*Mn;L.push(new H(2.5*Math.cos(J),Ki+.01,4*Math.sin(J)))}let O=new dn(new lt().setFromPoints(L),new ta({color:j.gx,dashSize:.18,gapSize:.1}));O.computeLineDistances(),F.fringe.add(O);let $=new Ue(new zi(1,64),new Dn({color:j.gx,transparent:!0,opacity:Li?.12:.06,depthWrite:!1}));$.rotation.x=-Math.PI/2,$.scale.set(2.5,4,1),$.position.y=Ki+.006,F.fringe.add($)}let Q=[];{let L=new Nn(.006,.006,1,8);L.rotateX(Math.PI/2);let O=new bi(.016,.04,10);O.rotateX(Math.PI/2);for(let $=-3;$<=3;$++)for(let I=-2;I<=2;I++){let J=new Dn({color:8947848}),W=new Rt,ae=new Ue(L,J),ue=new Ue(O,J);W.add(ae,ue),F.grad.add(W),Q.push({g:W,s:ae,hd:ue,mat:J,i:$,j:I})}}let se;{let L=new Dn({color:j.rf});se=new Rt;let O=new Ue(new Nn(.008,.008,.2,8),L);O.position.y=.1;let $=new Ue(new bi(.022,.06,12),L);$.position.y=.23,se.add(O,$),F.b1.add(se);let I=new Ue(new ni(.26,.002,4,64),new Dn({color:j.rf,transparent:!0,opacity:.5}));F.b1.add(I)}let Z=new Ge(j.gz),oe=new Ge(9082528),ce=new Ge(j.gx),ee=new Ge;function le(L){if(F.b0.visible){let O=F.b0.userData.pts.geometry.attributes.position,$=0;for(let I of X)for(let J=0;J<I.n;J++){let W=((J+I.off)/I.n+L*.035)%1,ae=I.pts[Math.floor(W*240)];O.setXYZ($++,ae.x,ae.y,ae.z)}O.needsUpdate=!0}if(F.grad.visible&&G){let O=Math.max(-1,Math.min(1,1.5*Math.sin(L*1.1)));for(let $ of Q){let I=0,J=0,W=$.j*.16,ae;G==="x"?(I=$.i*.09,ae=$.i/3):G==="y"?(J=$.i*.09,ae=$.i/3):(I=$.i*.09,ae=$.j/2);let ue=ae*O,he=.085*(1+.62*ue);$.g.position.set(I,J,W-he/2),$.s.scale.z=he,$.s.position.z=he/2,$.hd.position.z=he+.015,ee.copy(oe).lerp(ue>0?ce:Z,Math.min(1,Math.abs(ue))),$.mat.color.copy(ee)}}if(F.b1.visible){let O=L*2.4;se.rotation.z=O;for(let $ of A){let I=-Math.cos($.a-O);$.mat.emissive.setRGB(Math.max(0,I)*.9,Math.max(0,I)*.35+Math.max(0,-I)*.25,Math.max(0,-I)*.9)}}}let Ee=.09;function Fe(){for(let O of A)O.mat.userData.live=F.b1.visible;let L=x.get("gradient");for(let O of["x","y","z"])L.grad[O].userData.live=!!G;for(let O of x.values()){let $=O.id==="cover"?1-Math.min(1,y*2.5)*(1-Ee):1,I=O.ghostable&&v?Ee:$;O.isGhost=I<.5;let J=O.id===m?.42:O.id===P?.2:0;for(let W of O.mats){let ae=W.userData.base;W.opacity=ae<1?ae*(I<1?.5:1):I,W.transparent=W.opacity<.999,W.depthWrite=W.opacity>.6,W.userData.live||W.emissive.copy(O.tint).multiplyScalar(J)}for(let W of O.meshes)W.visible=O.visible,W.castShadow=W.userData.shadow&&!O.isGhost}if(G)for(let O of["x","y","z"]){let $=L.grad[O],I=O===G;$.emissive.copy($.color).multiplyScalar(I?.9:0),$.opacity=I?1:.16,$.transparent=!I,$.depthWrite=I}}function Se(){for(let L of x.values())L.group.position.copy(L.explode).multiplyScalar(y);u.position.set(0,0,Mx*M+.9*y),x.get("table").group.position.set(0,0,.9*y)}let ze=new H;for(let L of x.values()){let O=E("button.lab",{type:"button"},E("i"),L.name.replace(/ \(.*\)$/,"").replace(/:.*$/,""));O.style.setProperty("--c","#"+L.tint.getHexString()),O.addEventListener("click",$=>{$.stopPropagation(),Be(L.id,!0)}),n.append(O),L.label=O}let ke=E("div.lab.note",{},E("i"),"0.5 mT (5 gauss) line");ke.style.setProperty("--c",j.gx),n.append(ke);function Oe(L,O,$,I,J,W){if(O.getWorldPosition(ze),ze.project(o),ze.z>1||Math.abs(ze.x)>1.02||Math.abs(ze.y)>1.02){L.style.display="none";return}let ae=(ze.x*.5+.5)*$,ue=(-ze.y*.5+.5)*I,he=L._w||(L._w=L.offsetWidth||120),ge=[ae-6,ue-13,ae+he,ue+13];if(!W&&J.some(Ce=>ge[0]<Ce[2]&&ge[2]>Ce[0]&&ge[1]<Ce[3]&&ge[3]>Ce[1])){L.style.display="none";return}J.push(ge),L.style.display="",L.style.transform=`translate(${ae.toFixed(1)}px,${ue.toFixed(1)}px)`}let Qe=new $s,at=new H,xt=new H,Ye=0,et=null,pt=0,wt=new H,Gt=new hn,Ct=()=>{pt=32};function K(){if(_&&(et||(et=[...x.values()]),(!wt.equals(o.position)||!Gt.equals(o.quaternion))&&(wt.copy(o.position),Gt.copy(o.quaternion),Ct()),!(pt<=0))){pt--;for(let L=0;L<1;L++){let O=et[Ye++%et.length];if(!O.visible)continue;O.anchor.getWorldPosition(xt);let $=xt.distanceTo(o.position);at.copy(xt).sub(o.position).normalize(),Qe.set(o.position,at),Qe.far=$-.03;let I=Qe.intersectObjects(b,!1).find(J=>J.object.visible&&J.object.userData.partId!==O.id&&!x.get(J.object.userData.partId).isGhost&&J.object.material.opacity>.6);O.occluded=!!I}}}function mn(){K();let L=i.clientWidth,O=i.clientHeight,$=[],I=[...x.values()].sort((J,W)=>(W.id===m)-(J.id===m));for(let J of I){if(!_&&J.id!==m||!J.visible||J.occluded&&J.id!==m){J.label.style.display="none";continue}J.label.style.display==="none"&&(J.label.style.display=""),Oe(J.label,J.anchor,L,O,$,J.id===m),J.label.classList.toggle("on",J.id===m)}F.fringe.visible?(ke.style.display="",Oe(ke,Y,L,O,$,!0)):ke.style.display="none"}let gt=new $s,yt=new Me;function ve(L){let O=t.domElement.getBoundingClientRect();yt.set((L.clientX-O.left)/O.width*2-1,-((L.clientY-O.top)/O.height)*2+1),gt.setFromCamera(yt,o);let $=gt.intersectObjects(b,!1).filter(W=>W.object.visible),J=$.find(W=>!x.get(W.object.userData.partId).isGhost)||$[0];return J?J.object.userData.partId:null}let bt=null;t.domElement.addEventListener("pointerdown",L=>{bt=[L.clientX,L.clientY],Ie=null}),t.domElement.addEventListener("pointerup",L=>{if(!bt)return;let O=Math.hypot(L.clientX-bt[0],L.clientY-bt[1]);bt=null,O<5&&Be(ve(L),!0)}),t.domElement.addEventListener("pointermove",L=>{if(L.buttons)return;let O=ve(L);O!==P&&(P=O,t.domElement.style.cursor=O?"pointer":"grab",Fe())}),t.domElement.addEventListener("wheel",()=>{Ie=null},{passive:!0});function Be(L,O){m=L,Fe(),Ct(),O&&e.onSelect&&e.onSelect(L)}let Ie=null;function z(L,O,$=1.2){if(cu()||$===0){o.position.set(...L),l.target.set(...O),Ie=null;return}Ie={p0:o.position.clone(),t0:l.target.clone(),p1:new H(...L),t1:new H(...O),t:0,dur:$}}let w=!1,te=0,pe=0,de=0;function me(L){if(!w)return;let O=Math.min(.05,(L-pe)/1e3||0);if(pe=L,de+=O,Ie){Ie.t=Math.min(1,Ie.t+O/Ie.dur);let $=Ie.t<.5?4*Ie.t**3:1-Math.pow(-2*Ie.t+2,3)/2;o.position.lerpVectors(Ie.p0,Ie.p1,$),l.target.lerpVectors(Ie.t0,Ie.t1,$),Ie.t>=1&&(Ie=null)}l.update(),le(de),t.render(r,o),mn(),te=requestAnimationFrame(me)}function ye(){let L=i.clientWidth,O=i.clientHeight;!L||!O||(t.setSize(L,O,!1),o.aspect=L/O,o.updateProjectionMatrix(),o.fov=L/O<1?48:34,o.updateProjectionMatrix())}return new ResizeObserver(ye).observe(i),ye(),Se(),Fe(),{parts:[...x.values()].map(L=>({id:L.id,name:L.name,color:"#"+L.tint.getHexString()})),start(){w||(w=!0,pe=performance.now(),te=requestAnimationFrame(me))},stop(){w=!1,cancelAnimationFrame(te)},setCut(L){g=L*gs;for(let O of x.values())O.cuts.forEach(C);Ct()},setExplode(L){y=L,Se(),Fe(),Ct()},setTable(L){M=L,Se(),Ct()},setXray(L){v=L,Fe(),Ct()},setLabels(L){_=L,Ct()},setPartVisible(L,O){x.get(L).visible=O,Fe(),Ct()},setOverlay(L){"b0"in L&&(F.b0.visible=!!L.b0),"fringe"in L&&(F.fringe.visible=!!L.fringe),"b1"in L&&(F.b1.visible=!!L.b1),"grad"in L&&(G=L.grad||null,F.grad.visible=!!G),Fe()},select:Be,flyTo:z,get state(){return{cut:g/gs,explode:y,table:M,xray:v}},pose(){return{pos:o.position.toArray().map(L=>+L.toFixed(2)),target:l.target.toArray().map(L=>+L.toFixed(2))}}}}var Wh={cover:{system:"Enclosure",what:"Moulded fibreglass and plastic fairings around the magnet, with a flared funnel at the bore opening.",does:"They hide the cryostat, carry the bore lighting, ventilation fan, intercom and positioning laser, and take the edge off the acoustic noise. They play no part in making the image.",numbers:[["Bore diameter","60 cm (standard) or 70 cm (wide bore)"],["Magnet length","about 1.3 to 1.7 m"],["Installed mass","roughly 4 to 8 tonnes"]],image:"Nothing here affects the image. The two reference points that matter are set by what is inside: the <b>z axis</b> runs along the bore, and the <b>isocentre</b> is the centre of the magnet, where the field is most uniform and the gradients are most linear."},ovc:{system:"Cryostat",what:"A sealed, doughnut-shaped steel vessel at room temperature. The space inside it is pumped down to a high vacuum.",does:'It is the outer wall of a vacuum flask. With no gas between the walls there is no conduction or convection, so the only way heat can reach the cold parts is radiation and the few structural supports. Its inner cylinder is the "warm bore" that the gradient coil slides into.',numbers:[["Wall temperature","room temperature, about 293 K"],["Insulation","high vacuum plus multilayer foil"]],image:"If the vacuum is lost, heat pours in, helium boils and the magnet can quench. The steel walls also matter during scanning: switching gradients induce <b>eddy currents</b> in these conducting cylinders, which is why gradient coils are actively shielded."},shield:{system:"Cryostat",what:'A thin aluminium shell hanging in the vacuum space between the outer vessel and the helium vessel, wrapped in many layers of aluminised plastic foil ("superinsulation").',does:"It intercepts the heat radiated from the 293 K outer wall before it can reach the 4 K vessel. The first stage of the cold head holds it at about 40 to 50 K. Radiated power scales with T<sup>4</sup>, so a shield at 50 K radiates about a thousand times less onto the helium vessel than a room-temperature wall would.",numbers:[["Temperature","about 40 to 50 K"],["Cooled by","first stage of the cold head"]],image:'Older magnets used a liquid-nitrogen jacket or two shields for this job and had to be topped up with helium regularly. Shield plus cold head is what made "zero boil-off" magnets possible.'},hevessel:{system:"Cryostat",what:"A stainless-steel vessel filled with liquid helium, which boils at 4.2 K (about -269 \xB0C). The superconducting coils sit inside it, bathed in the liquid.",does:"It keeps the wire below its superconducting transition temperature. Any helium that boils is turned back into liquid by the second stage of the cold head, so a healthy magnet loses essentially none.",numbers:[["Helium temperature","4.2 K"],["Conventional fill","about 1,000 to 2,000 litres of liquid"],['Sealed "helium-light" designs',"under about 10 litres"],["Liquid to gas","1 litre of liquid becomes about 750 litres of gas"]],image:"In a <b>quench</b> the stored energy of the magnet turns into heat and the helium boils off in seconds to minutes. The gas leaves through the quench pipe; if that pipe fails, the room fills with cold gas that displaces oxygen.",lab:"suite"},maincoils:{system:"Main magnet (B0)",what:"Several circular coils of niobium-titanium (NbTi) filaments in a copper matrix, wound on a rigid former and immersed in liquid helium.",does:"They carry a current of several hundred amperes with zero resistance and produce the static field B0 along the bore. Once ramped up, a superconducting switch closes the loop and the supply is disconnected: the current keeps circulating in <b>persistent mode</b>, so the field is always on. The number, spacing and size of the coils are chosen so that their imperfections cancel and the field is uniform over a sphere around the isocentre.",numbers:[["Wire","NbTi, superconducting below about 9 to 10 K"],["Field","1.5 T or 3 T (the Earth's field is about 0.05 mT)"],["Stored energy","a few MJ at 1.5 T, 10 MJ or more at 3 T"],["Homogeneity","around 1 part per million over a 40 to 50 cm sphere, after shimming"],["Field drift","less than 0.1 ppm per hour"]],image:"B0 sets the Larmor frequency (63.9 MHz at 1.5 T, 127.7 MHz at 3 T) and the size of the net magnetization, so signal rises with field. It also lengthens T1, doubles the fat-water frequency difference and makes susceptibility artefacts worse.",lab:"spins"},shieldcoils:{system:"Main magnet (B0)",what:"A second set of superconducting coils at a larger radius, in the same helium bath, carrying current in the opposite direction to the main coils.",does:"Outside the magnet their field opposes the main coils' field and cancels most of it, pulling the fringe field in close to the scanner. Inside the bore they also subtract a little, so the main coils have to work harder. This is <b>active shielding</b>; the alternative, hundreds of tonnes of iron in the walls, is <b>passive shielding</b>.",numbers:[["0.5 mT (5 gauss) line, shielded 1.5 T","about 4 m along the bore by 2.5 m to the side"],["Unshielded, same field","10 m or more"]],image:"A compact fringe field is what lets a scanner sit in an ordinary hospital room. It also makes the field fall off steeply near the bore opening, and that steep spatial gradient is what pulls ferromagnetic objects in.",lab:"suite"},shims:{system:"Main magnet (B0)",what:"Trays of small steel plates that slide into slots in the gradient coil. Some magnets add superconducting shim coils in the cryostat, and most add resistive shim coils.",does:"No magnet is perfectly uniform as built, and the building's steel distorts it further. At installation the field is mapped and steel pieces are placed to cancel the errors (<b>passive shimming</b>). Then, for every patient, the scanner measures the field and adjusts currents in the gradient and shim coils to correct the distortion the body itself causes (<b>active shimming</b>).",numbers:[["Target","around 1 ppm or better over the imaging volume"],["1 ppm at 1.5 T","64 Hz"],["Fat-water shift","3.5 ppm: about 220 Hz at 1.5 T, 440 Hz at 3 T"]],image:"Poor shim shows up as <b>failed fat saturation</b> (the saturation pulse misses fat that has drifted in frequency), distortion and signal loss on echo-planar images, and banding on balanced SSFP.",lab:"echo"},gradient:{system:"Gradient system",what:'Three sets of ordinary (resistive) copper windings cast in epoxy on one cylinder and water-cooled. The z coil is a pair of solenoid-like windings with opposite currents in the two halves. The x and y coils are four saddle-shaped "fingerprint" windings each; y is x turned through 90\xB0.',does:"Each set adds a small field that points along z, like B0, but whose strength changes linearly with position along x, y or z. So the Larmor frequency becomes a function of position, which is the basis of slice selection, frequency encoding and phase encoding. Driving two or three sets together tilts the gradient to any direction, which is how oblique slices are made.",numbers:[["Peak amplitude","about 30 to 80 mT/m"],["Slew rate","about 100 to 200 T/m/s"],["Amplifier output","hundreds of amperes at up to about 2,000 V"],["Field change at 20 cm, 40 mT/m","8 mT, about 0.5% of 1.5 T"]],image:"The windings carry large pulsed currents inside a strong field, so they feel Lorentz forces and flex: that is the <b>knocking noise</b>. Rapid switching induces currents in the patient (<b>peripheral nerve stimulation</b>) and <b>eddy currents</b> in the cryostat, which distort diffusion images. Gradients are only linear near the isocentre, so anatomy far from it is geometrically distorted unless corrected.",lab:"encoding"},rfshield:{system:"Radiofrequency system",what:"A thin copper screen on the inside of the gradient coil, cut into overlapping strips.",does:"It stops the body coil's radiofrequency field from reaching the gradient windings, where it would be absorbed and bring noise back. The slits break up the paths that low-frequency eddy currents from gradient switching would otherwise follow, while capacitance between the overlapping strips keeps the screen continuous at radiofrequency.",numbers:[["Blocks","the Larmor frequency, tens to hundreds of MHz"],["Passes","gradient fields, below about 10 kHz"]],image:"This shield is separate from the copper-lined room. It protects the coil from the gradient; the room keeps broadcast radio out."},bodycoil:{system:"Radiofrequency system",what:"A birdcage resonator: two end rings joined by straight rungs, with capacitors that tune it to the Larmor frequency. It is built into the bore, just outside the liner.",does:"Driven by the RF amplifier, it produces B1, a small magnetic field perpendicular to B0 that rotates at the Larmor frequency. Because it rotates in step with the precessing spins, it steadily tips the net magnetization away from z. Currents in the rungs follow a sinusoidal pattern around the cylinder, which makes B1 uniform across the bore. It can also receive, but local coils do that far better.",numbers:[["Frequency","63.9 MHz at 1.5 T, 127.7 MHz at 3 T"],["B1 amplitude","tens of microtesla, about 100,000 times weaker than B0"],["RF amplifier","roughly 10 to 35 kW peak"],["90\xB0 with an 11.7 \xB5T rectangular pulse","0.5 ms"]],image:"RF power deposited in tissue is the <b>specific absorption rate (SAR)</b>, which rises roughly with B0<sup>2</sup> and flip angle<sup>2</sup>. At 3 T the wavelength in tissue (about 26 cm) is comparable to the body, so B1 becomes uneven and causes shading.",lab:"spins"},liner:{system:"Enclosure",what:"The smooth plastic tube the patient actually sees and lies in.",does:"It separates the patient from the body coil and the gradient coil, carries air and light, and gives the bore its quoted diameter.",numbers:[["Inner diameter","60 or 70 cm"],["Body coil to patient","a few centimetres"]],image:"Skin touching the liner sits very close to the transmit coil, where the electric field is strongest. Padding between patient and bore wall prevents RF burns."},coldhead:{system:"Cryogenics",what:"A two-stage cryocooler (Gifford-McMahon or pulse-tube type) mounted in a turret on top of the magnet. It runs on helium gas pumped through flexible lines by a compressor in the equipment room. Next to it, the wide quench pipe leads outdoors.",does:"Its first stage cools the radiation shield to about 40 to 50 K. Its second stage reaches about 4 K inside the helium vessel and condenses boiled-off gas back into liquid. It runs all day, every day: it is the steady chirping you hear in a scanner room even when nothing is being scanned.",numbers:[["First stage","about 40 to 50 K"],["Second stage","about 4 K, roughly 1 W of cooling"],["Depends on","compressor, chilled water and mains power"]],image:"If the compressor or its cooling water stops, the helium slowly warms, pressure rises and gas vents. A long outage risks a quench.",lab:"suite"},table:{system:"Patient handling",what:"A motorised, non-magnetic couch whose top slides into the bore. Receive-coil sockets and usually a spine coil array are built into it.",does:"It moves the anatomy of interest to the isocentre, where the field is most uniform and the gradients most linear. The scanner knows the table position, so it can move between stations for long fields of view.",numbers:[["Positioning accuracy","about 1 mm"],["Typical weight limit","about 200 to 250 kg"]],image:"Anatomy scanned away from the isocentre has worse fat suppression, more distortion and lower signal. Centring the patient is a free improvement in image quality."},patient:{system:"Signal source",what:"The hydrogen nuclei (protons) in tissue water and fat. Each has spin and a tiny magnetic moment.",does:"In B0 slightly more protons align with the field than against it. The surplus is only a few per million, but tissue holds so many protons that it adds up to a measurable net magnetization M0 along z. Everything the scanner does afterwards is manipulation and measurement of that vector.",numbers:[["Protons in 1 mL of water","about 6.7 x 10^22"],["Surplus at 1.5 T, body temperature","about 5 per million"],["Surplus at 3 T","about 10 per million"]],image:"Signal is proportional to proton density and to that surplus, which is why air and cortical bone are dark and why higher field gives more signal.",lab:"spins"},rxcoils:{system:"Radiofrequency system",what:"Arrays of small wire loops placed as close to the anatomy as possible: a head coil around the head, a spine array in the table, flexible arrays laid on the body. Each loop has its own low-noise preamplifier and receiver channel.",does:"Precessing transverse magnetization is a rotating magnet, and it induces a tiny alternating voltage in any nearby loop (Faraday induction). A small loop close to tissue sees strong signal from the tissue beside it and noise from only a small volume, so signal-to-noise is far higher than with the body coil. During transmit the loops are switched off resonance so they do not pick up the RF pulse.",numbers:[["Signal voltage","microvolts"],["Channels","8 to 64 or more"],["Sensitive depth","about one loop diameter"]],image:"Because every element sees the object from a different place, the array can make up for skipped phase-encoding lines: <b>parallel imaging</b> (SENSE, GRAPPA). The cost is noise that varies across the image. Signal that fades with distance from the coil is the surface-coil sensitivity pattern.",lab:"kspace"}},rr=[{title:"The scanner as you meet it",text:"From outside, a scanner is a white ring with a table. Two reference points are worth fixing now. The <b>z axis</b> runs along the bore, and the main field B0 points along it. The <b>isocentre</b> is the centre of the magnet; the anatomy you want is always driven there. Drag to orbit, scroll to zoom, and select any part to read about it.",cam:[[4.6,1.5,5.4],[0,-.15,.7]],cut:0,explode:0,table:0,select:"cover"},{title:"Under the covers: a vacuum flask",text:"Cut the covers away and the bulk of the machine turns out to be a <b>cryostat</b>, a steel vacuum flask built to keep its contents at 4 K in a room at 293 K. The outermost wall is the outer vacuum chamber. The gap inside it is pumped to a high vacuum so heat cannot be carried inwards by gas.",cam:[[3.7,2,2.7],[0,.15,0]],cut:100,explode:0,table:0,select:"ovc"},{title:"Stopping radiant heat",text:"Vacuum does not stop heat radiation. A gold-coloured aluminium <b>radiation shield</b> floats in the vacuum space and intercepts it. The shield is cooled to about 50 K by the <b>cold head</b> on top of the magnet, a refrigerator that runs continuously on compressed helium gas.",cam:[[2.6,2.3,2.4],[0,.45,0]],cut:100,explode:0,table:0,select:"shield"},{title:"Four kelvin: helium and the coils that make B0",text:"Inside the shield is the helium vessel, and in the liquid helium sit the <b>main coils</b>. Below about 9 K their niobium-titanium wire has no electrical resistance. Current started once keeps flowing without a power supply, so the field never switches off. Six coils are used, not one long solenoid, because their sizes and positions can be chosen to make the field uniform at the centre.",cam:[[3,1.7,2.3],[0,.25,0]],cut:130,explode:0,table:0,select:"maincoils"},{title:"Pulling the fringe field in",text:"Field lines run straight through the bore and must return outside the magnet. Two <b>shield coils</b> at larger radius carry current the opposite way and cancel most of that outside field. The dashed line on the floor is where the field has fallen to 0.5 mT (5 gauss), the traditional boundary for people with pacemakers. Line shapes here are schematic.",cam:[[7.5,5.5,9],[0,-.6,0]],cut:130,explode:0,table:0,select:"shieldcoils",overlay:{b0:!0,fringe:!0},xray:!0},{title:"Making the field uniform",text:"Imaging needs B0 uniform to about one part per million, far better than the coils alone achieve. Small steel plates are loaded into <b>shim trays</b> in the gradient coil when the magnet is installed. For each patient the scanner then fine-tunes with small currents, because the body itself distorts the field.",cam:[[2.9,1.7,2.6],[0,.05,0]],cut:150,explode:0,table:0,select:"shims",hide:["ovc","shield","hevessel","maincoils","shieldcoils"]},{title:"Gradients: frequency that depends on position",text:"Inside the warm bore sits the <b>gradient coil</b>. Its three windings each add a field along z whose strength varies linearly along one axis. Watch the arrows: they always point along z, and only their length changes with position. Protons at different positions therefore precess at different frequencies. Switch between the x, y and z windings with the buttons above the model.",cam:[[2.7,1.5,2.5],[0,0,0]],cut:150,explode:0,table:0,select:"gradient",overlay:{grad:"z"},hide:["ovc","shield","hevessel","maincoils","shieldcoils"]},{title:"RF transmit: tipping the magnetization",text:"The innermost coil is the <b>birdcage body coil</b>. Currents in its rungs follow a sine pattern that travels round the cylinder at the Larmor frequency, making a small field B1 that rotates in the transverse plane. Because B1 turns in step with the precessing spins, it steadily tips the magnetization away from z.",cam:[[2.2,1.2,2.2],[0,0,0]],cut:150,explode:0,table:0,select:"bodycoil",overlay:{b1:!0},hide:["ovc","shield","hevessel","maincoils","shieldcoils","gradient","shims"]},{title:"RF receive: listening close to the tissue",text:"The table carries the patient to the isocentre. The tipped magnetization precesses and induces microvolt signals in the <b>receive coils</b>: the head coil around the head and the spine array in the table. Being close to the tissue is what gives them their signal-to-noise advantage over the body coil.",cam:[[2.3,1.1,2.5],[0,-.05,.2]],cut:150,explode:0,table:1,select:"rxcoils",hide:["ovc","shield","hevessel","maincoils","shieldcoils","gradient","shims"]},{title:"Everything, pulled apart",text:"In order from the patient outwards: bore liner, RF body coil, RF shield, gradient coil with its shim trays, then the cryostat with the main and shield coils. The bore components can be withdrawn from the service end like this, which is how a gradient coil is replaced.",cam:[[9.6,3.8,3],[0,-.2,-1.2]],cut:120,explode:1,table:0,select:null},{title:"One repetition, start to finish",text:"<b>1.</b> B0 from the main coils has already produced a net magnetization along z. <b>2.</b> The body coil transmits an RF pulse while the z gradient is on, tipping only one slice. <b>3.</b> A y-gradient pulse gives each row a different phase. <b>4.</b> While the x gradient is on, the receive coils record the echo, each column at its own frequency. <b>5.</b> That is one line of k-space. Repeat with a different phase-encoding step until k-space is full, then Fourier transform. The next chapters take each of these steps apart.",cam:[[3.2,1.3,3.4],[0,-.05,.3]],cut:150,explode:0,table:1,select:"patient"}];var Pf={id:"machine",title:"The machine",blurb:"Take the scanner apart in 3D",build(i,e){let t=E("div.stage.stage3d"),n=E("aside.notebook");i.append(t,n);let s,r=null;try{s=Cf(t,{onSelect:k=>V(k)})}catch(k){r=k}if(r)return t.append(E("p.empty",{},"This chapter needs WebGL, which this browser could not start. Open the file in a current version of Chrome, Edge or Firefox with hardware acceleration switched on. The other chapters work without it.")),n.append(E("h1",{},"The machine")),{enter(){},leave(){}};let a=Ze({label:"Cut away",min:0,max:200,step:5,value:0,unit:"\xB0",onInput:k=>s.setCut(k)}),o=Ze({label:"Pull apart",min:0,max:100,step:1,value:0,unit:"%",onInput:k=>s.setExplode(k/100)}),l=Ze({label:"Table",min:0,max:100,step:1,value:0,fmt:k=>k<3?"out":k>97?"at isocentre":k+"%",onInput:k=>s.setTable(k/100)});t.append(E("div.dock",{},a.el,o.el,l.el));let c=()=>{a.value<90&&a.set(140,!0)},h={labels:gn("Labels",!0,k=>s.setLabels(k)),xray:gn("See-through shells",!1,k=>s.setXray(k)),b0:gn("B0 field lines",!1,k=>s.setOverlay({b0:k}),j.gz),fringe:gn("5 gauss line",!1,k=>s.setOverlay({fringe:k}),j.gx),b1:gn("B1 (RF)",!1,k=>{k&&c(),s.setOverlay({b1:k})},j.rf)},d=Pt([[null,"off"],["x","Gx"],["y","Gy"],["z","Gz"]],null,k=>{k&&c(),s.setOverlay({grad:k})},"Gradient field");t.append(E("div.chips",{},h.labels.el,h.xray.el,h.b0.el,h.fringe.el,h.b1.el,E("span.chipgroup",{},E("span",{},"Gradient"),d.el)));function f(k={}){h.b0.set(!!k.b0),h.fringe.set(!!k.fringe),h.b1.set(!!k.b1),d.set(k.grad||null),s.setOverlay({b0:!!k.b0,fringe:!!k.fringe,b1:!!k.b1,grad:k.grad||null})}n.append(E("h1",{},"The machine")),n.append(E("p.lead",{},"A whole-body superconducting scanner, drawn to realistic proportions. Follow the tour from the covers inwards, or open the parts list and explore on your own."));let u=Pt([["tour","Guided tour"],["parts","All parts"]],"tour",k=>{x.hidden=k!=="tour",b.hidden=k!=="parts"},"View");n.append(u.el);let x=E("section.pane"),b=E("section.pane",{hidden:!0});n.append(x,b);let g=0,y={},M=E("span.stepno"),v=E("h2.steptitle"),m=E("p"),P=E("div.dots");rr.forEach((k,D)=>P.append(E("button",{type:"button","aria-label":`Step ${D+1}: ${k.title}`,onclick:()=>S(D)})));let _=ut("Back",()=>S(g-1)),p=ut("Next",()=>S(g+1),"primary");x.append(E("div.stephead",{},M,P),v,m,E("div.row",{},_,p));function S(k,D=!0){g=Math.max(0,Math.min(rr.length-1,k));let R=rr[g];M.textContent=`Step ${g+1} of ${rr.length}`,v.textContent=R.title,m.innerHTML=R.text,[...P.children].forEach((A,U)=>A.setAttribute("aria-current",String(U===g))),_.disabled=g===0,p.disabled=g===rr.length-1,a.set(R.cut,!0),o.set(R.explode*100,!0),l.set(R.table*100,!0),h.xray.set(!!R.xray),s.setXray(!!R.xray),f(R.overlay);for(let A of s.parts){let U=!(R.hide||[]).includes(A.id);s.setPartVisible(A.id,U),y[A.id]&&(y[A.id].checked=U)}s.select(R.select),V(R.select,!1),D&&s.flyTo(R.cam[0],R.cam[1])}let N=E("ul.partlist"),C={};for(let k of s.parts){let D=E("input",{type:"checkbox",checked:!0,"aria-label":"Show "+k.name});D.addEventListener("change",()=>s.setPartVisible(k.id,D.checked)),y[k.id]=D;let R=E("button",{type:"button",onclick:()=>{s.select(k.id),V(k.id)}},E("i",{style:{background:k.color}}),E("span",{},k.name),E("small",{},Wh[k.id].system)),A=E("li",{},R,D);C[k.id]=A,N.append(A)}b.append(E("p.hint",{},"Select a part to read about it. Untick a part to hide it."),N);let B=E("section.detail",{"aria-live":"polite"});n.append(B);function V(k,D=!0){if(Object.entries(C).forEach(([U,F])=>F.classList.toggle("on",U===k)),B.innerHTML="",!k)return;let R=s.parts.find(U=>U.id===k),A=Wh[k];B.style.setProperty("--c",R.color),B.append(E("p.sys",{},A.system),E("h2",{},R.name),E("h3",{},"What it is"),E("p",{html:A.what}),E("h3",{},"What it does"),E("p",{html:A.does}),E("h3",{},"Typical numbers"),E("dl.nums",{},...A.numbers.flatMap(([U,F])=>[E("dt",{},U),E("dd",{},F)])),E("h3",{},"Why it matters for the image"),E("p",{html:A.image})),A.lab&&B.append(ut("Open the related chapter",()=>e(A.lab),"link")),D&&u.value==="parts"&&B.scrollIntoView({block:"nearest",behavior:"smooth"})}return S(0,!1),{enter(){s.start()},leave(){s.stop()}}}};var Zl={magnet:["Magnet and bore components",'Everything in chapter 1: cryostat with main and shield coils, gradient coil, RF body coil. It is the only part of the system that is always "on": the static field cannot be switched off for the night.'],table:["Patient table and receive coils","The table brings the anatomy to the isocentre. Receive coils plug into sockets on it. Their preamplifiers sit on the coil itself, because the first amplifier in the chain decides how much noise is added."],cage:["RF shielded room (Faraday cage)","The magnet room is lined on all six sides with copper or aluminium sheet, and the door and window are part of that shield. It keeps broadcast radio, pagers and electrical noise out of a receiver that is listening for microvolt signals. A door left ajar or a wire brought through unfiltered lets interference in, seen as <b>zipper artefact</b>: a line of noise at one frequency. Attenuation is of the order of 100 dB."],panel:["Penetration (filter) panel","The single place where cables and pipes cross the RF shield. Every electrical line passes through a filter here; helium, water and gas lines pass through waveguides, tubes too narrow for radio waves to follow. Nothing is ever fed through the door."],window:["Control room window","Glass with an embedded conductive mesh, so that it is part of the RF shield while still letting the operator watch the patient."],door:["Magnet room door","An RF-sealed door with conductive finger strips all round the frame. It is also the boundary of Zone IV: nobody and nothing passes it without screening."],gradamp:["Gradient amplifiers","Three high-power audio-frequency amplifiers, one per axis. Each delivers several hundred amperes at up to about 2,000 V to its winding, in pulses shaped to within microseconds. They compensate in advance for eddy currents (pre-emphasis). Their power and the coil's inductance set the slew rate."],rfamp:["RF power amplifier","Takes the low-power shaped pulse from the synthesiser and amplifies it to kilowatts (roughly 10 to 35 kW peak) for the body coil. The system monitors forward and reflected power continuously to keep the specific absorption rate within limits."],electronics:["Sequence controller, receiver and reconstruction computer","The sequence controller is a real-time computer that plays out the pulse sequence: it tells the RF and gradient amplifiers what to do and the receiver when to listen, with timing kept to a fraction of a microsecond. The receiver digitises each coil channel. The reconstruction computer Fourier-transforms the data and applies corrections."],compressor:["Helium compressor","Circulates high-pressure helium gas through flexible lines to the cold head on the magnet, where its expansion provides the cooling. It runs continuously. This is a closed gas circuit, separate from the liquid helium inside the magnet."],chiller:["Chilled water","Removes heat from the gradient coil, the gradient and RF amplifiers and the helium compressor. Loss of chilled water stops scanning within minutes and, if prolonged, stops the cold head."],console:["Operator console","Where the protocol is chosen, slices are positioned on localiser images and images are reviewed and sent to PACS. The operator sees the patient through the window and by camera, and talks to them by intercom."],quench:["Quench pipe","A wide insulated pipe from the top of the cryostat to the outside of the building. In a quench it carries away the helium gas, of the order of a million litres from a conventional magnet, at very low temperature. If it is blocked or broken the gas enters the room, displaces oxygen and raises the pressure so that an inward-opening door cannot be opened."],fringe:["0.5 mT (5 gauss) line","The contour where the stray field has fallen to 0.5 mT, traditionally the limit for people with pacemakers and other active implants. With active shielding it lies mostly inside the magnet room. Newer editions of the IEC safety standard set the controlled-access contour at 0.9 mT (9 gauss)."],z1:["Zone I","Everywhere freely open to the public, outside the MR environment. No screening needed."],z2:["Zone II","The interface between public areas and the controlled zones: reception, waiting, changing, and where patients are screened and their history taken. Patients here are under the supervision of MR staff."],z3:["Zone III","The area where an unscreened person or ferromagnetic object could cause serious injury by entering Zone IV: the control room and usually the equipment room. Access is physically restricted (locks or badge readers) and controlled by MR personnel."],z4:["Zone IV","The magnet room itself. It lies entirely inside Zone III. Marked with a warning that the magnet is always on. Everyone and everything entering has been screened; ferromagnetic detection systems are recommended at the entrance."]},Rx=[[["console"],"The operator selects a protocol. The console turns it into a pulse sequence: a timed list of RF pulses, gradient waveforms and receive windows."],[["electronics"],"The sequence controller plays the list out in real time."],[["rfamp","panel","magnet"],"Transmit: a shaped pulse at the Larmor frequency is amplified to kilowatts and sent through the filter panel to the body coil, which tips the magnetization."],[["gradamp","panel","magnet"],"Encode: the three gradient amplifiers drive the x, y and z windings to select the slice and to move through k-space."],[["table","panel","electronics"],"Receive: the echo induces microvolt signals in the receive coils. Each element's signal is amplified at the coil, digitised and demodulated."],[["electronics","console"],"Reconstruct: the lines of k-space are Fourier-transformed, combined across coil elements, corrected for gradient non-linearity and sent to the console and to PACS."],[["compressor","chiller","magnet"],"All the while, independent of scanning: the compressor and cold head keep the magnet at 4 K, and chilled water carries heat away from the gradient coil and amplifiers."]],Cx=[["Static field",j.magnet,"<p><b>Always on.</b> Ferromagnetic objects are pulled towards the bore with a force that depends on the field multiplied by how steeply it changes with distance (for objects that are not yet magnetically saturated; once saturated, on the steepness alone), so it is greatest near the bore opening and rises suddenly as you approach. Oxygen cylinders, wheelchairs, scissors and floor polishers have all become projectiles.</p><p>Elongated objects and implants also feel a <b>torque</b> that tries to line them up with the field, even at the isocentre where the pull is zero.</p><p>Implants and devices are labelled <b>MR Safe</b>, <b>MR Conditional</b> (safe only under stated conditions of field strength, spatial gradient, SAR and so on) or <b>MR Unsafe</b>.</p>"],["Switching gradients",j.gz,"<p>Rapidly changing fields induce electric fields in the body. Above a threshold they cause <b>peripheral nerve stimulation</b>: tingling or twitching. Scanners limit dB/dt relative to the average threshold at which stimulation is first felt, which is far below the level needed for cardiac stimulation.</p><p>They also cause the <b>acoustic noise</b>, which can exceed 100 dB(A). Hearing protection is required for everyone in the room during scanning.</p>"],["Radiofrequency",j.rf,'<p>RF energy heats tissue. The scanner estimates the <b>specific absorption rate (SAR)</b> in W/kg from patient weight and transmitted power and enforces limits from IEC 60601-2-33:</p><table class="ref"><tr><th>Mode</th><th>Whole body</th><th>Head</th></tr><tr><td>Normal</td><td class="n">2 W/kg</td><td class="n">3.2 W/kg</td></tr><tr><td>First level controlled</td><td class="n">4 W/kg</td><td class="n">3.2 W/kg</td></tr></table><p>SAR rises with the square of field strength and of flip angle, so 3 T turbo spin echo is the usual culprit.</p><p><b>Burns</b> come from induced currents concentrating in a small area: loops of cable, electrodes, skin-to-skin contact (hands clasped, thighs touching), skin against the bore wall, tattoos and medication patches with metal.</p>'],["Cryogens",j.cryo,"<p>A <b>quench</b> turns the stored magnetic energy into heat and boils off the liquid helium, each litre becoming about 750 litres of gas. With a working quench pipe the gas leaves the building, but a quench is still treated as a hazard: where possible the room is cleared first, and white fog around the magnet means gas is entering the room. If gas enters the room: cold burns, asphyxiation and overpressure.</p><p>The emergency quench button removes the field, though not instantly. It is for two situations: a person pinned to the magnet or otherwise in immediate danger from the field, and a fire in the magnet room where firefighters must enter with ferromagnetic equipment. It is never used for cardiac arrest. A quench can be partial and a considerable field can remain, so nobody enters with ferromagnetic equipment until designated MR staff have confirmed that the field has gone.</p>"],["Emergencies",j.gx,"<p><b>Cardiac arrest:</b> start basic life support and move the patient out of Zone IV to a pre-agreed, magnetically safe place. The arrest team and their equipment do not enter the magnet room.</p><p><b>Fire:</b> only MR-conditional extinguishers in the room while the field is on. If firefighters need to enter with their own equipment, the magnet is quenched first, and they still stay out until designated MR staff have confirmed that the field has gone. Until then MR staff keep emergency responders out of Zones III and IV.</p><p>Every person entering Zone IV is screened every time, including staff, anaesthetists, cleaners and relatives.</p>"]],Px=`
<svg viewBox="0 0 960 590" role="img" aria-label="Floor plan of an MRI suite">
  <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--line)" stroke-width="1.5"/></pattern></defs>
  <rect x="20" y="40" width="920" height="530" fill="url(#hatch)" opacity=".5"/>
  <g class="zone" data-id="z2"><rect x="40" y="420" width="880" height="110" fill="var(--zone2)" stroke="var(--ink3)"/><text x="56" y="446" class="zl">Zone II</text><text x="56" y="464" class="zs">reception, screening, changing</text></g>
  <g class="zone" data-id="z1"><text x="56" y="556" class="zl">Zone I</text><text x="118" y="556" class="zs">public areas outside the suite</text></g>
  <g class="zone" data-id="z3"><rect x="550" y="60" width="370" height="360" fill="var(--zone3)" stroke="var(--ink3)"/><text x="904" y="408" text-anchor="end" class="zl">Zone III</text><line x1="550" y1="250" x2="920" y2="250" stroke="var(--ink3)"/><text x="904" y="78" text-anchor="end" class="zs">equipment room</text><text x="904" y="270" text-anchor="end" class="zs">control room</text></g>
  <g class="zone" data-id="z4"><rect x="40" y="60" width="510" height="360" fill="var(--zone4)"/><text x="56" y="408" class="zl">Zone IV</text><text x="124" y="408" class="zs">magnet room</text></g>
  <g class="it" data-id="fringe"><ellipse cx="270" cy="240" rx="222" ry="150" fill="var(--gx)" fill-opacity=".05" stroke="var(--gx)" stroke-dasharray="7 5" stroke-width="1.5"/><text x="118" y="118" class="zs" fill="var(--gx-t,var(--gx))">0.5 mT (5 gauss)</text></g>
  <g class="it" data-id="cage"><rect x="40" y="60" width="510" height="360" fill="none" stroke="var(--magnet)" stroke-width="5"/><rect x="40" y="60" width="510" height="360" fill="none" stroke="var(--card)" stroke-width="1.2"/><text x="264" y="80" class="zs" fill="var(--magnet-t,var(--magnet))">RF shield in walls, floor and ceiling</text></g>
  <g class="it" data-id="quench"><path d="M250 174 V30" stroke="var(--cryo)" stroke-width="9" fill="none"/><text x="262" y="34" class="zs">quench pipe to outdoors</text></g>
  <g class="cables" fill="none" stroke-width="2.5">
    <path data-c="rfamp" stroke="var(--rf)" d="M715 130 V148 H420 V205 H327"/>
    <path data-c="gradamp" stroke="var(--gz)" d="M615 130 V157 H432 V218 H327"/>
    <path data-c="table" stroke="var(--rx)" d="M400 262 H444 V166 H800 V130"/>
    <path data-c="compressor" stroke="var(--cryo)" stroke-dasharray="5 3" d="M615 180 V175 H456 V190 H290 V200"/>
    <path data-c="chiller" stroke="var(--gy)" stroke-dasharray="2 3" d="M670 205 H660 M715 180 V172 H750 V130"/>
    <path data-c="console" stroke="var(--ink2)" d="M780 330 V290 H850 V130"/>
  </g>
  <g class="it" data-id="magnet"><rect x="213" y="174" width="114" height="132" rx="16" fill="var(--zone2)" stroke="var(--ink)" stroke-width="1.5"/><rect x="213" y="216" width="114" height="48" fill="var(--card)" stroke="var(--ink)"/><circle cx="270" cy="240" r="3" fill="var(--ink)"/><text x="270" y="198" text-anchor="middle" class="il">magnet</text></g>
  <g class="it" data-id="table"><rect x="327" y="222" width="150" height="36" rx="5" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><rect x="345" y="226" width="34" height="28" rx="12" fill="none" stroke="var(--rx)" stroke-width="2.5"/><text x="428" y="245" text-anchor="middle" class="il">table</text></g>
  <g class="it" data-id="panel"><rect x="541" y="140" width="18" height="44" fill="var(--ink)"/><text x="534" y="134" text-anchor="end" class="il">filter panel</text></g>
  <g class="it" data-id="window"><rect x="545" y="296" width="10" height="64" fill="var(--cryo)" fill-opacity=".45" stroke="var(--ink)"/><text x="538" y="332" text-anchor="end" class="il">window</text></g>
  <g class="it" data-id="door"><rect x="545" y="372" width="10" height="40" fill="var(--card)" stroke="var(--ink)"/><path d="M550 412 A40 40 0 0 1 510 372" fill="none" stroke="var(--ink)" stroke-dasharray="3 3"/><text x="505" y="398" text-anchor="end" class="il">door</text></g>
  <g class="it" data-id="gradamp"><rect x="570" y="84" width="90" height="46" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><text x="615" y="104" text-anchor="middle" class="il">gradient</text><text x="615" y="119" text-anchor="middle" class="il">amplifiers</text></g>
  <g class="it" data-id="rfamp"><rect x="670" y="84" width="90" height="46" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><text x="715" y="104" text-anchor="middle" class="il">RF</text><text x="715" y="119" text-anchor="middle" class="il">amplifier</text></g>
  <g class="it" data-id="electronics"><rect x="770" y="84" width="134" height="46" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><text x="837" y="104" text-anchor="middle" class="il">controller, receiver,</text><text x="837" y="119" text-anchor="middle" class="il">reconstruction</text></g>
  <g class="it" data-id="compressor"><rect x="570" y="180" width="90" height="50" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><text x="615" y="202" text-anchor="middle" class="il">helium</text><text x="615" y="217" text-anchor="middle" class="il">compressor</text></g>
  <g class="it" data-id="chiller"><rect x="670" y="180" width="90" height="50" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><text x="715" y="202" text-anchor="middle" class="il">chilled</text><text x="715" y="217" text-anchor="middle" class="il">water</text></g>
  <g class="it" data-id="console"><rect x="700" y="330" width="160" height="46" rx="4" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><text x="780" y="358" text-anchor="middle" class="il">operator console</text></g>
  <path d="M770 420 h44" stroke="var(--zone3)" stroke-width="5"/><path d="M770 420 A44 44 0 0 1 814 464" fill="none" stroke="var(--ink3)" stroke-dasharray="3 3"/>
  <text x="826" y="446" class="zs">locked door</text>
  <g><line x1="56" y1="512" x2="116" y2="512" stroke="var(--ink)" stroke-width="2"/><text x="124" y="516" class="zs">1 metre</text></g>
</svg>`,If={id:"suite",title:"The suite",blurb:"Behind the wall: signal chain and safety",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n=E("div.fig.plan",{html:`<h2>MRI suite, plan view<small>select anything on the plan</small></h2>${Px}`});e.append(n);let s=n.querySelector("svg"),r=E("section.detail"),a=h=>{s.querySelectorAll(".it,.zone").forEach(d=>d.classList.toggle("hl",h.includes(d.dataset.id))),s.querySelectorAll(".cables path").forEach(d=>d.classList.toggle("hl",h.includes(d.dataset.c)))};function o(h){a([h]);let[d,f]=Zl[h];r.innerHTML=`<h2>${d}</h2><p>${f}</p>`,r.style.setProperty("--c",j.ink)}s.querySelectorAll(".it,.zone").forEach(h=>{h.setAttribute("tabindex","0"),h.setAttribute("role","button"),h.setAttribute("aria-label",Zl[h.dataset.id][0]),h.addEventListener("click",d=>{d.stopPropagation(),o(h.dataset.id)}),h.addEventListener("keydown",d=>{(d.key==="Enter"||d.key===" ")&&(d.preventDefault(),o(h.dataset.id))})}),t.append(E("h1",{},"The suite")),t.append(E("p.lead",{},"Most of an MRI system is not in the magnet room. The amplifiers, computers and cooling plant sit behind the wall, and the building itself is part of the machine: it keeps radio noise out and people safe."));let l={chain:E("div"),zones:E("div"),haz:E("div")};t.append(E("div.row",{},Pt([["chain","Signal chain"],["zones","Zones"],["haz","Hazards"]],"chain",h=>{Object.entries(l).forEach(([d,f])=>f.hidden=d!==h),a(h==="zones"?["z1","z2","z3","z4"]:[])},"Topic").el),r,l.chain,l.zones,l.haz),l.zones.hidden=l.haz.hidden=!0;let c=E("ol.chain");return Rx.forEach(([h,d])=>{let f=E("li",{tabindex:0,html:d}),u=()=>{a(h),[...c.children].forEach(x=>x.classList.toggle("on",x===f))};f.addEventListener("mouseenter",u),f.addEventListener("focus",u),f.addEventListener("click",u),c.append(f)}),l.chain.append(E("h2",{style:{marginTop:"18px"}},"One repetition through the system"),E("p.hint",{},"Point at a step to light up the parts involved."),c,E("p",{html:'Cable colours on the plan: <b style="color:var(--rf-t,var(--rf))">RF transmit</b>, <b style="color:var(--gz)">gradient drive</b>, <b style="color:var(--rx)">received signal</b>, <b style="color:var(--cryo-t,var(--cryo))">helium gas</b>, <b style="color:var(--gy-t,var(--gy))">chilled water</b>.'})),l.zones.append(E("h2",{style:{marginTop:"18px"}},"The four zones"),E("p",{},"The American College of Radiology divides an MR site into four zones of increasing restriction. The idea is that nobody can reach the magnet without passing a screened, supervised checkpoint."),...["z1","z2","z3","z4","fringe"].map(h=>E("button.zonebtn",{type:"button",onclick:()=>o(h)},E("b",{},Zl[h][0]),E("span",{html:Zl[h][1]})))),Cx.forEach(([h,d,f])=>{let u=E("details.haz",{},E("summary",{},h),E("div",{html:f}));u.style.setProperty("--c",d),l.haz.append(u)}),l.haz.firstChild.open=!0,l.haz.prepend(E("h2",{style:{marginTop:"18px"}},"Where the risks come from")),{enter(){},leave(){}}}};var pn=[{id:"air",name:"Air",pd:0,t1:{1.5:1,3:1},t2:{1.5:1,3:1},t2s:{1.5:1,3:1},adc:0},{id:"fat",name:"Fat",color:j.rf,pd:.9,t1:{1.5:260,3:370},t2:{1.5:60,3:68},t2s:{1.5:40,3:30},adc:.05},{id:"bone",name:"Cortical bone",pd:.02,t1:{1.5:300,3:350},t2:{1.5:.5,3:.5},t2s:{1.5:.4,3:.4},adc:0},{id:"csf",name:"CSF",color:j.cryo,pd:1,t1:{1.5:4300,3:4300},t2:{1.5:2e3,3:2e3},t2s:{1.5:800,3:600},adc:3},{id:"gm",name:"Grey matter",color:j.ink3,pd:.8,t1:{1.5:1e3,3:1300},t2:{1.5:100,3:95},t2s:{1.5:84,3:66},adc:.85},{id:"wm",name:"White matter",color:j.ink,pd:.7,t1:{1.5:680,3:890},t2:{1.5:80,3:75},t2s:{1.5:66,3:53},adc:.75},{id:"les",name:"Oedematous lesion",color:j.gx,pd:.92,t1:{1.5:1500,3:2e3},t2:{1.5:180,3:170},t2s:{1.5:110,3:85},adc:1.3}],$l=pn.length,ct=Object.fromEntries(pn.map((i,e)=>[i.id,e]));function Ix(i,e){let t=(l,c)=>Math.hypot(i/l,e/c),n=(l,c,h,d,f)=>{let u=i-l,x=e-c,b=Math.cos(f),g=Math.sin(f),y=u*b+x*g,M=-u*g+x*b;return(y/h)**2+(M/d)**2<1};if(t(.8,.95)>1)return ct.air;if(t(.755,.905)>1)return ct.fat;if(t(.705,.855)>1)return ct.bone;let s=t(.675,.825);if(s>1)return ct.csf;let r=Math.atan2(e,i),a=Math.pow(Math.max(0,Math.sin(r*13+Math.sin(r*3)*1.4)),14);if(s>.985-.13*a||Math.abs(i)<.011&&(e>.3||e<-.36))return ct.csf;for(let l of[-1,1])if(n(l*.085,.17,.034,.13,l*-.28)||n(l*.175,-.23,.045,.115,l*.45))return ct.csf;if(n(0,-.04,.012,.07,0))return ct.csf;if(n(.335,-.27,.06,.05,.3)||n(-.3,.33,.032,.03,0))return ct.les;for(let l of[-1,1])if(n(l*.145,.19,.036,.085,l*-.28)||n(l*.275,.05,.055,.15,l*-.2)||n(l*.105,-.1,.065,.095,l*.25))return ct.gm;let o=.035*Math.sin(r*13+Math.sin(r*3)*1.4)+.018*Math.sin(r*31+1);return s>.8+o-.11*a||Math.abs(i)<.04&&(e>.3||e<-.36)?ct.gm:ct.wm}var qh=new Map;function Lx(i,e=3){let t=i+":"+e;if(qh.has(t))return qh.get(t);let n=new Float32Array(i*i*$l),s=1/(e*e);for(let r=0;r<i;r++)for(let a=0;a<i;a++){let o=(r*i+a)*$l;for(let l=0;l<e;l++)for(let c=0;c<e;c++){let h=(a+(c+.5)/e)/i*2-1,d=1-(r+(l+.5)/e)/i*2;n[o+Ix(h,d)]+=s}}return qh.set(t,n),n}function Jl(i,e,t=3){let n=Lx(i,t),s=new Float32Array(i*i);for(let r=0,a=0;r<i*i;r++,a+=$l){let o=0;for(let l=1;l<$l;l++)o+=n[a+l]*e[l];s[r]=o}return s}function wa(i,e,t,n,s=1){i.width!==t&&(i.width=t,i.height=t);let r=i.getContext("2d"),a=r.createImageData(t,t),o=a.data,l=255/(n||1);for(let c=0,h=0;c<t*t;c++,h+=4){let d=e[c]*l;s!==1&&(d=255*Math.pow(Math.max(0,d/255),s)),d=d<0?0:d>255?255:d,o[h]=o[h+1]=o[h+2]=d,o[h+3]=255}r.putImageData(a,0,0)}function ar(i,e,t,n){let s=e.t1[t],r=e.t2[t],a=e.t2s[t];if(e.pd===0)return 0;if(i==="se")return e.pd*(1-Math.exp(-n.TR/s))*Math.exp(-n.TE/r);if(i==="ir")return e.pd*Math.abs(1-2*Math.exp(-n.TI/s)+Math.exp(-n.TR/s))*Math.exp(-n.TE/r);let o=n.flip*Math.PI/180,l=Math.exp(-n.TR/s);return e.pd*Math.sin(o)*(1-l)/(1-Math.cos(o)*l)*Math.exp(-n.TE/a)}var an=(i,e,t)=>new H(i,t,-e);function Xh(i,e=j.ink){let t=document.createElement("canvas");t.width=256,t.height=96;let n=t.getContext("2d");n.font='italic 54px "Cambria Math",Cambria,"Times New Roman",serif',n.fillStyle=e,n.textAlign="center",n.textBaseline="middle",n.fillText(i,128,50);let s=new xi(t);s.colorSpace=Bt;let r=new ls(new Bi({map:s,depthTest:!1,transparent:!0}));return r.scale.set(.5,.19,1),r.renderOrder=10,r}function Kl(i,e=.022){let t=new xn({color:i,roughness:.45}),n=new Rt,s=new Ue(new Nn(e,e,1,16),t),r=new Ue(new bi(e*2.7,e*6.5,20),t);n.add(s,r);let a=new H(0,1,0),o=new H;return n.setVec=l=>{let c=l.length();if(n.visible=c>.012,!n.visible)return;let h=Math.min(e*6.5,c*.5);s.scale.y=Math.max(1e-4,c-h),s.position.y=(c-h)/2,r.scale.setScalar(h/(e*6.5)),r.position.y=c-h/2,n.quaternion.setFromUnitVectors(a,o.copy(l).normalize())},n}var Lf={id:"spins",title:"Spins and resonance",blurb:"Precession, RF pulses, T1 and T2",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n=E("div.viewport3d");e.append(n);let s=E("div.vp-note");n.append(s);let r=E("canvas",{style:{height:"230px"}});e.append(E("div.fig",{},E("h2",{},"Magnetization after the pulse",E("small",{},"in units of M0")),r,E("div.legend",{},E("span",{style:{"--c":j.cryo}},E("i"),"Mz (longitudinal)"),E("span",{style:{"--c":j.rx}},E("i"),"|Mxy| (transverse)"),E("span",{style:{"--c":j.ink3}},E("i"),"signal in the receive coil"),E("span",{style:{"--c":j.rf}},E("i"),"RF pulse"))));let a;try{a=new $i({antialias:!0,alpha:!0})}catch{n.append(E("p.empty",{},"The 3D view needs WebGL. The plot below still works."))}let o=new Wn,l=new Ft(32,1,.1,50);l.position.set(3.3,1.9,3.6);let c,h=Kl(j.ink,.03),d=Kl(j.rf,.016),f=Kl(j.cryo,.012),u=Kl(j.rx,.012),x=500,b=new Float32Array(x*3),g=0,y=new dn(new lt,new sn({color:j.ink,transparent:!0,opacity:.45}));y.geometry.setAttribute("position",new yn(b,3)),y.frustumCulled=!1;let M=new Rt,v=new Ue(new ni(.34,.016,8,48),new xn({color:j.rx,roughness:.4,emissive:j.rx,emissiveIntensity:0}));if(a){a.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),n.prepend(a.domElement),c=new Ji(l,a.domElement),c.enablePan=!1,c.enableDamping=!0,c.minDistance=2.5,c.maxDistance=9,c.target.set(0,.1,0),o.add(new Si(16777215,10465468,2.2));let ee=new wi(16777215,1.5);ee.position.set(2,4,3),o.add(ee);let le=new sn({color:j.guide}),Ee=new sn({color:j.guide2}),Fe=(Ye,et)=>{let pt=[];for(let wt=0;wt<=96;wt++){let Gt=wt/96*mt;pt.push(new H(Ye*Math.cos(Gt),0,Ye*Math.sin(Gt)))}return new dn(new lt().setFromPoints(pt),et)};o.add(Fe(1,le));let Se=Fe(1,Ee);Se.rotation.x=Math.PI/2,o.add(Se);let ze=Fe(1,Ee);ze.rotation.z=Math.PI/2,o.add(ze);let ke=new Ue(new zi(1,64),new Dn({color:j.rx,transparent:!0,opacity:.05,side:fn,depthWrite:!1}));ke.rotation.x=-Math.PI/2,o.add(ke);let Oe=(Ye,et)=>new dn(new lt().setFromPoints([Ye,et]),new sn({color:j.ink3}));o.add(Oe(an(0,0,-1.15),an(0,0,1.3))),M.add(Oe(an(-1.2,0,0),an(1.3,0,0)),Oe(an(0,-1.2,0),an(0,1.3,0)));let Qe=Xh("x\u2032"),at=Xh("y\u2032");Qe.position.copy(an(1.45,0,0)),at.position.copy(an(0,1.45,0)),M.add(Qe,at);let xt=Xh("z, B\u2080");xt.position.copy(an(0,0,1.45)),o.add(xt),o.add(M,h,d,f,u,y),v.position.copy(an(1.55,0,0)),v.rotation.y=Math.PI/2,o.add(v),new ResizeObserver(()=>{let Ye=n.clientWidth,et=n.clientHeight;Ye&&(a.setSize(Ye,et,!1),l.aspect=Ye/et,l.updateProjectionMatrix())}).observe(n)}let m={B:1.5,tissue:pn[5],m:[0,0,1],t:0,df:0,speed:200,frame:"rot",flip:90,pulse:null,labPhase:0,repeat:!1,TR:500,nextPulse:0,hist:[],pulses:[]},P=.9;function _(){m.m=[0,0,1],m.t=0,m.pulse=null,m.hist=[],m.pulses=[],m.nextPulse=0,g=0,S(),V.redraw(),D()}function p(ee){m.pulse||(m.pulse={left:ee*Math.PI/180,rate:ee*Math.PI/180/.45},m.pulses.push(m.t))}function S(){let[ee,le,Ee]=m.m,Fe=m.frame==="lab"?m.labPhase:0;m.hist.push([m.t,Ee,Math.hypot(ee,le),ee*Math.cos(Fe)+le*Math.sin(Fe)]),m.hist.length>6e3&&m.hist.splice(0,2)}function N(ee){if(m.labPhase+=mt*P*ee,m.pulse){let le=Math.min(m.pulse.left,m.pulse.rate*ee);m.pulse.left-=le;let[,Ee,Fe]=m.m,Se=Math.cos(le),ze=Math.sin(le);m.m[1]=Ee*Se+Fe*ze,m.m[2]=-Ee*ze+Fe*Se,m.pulse.left<=1e-9&&(m.pulse=null)}else if(m.pulses.length||m.repeat){let le=ee*m.speed,Ee=m.tissue.t1[m.B],Fe=m.tissue.t2[m.B];for(;le>1e-9;){let Se=Math.min(le,Math.max(.25,Fe/60));m.repeat&&m.t+Se>=m.nextPulse&&(Se=Math.max(0,m.nextPulse-m.t));let ze=mt*m.df*Se/1e3,ke=Math.cos(ze),Oe=Math.sin(ze),Qe=Math.exp(-Se/Fe),at=Math.exp(-Se/Ee),[xt,Ye,et]=m.m;if(m.m=[(xt*ke+Ye*Oe)*Qe,(-xt*Oe+Ye*ke)*Qe,1+(et-1)*at],m.t+=Se,le-=Se,S(),m.repeat&&m.t>=m.nextPulse-1e-9){m.nextPulse=m.t+m.TR,m.m[0]=0,m.m[1]=0,p(m.flip);break}}}}let C=new H;function B(){let ee=m.frame==="lab"?-m.labPhase:0,le=Math.cos(ee),Ee=Math.sin(ee),[Fe,Se,ze]=m.m,ke=Fe*le-Se*Ee,Oe=Fe*Ee+Se*le;h.setVec(C.copy(an(ke,Oe,ze))),f.setVec(C.copy(an(0,0,ze))),f.position.copy(an(ke,Oe,0)),u.setVec(C.copy(an(ke,Oe,0))),M.rotation.y=ee,d.visible=!!m.pulse,m.pulse&&d.setVec(C.copy(an(.55*le,.55*Ee,0))),v.material.emissiveIntensity=Math.min(1,Math.abs(ke)*.9);let Qe=an(ke,Oe,ze);g<x?(b.set([Qe.x,Qe.y,Qe.z],g*3),g++):(b.copyWithin(0,3),b.set([Qe.x,Qe.y,Qe.z],(x-1)*3)),y.geometry.attributes.position.needsUpdate=!0,y.geometry.setDrawRange(0,g),s.textContent=m.frame==="lab"?"Laboratory frame. Precession is drawn about 10\u2078 times slower than it really is.":"Rotating frame: the axes turn at the Larmor frequency, so on-resonance spins stand still.",a&&(c.update(),a.render(o,l))}let V=Kt(r,(ee,le,Ee)=>{ee.clearRect(0,0,le,Ee);let Fe=Math.max(m.hist.length?m.hist[m.hist.length-1][0]:0,4*m.tissue.t2[m.B],300),Se=[50,100,200,500,1e3,2e3,5e3,1e4,2e4].find(et=>Fe/et<=8)||5e4,ze=[];for(let et=0;et<=Fe;et+=Se)ze.push(et);let ke={x:40,y:14,w:le-54,h:Ee-52},{X:Oe,Y:Qe}=jt(ee,ke,{xmin:0,xmax:Fe,ymin:-1,ymax:1,xticks:ze,yticks:[-1,-.5,0,.5,1],xlabel:"time after first pulse (ms)"});ee.save(),ee.beginPath(),ee.rect(ke.x,ke.y-2,ke.w,ke.h+4),ee.clip();for(let et of m.pulses)ee.strokeStyle=j.rf,ee.lineWidth=2,ee.beginPath(),ee.moveTo(Oe(et),ke.y),ee.lineTo(Oe(et),ke.y+ke.h),ee.stroke();let at=m.hist.length,xt=Math.max(1,Math.floor(at/1400)),Ye=et=>{let pt=[];for(let wt=0;wt<at;wt+=xt)pt.push([Oe(m.hist[wt][0]),Qe(m.hist[wt][et])]);return at&&pt.push([Oe(m.hist[at-1][0]),Qe(m.hist[at-1][et])]),pt};Dt(ee,Ye(3),j.ink3,1),Dt(ee,Ye(1),j.cryo,2.2),Dt(ee,Ye(2),j.rx,2.2),ee.restore()});t.append(E("h1",{},"Spins and resonance")),t.append(E("p.lead",{},"The arrow is the net magnetization M of one voxel. Tip it with an RF pulse, then watch it precess, lose its transverse part (T2) and regrow along z (T1). Every number comes from the Bloch equations."));let k=E("div.readouts"),D=()=>{let ee=La*m.B,le=Math.tanh(662607e-39*ee*1e6/(2*1380649e-29*310))*1e6,[Ee,Fe,Se]=m.m;k.innerHTML=`<div><small>Larmor frequency</small><b>${je(ee,1)} <span>MHz</span></b></div><div><small>Spin surplus</small><b>${je(le,1)} <span>per million</span></b></div><div><small>T1 / T2</small><b>${m.tissue.t1[m.B]} / ${m.tissue.t2[m.B]} <span>ms</span></b></div><div><small>Mz</small><b>${je(Se,2)}</b></div><div><small>|Mxy|</small><b>${je(Math.hypot(Ee,Fe),2)}</b></div><div><small>Time</small><b>${je(m.t,0)} <span>ms</span></b></div>`},R=Pt([[1.5,"1.5 T"],[3,"3 T"]],1.5,ee=>{m.B=ee,_()},"Field strength"),A=E("select",{"aria-label":"Tissue",onchange:ee=>{m.tissue=pn.find(le=>le.id===ee.target.value),_()}},...pn.filter(ee=>ee.color).map(ee=>E("option",{value:ee.id,selected:ee.id==="wm"},ee.name)));t.append(E("div.row",{},R.el,A));let U=Ze({label:"Flip angle",min:5,max:180,step:5,value:90,unit:"\xB0",color:j.rf,onInput:ee=>m.flip=ee});t.append(U.el),t.append(E("div.row",{},ut("Apply RF pulse",()=>{p(m.flip)},"primary"),ut("180\xB0 pulse",()=>p(180)),ut("Back to equilibrium",_)));let F=Ze({label:"Repetition time TR",min:20,max:3e3,step:10,value:500,unit:"ms",onInput:ee=>m.TR=ee}),G=gn("Repeat the pulse every TR",!1,ee=>{m.repeat=ee,ee&&(m.nextPulse=m.t)},j.rf);t.append(E("div.row",{},G.el),F.el),t.append(E("div.row",{},Pt([["rot","Rotating frame"],["lab","Laboratory frame"]],"rot",ee=>{m.frame=ee,g=0},"Frame of reference").el));let X=Ze({label:"Off-resonance",min:-20,max:20,step:1,value:0,unit:"Hz",onInput:ee=>m.df=ee}),Y=Ze({label:"One second on screen shows",min:0,max:5,step:1,value:3,fmt:ee=>[10,25,50,200,500,1500][ee],unit:"ms",onInput:ee=>m.speed=[10,25,50,200,500,1500][ee]});t.append(X.el,Y.el,k),t.append(Qt(["Apply a 90\xB0 pulse to white matter. Which disappears faster, the transverse part or the gap in Mz? That inequality, T2 shorter than T1, holds in every tissue.","Switch to CSF and repeat. Before you press: will the signal last longer or shorter than in white matter?","Apply 180\xB0, then watch Mz pass through zero. Read off the time: it should be T1 x ln 2. A 90\xB0 pulse at that instant finds nothing to tip. That is how STIR nulls fat and FLAIR nulls CSF.",'Turn on "Repeat the pulse every TR" with TR 500 ms. Mz no longer has time to recover fully. Shorten TR and watch the steady-state Mz fall: this is T1 weighting. In repeat mode any transverse magnetization left over is spoiled just before each pulse, as in a spoiled gradient echo.',"With repeat on and TR 20 ms, lower the flip angle from 90\xB0 to 15\xB0. The signal after each pulse goes up, not down. The best angle is the Ernst angle, cos \u03B1 = exp(-TR/T1).","Set off-resonance to 10 Hz in the rotating frame. The vector now drifts round: that drift is all that distinguishes one position from another once a gradient is on."])),t.append(en("The physics",`
      <p>A proton has spin and a magnetic moment. In a field B0 the moments precess about the field at the <b>Larmor frequency</b>:</p>`),Wt('\u03C9<sub>0</sub> = \u03B3 B<sub>0</sub> &nbsp;&nbsp;<span class="u">so</span>&nbsp;&nbsp; f<sub>0</sub> = 42.58 <span class="u">MHz/T</span> \xD7 B<sub>0</sub>',j.cryo),E("div",{html:`<p>Slightly more spins point with the field than against it. The surplus is tiny, but it gives a net magnetization M0 along z, proportional to B0 and to proton density. M0 along z induces no signal because it does not change with time.</p>
      <p>An RF field B1 rotating at the Larmor frequency looks stationary to the spins. In the rotating frame M simply turns about B1:</p>`}),Wt("\u03B1 = \u03B3 B<sub>1</sub> \u03C4",j.rf),E("div",{html:"<p>After the pulse the transverse part Mxy precesses and induces a voltage in the receive coil: the <b>free induction decay</b>. Two independent processes then return M to equilibrium:</p>"}),Wt("M<sub>z</sub>(t) = M<sub>0</sub> \u2212 (M<sub>0</sub> \u2212 M<sub>z</sub>(0)) e<sup>\u2212t/T1</sup>",j.cryo),Wt("M<sub>xy</sub>(t) = M<sub>xy</sub>(0) e<sup>\u2212t/T2</sup>",j.rx),E("div",{html:`<p><b>T1</b> (spin-lattice) is energy leaving the spins for the surrounding molecules; it lengthens with field strength. <b>T2</b> (spin-spin) is loss of phase coherence between neighbouring spins; it changes little with field. T2 can never exceed T1 in tissue.</p>
      <p class="hint">T1 of brain tissue and CSF follows the in vivo measurements of Rooney et al. 2007. T2 and fat values are rounded teaching values; published figures vary with method.</p>`}));let Q=0,se=0,Z=!1,oe=0,ce=ee=>{if(!Z)return;let le=Math.min(.05,(ee-se)/1e3||0);se=ee,N(le),B(),oe+=le,oe>.08&&(oe=0,V.redraw(),D()),Q=requestAnimationFrame(ce)};return _(),{enter(){Z=!0,se=performance.now(),Q=requestAnimationFrame(ce)},leave(){Z=!1,cancelAnimationFrame(Q)}}}};var Ta=41,Df={id:"echo",title:"Echoes",blurb:"Dephasing, T2 and T2*, spin echo",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n={TE:80,T2:90,T2p:20,refocus:!0,echoes:2,t:0,play:!0},s=Array.from({length:Ta},(m,P)=>Math.tan(Math.PI*((P+.5)/Ta-.5))),r=()=>n.TE*(n.echoes+.45),a=()=>n.refocus?Array.from({length:n.echoes},(m,P)=>n.TE*(P+.5)):[],o=m=>{let P=0,_=0;for(let p of a()){if(p>m)break;P=-(P+(p-_)),_=p}return P+(m-_)},l=m=>Math.exp(-m/n.T2)*Math.exp(-Math.abs(o(m))/n.T2p),c=E("canvas",{style:{height:"340px"}}),h=E("canvas",{style:{height:"250px"}});e.append(E("div.figrow",{},E("div.fig",{},E("h2",{},"Transverse plane, rotating frame",E("small",{},"looking down B0")),c,E("div.legend",{},E("span",{style:{"--c":j.gx}},E("i"),"spins in slightly higher field"),E("span",{style:{"--c":j.gz}},E("i"),"slightly lower field"),E("span",{style:{"--c":j.ink}},E("i"),"net Mxy"))),E("div.fig",{},E("h2",{},"Signal",E("small",{},"fraction of the signal straight after the 90\xB0 pulse")),h,E("div.legend",{},E("span",{style:{"--c":j.rx}},E("i"),"measured signal"),E("span",{style:{"--c":j.cryo}},E("i"),"T2 decay"),E("span",{style:{"--c":j.ink3}},E("i"),"T2* decay"),E("span",{style:{"--c":j.rf}},E("i"),"RF pulses")))));let d=Kt(c,(m,P,_)=>{m.clearRect(0,0,P,_);let p=P/2,S=_/2,N=Math.min(P,_)/2-16,C=o(n.t),B=Math.exp(-n.t/n.T2);m.strokeStyle=j.line,m.lineWidth=1,m.beginPath(),m.arc(p,S,N,0,mt),m.stroke(),m.beginPath(),m.arc(p,S,N*B,0,mt),m.setLineDash([3,4]),m.stroke(),m.setLineDash([]),m.beginPath(),m.moveTo(p-N,S),m.lineTo(p+N,S),m.moveTo(p,S-N),m.lineTo(p,S+N),m.stroke(),(a().some(R=>Math.abs(n.t-R)<n.TE*.03)||n.t<n.TE*.03)&&(m.strokeStyle=j.rf,m.lineWidth=4,m.beginPath(),m.arc(p,S,N+6,0,mt),m.stroke());let k=0,D=0;s.forEach((R,A)=>{let U=R*C/n.T2p,F=A/(Ta-1),G=Math.sin(U),X=-Math.cos(U);k+=G,D+=X;let Y=F<.5?f(j.gz,j.mid,F*2):f(j.mid,j.gx,(F-.5)*2);m.globalAlpha=.75,ur(m,p,S,p+G*N*B,S+X*N*B,Y,1.4,6),m.globalAlpha=1}),ur(m,p,S,p+k/Ta*N*B,S+D/Ta*N*B,j.ink,4,12),m.fillStyle=j.ink2,m.font=Sn(12),m.textAlign="left",m.fillText(`t = ${je(n.t,0)} ms`,6,14),m.fillText("dashed circle: T2 limit",6,_-6)});function f(m,P,_){let p=C=>[1,3,5].map(B=>parseInt(C.slice(B,B+2),16)),S=p(m),N=p(P);return`rgb(${S.map((C,B)=>Math.round(lu(C,N[B],_))).join(",")})`}let u=Kt(h,(m,P,_)=>{m.clearRect(0,0,P,_);let p=r(),S=[20,50,100,200].find(A=>p/A<=8)||500,N=[];for(let A=0;A<=p;A+=S)N.push(A);let C={x:36,y:20,w:P-50,h:_-60},{X:B,Y:V}=jt(m,C,{xmin:0,xmax:p,ymin:0,ymax:1,xticks:N,yticks:[0,.25,.5,.75,1],xlabel:"time (ms)"}),k=A=>{let U=[];for(let F=0;F<=400;F++){let G=p*F/400;U.push([B(G),V(A(G))])}return U},D=1/(1/n.T2+1/n.T2p);Dt(m,k(A=>Math.exp(-A/D)),j.ink3,1.5,[4,4]),Dt(m,k(A=>Math.exp(-A/n.T2)),j.cryo,1.5,[4,4]),Dt(m,k(l),j.rx,2.4),m.font=Sn(11.5),m.textAlign="center";let R=(A,U)=>{m.strokeStyle=j.rf,m.lineWidth=2,m.beginPath(),m.moveTo(B(A),C.y-4),m.lineTo(B(A),C.y+C.h),m.stroke(),m.fillStyle=ci(j.rf),m.fillText(U,Math.max(14,B(A)),C.y-8)};if(R(0,"90\xB0"),a().forEach(A=>R(A,"180\xB0")),n.refocus)for(let A=1;A<=n.echoes;A++){let U=n.TE*A;m.fillStyle=j.rx,m.beginPath(),m.arc(B(U),V(l(U)),4,0,mt),m.fill(),m.fillStyle=j.ink2,m.fillText(A===1?"echo at TE":"echo "+A,B(U),V(l(U))-9)}m.strokeStyle=j.ink,m.lineWidth=1,m.beginPath(),m.moveTo(B(n.t),C.y),m.lineTo(B(n.t),C.y+C.h),m.stroke()}),x=()=>{d.redraw(),u.redraw(),g()},b=E("div.readouts"),g=()=>{let m=1/(1/n.T2+1/n.T2p);b.innerHTML=`<div><small>T2*</small><b>${je(m,1)} <span>ms</span></b></div><div><small>Spin echo at TE</small><b>${je(100*Math.exp(-n.TE/n.T2),0)} <span>%</span></b></div><div><small>No refocusing, at TE</small><b>${je(100*Math.exp(-n.TE/m),0)} <span>%</span></b></div>`,y.range(0,Math.round(r())),y.set(Math.round(n.t))};t.append(E("h1",{},"Echoes")),t.append(E("p.lead",{},"After a 90\xB0 pulse every spin in the voxel starts in phase. They do not stay that way. This lab separates the two reasons, and shows why a 180\xB0 pulse undoes one of them and not the other."));let y=Ze({label:"Time",min:0,max:200,step:1,value:0,unit:"ms",onInput:m=>{n.t=m,n.play=!1,M.textContent="Play",d.redraw(),u.redraw()}}),M=ut("Pause",()=>{n.play=!n.play,n.play&&n.t>=r()-1&&(n.t=0),M.textContent=n.play?"Pause":"Play"},"primary");t.append(E("div.row",{},M,gn("180\xB0 refocusing pulse",!0,m=>{n.refocus=m,x()},j.rf).el),y.el),t.append(Ze({label:"Echo time TE",min:20,max:200,step:5,value:n.TE,unit:"ms",onInput:m=>{n.TE=m,n.t=Math.min(n.t,r()),x()}}).el),t.append(Ze({label:"Tissue T2",min:30,max:300,step:5,value:n.T2,unit:"ms",color:j.cryo,onInput:m=>{n.T2=m,x()}}).el),t.append(Ze({label:"Field inhomogeneity, as T2\u2032",min:4,max:100,step:1,value:n.T2p,unit:"ms",onInput:m=>{n.T2p=m,x()}}).el),t.append(Ze({label:"Number of echoes",min:1,max:4,step:1,value:n.echoes,onInput:m=>{n.echoes=m,n.t=Math.min(n.t,r()),x()}}).el),t.append(b),t.append(Qt(["Pause just before the 180\xB0 pulse and look at the fan. Red spins are ahead, blue behind. Step across the pulse: the fan is mirrored, so the fast spins are now behind and catch up at exactly TE.","Switch the refocusing pulse off. The signal now follows the grey T2* curve and never returns. This is the decay a gradient echo samples: it keeps the sensitivity to field inhomogeneity, which is why gradient echo shows blood products and calcium.","Make the field much less uniform (T2\u2032 = 5 ms). The echoes get narrower, but their peaks still sit on the blue T2 curve. A spin echo is immune to static inhomogeneity.","Set four echoes. The peaks trace out the T2 decay curve. Fitting that curve pixel by pixel is how a T2 map is made, and using every echo to fill a different k-space line is fast (turbo) spin echo."])),t.append(en("The physics",`<p>Two things pull the spins out of phase.</p>
      <p><b>Random, microscopic field fluctuations</b> from neighbouring molecules. These are different from moment to moment, cannot be undone, and give the tissue its true <b>T2</b>.</p>
      <p><b>Fixed field differences</b> across the voxel: imperfect shim, tissue-air interfaces, iron, deoxyhaemoglobin. A spin in a slightly higher field is always fast. This extra dephasing has time constant T2\u2032, and together they give <b>T2*</b>:</p>`),Wt("1/T2* = 1/T2 + 1/T2\u2032",j.rx),E("div",{html:`<p>Because the fixed part is the same before and after, it can be reversed. A 180\xB0 pulse at TE/2 mirrors every spin's phase, so whatever lead a fast spin had becomes an equal lag, and it makes that up in another TE/2. At TE all the fixed dephasing has cancelled: a <b>spin echo</b>, whose height depends only on T2.</p>
      <p>The usual picture is runners on a track. Fast and slow runners spread out; at a whistle everyone turns round and runs back at their own speed; they all reach the start line together. Runners who got tired along the way (true T2) still arrive late.</p>
      <p>A gradient echo has no 180\xB0 pulse. It only reverses the dephasing caused by the imaging gradient itself, so its signal decays with T2*.</p>`}));let v=Da(m=>{n.play&&(n.t+=m*r()/7,n.t>r()&&(n.t=0),d.redraw(),u.redraw(),y.set(Math.round(n.t)))});return g(),{enter(){v.start(),x()},leave(){v.stop()}}}};var Bn=256,ji=["wm","gm","csf","fat","les"].map(i=>pn[ct[i]]),Nf={id:"contrast",title:"Contrast",blurb:"TR, TE, TI and flip angle",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n={seq:"se",B:1.5,TR:500,TE:15,TI:2400,flip:30,noise:!0},s=Na(7),r=new Float32Array(Bn*Bn),a=new Float32Array(Bn*Bn);for(let F=0;F<Bn*Bn;F++)r[F]=dr(s),a[F]=dr(s);let o=E("canvas"),l=E("div.tl"),c=E("div.tr"),h=E("div.bl"),d=E("div.br"),f=E("div.film",{},o,l,c,h,d),u=E("canvas",{style:{height:"200px"}}),x=E("canvas",{style:{height:"200px"}}),b=E("canvas",{style:{height:"150px"}}),g=E("h2"),y=E("h2");e.append(E("div.figrow",{},E("div.fig",{},f,E("h2",{style:{marginTop:"12px"}},"Signal by tissue",E("small",{},"relative to the brightest possible")),b),E("div",{style:{display:"grid",gap:"16px",alignContent:"start"}},E("div.fig",{},g,u),E("div.fig",{},y,x,E("div.legend",{},...ji.map(F=>E("span",{style:{"--c":F.color}},E("i"),F.name)))))));let M=()=>pn.map(F=>ar(n.seq,F,n.B,n));function v(){let F=M(),G=Jl(Bn,F),X=new Float32Array(Bn*Bn),Y=n.noise?.018*1.5/n.B:0;for(let Z=0;Z<Bn*Bn;Z++)X[Z]=Math.hypot(G[Z]+Y*r[Z],Y*a[Z]);let Q=Math.max(.05,...F)*1.02;wa(o,X,Bn,Q);let se={se:"SE",ir:"IR",gre:"GRE"}[n.seq];l.textContent=`${se}
TR ${n.TR}
TE ${n.TE}`+(n.seq==="ir"?`
TI ${n.TI}`:"")+(n.seq==="gre"?`
FA ${n.flip}`:""),c.textContent=`${n.B} T
Ax`,h.textContent=`FOV 240
256 x 256`,d.textContent=`A






P`,d.style.display="none"}let m=Kt(u,(F,G,X)=>{F.clearRect(0,0,G,X);let Y={x:36,y:12,w:G-48,h:X-50};if(n.seq==="gre"){g.innerHTML="Steady-state signal against flip angle<small>at this TR</small>";let{X:Q,Y:se}=jt(F,Y,{xmin:0,xmax:90,ymin:0,ymax:.5,xticks:[0,15,30,45,60,75,90],yticks:[0,.25,.5],xlabel:"flip angle (\xB0)"}),Z=.05;ji.forEach(ce=>{for(let ee=1;ee<=90;ee++)Z=Math.max(Z,ar("gre",ce,n.B,{...n,flip:ee,TE:0}))});let oe=.5/(Z*1.08);ji.forEach(ce=>{let ee=[];for(let le=0;le<=90;le+=1)ee.push([Q(le),se(oe*ar("gre",ce,n.B,{...n,flip:le,TE:0}))]);Dt(F,ee,ce.color,2)}),_(F,Q(n.flip),Y)}else if(n.seq==="ir"){g.innerHTML="Mz after the inversion pulse<small>read at TI</small>";let{X:Q,Y:se}=jt(F,Y,{xmin:0,xmax:4e3,ymin:-1,ymax:1,xticks:[0,1e3,2e3,3e3,4e3],yticks:[-1,0,1],xlabel:"time after inversion (ms)"});ji.forEach(Z=>{let oe=[];for(let ce=0;ce<=4e3;ce+=20)oe.push([Q(ce),se(Z.pd*(1-2*Math.exp(-ce/Z.t1[n.B])+Math.exp(-(n.TR-Math.min(n.TI,n.TR)+ce)/Z.t1[n.B])))]);Dt(F,oe,Z.color,2)}),F.strokeStyle=j.ink2,F.setLineDash([3,3]),F.beginPath(),F.moveTo(Y.x,se(0)),F.lineTo(Y.x+Y.w,se(0)),F.stroke(),F.setLineDash([]),_(F,Q(Math.min(4e3,n.TI)),Y)}else{g.innerHTML="Mz recovery between pulses<small>read at TR</small>";let{X:Q,Y:se}=jt(F,Y,{xmin:0,xmax:6e3,ymin:0,ymax:1,xticks:[0,1e3,2e3,3e3,4e3,5e3,6e3],yticks:[0,.5,1],xlabel:"time since last 90\xB0 pulse (ms)"});ji.forEach(Z=>{let oe=[];for(let ce=0;ce<=6e3;ce+=25)oe.push([Q(ce),se(Z.pd*(1-Math.exp(-ce/Z.t1[n.B])))]);Dt(F,oe,Z.color,2)}),_(F,Q(Math.min(6e3,n.TR)),Y)}}),P=Kt(x,(F,G,X)=>{F.clearRect(0,0,G,X);let Y=n.seq==="gre",Q=Y?60:250,se={x:36,y:12,w:G-48,h:X-50};y.innerHTML=`Transverse decay after excitation<small>${Y?"T2*":"T2"}, read at TE</small>`;let Z=pn.map(le=>ar(n.seq,le,n.B,{...n,TE:0})),oe=Math.max(.05,...Z)*1.05,{X:ce,Y:ee}=jt(F,se,{xmin:0,xmax:Q,ymin:0,ymax:1,xticks:Y?[0,10,20,30,40,50,60]:[0,50,100,150,200,250],yticks:[0,.5,1],xlabel:"echo time (ms)"});ji.forEach(le=>{let Ee=[];for(let Fe=0;Fe<=Q;Fe+=Q/200)Ee.push([ce(Fe),ee(ar(n.seq,le,n.B,{...n,TE:Fe})/oe)]);Dt(F,Ee,le.color,2)}),_(F,ce(Math.min(Q,n.TE)),se)});function _(F,G,X){F.strokeStyle=j.ink,F.lineWidth=1.5,F.beginPath(),F.moveTo(G,X.y-4),F.lineTo(G,X.y+X.h),F.stroke()}let p=Kt(b,(F,G,X)=>{F.clearRect(0,0,G,X);let Y=M(),Q=(X-4)/ji.length;F.font=Sn(12),F.textBaseline="middle",ji.forEach((se,Z)=>{let oe=Y[ct[se.id]],ce=2+Z*Q,ee=118,le=(G-ee-44)*Math.min(1,oe);F.fillStyle=j.ink2,F.textAlign="left",F.fillText(se.name,0,ce+Q/2),F.fillStyle=j.track,F.fillRect(ee,ce+5,G-ee-44,Q-10),F.fillStyle=se.color,F.fillRect(ee,ce+5,le,Q-10),F.fillStyle=j.ink,F.fillText(je(oe,2),ee+le+6,ce+Q/2)})}),S=E("div.readouts");function N(){v(),m.redraw(),P.redraw(),p.redraw();let F=M(),G=.018*1.5/n.B,X=n.TR*256/1e3,Y=Math.floor(X/60),Q=Math.round(X%60),se=n.seq==="gre"?"":n.TR<900&&n.TE<30?"T1-weighted":n.TR>2e3&&n.TE>70?"T2-weighted":n.TR>2e3&&n.TE<30?"PD-weighted":"mixed weighting";S.innerHTML=`<div><small>Grey minus white</small><b>${je(F[ct.gm]-F[ct.wm],2)}</b></div><div><small>Contrast-to-noise, GM/WM</small><b>${je(Math.abs(F[ct.gm]-F[ct.wm])/G,1)}</b></div><div><small>256 lines, one per TR</small><b>${Y}:${String(Q).padStart(2,"0")} <span>min</span></b></div>`+(se?`<div><small>Weighting</small><b style="font-size:15px">${se}</b></div>`:""),k.el.hidden=!1,R.el.hidden=n.seq!=="ir",A.el.hidden=n.seq!=="gre",U.innerHTML={se:"S \u221D PD \xB7 (1 \u2212 e<sup>\u2212TR/T1</sup>) \xB7 e<sup>\u2212TE/T2</sup>",ir:"S \u221D PD \xB7 |1 \u2212 2e<sup>\u2212TI/T1</sup> + e<sup>\u2212TR/T1</sup>| \xB7 e<sup>\u2212TE/T2</sup>",gre:"S \u221D PD \xB7 sin \u03B1 \xB7 (1 \u2212 e<sup>\u2212TR/T1</sup>) / (1 \u2212 cos \u03B1 \xB7 e<sup>\u2212TR/T1</sup>) \xB7 e<sup>\u2212TE/T2*</sup>"}[n.seq]}let C=F=>{let G=pn[ct[F]].t1[n.B];return Math.round(G*(Math.log(2)-Math.log(1+Math.exp(-n.TR/G))))};function B(F){Object.assign(n,F),V.set(n.seq);let G=n.seq==="gre";k.range(G?4:100,G?800:1e4),D.range(G?1:5,G?60:250),k.set(n.TR),D.set(n.TE),R.set(n.TI),A.set(n.flip),N()}t.append(E("h1",{},"Contrast")),t.append(E("p.lead",{},"Every tissue has its own proton density, T1 and T2. The operator cannot change those. The timing of the sequence decides which of them the image shows. The phantom has white matter, grey matter, CSF, scalp fat, skull and two oedematous lesions."));let V=Pt([["se","Spin echo"],["ir","Inversion recovery"],["gre","Spoiled gradient echo"]],"se",F=>{B(F==="gre"?{seq:F,TR:15,TE:4,flip:25}:F==="ir"?{seq:F,TR:9e3,TE:110,TI:2400}:{seq:F,TR:500,TE:15})},"Sequence");t.append(E("div.row",{},V.el),E("div.row",{},Pt([[1.5,"1.5 T"],[3,"3 T"]],1.5,F=>{n.B=F,N()},"Field strength").el,gn("Thermal noise",!0,F=>{n.noise=F,N()}).el));let k=Ze({label:"Repetition time TR",min:100,max:1e4,step:1,value:n.TR,unit:"ms",onInput:F=>{n.TR=F,N()}}),D=Ze({label:"Echo time TE",min:5,max:250,step:1,value:n.TE,unit:"ms",onInput:F=>{n.TE=F,N()}}),R=Ze({label:"Inversion time TI",min:50,max:4e3,step:10,value:n.TI,unit:"ms",onInput:F=>{n.TI=F,N()}}),A=Ze({label:"Flip angle",min:2,max:90,step:1,value:n.flip,unit:"\xB0",color:j.rf,onInput:F=>{n.flip=F,N()}});t.append(k.el,D.el,R.el,A.el),t.append(E("h3",{},"Protocols"),E("div.row",{},ut("T1-weighted",()=>B({seq:"se",TR:500,TE:12})),ut("T2-weighted",()=>B({seq:"se",TR:4e3,TE:100})),ut("Proton density",()=>B({seq:"se",TR:4e3,TE:15})),ut("FLAIR",()=>{n.TR=9e3,B({seq:"ir",TR:9e3,TE:120,TI:C("csf")})}),ut("STIR",()=>{n.TR=4e3,B({seq:"ir",TR:4e3,TE:50,TI:C("fat")})}),ut("T1 gradient echo",()=>B({seq:"gre",TR:12,TE:4,flip:25})),ut("T2* gradient echo",()=>B({seq:"gre",TR:600,TE:25,flip:20}))));let U=Wt("");return t.append(U,S),t.append(Qt(["Start on T1-weighted. Fat is bright, CSF dark, white matter brighter than grey. Now lengthen TR to 4000 ms without touching TE. Predict what happens to the grey-white difference before you move the slider.","On T2-weighted the lesions are bright, but so is the CSF next to them. Press FLAIR: the TI is chosen so that CSF is passing through zero when the 90\xB0 pulse arrives. The lesions stay.","Press STIR and read the TI. Then switch to 3 T and press STIR again. The null point moves because fat's T1 is longer at 3 T: TI(null) = T1 x ln 2 when TR is long.","On T1-weighted, switch to 3 T. The image is less noisy, but look at the bars: every tissue has recovered less at the same TR, because T1 is longer at 3 T. This is why T1 protocols are rebuilt for 3 T, often with an inversion pulse to restore contrast.","In gradient echo with TR 12 ms, sweep the flip angle. Each tissue peaks at its own Ernst angle; larger angles give T1 weighting, small angles give proton density weighting.","Look at the scan time readout while you lengthen TR. A conventional spin echo acquires one line per TR, which is why T2-weighted imaging uses turbo spin echo."])),t.append(en("The rules of thumb",`<table class="ref"><tr><th>Weighting</th><th>TR</th><th>TE</th><th>Bright</th></tr>
      <tr><td>T1</td><td>short (400 to 700 ms)</td><td>short (10 to 20 ms)</td><td>fat, subacute blood, gadolinium</td></tr>
      <tr><td>T2</td><td>long (over 2500 ms)</td><td>long (80 to 120 ms)</td><td>fluid, oedema</td></tr>
      <tr><td>Proton density</td><td>long</td><td>short</td><td>everything with water</td></tr></table>
      <p><b>TR controls T1 weighting.</b> A short TR catches tissues before they have recovered, so those with short T1 (fat) are ahead and bright. A long TR lets everyone recover and removes the T1 difference.</p>
      <p><b>TE controls T2 weighting.</b> A long TE gives time for short-T2 tissues to decay, leaving long-T2 tissues (fluid) bright. A short TE removes the T2 difference.</p>
      <p><b>TI selects a tissue to null.</b> After a 180\xB0 inversion Mz recovers through zero. Excite at that moment and the tissue gives no signal, whatever its T2.</p>
      <p class="hint">The image is a magnitude reconstruction with noise added at a fixed level, so low-signal settings look noisy, as they do on the scanner. Signal is modelled as proportional to B0.</p>`)),B({}),{enter(){N()},leave(){}}}};var jl=La,Ff={id:"encoding",title:"Spatial encoding",blurb:"How gradients say where signal came from",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n={mode:"slice",G:10,BW:2,f0:0,Gr:3,rbw:32,on:[!0,!0,!0],k:3},s=E("canvas",{style:{height:"560px"}}),r=E("h2");e.append(E("div.fig",{},r,s));let a=[{x:-62,a:1,c:j.gz,w:14},{x:8,a:.6,c:j.gy,w:14},{x:70,a:.85,c:j.gx,w:14}],o=v=>Math.exp(-(((v+45)/16)**2))+.7*Math.exp(-(((v-30)/26)**2));function l(v,m,P){r.innerHTML="Slice selection<small>the gradient makes frequency depend on z; the RF pulse contains only a band of frequencies</small>";let _={x:54,y:26,w:m-76,h:P*.52},{X:p,Y:S}=jt(v,_,{xmin:-120,xmax:120,ymin:-50,ymax:50,xticks:[-120,-80,-40,0,40,80,120],yticks:[-50,-25,0,25,50],xlabel:"position along the bore, z (mm)",ylabel:"frequency offset from f0 (kHz)"}),N=jl*n.G/1e3,C=n.BW/N,B=n.f0/N;v.save(),v.beginPath(),v.rect(_.x,_.y,_.w,_.h),v.clip(),v.fillStyle=is(j.rf,.22),v.fillRect(_.x,S(n.f0+n.BW/2),_.w,S(n.f0-n.BW/2)-S(n.f0+n.BW/2)),v.fillStyle=is(j.gz,.18),v.fillRect(p(B-C/2),_.y,p(B+C/2)-p(B-C/2),_.h),Dt(v,[[p(-120),S(-120*N)],[p(120),S(120*N)]],j.gz,2.5),v.restore(),v.font=Sn(12),v.fillStyle=ci(j.rf),v.textAlign="right",v.fillText("RF bandwidth",_.x+_.w-6,Math.max(_.y+12,S(n.f0+n.BW/2)-5)),v.fillStyle=j.gz,v.textAlign="left",v.fillText("Larmor frequency with Gz on",_.x+8,_.y+14);let V=_.y+_.h+62,k=P-V-12,D=V+k/2,R=_.w/240;v.fillStyle=j.body1,v.strokeStyle=j.ink3,v.lineWidth=1.2,v.beginPath(),v.ellipse(p(-10),D,95*R,Math.min(k/2,78*R),0,0,mt),v.fill(),v.stroke(),v.beginPath(),v.roundRect(p(70),D-30*R,60*R,60*R,6),v.fill(),v.stroke(),v.fillStyle=j.body2,v.beginPath(),v.ellipse(p(-14),D-4*R,78*R,Math.min(k/2-8,60*R),0,0,mt),v.fill(),v.fillStyle=j.ink3,v.textAlign="center",v.fillText("head, seen from the side",p(-10),V+k+10);let A=Math.max(_.x,p(B-C/2)),U=Math.min(_.x+_.w,p(B+C/2));U>A&&(v.fillStyle=is(j.gz,.55),v.fillRect(A,V-6,Math.max(1.5,U-A),k+12)),v.strokeStyle=j.gz,v.setLineDash([3,3]),v.beginPath(),v.moveTo(p(B),_.y+_.h),v.lineTo(p(B),V-6),v.stroke(),v.setLineDash([]),f.innerHTML=`<div><small>Slice thickness</small><b>${je(C,1)} <span>mm</span></b></div><div><small>Slice position</small><b>${je(B,0)} <span>mm</span></b></div><div><small>Frequency per mm</small><b>${je(N*1e3,0)} <span>Hz</span></b></div>`}function c(v,m,P){r.innerHTML="Frequency encoding<small>with Gx on during the echo, each column sings at its own pitch</small>";let _=n.rbw/(jl*n.Gr)*1e3,p=128,S=p/n.rbw,N={x:54,y:24,w:m-76,h:P*.2},C=jt(v,N,{xmin:-120,xmax:120,ymin:0,ymax:1.2,xticks:[-120,-80,-40,0,40,80,120],yticks:[],xlabel:"position x (mm)"});v.fillStyle=is(j.ink,.06);let B=Math.max(N.x,C.X(-_/2)),V=Math.min(N.x+N.w,C.X(_/2));v.fillRect(B,N.y,V-B,N.h),a.forEach((se,Z)=>{n.on[Z]&&(v.fillStyle=se.c,v.fillRect(C.X(se.x-se.w/2),C.Y(se.a),C.X(se.x+se.w/2)-C.X(se.x-se.w/2),C.Y(0)-C.Y(se.a)))}),v.font=Sn(12),v.fillStyle=j.ink2,v.textAlign="left",v.fillText(`field of view ${je(_,0)} mm (shaded)`,N.x+6,N.y+12);let k={x:54,y:N.y+N.h+56,w:m-76,h:P*.27},D=jt(v,k,{xmin:0,xmax:1,ymin:-2.6,ymax:2.6,xticks:[0,.25,.5,.75,1],yticks:[0],xlabel:"time during readout (ms), first millisecond",ylabel:"signal: each object, and their sum"}),R=se=>jl*n.Gr*se.x/1e3;a.forEach((se,Z)=>{if(!n.on[Z])return;let oe=[];for(let ce=0;ce<=500;ce++){let ee=ce/500;oe.push([D.X(ee),D.Y(se.a*Math.cos(mt*R(se)*ee))])}v.globalAlpha=.55,Dt(v,oe,se.c,1.2),v.globalAlpha=1});{let se=[];for(let Z=0;Z<=700;Z++){let oe=Z/700,ce=0;a.forEach((ee,le)=>{n.on[le]&&(ce+=ee.a*Math.cos(mt*R(ee)*oe))}),se.push([D.X(oe),D.Y(ce)])}Dt(v,se,j.ink,1.8)}let A={x:54,y:k.y+k.h+60,w:m-76,h:P-(k.y+k.h+60)-40},U=new Float32Array(p),F=new Float32Array(p);for(let se=0;se<p;se++){let Z=(se-p/2)/n.rbw;a.forEach((oe,ce)=>{if(n.on[ce])for(let ee=-4;ee<=4;ee++){let le=mt*jl*n.Gr*(oe.x+ee*oe.w/9)/1e3*Z;U[se]+=oe.a/9*Math.cos(le),F[se]+=oe.a/9*Math.sin(le)}})}let G=new Float32Array(p);for(let se=0;se<p;se++){let Z=0,oe=0,ce=(se-p/2)/p;for(let ee=0;ee<p;ee++){let le=-mt*ce*(ee-p/2);Z+=U[ee]*Math.cos(le)-F[ee]*Math.sin(le),oe+=U[ee]*Math.sin(le)+F[ee]*Math.cos(le)}G[se]=Math.hypot(Z,oe)/p}let X=jt(v,A,{xmin:-n.rbw/2,xmax:n.rbw/2,ymin:0,ymax:.14,xticks:[-n.rbw/2,-n.rbw/4,0,n.rbw/4,n.rbw/2],yticks:[],xlabel:"frequency (kHz) = position across the field of view",ylabel:"Fourier transform of the sum: a profile of the object"});v.fillStyle=j.ink;let Y=A.w/p;for(let se=0;se<p;se++){let Z=X.Y(Math.min(.14,G[se]));v.fillRect(A.x+se*Y,Z,Math.max(1,Y-.5),A.y+A.h-Z)}let Q=a.some((se,Z)=>n.on[Z]&&Math.abs(se.x)+se.w/2>_/2);f.innerHTML=`<div><small>Field of view</small><b>${je(_,0)} <span>mm</span></b></div><div><small>Pixel width, 128 samples</small><b>${je(_/p,2)} <span>mm</span></b></div><div><small>Readout duration</small><b>${je(S,1)} <span>ms</span></b></div><div><small>Hz per pixel</small><b>${je(n.rbw*1e3/p,0)}</b></div>`+(Q?`<div style="grid-column:1/-1"><small>An object lies outside the field of view</small><b style="font-size:15px;color:${ci(j.gx)}">It wraps to the wrong position</b></div>`:"")}function h(v,m,P){r.innerHTML="Phase encoding<small>a short Gy pulse before the readout twists the phase along y; one twist per repetition</small>";let _=m<520,p=200,S=13,N=Math.min(150,m*.2),C=30,B=P-46,V=G=>C+(B-C)*(.5-G/p);v.font=Sn(12),v.textAlign="center";let k=_?10:46;v.fillStyle=j.ink2,v.fillText(_?"object":"object along y",k+N/2,C-12),v.beginPath(),v.moveTo(k,V(-100));for(let G=-100;G<=100;G+=2)v.lineTo(k+o(G)*N*.9,V(G));v.lineTo(k,V(100)),v.closePath(),v.fillStyle=j.body2,v.fill(),v.strokeStyle=j.ink2,v.stroke();let D=k+N+(_?26:50);v.fillStyle=j.ink2,v.fillText(_?"phase":"phase after Gy",D,C-12);for(let G=0;G<S;G++){let X=-90+G*15,Y=mt*n.k*X/p,Q=V(X),se=Math.min(17,(B-C)/S/2-2);v.strokeStyle=j.line,v.beginPath(),v.arc(D,Q,se,0,mt),v.stroke(),ur(v,D,Q,D+se*Math.sin(Y),Q-se*Math.cos(Y),j.gy,2,6)}let R=D+(_?30:62),A=N*.6;v.fillStyle=j.ink2,v.fillText(_?"stripes":"stripe pattern",R+A/2,C-12);for(let G=C;G<B;G++){let X=(.5-(G-C)/(B-C))*p,Y=Math.round(127+120*Math.cos(mt*n.k*X/p));v.fillStyle=`rgb(${Y},${Y},${Y})`,v.fillRect(R,G,A,1)}v.strokeStyle=j.ink3,v.strokeRect(R+.5,C+.5,A,B-C);let U=R+A+(_?36:70),F={x:U,y:C,w:m-U-(_?8:20),h:B-C};if(F.w>80){let X=[];for(let se=-16;se<=16;se++){let Z=0,oe=0;for(let ce=-100;ce<100;ce+=1){let ee=mt*se*ce/p;Z+=o(ce)*Math.cos(ee),oe-=o(ce)*Math.sin(ee)}X.push(Math.hypot(Z,oe))}let Y=Math.max(...X);v.fillStyle=j.ink2,v.textAlign="center",v.fillText(_?"signal at each ky":"signal measured at each step, ky",F.x+F.w/2,C-12);let Q=F.h/33;X.forEach((se,Z)=>{let oe=16-Z,ce=F.y+Z*Q;v.fillStyle=oe===n.k?j.gy:j.bar,v.fillRect(F.x,ce+1,F.w*X[16+oe]/Y,Math.max(1,Q-2))}),v.fillStyle=j.ink3,v.textAlign="right",v.fillText("+16",F.x-6,F.y+8),v.fillText("0",F.x-6,F.y+F.h/2+4),v.fillText("\u221216",F.x-6,F.y+F.h-2)}f.innerHTML=`<div><small>Phase-encoding step</small><b>${n.k>0?"+":""}${n.k}</b></div><div><small>Twists across the field of view</small><b>${Math.abs(n.k)}</b></div><div><small>Stripe spacing</small><b>${n.k?je(p/Math.abs(n.k),0):"\u221E"} <span>mm</span></b></div>`}let d=Kt(s,(v,m,P)=>{v.clearRect(0,0,m,P),{slice:l,freq:c,phase:h}[n.mode](v,m,P)}),f=E("div.readouts"),u=()=>d.redraw();t.append(E("h1",{},"Spatial encoding")),t.append(E("p.lead",{},"A receive coil hears the whole patient at once. Position has to be written into the signal itself, and gradients do it three different ways, one for each axis."));let x={slice:E("div",{},Ze({label:"Slice-select gradient Gz",min:3,max:25,step:.5,value:n.G,unit:"mT/m",color:j.gz,onInput:v=>{n.G=v,u()}}).el,Ze({label:"RF bandwidth",min:.5,max:10,step:.1,value:n.BW,unit:"kHz",color:j.rf,onInput:v=>{n.BW=v,u()}}).el,Ze({label:"RF centre frequency offset",min:-40,max:40,step:.5,value:n.f0,unit:"kHz",color:j.rf,onInput:v=>{n.f0=v,u()}}).el),freq:E("div",{},Ze({label:"Readout gradient Gx",min:1,max:12,step:.25,value:n.Gr,unit:"mT/m",color:j.gx,onInput:v=>{n.Gr=v,u()}}).el,Ze({label:"Receiver bandwidth (total)",min:8,max:128,step:2,value:n.rbw,unit:"kHz",onInput:v=>{n.rbw=v,u()}}).el,E("div.row",{},...a.map((v,m)=>gn("Object "+(m+1),!0,P=>{n.on[m]=P,u()},v.c).el))),phase:E("div",{},Ze({label:"Phase-encoding step (area of the Gy pulse)",min:-16,max:16,step:1,value:n.k,color:j.gy,onInput:v=>{n.k=v,u()}}).el)},b={slice:[Qt(["Halve the slice thickness in two different ways: once with the gradient, once with the RF bandwidth. Scanners usually prefer the gradient, because a narrow-band pulse is a long pulse.","Move the slice towards the feet without touching the gradient. The table does not move; only the RF frequency changes.","Set the gradient to its minimum. The slice becomes thick and its position very sensitive to frequency: a weak gradient cannot separate nearby positions."]),en("The physics","<p>With Gz on, the Larmor frequency rises linearly along z. An RF pulse shaped to contain only a band of frequencies excites only the spins whose frequency falls in that band: a slab perpendicular to z.</p>"),Wt("thickness = RF bandwidth / (\u03B3\u0304 \xB7 G<sub>z</sub>)",j.gz),E("div",{html:`<p>with \u03B3\u0304 = 42.58 MHz/T. The slice position is set by the pulse's centre frequency. A sinc-shaped pulse in time has a rectangular spectrum, which is why excitation pulses are sinc-like. The same reasoning with Gx or Gy gives sagittal or coronal slices, and a mix gives obliques.</p><p>Fat precesses 3.5 ppm slower than water, so the "fat slice" is shifted slightly along z: chemical shift misregistration in the slice direction.</p>`})],freq:[Qt(["Switch off two objects. One object gives one pure tone. Its frequency tells you its x position.","With all three on, the sum looks like a mess, yet its Fourier transform recovers three peaks at the right places with the right heights.","Increase the gradient. The peaks spread apart and the field of view shrinks, until the outer objects leave it and wrap to the wrong side. That is aliasing.","Now raise the receiver bandwidth to bring them back. Field of view = bandwidth / (\u03B3\u0304 \xB7 Gx). The price is noise: it grows with the square root of bandwidth."]),en("The physics","<p>During the echo, Gx is on. A spin at position x precesses at an offset of \u03B3\u0304\xB7Gx\xB7x, so the echo is a sum of tones, one per column, each as loud as the amount of signal in that column. The Fourier transform sorts the sum back into frequencies, which is the same thing as positions.</p>"),Wt("FOV<sub>x</sub> = BW / (\u03B3\u0304 \xB7 G<sub>x</sub>)",j.gx),E("div",{html:"<p>Bandwidth per pixel also sets the size of the <b>chemical shift artefact</b>: fat is 220 Hz away from water at 1.5 T, so with 110 Hz per pixel fat is drawn 2 pixels away from where it is. Low bandwidth gives more signal-to-noise but more chemical shift and more distortion.</p>"})],phase:[Qt(["Set the step to 0. Every spin has the same phase, so the signal is simply the total amount of object: the centre of k-space.","Step up to +1, +2, +3. Each step adds one more full twist across the field of view. The stripe pattern beside it shows which spatial frequency that step measures.","Look at the bar chart on the right. Apart from step 0, which steps have the longest bars? The object has most of its structure at those stripe spacings.","There are 33 steps here, and each needs its own repetition. Phase encoding is what makes MRI slow: scan time = TR x number of phase-encoding steps x averages."]),en("The physics","<p>Frequency encoding cannot be used twice, because two gradients on together just make one oblique gradient. For the second in-plane axis, a short Gy pulse is applied <i>before</i> the readout. While it is on, spins at larger y precess faster; when it stops they are back at the same frequency but have kept a phase proportional to y.</p>"),Wt("\u03C6(y) = \u03B3 \xB7 G<sub>y</sub> \xB7 y \xB7 \u03C4",j.gy),E("div",{html:"<p>One measurement with one twist cannot say where signal is. But repeating the sequence with a different pulse area each time measures how strongly the object matches each stripe pattern in turn. That list of numbers is one column of k-space, and its Fourier transform is the profile along y.</p><p>Anything that changes between repetitions (breathing, pulsation, swallowing) corrupts this list, so <b>motion ghosts always appear in the phase-encoding direction</b>.</p>"})]},g=E("div"),y=Pt([["slice","1. Slice"],["freq","2. Frequency"],["phase","3. Phase"]],"slice",v=>{n.mode=v,M()},"Encoding step");t.append(E("div.row",{},y.el),g);function M(){g.innerHTML="",g.append(x[n.mode],f,...b[n.mode]),u()}return M(),{enter(){u()},leave(){}}}};var Re=256;function Uf(i,e,t,n){for(let s=1,r=0;s<t;s++){let a=t>>1;for(;r&a;a>>=1)r^=a;if(r^=a,s<r){let o=i[s];i[s]=i[r],i[r]=o,o=e[s],e[s]=e[r],e[r]=o}}for(let s=2;s<=t;s<<=1){let r=(n?1:-1)*mt/s,a=Math.cos(r),o=Math.sin(r);for(let l=0;l<t;l+=s){let c=1,h=0;for(let d=0;d<s/2;d++){let f=l+d,u=f+s/2,x=i[u]*c-e[u]*h,b=i[u]*h+e[u]*c;i[u]=i[f]-x,e[u]=e[f]-b,i[f]+=x,e[f]+=b;let g=c*a-h*o;h=c*o+h*a,c=g}}}if(n)for(let s=0;s<t;s++)i[s]/=t,e[s]/=t}function Of(i,e,t,n){let s=()=>{for(let o=0;o<t;o++)for(let l=o&1?0:1;l<t;l+=2)i[o*t+l]=-i[o*t+l],e[o*t+l]=-e[o*t+l]};s();let r=new Float32Array(t),a=new Float32Array(t);for(let o=0;o<t;o++){let l=o*t;r.set(i.subarray(l,l+t)),a.set(e.subarray(l,l+t)),Uf(r,a,t,n),i.set(r,l),e.set(a,l)}for(let o=0;o<t;o++){for(let l=0;l<t;l++)r[l]=i[l*t+o],a[l]=e[l*t+o];Uf(r,a,t,n);for(let l=0;l<t;l++)i[l*t+o]=r[l],e[l*t+o]=a[l]}s()}function Dx(){let i=new Float32Array(Re*Re),e=(s,r,a)=>{s>=0&&r>=0&&s<Re&&r<Re&&(i[r*Re+s]=a)};for(let s=0;s<Re;s++)for(let r=0;r<Re;r++)Math.hypot(r-128,s-128)<112&&(i[s*Re+r]=.35);let t=52;for(let s of[8,5,3,2,1]){for(let r=0;r<4;r++)for(let a=0;a<s;a++)for(let o=62;o<122;o++)e(t+r*2*s+a,o,1);t+=s*8+8}let n=138;for(let s of[6,3,2,1]){for(let r=0;r<3;r++)for(let a=0;a<s;a++)for(let o=60;o<120;o++)e(o,n+r*2*s+a,1);n+=s*6+6}for(let s=0;s<Re;s++)for(let r=0;r<Re;r++)Math.hypot(r-168,s-170)<26&&(i[s*Re+r]=.85),Math.hypot(r-168,s-170)<9&&(i[s*Re+r]=.1);return i}var Yh=[{id:"full",name:"Full k-space",note:"Every spatial frequency is present: the reference image."},{id:"centre",name:"Centre only",amt:["Radius kept",24,2,128],note:"The centre holds contrast and overall shape. The image is recognisable but blurred, with ringing at sharp edges (Gibbs truncation artefact)."},{id:"edges",name:"Edges only",amt:["Radius removed",12,1,100],note:"The periphery holds edges and fine detail but almost none of the signal energy: an outline drawing with no contrast."},{id:"skip",name:"Every other line",note:"Halving the density of phase-encoding lines halves the field of view. Anatomy outside it folds over: aliasing (wrap-around). Parallel imaging skips lines like this and uses coil sensitivities to unfold the result."},{id:"trunc",name:"Fewer phase lines",amt:["Lines kept",64,8,256],note:"Dropping the outer phase-encoding lines saves time and costs resolution in the phase direction only. Look at the horizontal bars."},{id:"partial",name:"Partial Fourier",amt:["Fraction acquired (%)",62,51,100],note:"k-space of a real object is conjugate-symmetric, so a little over half is enough in principle. Zero-filled here, which blurs slightly; scanners estimate the missing part."},{id:"spike",name:"Spike",amt:["Spike distance from centre",40,4,120],note:"One corrupted sample (a static discharge, a loose connection) adds one stripe pattern across the whole image: herringbone artefact."},{id:"motion",name:"Random motion",amt:["Movement (pixels)",3,0,12],note:"The patient is in a slightly different position for each phase-encoding line. Each line gets a different phase error, so the damage smears along the phase-encoding direction (vertical here) whichever way the patient moved. Try both directions."},{id:"pulse",name:"Periodic motion",amt:["Movement (pixels)",3,0,12],note:"Regular motion (pulsation, breathing) modulates k-space periodically and produces discrete, evenly spaced ghosts along the phase-encoding direction."},{id:"nyq",name:"EPI N/2 ghost",amt:["Phase error (degrees)",25,0,90],note:"Echo-planar imaging reads alternate lines in opposite directions. Any mismatch between odd and even lines creates a ghost shifted by half the field of view."}],Bf={id:"kspace",title:"k-space",blurb:"Edit raw data, watch the image change",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n={src:"brain",preset:"full",amt:0,brush:"erase",bs:9,dir:"y"},s=new Float32Array(Re*Re),r=new Float32Array(Re*Re),a=new Float32Array(Re*Re).fill(1),o=new Float32Array(Re*Re),l=new Float32Array(Re*Re),c=new Float32Array(Re*Re),h=new Float32Array(Re*Re),d=new Float32Array(Re);{let R=Na(11);for(let A=0;A<Re;A++)d[A]=dr(R)}let f=1,u=E("canvas"),x=E("canvas"),b=E("canvas",{width:96,height:96}),g=E("div.tl"),y=E("div.bl"),M=E("div.tl"),v=E("div.bl"),m=E("div.probe",{},b,E("span"));e.append(E("div.figrow",{},E("div.fig",{},E("h2",{},"k-space",E("small",{},"what the scanner measures; drag to edit")),E("div.film",{style:{cursor:"crosshair"}},u,g,y)),E("div.fig",{},E("h2",{},"Image",E("small",{},"inverse Fourier transform of the left panel")),E("div.film",{},x,M,v))),E("div.fig.probefig",{},E("h2",{},"One point of k-space is one stripe pattern",E("small",{},"move the pointer over k-space")),m));function P(){let R;if(n.src==="brain"){let A=pn.map(()=>0);A[ct.wm]=.42,A[ct.gm]=.6,A[ct.csf]=1,A[ct.fat]=.5,A[ct.les]=.85,A[ct.bone]=.02,R=Jl(Re,A)}else R=Dx();f=0;for(let A=0;A<Re*Re;A++)f=Math.max(f,R[A]);s.set(R),r.fill(0),Of(s,r,Re,!1)}function _(){let R=Re/2,A=n.amt;for(let U=0;U<Re;U++)for(let F=0;F<Re;F++){let G=U-R,X=Math.hypot(F-R,G),Y=1;n.preset==="centre"?Y=X<=A?1:0:n.preset==="edges"?Y=X>A?1:0:n.preset==="skip"?Y=U&1?0:1:n.preset==="trunc"?Y=Math.abs(G+.5)<=A/2?1:0:n.preset==="partial"&&(Y=U<Re*A/100?1:0),a[U*Re+F]=Y}}function p(){let R=Re/2,A=n.amt;for(let Y=0;Y<Re;Y++){let Q=Y-R,se=1,Z=0,oe=0;if(n.preset==="motion"||n.preset==="pulse"){let ce=n.preset==="motion"?A*d[Y]*(Math.abs(Q)<100?1:.4):A*Math.sin(mt*Y/9);if(n.dir==="y"){let ee=-mt*Q*ce/Re;se=Math.cos(ee),Z=Math.sin(ee)}else oe=ce}if(n.preset==="nyq"&&Y&1){let ce=A*Math.PI/180;se=Math.cos(ce),Z=Math.sin(ce)}for(let ce=0;ce<Re;ce++){let ee=Y*Re+ce,le=a[ee],Ee=s[ee]*le,Fe=r[ee]*le;if(oe){let Se=-mt*(ce-R)*oe/Re;se=Math.cos(Se),Z=Math.sin(Se)}o[ee]=Ee*se-Fe*Z,l[ee]=Ee*Z+Fe*se}}if(n.preset==="spike"){let Y=(R-Math.round(A*.6))*Re+R+Math.round(A*.8);o[Y]+=f*Re*Re*.12}let U=0;for(let Y=0;Y<Re*Re;Y++)h[Y]=Math.log(1+Math.hypot(o[Y],l[Y])),a[Y]>0&&U++;let F=0;for(let Y=0;Y<Re*Re;Y++)F=Math.max(F,h[Y]);wa(u,h,Re,F,1.6);let G=o.slice(),X=l.slice();Of(G,X,Re,!0);for(let Y=0;Y<Re*Re;Y++)c[Y]=Math.hypot(G[Y],X[Y]);wa(x,c,Re,f*1.02),g.textContent=`ky \u2191  phase
kx \u2192  frequency`,y.textContent=`${je(100*U/(Re*Re),0)}% of samples kept`,M.textContent=`${Re} x ${Re}`,v.textContent=Yh.find(Y=>Y.id===n.preset).name}function S(R){let A=u.getBoundingClientRect(),U=(R.clientX-A.left)/A.width*Re,F=(R.clientY-A.top)/A.height*Re,G=n.brush==="erase"?0:1,X=n.bs;for(let Y=Math.max(0,Math.floor(F-X));Y<=Math.min(Re-1,F+X);Y++)for(let Q=Math.max(0,Math.floor(U-X));Q<=Math.min(Re-1,U+X);Q++)Math.hypot(Q-U,Y-F)<=X&&(a[Y*Re+Q]=G);p()}function N(R){let A=u.getBoundingClientRect(),U=Math.round((R.clientX-A.left)/A.width*Re-Re/2),F=-Math.round((R.clientY-A.top)/A.height*Re-Re/2),G=b.getContext("2d"),X=G.createImageData(96,96);for(let Q=0;Q<96;Q++)for(let se=0;se<96;se++){let Z=127+120*Math.cos(mt*(U*(se-48)/96-F*(Q-48)/96)),oe=(Q*96+se)*4;X.data[oe]=X.data[oe+1]=X.data[oe+2]=Z,X.data[oe+3]=255}G.putImageData(X,0,0);let Y=Math.hypot(U,F);m.lastChild.innerHTML=`<b>kx = ${U}, ky = ${F}</b> cycles across the field of view.<br>${Y?`Stripes ${je(240/Y,1)} mm apart for a 240 mm field of view, running perpendicular to the direction from the centre to this point.`:"The centre point: no stripes at all. It is the sum of the whole image."}<br>The brightness of this point in k-space says how strongly the image contains this pattern.`}let C=!1;u.addEventListener("pointerdown",R=>{C=!0,u.setPointerCapture(R.pointerId),S(R)}),u.addEventListener("pointermove",R=>{N(R),C&&S(R)}),u.addEventListener("pointerup",()=>{C=!1}),u.style.touchAction="none",t.append(E("h1",{},"k-space")),t.append(E("p.lead",{},"The scanner never measures the image. It measures k-space, one line per echo, and the image is its Fourier transform. Both panels here are live: change the raw data and the image is recomputed.")),t.append(E("div.row",{},Pt([["brain","Brain"],["bars","Resolution bars"]],"brain",R=>{n.src=R,P(),p()},"Object").el)),t.append(E("h3",{},"What happens if..."));let B=E("p.pnote"),V=E("div"),k=Yh.map(R=>{let A=ut(R.name,()=>D(R.id));return A.dataset.id=R.id,A});t.append(E("div.row.presets",{},...k),V,B);function D(R){let A=Yh.find(U=>U.id===R);n.preset=R,a.fill(1),k.forEach(U=>U.classList.toggle("primary",U.dataset.id===R)),V.innerHTML="",A.amt&&(n.amt=A.amt[1],V.append(Ze({label:A.amt[0],min:A.amt[2],max:A.amt[3],step:1,value:A.amt[1],onInput:U=>{n.amt=U,_(),p()}}).el)),(R==="motion"||R==="pulse")&&V.append(E("div.row",{},E("span.ctl-l",{},"The patient moves"),Pt([["y","up and down"],["x","left and right"]],n.dir,U=>{n.dir=U,p()},"Direction of movement").el)),B.textContent=A.note,_(),p()}return t.append(E("h3",{},"Paint on k-space"),E("div.row",{},Pt([["erase","Erase"],["restore","Restore"]],"erase",R=>n.brush=R,"Brush").el,Ze({label:"Brush size",min:2,max:40,step:1,value:n.bs,onInput:R=>n.bs=R}).el)),t.append(Qt(['Choose "Centre only" and shrink the radius to 8. You have thrown away 99% of the data and can still tell it is a brain. Where is the contrast stored?','Choose "Edges only". Nearly all the samples are still there, yet the image is almost empty. Most of the signal energy sits in a handful of central points.',"Erase a small blob away from the centre by hand. The damage is not local: every point of k-space affects every pixel of the image.",'Switch to resolution bars and try "Fewer phase lines". Which set of bars blurs, the vertical or the horizontal? Resolution in each direction is set by how far k-space extends in that direction.','Try "Every other line", then compare with "Fewer phase lines" at 128 lines. Both acquire half the lines and take half the time. One costs field of view, the other resolution.','In "Random motion", switch the movement from up-and-down to left-and-right. The ghosts still run vertically. Why does the artefact follow the phase-encoding direction and not the direction of movement?'])),t.append(en("Reading k-space",`<p>Each point (kx, ky) is the amplitude and phase of one stripe pattern: one spatial frequency. Distance from the centre is how fine the stripes are; direction is which way they run.</p>
      <table class="ref"><tr><th>k-space property</th><th>Image property</th></tr>
      <tr><td>Centre</td><td>contrast, overall brightness, signal-to-noise</td></tr>
      <tr><td>Periphery</td><td>edges, fine detail</td></tr>
      <tr><td>Extent (k<sub>max</sub>)</td><td>pixel size = 1 / (2 k<sub>max</sub>)</td></tr>
      <tr><td>Spacing between samples (\u0394k)</td><td>field of view = 1 / \u0394k</td></tr></table>
      <p>The position reached in k-space is the running area under the gradients since excitation, k = \u03B3\u0304 \u222B G dt. The readout gradient sweeps along kx during the echo; the phase-encoding pulse chooses which ky line. The next chapter shows that movement for real sequences.</p>
      <p>Because the centre decides contrast, the echo time that matters in a multi-echo sequence is the one at which the central lines are collected: the <b>effective TE</b>.</p>`)),P(),D("full"),{enter(){},leave(){}}}};var $n=.18,Zh=900,Ea={rf:j.rf,gs:j.gz,gp:j.gy,gr:j.gx,gd:j.rx,sig:j.ink},Nx=(i,e)=>{if(i<=e.t0||i>=e.t1)return 0;let t=e.t1-e.t0,n=(i-e.t0)/t;return n<$n?n/$n:n>1-$n?(1-n)/$n:1},Ot=(i,e,t,n,s={})=>({ch:i,t0:e,t1:t,area:n,amp:n/((t-e)*(1-$n)),...s}),Ut=(i,e,t,n,s={})=>({ch:i,t0:e,t1:t,a:n,...s}),Zn=(i,e,t,n)=>({ch:"rf",t0:i,t1:e,a:t,label:n});function kf(i,e,t,n,s){for(let r=0;r<t;r++){let a=e+r*(n+s);i.push(Ot("gr",a,a+n,2*(r%2?-1:1)),{ch:"adc",t0:a,t1:a+n}),r<t-1&&i.push(Ot("gp",a+n,a+n+s,2/(t-1),{blip:!0}))}return e+t*(n+s)}var or={se:{name:"Spin echo",lines:16,perShot:1,build([i]){return{T:44,exc:4,refocus:[18],marks:[["TE",4,32]],ev:[Zn(2,6,.5,"90\xB0"),Zn(16,20,1,"180\xB0"),Ut("gs",2,6,.7),Ut("gs",6,8,-.7),Ut("gs",16,20,.7),Ot("gp",7,10,i,{pe:!0}),Ot("gr",7,10,1),Ot("gr",26,38,2),{ch:"adc",t0:26,t1:38}]}},text:"The reference sequence. A 90\xB0 pulse excites the slice, a 180\xB0 pulse at TE/2 refocuses static dephasing, and one echo is read at TE. One line of k-space per TR. The readout prephaser has the same sign as the readout because the 180\xB0 pulse flips the position in k-space to the opposite side.",use:"True T2 contrast and few artefacts, but slow. Largely replaced by turbo spin echo, except for T1-weighted imaging."},gre:{name:"Gradient echo",lines:16,perShot:1,build([i]){return{T:27,exc:3.5,refocus:[],marks:[["TE",3.5,15]],ev:[Zn(2,5,.3,"\u03B1"),Ut("gs",2,5,.7),Ut("gs",5,6.5,-.7),Ut("gs",21,24,.9,{label:"spoiler"}),Ot("gp",6.5,9,i,{pe:!0}),Ot("gp",21,23.5,-i,{pe:!0,rew:!0}),Ot("gr",6.5,9,-1),Ot("gr",10,20,2),{ch:"adc",t0:10,t1:20}]}},text:"No 180\xB0 pulse. A negative readout lobe deliberately dephases the spins and the positive lobe rephases them, forming the echo when the areas cancel. Without refocusing the signal decays with T2*, not T2. A small flip angle leaves most of Mz in place, so TR can be a few milliseconds.",use:"Fast 3D T1 imaging, angiography, dynamic contrast studies, susceptibility-weighted and T2* imaging."},ir:{name:"Inversion recovery",lines:16,perShot:1,build([i]){return{T:60,exc:20,refocus:[34],marks:[["TI",4,20],["TE",20,48]],brk:12,ev:[Zn(2,6,1,"180\xB0 inversion"),Ut("gs",2,6,.7),Zn(18,22,.5,"90\xB0"),Zn(32,36,1,"180\xB0"),Ut("gs",18,22,.7),Ut("gs",22,24,-.7),Ut("gs",32,36,.7),Ot("gp",23,26,i,{pe:!0}),Ot("gr",23,26,1),Ot("gr",42,54,2),{ch:"adc",t0:42,t1:54}]}},text:"A spin echo with a 180\xB0 inversion pulse in front. During the inversion time TI each tissue recovers from -M0 through zero at its own rate. Choosing TI so that one tissue is at zero when the 90\xB0 pulse arrives removes it from the image. The inversion time is drawn compressed here; in FLAIR it is over two seconds.",use:"STIR (nulls fat, TI about 150 to 180 ms at 1.5 T), FLAIR (nulls CSF, TI about 2000 to 2500 ms), and strongly T1-weighted imaging."},fse:{name:"Turbo spin echo",lines:16,perShot:4,build(i){let e=[Zn(2,6,.5,"90\xB0"),Ut("gs",2,6,.7),Ut("gs",6,8,-.7),Ot("gr",7,10,1)],t=[];return i.forEach((n,s)=>{let r=12+16*s;t.push(r),e.push(Zn(r-1.5,r+1.5,1,s?"":"180\xB0"),Ut("gs",r-1.5,r+1.5,.7),Ot("gp",r+2,r+4.3,n,{pe:!0}),Ot("gr",r+4.5,r+11.5,2),{ch:"adc",t0:r+4.5,t1:r+11.5},Ot("gp",r+11.7,r+14,-n,{pe:!0,rew:!0}))}),{T:78,exc:4,refocus:t,marks:[["echo spacing",20,36]],ev:e}},text:"After one 90\xB0 pulse, a train of 180\xB0 pulses produces a train of echoes. Each echo gets a different phase-encoding step and fills a different line, so with an echo train length of 4 the scan is 4 times faster. After each readout the phase encoding is rewound so the next 180\xB0 pulse starts from a clean position.",use:"The workhorse for T2, FLAIR and proton-density imaging. Costs: blurring from T2 decay along the train, bright fat, and high RF power deposition from the many 180\xB0 pulses."},epi:{name:"Echo-planar",lines:12,perShot:12,build(){let i=[Zn(2,5,.5,"90\xB0"),Ut("gs",2,5,.7),Ut("gs",5,6.5,-.7),Ot("gr",6.5,9,-1),Ot("gp",6.5,9,-1)];return{T:kf(i,10,12,2.2,.4)+3,exc:3.5,refocus:[],marks:[["TE (centre of k-space)",3.5,10+6*2.6]],ev:i}},text:'The whole of k-space after a single excitation. The readout gradient swings back and forth, each swing reading one line in alternating directions, and a small phase-encoding "blip" between swings steps to the next line. An image in under 100 ms.',use:"Diffusion, perfusion and functional MRI. Costs: very low bandwidth in the phase direction, hence geometric distortion near air and bone, large fat shift (fat suppression is mandatory) and the N/2 ghost."},dwi:{name:"Diffusion-weighted EPI",lines:8,perShot:8,build(){let i=[Zn(2,5,.5,"90\xB0"),Ut("gs",2,5,.7),Ut("gs",5,6.5,-.7),Zn(28.5,31.5,1,"180\xB0"),Ut("gs",28.5,31.5,.7),Ut("gd",7,17,1,{label:"\u03B4"}),Ut("gd",33,43,1),Ot("gr",44,46.5,-1),Ot("gp",44,46.5,-1)];return{T:kf(i,46.9,8,2,.4)+3,exc:3.5,refocus:[30],marks:[["\u0394",7,33],["TE",3.5,56.5]],ev:i}},text:"A spin-echo EPI with two large, identical gradient pulses either side of the 180\xB0 pulse (Stejskal-Tanner). For a stationary spin the second pulse exactly undoes the first. A spin that has moved between them is left with a net phase; random diffusive movement gives random phases, so signal is lost in proportion to how freely water moves. The two long lobes and the 180\xB0 pulse are why TE is long.",use:"Acute stroke, abscess, tumour cellularity, and with many gradient directions, diffusion tensor imaging and tractography."}},zf={id:"sequences",title:"Pulse sequences",blurb:"Timing diagrams and the paths they trace",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n={id:"se",shot:0,t:0,play:!0,speed:1,done:[]},s=null,r=null,a=E("canvas",{style:{height:"430px"}}),o=E("canvas",{style:{height:"430px"}});e.append(E("div.seqrow",{},E("div.fig",{},E("h2",{},"Timing diagram",E("small",{},"one repetition; time runs left to right")),a),E("div.fig",{},E("h2",{},"k-space",E("small",{},"where the gradients have taken us")),o)));let l=(_,p)=>_.lines===1?0:-1+2*p/(_.lines-1);function c(_,p){return _.id==="fse"?[0,1,2,3].map(S=>l(_,(S*4+p+2)%16)):_.perShot>1?Array.from({length:_.lines},(S,N)=>l(_,N)):[l(_,p)]}function h(){let _=or[n.id];_.id=n.id,s=_.build(c(_,n.shot));let p=Zh,S=s.T/p,N=new Float32Array(p+1),C=new Float32Array(p+1),B=new Uint8Array(p+1),V=new Uint8Array(p+1),k=0,D=0,R=!1,A=[...s.refocus];for(let F=0;F<=p;F++){let G=F*S;if(!R&&G>=s.exc&&(R=!0,k=0,D=0),R&&A.length&&G>=A[0]&&(k=-k,D=-D,A.shift()),R)for(let X of s.ev){if(X.area==null)continue;let Y=X.amp*Nx(G,X)*S;X.ch==="gr"?k+=Y:X.ch==="gp"&&(D+=Y)}N[F]=k,C[F]=D,V[F]=R?1:0,B[F]=s.ev.some(X=>X.ch==="adc"&&G>=X.t0+(X.t1-X.t0)*$n*.5&&G<=X.t1-(X.t1-X.t0)*$n*.5)?1:0}let U=s.ev.filter(F=>F.ch==="adc").map(F=>C[Math.round((F.t0+F.t1)/2/S)]);r={kx:N,ky:C,adc:B,live:V,dt:S,lines:U}}let d=_=>Math.max(0,Math.min(Zh,Math.round(_/r.dt))),f=Kt(a,(_,p,S)=>{_.clearRect(0,0,p,S);let N=[["rf","RF"],["gs","G slice (z)"],["gp","G phase (y)"],["gr","G read (x)"]];s.ev.some(A=>A.ch==="gd")&&N.push(["gd","G diffusion"]),N.push(["sig","Signal"]);let C=92,B=16,V=48,k=(S-V-12)/N.length,D=A=>C+(p-C-B)*A/s.T,R={};for(let A of s.ev)A.area!=null&&!A.blip&&(R[A.ch]=Math.max(R[A.ch]||0,Math.abs(A.amp),A.pe?1/((A.t1-A.t0)*(1-$n)):0));if(_.font=Sn(12),N.forEach(([A,U],F)=>{let G=V+k*(F+.5),X=k*.38;_.strokeStyle=j.line,_.lineWidth=1,_.beginPath(),_.moveTo(C,G+.5),_.lineTo(p-B,G+.5),_.stroke(),_.fillStyle=ci(Ea[A]),_.textAlign="left",_.textBaseline="middle",_.fillText(U,4,G);let Y=(Q,se,Z)=>{let oe=Q.t1-Q.t0;_.globalAlpha=Z,_.beginPath(),_.moveTo(D(Q.t0),G),_.lineTo(D(Q.t0+oe*$n),G-se*X),_.lineTo(D(Q.t1-oe*$n),G-se*X),_.lineTo(D(Q.t1),G),_.closePath(),_.fillStyle=Ea[A],_.fill(),_.globalAlpha=1};for(let Q of s.ev)if(Q.ch===A)if(A==="rf"){_.strokeStyle=Ea.rf,_.lineWidth=2,_.beginPath();for(let se=0;se<=60;se++){let Z=se/60*2-1,oe=Z===0?1:Math.sin(Math.PI*2.5*Z)/(Math.PI*2.5*Z),ce=.5+.5*Math.cos(Math.PI*Z),ee=D(Q.t0+(Q.t1-Q.t0)*se/60),le=G-Q.a*X*1.15*oe*ce;se?_.lineTo(ee,le):_.moveTo(ee,le)}_.stroke(),Q.label&&(_.fillStyle=ci(Ea.rf),_.textAlign="center",_.fillText(Q.label,Math.max(C+30,D((Q.t0+Q.t1)/2)),G-X*1.15*Q.a-10))}else if(Q.pe){let se=1/((Q.t1-Q.t0)*(1-$n))/R[A];for(let Z of[-1,-.5,.5,1])Y(Q,Z*se,.13);Y(Q,Q.amp/R[A],.9)}else Q.blip?Y(Q,.5,.85):Q.area!=null?Y(Q,Q.amp/R[A],.85):(Y(Q,Q.a,.85),Q.label&&(_.fillStyle=ci(Ea[A]),_.textAlign="center",_.fillText(Q.label,D((Q.t0+Q.t1)/2),G-X*Math.abs(Q.a)-9)));if(A==="sig"){for(let Q of s.ev)Q.ch==="adc"&&(_.fillStyle=is(j.rx,.12),_.fillRect(D(Q.t0),G-X,D(Q.t1)-D(Q.t0),X*2));_.strokeStyle=j.ink,_.lineWidth=1.5,_.beginPath();for(let Q=0;Q<=Zh;Q++){let se=r.kx[Q]**2+r.ky[Q]**2,Z=r.live[Q]?Math.exp(-7*se)*Math.cos(26*r.kx[Q])*(.35+.65*r.adc[Q]):0,oe=D(Q*r.dt),ce=G-Z*X;Q?_.lineTo(oe,ce):_.moveTo(oe,ce)}_.stroke()}}),_.textBaseline="alphabetic",s.marks.forEach(([A,U,F],G)=>{let X=12+G*12;_.strokeStyle=j.ink2,_.fillStyle=j.ink2,_.lineWidth=1,_.beginPath(),_.moveTo(D(U),X-4),_.lineTo(D(U),X+4),_.moveTo(D(U),X),_.lineTo(D(F),X),_.moveTo(D(F),X-4),_.lineTo(D(F),X+4),_.stroke(),_.textAlign="center",_.fillStyle=j.paper;let Y=_.measureText(A).width+8;_.fillRect((D(U)+D(F))/2-Y/2,X-7,Y,14),_.fillStyle=j.ink2,_.fillText(A,(D(U)+D(F))/2,X+4)}),s.brk){let A=D(s.brk);_.fillStyle=j.paper,_.fillRect(A-5,V,10,S-V),_.strokeStyle=j.ink3,_.beginPath(),_.moveTo(A-6,S-14),_.lineTo(A-1,V+6),_.moveTo(A+1,S-14),_.lineTo(A+6,V+6),_.stroke()}_.strokeStyle=j.ink,_.lineWidth=1.5,_.beginPath(),_.moveTo(D(n.t),V-4),_.lineTo(D(n.t),S-6),_.stroke()}),u=Kt(o,(_,p,S)=>{_.clearRect(0,0,p,S);let N=or[n.id],C=Math.min(p,S)-44,B=(p-C)/2,V=(S-C)/2-4,k=U=>B+C/2+U*C*.42,D=U=>V+C/2-U*C*.42;_.fillStyle=j.film,_.fillRect(B,V,C,C),_.strokeStyle="rgba(255,255,255,.14)",_.lineWidth=1;for(let U=0;U<N.lines;U++){let F=Math.round(D(l(N,U)))+.5;_.beginPath(),_.moveTo(k(-1),F),_.lineTo(k(1),F),_.stroke()}_.strokeStyle="rgba(255,255,255,.25)",_.beginPath(),_.moveTo(k(0),V+6),_.lineTo(k(0),V+C-6),_.moveTo(B+6,D(0)),_.lineTo(B+C-6,D(0)),_.stroke(),_.strokeStyle="#E8EDF1",_.lineWidth=2;for(let U of n.done)_.beginPath(),_.moveTo(k(-1),D(U)),_.lineTo(k(1),D(U)),_.stroke();let R=d(n.t),A=!1;_.lineWidth=1.5,_.strokeStyle="#F2C14E",_.beginPath();for(let U=1;U<=R;U++){if(!r.live[U])continue;let F=Math.hypot(r.kx[U]-r.kx[U-1],r.ky[U]-r.ky[U-1])>.3;A?F?(_.stroke(),_.setLineDash([3,4]),_.beginPath(),_.moveTo(k(r.kx[U-1]),D(r.ky[U-1])),_.lineTo(k(r.kx[U]),D(r.ky[U])),_.stroke(),_.setLineDash([]),_.beginPath(),_.moveTo(k(r.kx[U]),D(r.ky[U]))):_.lineTo(k(r.kx[U]),D(r.ky[U])):(_.moveTo(k(r.kx[U]),D(r.ky[U])),A=!0)}_.stroke(),_.lineWidth=3.5,_.strokeStyle="#B48CF2";for(let U=1;U<=R;U++)r.adc[U]&&r.adc[U-1]&&(_.beginPath(),_.moveTo(k(r.kx[U-1]),D(r.ky[U-1])),_.lineTo(k(r.kx[U]),D(r.ky[U])),_.stroke());r.live[R]&&(_.fillStyle="#F2C14E",_.beginPath(),_.arc(k(r.kx[R]),D(r.ky[R]),5,0,mt),_.fill()),_.fillStyle=j.ink2,_.font=Sn(12),_.textAlign="center",_.fillText("kx (frequency encoding)",p/2,V+C+18),_.save(),_.translate(B-10,S/2),_.rotate(-Math.PI/2),_.fillText("ky (phase encoding)",0,0),_.restore()}),x=E("div.readouts"),b=E("div");function g(){let _=or[n.id],p=Math.ceil(_.lines/_.perShot);x.innerHTML=`<div><small>Repetition</small><b>${Math.min(n.shot+1,p)} <span>of ${p}</span></b></div><div><small>Lines per repetition</small><b>${_.perShot}</b></div><div><small>Lines filled</small><b>${n.done.length} <span>of ${_.lines}</span></b></div>`}function y(){let _=or[n.id];for(let S of r.lines)n.done.some(N=>Math.abs(N-S)<.02)||n.done.push(S);let p=Math.ceil(_.lines/_.perShot);n.shot++,n.shot>=p&&(n.shot=0,n.hold=1.6),n.t=0,n.shot===0&&n.hold,h(),g()}function M(_){n.id=_,n.shot=0,n.t=0,n.done=[],n.hold=0,h(),g();let p=or[_];b.innerHTML=`<h2>${p.name}</h2><p>${p.text}</p><h3>Where it is used</h3><p>${p.use}</p>`,f.redraw(),u.redraw()}let v=()=>{f.redraw(),u.redraw()};t.append(E("h1",{},"Pulse sequences")),t.append(E("p.lead",{},"A pulse sequence is a score for the three gradient coils and the RF coil. Colours match the 3D model: slice-select on z in blue, phase encoding on y in green, readout on x in red. The yellow dot shows where those gradients have moved the measurement in k-space.")),t.append(E("div.row",{},Pt(Object.entries(or).map(([_,p])=>[_,p.name]),"se",M,"Sequence").el));let m=ut("Pause",()=>{n.play=!n.play,m.textContent=n.play?"Pause":"Play"},"primary");t.append(E("div.row",{},m,ut("Next repetition",()=>{y(),v()}),ut("Clear k-space",()=>M(n.id)))),t.append(Ze({label:"Speed",min:1,max:6,step:1,value:2,fmt:_=>["very slow","slow","normal","fast","faster","fastest"][_-1],onInput:_=>n.speed=[.25,.5,1,2,4,8][_-1]}).el),n.speed=.5,t.append(x,b),t.append(Qt(["In spin echo, watch the dot at the 180\xB0 pulse. It jumps to the diametrically opposite point of k-space (dashed line). That is why the readout prephaser has the same sign as the readout.","In gradient echo there is no jump, so the prephaser is negative. The echo peaks at the instant the dot crosses kx = 0. Find that instant on the signal row.","Count repetitions needed to fill 16 lines with spin echo, then with turbo spin echo. Which echo of the train passes through the centre of k-space? That echo sets the effective TE.","Echo-planar fills everything in one shot. Notice the signal row: later lines are acquired later, after more T2* decay. That decay across k-space is what blurs and distorts EPI.","In diffusion-weighted EPI the two violet lobes are not drawn moving the dot. In reality the first lobe winds the phase of the spins far out along the diffusion direction, the 180\xB0 pulse mirrors it and the second lobe unwinds it, so for stationary spins the readout starts exactly where it would have anyway. Only spins that moved in between keep a net phase."])),t.append(en("How to read any diagram",`<p><b>RF row:</b> when and by how much the magnetization is tipped. <b>Slice row:</b> a gradient under every RF pulse makes it slice-selective; the negative lobe after excitation rephases spins across the slice thickness.</p>
      <p><b>Phase row:</b> the ladder symbol means "a different amplitude each repetition". <b>Read row:</b> the long lobe under the echo is frequency encoding; the lobe before it positions the start of the line.</p>
      <p><b>Area is what counts.</b> Position in k-space is the accumulated area under the gradients. An echo forms whenever the total area on the readout axis returns to zero.</p>`));let P=Da(_=>{if(n.play){if(n.hold>0){n.hold-=_,n.hold<=0&&(n.done=[],g()),v();return}n.t+=_*n.speed*s.T/6,n.t>=s.T&&y(),v()}});return M("se"),{enter(){P.start(),v()},leave(){P.stop()}}}};var Fx=26752e4,Hf=[["CSF",3,j.cryo],["Grey matter",.85,j.ink3],["White matter (mean)",.75,j.ink],["Acute infarct",.4,j.gx]],Ux=[["CSF",[3,3,3]],["Grey matter",[.95,.85,.75]],["Corpus callosum",[1.7,.3,.3]],["Crossing fibres",[1.1,1,.35]],["Acute infarct",[.5,.4,.3]]],Gf={id:"diffusion",title:"Diffusion and DTI",blurb:"b-values, ADC and the tensor",build(i){let e=E("div.stage"),t=E("aside.notebook");i.append(e,t);let n={G:40,d:20,D:40,l:[1.7,.3,.3],az:0,el:0,gaz:0,gel:0},s=()=>Fx**2*(n.G*.001)**2*(n.d*.001)**2*((n.D-n.d/3)*.001)*1e-6,r=E("div.viewport3d",{style:{height:"min(46vh,400px)"}}),a=E("div.vp-note",{},"Ellipsoid: how far water spreads in each direction. Violet arrow: the diffusion gradient direction.");r.append(a);let o=E("canvas",{style:{height:"240px"}});e.append(E("div.fig",{style:{padding:0,border:0,background:"none"}},r),E("div.fig",{},E("h2",{},"Signal against b-value",E("small",{},"S/S0 = exp(\u2212b \xB7 ADC)")),o,E("div.legend",{},...Hf.map(([R,,A])=>E("span",{style:{"--c":A}},E("i"),R)),E("span",{style:{"--c":j.rx}},E("i"),"this tensor, along the gradient"))));let l=()=>{let R=n.az*Math.PI/180,A=n.el*Math.PI/180;return[Math.cos(A)*Math.cos(R),Math.cos(A)*Math.sin(R),Math.sin(A)]},c=()=>{let R=n.gaz*Math.PI/180,A=n.gel*Math.PI/180;return[Math.cos(A)*Math.cos(R),Math.cos(A)*Math.sin(R),Math.sin(A)]};function h(){let R=new H(...l()),A=Math.abs(R.z)>.9?new H(1,0,0):new H(0,0,1),U=new H().crossVectors(A,R).normalize(),F=new H().crossVectors(R,U);return[R,U,F]}let d=R=>{let[A,U,F]=h(),G=new H(...R);return n.l[0]*G.dot(A)**2+n.l[1]*G.dot(U)**2+n.l[2]*G.dot(F)**2};function f(){let[R,A,U]=n.l,F=(R+A+U)/3,G=Math.sqrt(1.5*((R-F)**2+(A-F)**2+(U-F)**2)/(R*R+A*A+U*U));return{md:F,fa:G,ad:R,rd:(A+U)/2}}let u=(R,A,U)=>new H(R,U,-A),x;try{x=new $i({antialias:!0,alpha:!0})}catch{r.append(E("p.empty",{},"The 3D view needs WebGL."))}let b=new Wn,g=new Ft(30,1,.1,50);g.position.set(3.4,2.2,4.2);let y=new Ue(new hs(1,48,32),new xn({color:8947848,roughness:.35,metalness:.05})),M=new la(new H(1,0,0),new H,1.5,j.rx,.16,.08),v;if(x){x.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),r.prepend(x.domElement),v=new Ji(g,x.domElement),v.enablePan=!1,v.enableDamping=!0,v.minDistance=3,v.maxDistance=10,b.add(new Si(16777215,9412781,2.2));let R=new wi(16777215,2);R.position.set(3,5,4),b.add(R);let A=(U,F,G,X)=>{b.add(new dn(new lt().setFromPoints([U.clone().multiplyScalar(-1.5),U.clone().multiplyScalar(1.5)]),new sn({color:F})));for(let[Y,Q]of[[G,-1],[X,1]]){let se=document.createElement("canvas");se.width=128,se.height=64;let Z=se.getContext("2d");Z.font="600 34px "+sc,Z.fillStyle=F,Z.textAlign="center",Z.textBaseline="middle",Z.fillText(Y,64,34);let oe=new ls(new Bi({map:new xi(se),depthTest:!1}));oe.scale.set(.5,.25,1),oe.position.copy(U.clone().multiplyScalar(1.72*Q)),b.add(oe)}};A(u(1,0,0),j.gx,"R","L"),A(u(0,1,0),j.gy,"P","A"),A(u(0,0,1),j.gz,"I","S"),b.add(y,M),new ResizeObserver(()=>{let U=r.clientWidth,F=r.clientHeight;U&&(x.setSize(U,F,!1),g.aspect=U/F,g.updateProjectionMatrix())}).observe(r)}function m(){let[R,A,U]=h(),F=f(),G=.72,X=new rt().makeBasis(u(R.x,R.y,R.z),u(A.x,A.y,A.z),u(U.x,U.y,U.z));y.setRotationFromMatrix(X),y.scale.set(G*Math.sqrt(n.l[0]),G*Math.sqrt(n.l[1]),G*Math.sqrt(n.l[2]));let Y=Math.min(1,F.fa*1.15),Q=.62*(1-Y);y.material.color.setRGB(Q+Y*Math.abs(R.x),Q+Y*Math.abs(R.y),Q+Y*Math.abs(R.z),Bt);let se=c();M.setDirection(u(se[0],se[1],se[2]).normalize())}let P=Kt(o,(R,A,U)=>{R.clearRect(0,0,A,U);let F={x:40,y:14,w:A-54,h:U-52},{X:G,Y:X}=jt(R,F,{xmin:0,xmax:3e3,ymin:0,ymax:1,xticks:[0,500,1e3,1500,2e3,2500,3e3],yticks:[0,.25,.5,.75,1],xlabel:"b (s/mm\xB2)"}),Y=se=>{let Z=[];for(let oe=0;oe<=3e3;oe+=20)Z.push([G(oe),X(Math.exp(-oe*se*.001))]);return Z};Hf.forEach(([,se,Z])=>Dt(R,Y(se),Z,1.8)),Dt(R,Y(d(c())),j.rx,2.6,[6,3]);let Q=Math.min(3e3,s());R.strokeStyle=j.ink,R.lineWidth=1.5,R.beginPath(),R.moveTo(G(Q),F.y-4),R.lineTo(G(Q),F.y+F.h),R.stroke()}),_=E("div.readouts"),p=E("div.readouts");function S(){let R=s(),A=f(),U=d(c());_.innerHTML=`<div><small>b-value</small><b>${je(R,0)} <span>s/mm\xB2</span></b></div><div><small>Diffusion time \u0394 \u2212 \u03B4/3</small><b>${je(n.D-n.d/3,1)} <span>ms</span></b></div><div><small>Shortest possible TE, roughly</small><b>${je(n.D+n.d+15,0)} <span>ms</span></b></div>`,p.innerHTML=`<div><small>FA</small><b>${je(A.fa,2)}</b></div><div><small>MD</small><b>${je(A.md,2)}</b></div><div><small>AD (\u03BB1)</small><b>${je(A.ad,2)}</b></div><div><small>RD</small><b>${je(A.rd,2)}</b></div><div><small>ADC along gradient</small><b>${je(U,2)}</b></div><div><small>Signal left at this b</small><b>${je(100*Math.exp(-R*U*.001),0)} <span>%</span></b></div>`,m(),P.redraw()}t.append(E("h1",{},"Diffusion and DTI")),t.append(E("p.lead",{},"Water molecules wander some 10 to 20 micrometres during an echo time. A pair of strong gradient pulses makes the signal sensitive to that movement, and measuring it in several directions reveals the orientation of the fibres that constrain it.")),t.append(E("h2",{style:{marginTop:"18px"}},"The diffusion weighting"));let N=Ze({label:"Pulse duration \u03B4",min:2,max:40,step:1,value:n.d,unit:"ms",color:j.rx,onInput:R=>{n.d=R,n.D<R+4&&(n.D=R+4,C.set(n.D)),S()}}),C=Ze({label:"Pulse separation \u0394",min:8,max:80,step:1,value:n.D,unit:"ms",color:j.rx,onInput:R=>{n.D=Math.max(R,n.d+4),n.D!==R&&C.set(n.D),S()}});t.append(Ze({label:"Gradient amplitude G",min:5,max:80,step:1,value:n.G,unit:"mT/m",color:j.rx,onInput:R=>{n.G=R,S()}}).el,N.el,C.el,_),t.append(Wt("b = \u03B3\xB2 G\xB2 \u03B4\xB2 (\u0394 \u2212 \u03B4/3)",j.rx)),t.append(E("h2",{style:{marginTop:"22px"}},"The tensor in one voxel")),t.append(E("div.row",{},...Ux.map(([R,A])=>ut(R,()=>{n.l=[...A],B.forEach((U,F)=>U.set(A[F])),S()}))));let B=[0,1,2].map(R=>Ze({label:`\u03BB${R+1}`,min:.1,max:3,step:.05,value:n.l[R],fmt:A=>je(A,2),unit:"\xD710\u207B\xB3 mm\xB2/s",onInput:A=>{n.l[R]=A,S()}}));t.append(...B.map(R=>R.el)),t.append(Ze({label:"Fibre direction: rotate in the axial plane",min:-90,max:90,step:5,value:0,unit:"\xB0",onInput:R=>{n.az=R,S()}}).el,Ze({label:"Fibre direction: tilt towards head",min:-90,max:90,step:5,value:0,unit:"\xB0",onInput:R=>{n.el=R,S()}}).el,Ze({label:"Gradient direction: rotate in the axial plane",min:-90,max:90,step:5,value:0,unit:"\xB0",color:j.rx,onInput:R=>{n.gaz=R,S()}}).el,Ze({label:"Gradient direction: tilt towards head",min:-90,max:90,step:5,value:0,unit:"\xB0",color:j.rx,onInput:R=>{n.gel=R,S()}}).el,p),t.append(Qt(["Leave the gradient at 40 mT/m and double \u03B4. The b-value rises about fourfold. Then look at the shortest TE: strong diffusion weighting costs echo time, and therefore signal. This is why high-performance gradients matter for DWI.","At b = 1000, read the curves: CSF has almost no signal left, an acute infarct keeps most of its signal. Restricted diffusion is bright on DWI and dark on the ADC map.",'Choose "Corpus callosum". With the gradient along the fibres (both at 0\xB0) the signal is low. Turn the gradient 90\xB0: the signal comes back. One direction is not enough to characterise white matter.',"Rotate the fibre direction and watch the colour: red for left-right, green for anterior-posterior, blue for head-foot. That is the convention of every colour FA map.",'Choose "Crossing fibres". Two eigenvalues are large and one small: a disc, not a cigar. FA drops although the tissue is perfectly healthy. A single tensor cannot represent two fibre populations.',"Raise \u03BB2 and \u03BB3 of the corpus callosum while keeping \u03BB1. FA falls and RD rises. This pattern is often read as demyelination, but oedema, crossing fibres and partial volume do the same."])),t.append(en("The physics","<p>The first gradient pulse gives every spin a phase that depends on where it is. The 180\xB0 pulse inverts those phases and the second, identical pulse adds the same position-dependent phase again. For a spin that has not moved, the two cancel. A spin that has moved a distance x along the gradient keeps a net phase \u03B3G\u03B4x. Diffusion is random, so the phases in a voxel are random too, and their sum shrinks:</p>"),Wt("S = S<sub>0</sub> \xB7 e<sup>\u2212b \xB7 ADC</sup>",j.rx),E("div",{html:`<p>The ADC is "apparent" because in tissue it reflects membranes, organelles and fibres, not free water. Since S0 carries T2 weighting, a long-T2 lesion can be bright on DWI without restricted diffusion (<b>T2 shine-through</b>); the ADC map, computed from two or more b-values, removes that.</p>
      <p>In white matter water moves more easily along axons than across them, so ADC depends on direction. Six numbers describe that in the simplest model, a symmetric 3 \xD7 3 <b>tensor</b>; so at least six non-collinear gradient directions plus one b = 0 image are needed, and in practice 30 or more are used for stable estimates.</p>`}),Wt("MD = (\u03BB<sub>1</sub> + \u03BB<sub>2</sub> + \u03BB<sub>3</sub>) / 3",j.ink),Wt("FA = \u221A(3/2) \xB7 \u221A[\u03A3(\u03BB<sub>i</sub> \u2212 MD)\xB2] / \u221A[\u03A3\u03BB<sub>i</sub>\xB2]",j.ink),E("div",{html:`<p>FA runs from 0 (a sphere) to 1 (a line). AD is \u03BB1 and RD is the mean of \u03BB2 and \u03BB3. Diffusivities here are in units of 10\u207B\xB3 mm\xB2/s.</p>
      <p><b>Hardware limits you will meet:</b> eddy currents from the large diffusion lobes shift and shear each direction differently; EPI distorts near the skull base and sinuses; gradient non-linearity changes the true b-value away from the isocentre; and table vibration or patient motion during the lobes causes signal dropout.</p>
      <p class="hint">ADC values are representative for adult brain at b about 1000 s/mm\xB2.</p>`}));let V=0,k=!1,D=()=>{k&&(x&&(v.update(),x.render(b,g)),V=requestAnimationFrame(D))};return S(),{enter(){k=!0,D(),P.redraw()},leave(){k=!1,cancelAnimationFrame(V)}}}};var lr=[["Hardware","machine","The hospital loses mains power overnight. In the morning the field of a superconducting magnet is still at full strength. Why?",["A battery keeps the magnet power supply running","The current circulates without resistance in a closed superconducting loop","The iron in the magnet stays magnetised","The helium compressor has its own generator"],1,"In persistent mode the coil is a closed loop with zero resistance, so the current needs no supply. A long outage is still a problem, because the cold head stops and helium begins to boil off."],["Hardware","machine","What is the job of the thermal radiation shield in the cryostat?",["It blocks radiofrequency interference","It contains the fringe magnetic field","It intercepts heat radiated from the warm outer vessel","It holds the liquid helium"],2,"Vacuum stops conduction and convection but not radiation. The shield, held at about 40 to 50 K by the first stage of the cold head, intercepts radiated heat before it reaches the 4 K vessel."],["Hardware","machine","Active shield coils in a superconducting magnet carry current in the opposite direction to the main coils. Their purpose is to",["improve homogeneity at the isocentre","reduce the fringe field outside the magnet","cancel eddy currents from the gradients","increase the field in the bore"],1,"They cancel most of the external field so the 0.5 mT line sits close to the magnet. They slightly reduce the field in the bore. Eddy currents are dealt with by actively shielded gradient coils, a different thing."],["Hardware","machine","When the x gradient is switched on, what changes across the bore?",["The direction of the main field tilts towards x","A field pointing along x is added","The strength of the field along z varies linearly with x","B1 varies linearly with x"],2,"All three gradient coils add a small field that points along z. What differs is the direction along which its strength changes. That makes Larmor frequency a linear function of position."],["Hardware","machine","The loud knocking during a scan is caused by",["the cold head piston","Lorentz forces on the gradient windings","the RF amplifier switching","helium boiling in the cryostat"],1,"Gradient windings carry large pulsed currents inside a strong static field. The resulting forces flex the coil at audio frequencies. The cold head makes the quiet, regular chirp heard between scans."],["Hardware","machine","Going outwards from the patient, which order is correct?",["Gradient coil, RF body coil, main coils","RF body coil, gradient coil, main coils","Main coils, gradient coil, RF body coil","RF body coil, main coils, gradient coil"],1,"The RF body coil is innermost, then the RF shield and gradient coil in the warm bore, then the cryostat containing the main coils."],["Hardware","machine","A 32-channel head coil gives a better signal-to-noise ratio than the body coil mainly because",["it transmits a stronger B1","each small element is close to the tissue and picks up noise from a small volume","it shortens T1","it is cooled by the helium"],1,'Signal falls with distance from the coil, and a coil receives thermal noise from all the tissue it can "see". Small loops close to the anatomy win on both counts.'],["Hardware","machine","Small steel plates placed in trays inside the gradient coil at installation are",["passive shims","active shields","RF traps","eddy current compensators"],0,"Passive shimming corrects the inhomogeneity of the magnet as built and as sited. Active shimming with coil currents is then done per patient."],["Hardware","suite","A line of bright and dark dots runs across an image at one position in the frequency-encoding direction. The first thing to check is",["the shim","whether the magnet room door was fully closed","the helium level","the patient's position"],1,"Zipper artefact is external RF at a single frequency leaking into the shielded room, most often through a door left ajar or equipment brought inside."],["Hardware","machine","What is a quench?",["A controlled ramp-down for servicing","Sudden loss of superconductivity, with stored energy released as heat and helium boiling off","Failure of the RF amplifier","Loss of the vacuum in the gradient coil"],1,"Part of the wire becomes resistive, heats, and the normal zone spreads. Megajoules of stored energy boil the helium, which must leave through the quench pipe."],["Physics","spins","The Larmor frequency of hydrogen at 3 T is closest to",["42.6 MHz","63.9 MHz","127.7 MHz","298 MHz"],2,"f = 42.58 MHz/T x 3 T = 127.7 MHz. 63.9 MHz is 1.5 T and 298 MHz is 7 T."],["Physics","spins","At equilibrium there is a net magnetization along B0 but no signal in the receive coil. Why?",["The magnetization is too small","A static magnetization along z induces no voltage; only a precessing transverse component does","The receive coil is detuned","T2 has already destroyed it"],1,"Faraday induction needs changing flux. M along z is constant. An RF pulse tips it into the transverse plane, where it precesses and induces a signal."],["Physics","spins","After a 90\xB0 pulse, at a time equal to T1 the longitudinal magnetization has recovered to about",["37%","50%","63%","95%"],2,"Mz = M0(1 - e^-1) = 63%. Likewise at t = T2 the transverse magnetization has fallen to 37%."],["Physics","echo","A 180\xB0 refocusing pulse reverses dephasing caused by",["random spin-spin interactions","static field inhomogeneity","T1 relaxation","diffusion through gradients"],1,"Only dephasing from fixed frequency differences can be undone. That is why the signal of a spin echo decays with T2 and that of a gradient echo with T2*."],["Physics","contrast","Spin echo with TR 500 ms and TE 12 ms. The weighting is",["T1","T2","proton density","T2*"],0,"Short TR preserves T1 differences; short TE minimises T2 differences."],["Physics","contrast","With a long TR, the inversion time that nulls a tissue is approximately",["T1 / 2","0.69 x T1","T1","2 x T1"],1,"Mz = M0(1 - 2e^(-TI/T1)) is zero when TI = T1 ln 2. For fat at 1.5 T (T1 roughly 260 ms) that is about 180 ms. Clinical STIR uses about 150 to 180 ms; the exact value is set empirically, and published fat T1 values vary with method."],["Physics","contrast","Moving the same protocol from 1.5 T to 3 T, which is true of brain tissue?",["T1 shortens","T1 lengthens, T2 changes little","T2 doubles","Proton density doubles"],1,"T1 increases with field strength. T2 is nearly unchanged or slightly shorter. Protocols need a longer TR or different TI at 3 T to keep the same contrast."],["Physics","encoding","The frequency difference between fat and water protons at 1.5 T is about",["3.5 Hz","64 Hz","220 Hz","440 Hz"],2,"3.5 ppm x 63.9 MHz = 224 Hz. It doubles to about 440 Hz at 3 T."],["Physics","encoding","Which change makes the selected slice thinner?",["A weaker slice-select gradient","A stronger slice-select gradient","A wider RF bandwidth","A higher centre frequency"],1,"Thickness = RF bandwidth / (\u03B3\u0304 x gradient). A steeper gradient or a narrower bandwidth both thin the slice. Centre frequency only moves it."],["Physics","kspace","2D spin echo: TR 500 ms, 256 phase-encoding steps, 2 averages. Scan time?",["1 min 4 s","2 min 8 s","4 min 16 s","8 min 32 s"],2,"Time = TR x phase steps x averages = 0.5 x 256 x 2 = 256 s. The number of frequency-encoding samples does not affect it."],["Physics","kspace","The centre of k-space mainly determines",["spatial resolution","image contrast and signal","field of view","slice thickness"],1,"Low spatial frequencies carry the bulk of the signal and the contrast. The periphery carries edges and detail."],["Physics","kspace","Acquiring only every second phase-encoding line, with nothing else changed, causes",["blurring in the phase direction","halving of the field of view, with wrap-around","Gibbs ringing","a herringbone pattern"],1,"Field of view = 1/\u0394k. Doubling the spacing halves the field of view in that direction. Parallel imaging uses coil sensitivities to undo the fold-over."],["Physics","kspace","Ghosts from breathing appear in the phase-encoding direction because",["patients breathe in that direction","successive phase-encoding lines are separated by a whole TR, whereas one readout takes milliseconds","the phase gradient is weaker","fat is shifted in that direction"],1,"The object is effectively frozen during a single readout, but changes between the lines that are collected a TR apart, giving inconsistent phase from line to line."],["Physics","sequences","In a turbo spin echo, the contrast is set mainly by",["the first echo","the last echo","the echo that fills the centre of k-space","the average of all echoes"],2,"That echo time is the effective TE. Echoes placed at the periphery mainly affect sharpness."],["Physics","spins","For a spoiled gradient echo with TR 10 ms in tissue with T1 1000 ms, the flip angle giving most signal is about",["8\xB0","30\xB0","60\xB0","90\xB0"],0,"Ernst angle: cos \u03B1 = e^(-TR/T1) = e^-0.01 = 0.990, \u03B1 about 8\xB0. Large flip angles at very short TR saturate the signal."],["Physics","encoding","Doubling the receiver bandwidth, everything else fixed,",["raises signal-to-noise by 1.4 and doubles chemical shift","lowers signal-to-noise by about 30% and halves chemical shift","doubles scan time","halves the field of view"],1,"Noise rises with the square root of bandwidth, so SNR falls by 1/\u221A2. The fat-water shift in pixels is halved, and the minimum TE shortens."],["Physics","kspace","Parallel imaging with acceleration factor 2 changes signal-to-noise by a factor of",["1 (no change)","at best 1/\u221A2, and worse where the g-factor is high","2","1/4"],1,"Half the data gives \u221A2 less SNR, further divided by the geometry factor, which depends on the coil array and the slice position."],["Diffusion","diffusion","In a Stejskal-Tanner sequence the gradient amplitude is doubled, timings unchanged. The b-value",["doubles","quadruples","is unchanged","increases eightfold"],1,"b = \u03B3\xB2G\xB2\u03B4\xB2(\u0394 - \u03B4/3) depends on G squared."],["Diffusion","diffusion","An acute ischaemic infarct typically appears",["dark on DWI, bright on ADC","bright on DWI, dark on ADC","bright on both","dark on both"],1,"Restricted diffusion keeps signal on DWI (bright) and has a low ADC (dark). Bright on both suggests T2 shine-through."],["Diffusion","diffusion","The minimum data needed to calculate a diffusion tensor is",["one b = 0 image and three directions","one b = 0 image and six non-collinear directions","thirty directions","two b-values in one direction"],1,"A symmetric 3 x 3 tensor has six unknowns. More directions improve precision but six is the mathematical minimum."],["Diffusion","diffusion","On a colour FA map, a tract drawn in green runs",["left-right","anterior-posterior","head-foot","in no consistent direction"],1,"Red is left-right, green anterior-posterior, blue superior-inferior. Brightness is scaled by FA."],["Diffusion","diffusion","A voxel in a region where two healthy tracts cross will typically show",["FA close to 1","reduced FA","zero mean diffusivity","no signal at b = 0"],1,"The single-tensor model averages the two populations into a flatter ellipsoid, so FA is low even though both tracts are intact."],["Safety","suite","In the ACR scheme, the magnet room itself is",["Zone I","Zone II","Zone III","Zone IV"],3,"Zone IV is the scanner room, which always lies inside the restricted Zone III."],["Safety","suite","The IEC whole-body SAR limit in normal operating mode is",["0.4 W/kg","2 W/kg","4 W/kg","10 W/kg"],1,"2 W/kg in normal mode, 4 W/kg in first level controlled mode, 3.2 W/kg for the head."],["Safety","suite","A patient has a cardiac arrest on the scanner table. The correct first actions are",["press the quench button and start resuscitation in the room","start basic life support and move the patient out of the magnet room","call the arrest team into the magnet room with the defibrillator","finish the sequence, then call for help"],1,"Resuscitation equipment is ferromagnetic. Start basic life support, get the patient out of Zone IV to a safe area and resuscitate there. A quench does not remove the field instantly and has its own risks, so it is not part of this."],["Safety","suite","The pull on a ferromagnetic object near the scanner is greatest",["at the isocentre","near the bore opening, where the field changes most steeply","at the 0.5 mT line","equally everywhere in the room"],1,"For an object that is not magnetically saturated, translational force depends on the product of field and its spatial gradient. At the isocentre the field is uniform, so the pull is zero, though torque is still present."]],Vf={id:"quiz",title:"Self-test",blurb:`${lr.length} questions with explanations`,build(i,e){let t=E("div.stage.quizstage"),n=E("aside.notebook");i.append(t,n);let s=["All","Hardware","Physics","Diffusion","Safety"],r={topic:"All",list:[],i:0,score:0,answered:!1,missed:[]},a=E("div.fig.qcard");t.append(a);let o=E("div.readouts"),l=Jn==="radyssey"?"radyssey:mri-physics":"itm-quiz",c={get(){try{return JSON.parse(localStorage.getItem(l)||"{}")}catch{return{}}},set(M){try{localStorage.setItem(l,JSON.stringify(M))}catch{}}},h=l+":attempt",d=()=>{try{sessionStorage.setItem(h,JSON.stringify({topic:r.topic,list:r.list,i:r.i,score:r.score,missed:r.missed}))}catch{}};function f(){try{let M=JSON.parse(sessionStorage.getItem(h)||"null"),v=m=>Array.isArray(m)&&m.every(P=>Number.isInteger(P)&&P>=0&&P<lr.length);return!M||!s.includes(M.topic)||!v(M.list)||!M.list.length||!v(M.missed)||!Number.isInteger(M.i)||M.i<0||M.i>M.list.length||!Number.isInteger(M.score)||M.score<0||M.score>M.i?!1:(Object.assign(r,{topic:M.topic,list:M.list,i:M.i,score:M.score,missed:M.missed}),!0)}catch{return!1}}function u(M,v){r.topic=M,r.list=v||lr.map((m,P)=>P).filter(m=>M==="All"||lr[m][0]===M),r.i=0,r.score=0,r.missed=[],x()}function x(M){if(a.innerHTML="",d(),r.i>=r.list.length){let B=Math.round(100*r.score/r.list.length),V=c.get();!b()&&(V[r.topic]==null||B>V[r.topic])&&(V[r.topic]=B,c.set(V)),!M&&!b()&&typeof window.radysseyEvent=="function"&&window.radysseyEvent("mri-quiz-finished"),a.append(E("p.qmeta",{},"Finished"),E("h2.qtext",{},`${r.score} of ${r.list.length} correct`),E("p",{},r.missed.length?"Go through the ones you missed once more; the explanation links back to the chapter where you can try it yourself.":"Nothing missed in this set."),E("div.row",{},r.missed.length?ut("Retry the ones I missed",()=>{let k=r.missed.slice();u(r.topic,k)},"primary"):null,ut("Start again",()=>u(r.topic)))),g();return}let[v,m,P,_,p,S]=lr[r.list[r.i]];r.answered=!1;let N=E("div.qfb",{"aria-live":"polite"}),C=_.map((B,V)=>E("button.qopt",{type:"button",onclick:()=>{r.answered||(r.answered=!0,C.forEach((k,D)=>{k.disabled=!0,D===p&&k.classList.add("right")}),V===p?r.score++:(C[V].classList.add("wrong"),r.missed.push(r.list[r.i])),N.append(E("p",{},E("b",{},V===p?"Correct. ":"Not quite. "),S),E("div.row",{},ut(r.i+1<r.list.length?"Next question":"See result",()=>{r.i++,x()},"primary"),ut("Open the chapter",()=>e(m),"link"))),g())}},E("b",{},"ABCD"[V]),E("span",{},B)));a.append(E("p.qmeta",{},`${v}, question ${r.i+1} of ${r.list.length}`),E("h2.qtext",{},P),E("div.qopts",{},...C),N),g()}let b=()=>r.list.length!==lr.filter(M=>r.topic==="All"||M[0]===r.topic).length;function g(){let M=c.get()[r.topic];o.innerHTML=`<div><small>Answered</small><b>${Math.min(r.i+(r.answered?1:0),r.list.length)} <span>of ${r.list.length}</span></b></div><div><small>Correct</small><b>${r.score}</b></div><div><small>Best so far, this set</small><b>${M==null?"none":M+"<span> %</span>"}</b></div>`}n.append(E("h1",{},"Self-test")),n.append(E("p.lead",{},"Single best answer. Commit to an answer before reading the explanation; the attempt is what makes it stick. Your best score for each set is kept in this browser only."));let y=f();return n.append(E("div.row",{},Pt(s.map(M=>[M,M]),y?r.topic:"All",M=>u(M),"Topic").el),o),n.append(E("section.block",{},E("h2",{},"How to use this"),E("div",{html:"<p>Do a set cold before you open the chapters, and again a few days after. Questions you get wrong the second time point at the chapter to reopen.</p><p>For every wrong answer, go to the linked chapter and reproduce the effect with the controls. Seeing the fan of spins refocus, or the image fold over when you delete alternate lines, is easier to remember than the sentence that describes it.</p>"}))),y?x(!0):u("All"),{enter(){},leave(){}}}};var cr=(i,e,t="")=>`<table class="ref ${t}"><thead><tr>${i.map(n=>`<th>${n}</th>`).join("")}</tr></thead><tbody>${e.map(n=>`<tr>${n.map(s=>`<td>${s}</td>`).join("")}</tr>`).join("")}</tbody></table>`,Ox=[["Gyromagnetic ratio of \xB9H, \u03B3/2\u03C0","42.58 MHz/T"],["Larmor frequency","63.9 MHz at 1.5 T; 127.7 MHz at 3 T; 298 MHz at 7 T"],["Fat-water chemical shift","3.5 ppm: about 220 Hz at 1.5 T, 440 Hz at 3 T"],["Fat and water in phase / out of phase","1.5 T: out 2.2 ms, in 4.4 ms. 3 T: out 1.1 ms, in 2.2 ms"],["Spin surplus at body temperature","about 5 per million at 1.5 T, 10 per million at 3 T"],["Liquid helium","boils at 4.2 K; 1 litre of liquid gives about 750 litres of gas"],["NbTi wire","superconducting below about 9 to 10 K"],["Earth's magnetic field","about 0.05 mT (0.5 gauss). 1 T = 10,000 gauss"],["Fringe field safety contour","0.5 mT (5 gauss) traditionally; 0.9 mT (9 gauss) in newer IEC editions"],["Gradient performance, clinical","30 to 80 mT/m; slew rate 100 to 200 T/m/s"],["B1 amplitude","tens of microtesla"],["RF wavelength in tissue","about 52 cm at 1.5 T, 26 cm at 3 T"],["SAR limits (IEC 60601-2-33)","whole body 2 W/kg normal, 4 W/kg first level; head 3.2 W/kg"],["Typical brain ADC","CSF 3.0; grey matter 0.8 to 0.9; white matter 0.7 to 0.8; acute infarct below 0.6 (x 10\u207B\xB3 mm\xB2/s)"]],Bx=[["Larmor equation","f = \u03B3\u0304 \xB7 B0","Frequency is proportional to field. Gradients make field, hence frequency, depend on position."],["Flip angle","\u03B1 = \u03B3 \xB7 B1 \xB7 \u03C4","Stronger or longer pulse, larger angle."],["T1 recovery after 90\xB0","Mz = M0 (1 \u2212 e^(\u2212t/T1))","63% at t = T1, about 95% at 3 x T1."],["T2 decay","Mxy = M0 \xB7 e^(\u2212t/T2)","37% left at t = T2."],["T2*","1/T2* = 1/T2 + 1/T2\u2032","T2\u2032 is the reversible part from static field inhomogeneity."],["Spin echo signal","S \u221D PD (1 \u2212 e^(\u2212TR/T1)) e^(\u2212TE/T2)","TR sets T1 weighting, TE sets T2 weighting."],["Null point","TI = T1 \xB7 ln 2 = 0.69 T1","For long TR. Used by STIR and FLAIR."],["Ernst angle","cos \u03B1 = e^(\u2212TR/T1)","Flip angle of maximum signal in spoiled gradient echo."],["Slice thickness","\u0394z = BW(RF) / (\u03B3\u0304 \xB7 Gz)","Steeper gradient or narrower pulse bandwidth, thinner slice."],["Field of view","FOV = BW(receiver) / (\u03B3\u0304 \xB7 Gx) = 1/\u0394k","Sample spacing in k-space sets the field of view."],["Pixel size","\u0394x = FOV / N = 1 / (2 kmax)","Extent of k-space sets resolution."],["Scan time, 2D","T = TR \xD7 N(phase) \xD7 NEX / ETL","Divide further by the parallel imaging factor."],["Scan time, 3D","T = TR \xD7 N(phase) \xD7 N(slice) \xD7 NEX","Why 3D needs very short TR."],["Signal-to-noise","SNR \u221D voxel volume \xD7 \u221A(NEX \xD7 N(phase) \xD7 N(freq) / BW)","That is, voxel volume times the square root of total sampling time."],["Chemical shift in pixels","shift = \u0394f(fat-water) / (BW per pixel)","Low bandwidth, large shift."],["b-value","b = \u03B3\xB2 G\xB2 \u03B4\xB2 (\u0394 \u2212 \u03B4/3)","Stejskal-Tanner, rectangular pulses."],["Diffusion signal","S = S0 \xB7 e^(\u2212b \xB7 ADC)","ADC = ln(S0/S) / b."],["Fractional anisotropy","FA = \u221A(3/2) \xB7 \u221A\u03A3(\u03BBi \u2212 MD)\xB2 / \u221A\u03A3\u03BBi\xB2","0 isotropic, 1 fully anisotropic."]],kx=[["More averages (NEX)","up by \u221ANEX","up in proportion","none","Averages out motion a little"],["Thicker slice","up in proportion","none","worse through-plane","More partial volume"],["Larger field of view, same matrix","up (larger voxels)","none","worse","Less wrap-around"],["Larger phase matrix, same field of view","down","up","better",""],["Higher receiver bandwidth","down by \u221ABW","none (shorter minimum TE)","none","Less chemical shift and distortion"],["Longer TR","up (less saturation)","up","none","Less T1 weighting; more slices fit"],["Longer TE","down","none","none","More T2 weighting"],["Longer echo train (turbo factor)","slightly down","down","blurring","More SAR; brighter fat"],["Parallel imaging, factor R","down by \u221AR \xD7 g","down by R","none","Residual aliasing if pushed"],["3 T instead of 1.5 T","about double","none","none","Longer T1, more SAR, more susceptibility and chemical shift"]],zx=[["Aliasing (wrap-around)","Anatomy outside the field of view","Phase (and slice in 3D)","Larger field of view, phase oversampling, swap phase direction, saturation bands"],["Gibbs (truncation) ringing","Too few samples at a sharp edge","Both, worse in the lower-resolution one","More matrix; filtering"],["Motion ghosting","Movement between phase-encoding lines","Phase","Immobilise, gating, faster sequence, radial sampling, swap phase direction"],["Chemical shift, first kind","Fat misplaced along frequency axis","Frequency (phase in EPI)","Higher bandwidth, fat suppression"],["Chemical shift, second kind (India ink)","Fat and water out of phase in one voxel on gradient echo","All fat-water boundaries","Use an in-phase TE, or a spin echo"],["Susceptibility","Local field distortion near metal, air, blood products","Signal loss and distortion, worst on gradient echo and EPI","Spin echo, short TE, high bandwidth, metal-artefact sequences"],["Zipper","External RF leaking into the room","A line perpendicular to frequency axis","Close the door; remove the source; check the shield"],["Herringbone (spike)","One corrupted k-space sample","Stripes over whole image","Repeat; service call if persistent"],["EPI N/2 ghost","Mismatch between odd and even echoes","Phase, shifted half a field of view","Reference scan correction"],["Dielectric shading","RF wavelength comparable to body size","Central brightening or dark patches at 3 T","Parallel transmit, dielectric pads"],["Magic angle","Tendon at 55\xB0 to B0 has longer T2","Bright tendon on short-TE images","Longer TE; reposition"],["Cross-talk","Imperfect slice profiles excite neighbours","Reduced signal in adjacent slices","Slice gap, interleaving"],["Eddy current distortion","Currents induced in the cryostat by large gradient pulses","Shear and shift, differs by diffusion direction","Shielded gradients, pre-emphasis, post-processing registration"]],Hx=[["B0","The static main field, along z."],["B1","The radiofrequency field, perpendicular to B0, rotating at the Larmor frequency."],["Isocentre","Centre of the magnet; best homogeneity and gradient linearity."],["TR","Repetition time: between successive excitations of the same slice."],["TE","Echo time: from excitation to the centre of the echo."],["TI","Inversion time: from the 180\xB0 inversion pulse to excitation."],["NEX / NSA","Number of excitations (averages)."],["ETL / turbo factor","Echoes collected per excitation in turbo spin echo."],["FID","Free induction decay: the signal straight after an RF pulse."],["SAR","Specific absorption rate, W/kg: RF power deposited in tissue."],["PNS","Peripheral nerve stimulation by switching gradients."],["Slew rate","How fast a gradient can change, T/m/s."],["Shim","Correction of B0 inhomogeneity."],["Quench","Sudden loss of superconductivity."],["g-factor","Position-dependent noise penalty of parallel imaging."],["ADC","Apparent diffusion coefficient."],["FA / MD / AD / RD","Fractional anisotropy, mean, axial and radial diffusivity."],["Phased array","Receive coil made of many independent elements."]],Wf={id:"reference",title:"Reference",blurb:"Numbers, equations, trade-offs, artefacts",build(i){let e=E("div.refpage");i.classList.add("single"),i.append(e);let t=E("input",{type:"search",placeholder:'Filter every table, e.g. "bandwidth" or "phase"',"aria-label":"Filter the reference tables"}),n=E("span.hint");e.append(E("header",{},E("h1",{},"Reference"),E("p.lead",{},"The numbers, equations and trade-offs worth knowing by heart. Values are representative of clinical systems."),E("div.row",{},t,n)));let s=pn.filter(o=>o.color),a=[["Numbers",cr(["Quantity","Value"],Ox)],["Relaxation times used in this atlas (ms)",cr(["Tissue","T1 at 1.5 T","T1 at 3 T","T2 at 1.5 T","T2 at 3 T","T2* at 1.5 T","T2* at 3 T"],s.map(o=>[o.name,o.t1[1.5],o.t1[3],o.t2[1.5],o.t2[3],o.t2s[1.5],o.t2s[3]]))+'<p class="hint">T1 of white matter, grey matter and CSF follows the in vivo human measurements of Rooney et al., Magn Reson Med 2007;57:308-318 (3 T values from their fitted field dependence). T2, T2*, fat and lesion values are rounded teaching values within the published range and vary with measurement method.</p>'],["Equations",cr(["Name","Equation","In words"],Bx,"eqs")],["Parameter trade-offs",cr(["Change","Signal-to-noise","Scan time","Resolution","Also"],kx)],["Artefacts",cr(["Artefact","Cause","Direction or appearance","Remedy"],zx)],["Glossary",cr(["Term","Meaning"],Hx)],["How far to trust these numbers","<p>The content of this atlas was independently reviewed against the cited sources, standard MRI physics texts, the ACR Manual on MR Safety and IEC 60601-2-33. Hardware figures (helium volume, amplifier power, gradient performance, system mass) are typical ranges, not specifications of any one scanner.</p><p><b>Not checked against a primary source:</b> the stored magnetic energy of the main coils, the sensitive depth of a receive loop, and the T2* values in the table above. Treat these as order-of-magnitude figures.</p>"]].map(([o,l])=>{let c=E("section.fig",{html:`<h2>${o}</h2>${l}`});return e.append(c),c});return t.addEventListener("input",()=>{let o=t.value.trim().toLowerCase(),l=0;a.forEach(c=>{let h=!1;c.querySelectorAll("tbody tr").forEach(d=>{let f=!o||d.textContent.toLowerCase().includes(o);d.hidden=!f,f&&(h=!0,l++)}),c.hidden=!h}),n.textContent=o?`${l} matching row${l===1?"":"s"}`:""}),{enter(){},leave(){}}}};var oi=[Pf,If,Lf,Df,Nf,Ff,Bf,zf,Gf,Vf,Wf],Ql=Jn==="radyssey",ys=document.getElementById("rail"),Gx=document.getElementById("main"),ec=document.getElementById("menu"),Vx=document.getElementById("topbar"),Wx=document.getElementById("topbar-title"),Aa=new Map,Qi=null,qx=window.matchMedia("(max-width:940px)"),qf=i=>{let e=oi.indexOf(Qi)+i;e>=0&&e<oi.length&&Ra(oi[e].id)},Xf=E("button",{type:"button","aria-label":"Previous chapter",onclick:()=>qf(-1)},"\u2039"),Yf=E("button",{type:"button","aria-label":"Next chapter",onclick:()=>qf(1)},"\u203A");function Zf(i){let e=document.body.classList.contains("drawer");document.body.classList.remove("drawer"),ec.setAttribute("aria-expanded","false"),e&&i&&ec.focus()}function Ra(i){let e=oi.find(r=>r.id===i)||oi[0];if(Zf(),Qi&&Qi.id===e.id)return;if(Qi&&(Aa.get(Qi.id).api.leave(),Aa.get(Qi.id).el.hidden=!0),!Aa.has(e.id)){let r=E("section.chapter",{"data-id":e.id});Gx.append(r),Aa.set(e.id,{el:r,api:e.build(r,Ra)}),Ql&&(r.querySelector(".notebook")||r.querySelector(".refpage")||r).append(E("p.hint.edu",{},"For education only, not clinical advice."))}let t=Aa.get(e.id);t.el.hidden=!1,t.api.enter();let n=!!Qi;Qi=e;let s=oi.indexOf(e);[...ys.querySelectorAll("button[data-id]")].forEach(r=>r.setAttribute("aria-current",String(r.dataset.id===e.id))),Wx.textContent=`${s+1} of ${oi.length}: ${e.title}`,Xf.disabled=s===0,Yf.disabled=s===oi.length-1,n&&qx.matches&&window.scrollTo(0,0);try{history.replaceState(null,"","#"+e.id)}catch{}}function $h(){ys.append(E("div.brand",{},E("strong",{},Ql?"Inside the magnet":"Inside the Magnet"),E("span",{},"MRI hardware and physics, taken apart")));let i=E("ol");oi.forEach((e,t)=>i.append(E("li",{},E("button",{type:"button","data-id":e.id,onclick:()=>Ra(e.id)},E("b",{},String(t+1).padStart(2,"0")),E("span",{},e.title),E("small",{},e.blurb))))),ys.append(i),ys.append(E("p.railnote",{},"Values are representative of clinical 1.5 T and 3 T systems and vary by vendor, model and measurement method.")),Ql&&ys.append(E("p.railnote",{},"For education only, not clinical advice. ",E("a",{href:"../about.html#feedback"},"Report an error"))),Vx.append(E("span.tb-nav",{},Xf,Yf)),ec.addEventListener("click",()=>{let e=document.body.classList.toggle("drawer");if(ec.setAttribute("aria-expanded",String(e)),e){let t=ys.querySelector("button[aria-current=true]")||ys.querySelector("button");t&&t.focus()}}),window.addEventListener("keydown",e=>{e.key==="Escape"&&Zf(!0)}),Ra((location.hash||"").slice(1)||oi[0].id),window.addEventListener("hashchange",()=>Ra((location.hash||"").slice(1)))}if(Ql){let i=()=>{document.documentElement.dataset.theme==="dark"!==Li&&location.reload()};window.addEventListener("rdy-theme",i);let e=window.matchMedia("(prefers-color-scheme: dark)");e.addEventListener&&e.addEventListener("change",()=>setTimeout(i,0));let t=['500 14px "Barlow Condensed"','600 14px "Barlow Condensed"',"400 14px Lexend"],n=document.fonts?Promise.all(t.map(s=>document.fonts.load(s))):Promise.resolve();Promise.race([n,new Promise(s=>setTimeout(s,1500))]).then($h,$h)}else $h();})();

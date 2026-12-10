var J,l1,ja,bc,Na,$a,d1,ca,M1,Qa,Da,C$,Pc=Symbol.for("pv"),sa={},pa=[],O$=/^m(i|n|o|s|text|space)$/,k1=Array.isArray,Ua=pa.slice,Hc=Object.assign;function _c(a){a&&a.parentNode&&a.remove()}function wc(a,c,$){var s,p,y,v={},d=arguments.length;for(y in c)y=="key"?s=c[y]:y=="ref"&&typeof a!="function"?p=c[y]:v[y]=c[y];return d>2&&(v.children=d>3?Ua.call(arguments,2):$),qc(a,v,s,p,null)}function qc(a,c,$,s,p){var y={type:a,props:c,key:$,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Pc,__v:p||++l1,__i:-1,__u:0};return!p&&J.vnode&&J.vnode(y),y}function Lc(a){return a.children}function oc(a,c){this.props=a,this.context=c,this.__g=0}function Yc(a,c){if(c!=null){for(var $;c<a.__k.length;c++)if(($=a.__k[c])&&$.__e)return $.__e;if(typeof a.type!="function"||a.props.__P)return null}return a.__&&Yc(a.__,a.__i+1)}function y1(a){(8&a.__g||(a.__g|=8,bc.push(a),$a++))&&Na==J.debounceRendering||((Na=J.debounceRendering)||queueMicrotask)(u1)}function u1(){try{for(var a,c,$,s,p,y,v,d=1;bc.length;)if(J.__k&&J.__k(),bc.length>d&&bc.sort(d1),a=bc.shift(),d=bc.length,a&&8&a.__g&&(p=a.__P)&&(s=(c=a.__v).__e,y=[],v=[],($=Hc({constructor:Pc},c)).__v=c.__v+1,J.vnode&&J.vnode($),za(p,$,c,a.__n,p.namespaceURI,32&c.__u?[s]:null,y,s||Yc(c),32&c.__u,v),$.__v=c.__v,$.__.__k[$.__i]=$,o1(y,$,v),c.__=c.__e=null,$.__e!=s))for(;($=$.__)&&$.__c&&!$.props.__P;)$.__e=null,$.__k.some(function(x){return x&&($.__e=x.__e)})}finally{($a=bc.length)&&(Na||queueMicrotask)(u1)}}function x1(a,c,$,s,p,y,v,d,x,k,M){var W,A,u,X,w,z,F,D=s.__k||pa;for(k1(c)||(c=[c]),x=E$($,c,D,x,z=c.length),W=0;W<z;W++)(u=$.__k[W])!=null&&(A=~u.__i&&D[u.__i]||sa,u.__i=W,F=za(a,u,A,p,y,v,d,x,k,M),X=u.__e,(A.ref!=u.ref||8&A.__u)&&(A.ref&&Ga(A.ref,null,u,A),u.ref&&M.push(u.ref,u.__c||X,u)),w=w||X,!(4&u.__u)||u.__v&&x&&x==A.__e&&typeof u.type=="function"?typeof u.type=="function"&&F!==void 0?x=F:X&&(x=X.nextSibling):x=R1(u,x,a,!A.__v),A.__&&(A.__=A.__e=null),u.__u&=-21);return $.__e=w,x}function E$(a,c,$,s,p){var y,v,d,x,k,M,W,A,u,X=$.length,w=X,z=0,F=0,D=a.__k=Array(p);for(y=0;y<p;y++)(v=c[y])!=null&&typeof v!="boolean"&&typeof v!="function"?(typeof v!="object"||v.constructor===String?v=D[y]=qc(null,v):k1(v)?v=D[y]=qc(Lc,{children:v}):v.constructor===Pc&&v.__b?v=D[y]=qc(v.type,v.props,v.key,v.ref,v.__v):D[y]=v,x=y+z,v.__=a,v.__b=a.__b+1,d=null,~(k=v.__i=I$(v,$,x,w))&&(w--,(d=$[k])&&(d.__u|=2)),d&&d.__v?(v.__u|=16,k==x-1?z--:k==x+1?z++:k!=x&&(k>x?z--:z++,F=1)):(~k||(p>X?z--:p<X&&z++),typeof v.type!="function"&&(v.__u|=4))):D[y]=null;if(F){for(M=[],W=[],y=0;y<p;y++)if((v=D[y])&&16&v.__u){for(z=0,A=M.length;z<A;)M[u=z+A>>1]<v.__i?z=u+1:A=u;M[z]=v.__i,W[y]=z+1}for(z=M.length;y--;)W[y]&&(W[y]==z?z--:D[y].__u|=4)}if(w)for(y=0;y<X;y++)!(d=$[y])||2&d.__u||(d.__e==s&&(s=Yc(d)),Fa(d,d));return s}function R1(a,c,$,s){var p,y,v,d,x;if(typeof a.type=="function"){if(a.props.__P)return c;if(p=a.__k)for(y=0;y<p.length;y++)(v=p[y])&&(v.__=a,c=R1(v,c,$,!1));return c}for(c&&!c.parentNode&&(c=Yc(a))&&!c.parentNode&&(c=null),d=a.__e,x=c;x&&x.nodeType==8;)x=x.nextSibling;for(d!=x&&(!s&&$.moveBefore&&d.parentNode?$.moveBefore(d,c):$.insertBefore(d,c||null)),c=d;(c=c&&c.nextSibling)&&c.nodeType==8&&!c.data.startsWith("$s"););return c}function I$(a,c,$,s){var p,y=a.key,v=a.type,d=c[$],x=d&&!(2&d.__u);if(d===null&&y==null||x&&y==d.key&&v==d.type)return $;if(s>(x?1:0)){for(p=$-1;p>=0;p--)if((d=c[p])&&!(2&d.__u)&&y==d.key&&v==d.type)return p;for(p=$+1;p<c.length;p++)if((d=c[p])&&!(2&d.__u)&&y==d.key&&v==d.type)return p}return-1}function v1(a,c,$){$==null&&($=""),c[0]=="-"?a.setProperty(c,$):a[c]=$}function tc(a,c,$,s,p){var y,v;if(c=="style")if(typeof $=="string")a.style.cssText=$;else{if(typeof s=="string"&&(a.style.cssText=s=""),s)for(c in s)$&&c in $||v1(a.style,c);if($)for(c in $)s&&$[c]===s[c]||v1(a.style,c,$[c])}else if(c[0]=="o"&&c[1]=="n")typeof $!="function"&&($=null),(a.__e||(a.__e={}))[c]=$,$&&typeof s=="function"||(v=Da[c]||(Da[c]=q$(c)),(a.__a||(a.__a={}))[c]=Qa,y=c!=(c=c.replace(M1,"$1")),(c=c.slice(2))[0]<"a"&&(c=c.toLowerCase()),$?a.addEventListener(c,v,y):a.removeEventListener(c,v,y));else{if(p=="http://www.w3.org/2000/svg")c=c.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(c!="width"&&c!="height"&&c!="href"&&c!="list"&&c!="form"&&c!="tabIndex"&&c!="download"&&c!="rowSpan"&&c!="colSpan"&&c!="role"&&c!="popover"&&c in a)try{return void(a[c]=$==null?"":$)}catch(d){}if(typeof $=="function")return;$==null||$===!1&&c[4]!="-"?a.removeAttribute(c):a.setAttribute(c,c=="popover"&&$==1?"":$)}}function q$(a){return function(c){var $=this.__e;if($){if($=$[a],c[ca]==null)c[ca]=Qa++;else if(c[ca]<this.__a[a])return;return $(J.event?J.event(c):c)}}}function za(a,c,$,s,p,y,v,d,x,k){var M,W,A,u,X,w,z,F,D,S,O,Ja,a1,$1,Wc,s1,Rc,Ac,lc=c.type;if(c.constructor!==Pc)return null;128&$.__u&&(x=32&$.__u,M=$.__c.__z)&&(c.__u|=x,W=y=[],M.nodeType==8?d=aa(M,y):y.push(M),d=y[0]||d),(M=J.__b)&&M(c);c:if(typeof lc=="function"){A=v.length;try{if(F=c.props,D=(M=lc.prototype)&&M.render,S=(M=lc.contextType)&&s[M.__c],O=M?S?S.props.value:M.__:s,(u=$.__c)?(c.__c=u,2&u.__g&&(u.__g|=1)):(D?c.__c=u=new lc(F,O):(c.__c=u=new oc(F,O),u.constructor=lc,u.render=w$),S&&S.sub(u),u.state||(u.state={}),u.__n=s,u.__g|=8,u.__h=[],u.__k=[]),D&&(u.__s||(u.__s=u.state),lc.getDerivedStateFromProps&&(u.__s==u.state&&(u.__s=Hc({},u.__s)),Hc(u.__s,lc.getDerivedStateFromProps(F,u.__s)))),X=u.props,w=u.state,u.__v=c,$.__c){if(F!==X&&D&&!lc.getDerivedStateFromProps&&u.componentWillReceiveProps&&u.componentWillReceiveProps(F,O),c.__v==$.__v&&!(8&u.__g)||!(4&u.__g)&&u.shouldComponentUpdate&&u.shouldComponentUpdate(F,u.__s,O)===!1){c.__v!=$.__v&&(u.props=F,u.state=u.__s,u.__g&=-9),c.__e=$.__e,c.__k=$.__k,c.__k.some(function(m){m&&(m.__=c)}),pa.push.apply(u.__h,u.__k),u.__k=[],u.__h.length&&v.push(u),d=Yc($);break c}u.componentWillUpdate&&u.componentWillUpdate(F,u.__s,O),D&&u.componentDidUpdate&&u.__h.push(function(){u.componentDidUpdate(X,w,z)})}else D&&!lc.getDerivedStateFromProps&&u.componentWillMount&&u.componentWillMount(),D&&u.componentDidMount&&u.__h.push(u.componentDidMount);u.context=O,u.props=F,u.__P=a,u.__g&=-5,Ja=J.__r,a1=D?1:25;do u.__g&=-9,Ja&&Ja(c),M=u.render(u.props,u.state=u.__s,u.context);while(8&u.__g&&--a1);D&&(pa.push.apply(u.__h,u.__k),u.__k=[]),u.state=u.__s,u.getChildContext&&(s=Hc({},s,u.getChildContext())),D&&$.__c&&u.getSnapshotBeforeUpdate&&(z=u.getSnapshotBeforeUpdate(X,w)),$1=M&&M.type===Lc&&M.key==null?M.props.children:M,F.__P&&(M=d,p=(a=F.__P).namespaceURI,x=y=null,$.props&&$.props.__P!=a&&($.__k.some(function(m){m&&Fa(m,m)}),$.__k=null),d=$.__k&&Yc($,0)),d=x1(a,$1,c,$,s,p,y,v,d,x,k),F.__P&&(c.__e=null,d=M),c.__u&=-161,W&&W.some(_c),u.__h.length&&v.push(u),1&u.__g&&(u.__g&=-4)}catch(m){if(v.length=A,c.__v=null,x||y)if(m&&m.then){if(c.__u|=128|x,y){for(~(Rc=y.indexOf(d||void 0))||(Rc=y.length);(Ac=y[Rc-1])&&Ac.nodeType==8;)Rc--;for(;Rc<y.length;Rc++)if(Ac=y[Rc])if(y[Rc]=null,Wc){if(Ac==s1)break}else{if(Ac.nodeType!=8)break;Ac.data.startsWith("$s")&&(s1=aa(Wc=Ac))}}if(!Wc){for(;d&&d.nodeType==8&&d.nextSibling;)d=d.nextSibling;Wc=d}(M=aa(Wc=c.__c.__z||(c.__c.__z=Wc)))?(c.__e=Wc,d=M):c.__e=d,d=d&&d.nextSibling}else y&&y.some(_c);else c.__e=$.__e;c.__k||(c.__k=$.__k||[]),c.__k.some(function(p1){p1&&(p1.__=c)}),m&&m.then||b1(c),(M=$.__c)&&M.__v!=c&&((c.__c=M).__v=c),J.__e(m,c,$)}}else d=c.__e=P$($.__e,c,$,s,p,y,v,x,k,a);return(M=J.diffed)&&M(c),d}function aa(a,c){if(a&&a.nodeType==8&&a.data.startsWith("$s"))for(var $=1;a=a.nextSibling;){if(a.nodeType==8){if(a.data.startsWith("$s"))$++;else if(a.data.startsWith("/$s")&&!--$)return a}c&&c.push(a)}}function b1(a){a&&(a.__c&&(a.__c.__g|=4),a.__k&&a.__k.some(b1))}function o1(a,c,$){for(var s=0;s<$.length;)Ga($[s++],$[s++],$[s++]);J.__c&&J.__c(c,a),a.some(function(p){try{a=p.__h,p.__h=[],a.some(function(y){y.call(p)})}catch(y){J.__e(y,p.__v)}})}function P$(a,c,$,s,p,y,v,d,x,k){var M,W,A,u,X,w,z,F,D=$.props||sa,S=c.props,O=c.type;if(O=="svg"?p="http://www.w3.org/2000/svg":O=="math"?p="http://www.w3.org/1998/Math/MathML":p||(p="http://www.w3.org/1999/xhtml"),y){for(M=0;M<y.length;M++)if((X=y[M])&&(O?X.localName==O:X.nodeType==3)){a=X,y[M]=null;break}}if(!a){if(F=k.ownerDocument||document,!O)return F.createTextNode(S);a=F.createElementNS(p,O,S.is?S:k),d&&(J.__m&&J.__m(c,y),d=!1),y=null}if(O){if(k=O=="template"&&a.content||a,y=O=="textarea"&&S.defaultValue!=null?null:y&&Ua.call(k.childNodes),!d&&y)for(D={},M=0;M<a.attributes.length;M++)D[(X=a.attributes[M]).name]=X.value;for(M in D)X=D[M],M=="dangerouslySetInnerHTML"?A=X:M=="children"||(M in S)||M=="value"&&("defaultValue"in S)||M=="checked"&&("defaultChecked"in S)||tc(a,M,null,X,p);for(M in S)X=S[M],M=="children"?u=X:M=="dangerouslySetInnerHTML"?W=X:M=="value"?w=X:M=="checked"?z=X:d&&typeof X!="function"||D[M]===X||tc(a,M,X,D[M],p);W?(d||A&&(W.__html==A.__html||W.__html==a.innerHTML)||(a.innerHTML=W.__html),c.__k=[]):(A&&(a.textContent=""),(O=="foreignObject"||p=="http://www.w3.org/1998/Math/MathML"&&O$.test(O))&&(p="http://www.w3.org/1999/xhtml"),x1(k,u,c,$,s,p,y,v,y?y[0]:$.__k&&Yc($,0),d,x),y&&y.some(_c)),d&&O!="textarea"||(M="value",O=="progress"&&w==null?a.removeAttribute(M):w==null||w===a[M]&&(O!="progress"||w)||tc(a,M,w,D[M],p),M="checked",z!=null&&z!=a[M]&&tc(a,M,z,D[M],p))}else D===S||d&&a.data==S||(a.data=S);return a}function Ga(a,c,$,s){try{typeof a=="function"?c?c.__x=a(c)||1:s&&(s=s.__c||s.__e)&&(c=s.__x)&&(s.__x=null,typeof c=="function"?c():a(null)):a.current=c}catch(p){J.__e(p,$)}}function Fa(a,c,$){var s,p,y,v;if(J.unmount&&J.unmount(a),!(s=a.ref)||s.current&&s.current!=a.__e||Ga(s,null,c,a),s=a.__c){if(s.componentWillUnmount)try{s.componentWillUnmount()}catch(d){J.__e(d,c)}s.__P=s.__n=null}if(s=a.__k)for(v=0;v<s.length;v++)s[v]&&Fa(s[v],c,typeof a.type!="function"||$&&!a.props.__P);$||((s=a.__c)&&(s=s.__z)&&(p=aa(s,y=[]))&&(s==a.__e&&y.some(_c),_c(p),_c(s)),_c(a.__e)),a.__e=a.__c=a.__=null}function w$(a,c,$){return this.constructor(a,$)}function ya(a,c){var $,s,p,y;J.__&&J.__(a,c),c.nodeType==9&&(c=c.documentElement),s=($=a&&32&a.__u)?null:c.__k,c.__k=qc(Lc,{children:[a]}),p=[],y=[],za(c,c.__k,s||sa,sa,c.namespaceURI,s?null:c.firstChild?Ua.call(c.childNodes):null,p,s?s.__e:c.firstChild,$,y),o1(p,c.__k,y),c.__k.props.children=null}J={__e:function(a,c,$,s){for(var p,y,v;c=c.__;)if((p=c.__c)&&(c=p.__v)&&!(1&p.__g)){p.__g|=4;try{if((v=(y=p.constructor)&&y.getDerivedStateFromError)&&p.setState(y.getDerivedStateFromError(a)),p.componentDidCatch&&(p.componentDidCatch(a,s||{}),v=1),v&&8&p.__g)return void(p.__g|=2)}catch(d){a=d}}throw $a=0,a}},l1=0,ja=function(a){return a!=null&&a.constructor===Pc},oc.prototype.setState=function(a,c){var $=this.__s;$&&$!=this.state||($=this.__s=Hc({},this.state)),typeof a=="function"&&(a=a(Hc({},$),this.props)),a&&(Hc($,a),this.__v&&(c&&this.__k.push(c),y1(this)))},oc.prototype.forceUpdate=function(a){this.__v&&(this.__g|=4,a&&this.__h.push(a),y1(this))},oc.prototype.render=Lc,bc=[],$a=0,d1=function(a,c){return a.__v.__b-c.__v.__b},ca=Symbol(),M1=/(PointerCapture)$|Capture$/i,Qa=0,Da={},C$=0;var V1=function(a,c,$,s){var p;c[0]=0;for(var y=1;y<c.length;y++){var v=c[y++],d=c[y]?(c[0]|=v?1:2,$[c[y++]]):c[++y];v===3?s[0]=d:v===4?s[1]=Object.assign(s[1]||{},d):v===5?(s[1]=s[1]||{})[c[++y]]=d:v===6?s[1][c[++y]]+=d+"":v?(p=a.apply(d,V1(a,d,$,["",null])),s.push(p),d[0]?c[0]|=2:(c[y-2]=0,c[y]=p)):s.push(d)}return s},T1=new Map;function na(a){var c=T1.get(this);return c||(c=new Map,T1.set(this,c)),(c=V1(this,c.get(a)||(c.set(a,c=function($){for(var s,p,y=1,v="",d="",x=[0],k=function(A){y===1&&(A||(v=v.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?x.push(0,A,v):y===3&&(A||v)?(x.push(3,A,v),y=2):y===2&&v==="..."&&A?x.push(4,A,0):y===2&&v&&!A?x.push(5,0,!0,v):y>=5&&((v||!A&&y===5)&&(x.push(y,0,v,p),y=6),A&&(x.push(y,A,0,p),y=6)),v=""},M=0;M<$.length;M++){M&&(y===1&&k(),k(M));for(var W=0;W<$[M].length;W++)s=$[M][W],y===1?s==="<"?(k(),x=[x],y=3):v+=s:y===4?v==="--"&&s===">"?(y=1,v=""):v=s+v[0]:d?s===d?d="":v+=s:s==='"'||s==="'"?d=s:s===">"?(k(),y=1):y&&(s==="="?(y=5,p=v,v=""):s==="/"&&(y<5||$[M][W+1]==="\u003e")?(k(),y===3&&(x=x[0]),y=x,(x=x[0]).push(2,0,y),y=0):s===" "||s==="\t"||s===`
`||s==="\r"?(k(),y=2):v+=s),y===3&&v==="!--"&&(y=4,x=x[0])}return k(),x}(a)),c),arguments,[])).length>1?c:c[0]}var l=na.bind(wc);var J1,Nc,W1,S$=Object.is,A1=0,N1=[],va=[],i=J,_1=i.__r,H1=i.diffed,Y1=i.__c,L1=i.unmount;function B$(a){var c=J1++;i.__h&&i.__h(Nc,c,A1||a),A1=0;var $=Nc.__H||(Nc.__H={__:[],__h:[]});return $.__[c]||($.__[c]={})}function Ca(a,c){var $=B$(7);return h$($.__H,c)&&($.__=a(),$.__H=c),$.__}function D1(a){for(var c,$=[],s=function(){try{Sc(c)}catch(p){a?i.__e(p,{__:(c=c.__P)&&c.__v}):(c.__c=function(){throw p},$.push(c))}};c=va.shift();)s();va=$}function g$(){var a;do for(D1(1);a=N1.shift();){var c=a.__H;if(a.__P&&c)try{c.__h.some(Sc),c.__h.some(Ka),c.__h=[]}catch($){c.__h=[],i.__e($,a.__v)}}while(va.length)}i.__k=D1,i.__r=function(a){_1&&_1(a);var c=a.__c,$=c.__H;$&&(Nc==c?c.__h=[]:($.__h.some(Sc),$.__h.some(Ka)),$.__h=[],$.__.some(function(s){s.__N&&(s.__=s.__N),s.u=s.__N=void 0})),Nc=c,J1=0},i.diffed=function(a){H1&&H1(a);var c=a.__c;c&&c.__H&&(c.__H.__h.length&&Z1(N1.push(c)),c.__H.__.some(function($){$.u&&($.__H=$.u)})),Nc=null},i.__c=function(a,c){c.some(function($){try{$.__h.some(Sc),$.__h=$.__h.filter(function(s){return!s.__||Ka(s)})}catch(s){$.__h=[function(){throw s}]}}),Y1&&Y1(a,c)},i.unmount=function(a){L1&&L1(a);var c,$,s=a.__c;s&&s.__H&&(s.__H.__.some(function(p){try{if(p.__P&&p.__c){if($===void 0){for($=a.__;$&&(!$.__c||!$.__c.__P);)$=$.__;$=$&&$.__c}p.__P=$,Z1(va.push(p))}else Sc(p)}catch(y){c=y}}),s.__H=void 0,c&&i.__e(c,s.__v))};var X1=typeof requestAnimationFrame=="function";function i$(a){var c=function(){clearTimeout($),X1&&cancelAnimationFrame(s),setTimeout(a)},$=setTimeout(c,35),s=X1&&requestAnimationFrame(c)}function Z1(a){a!=1&&W1==i.requestAnimationFrame||((W1=i.requestAnimationFrame)||i$)(g$)}function Sc(a){var c=a.__c;typeof c=="function"&&(a.__c=void 0,c())}function Ka(a){a.__c=a.__()}function h$(a,c){return!a||a.length!=c.length||c.some(function($,s){return!S$($,a[s])})}var f$=Symbol.for("preact-signals");function ka(){if(!(dc>1)){var a,c=!1;(function(){var p=da;da=void 0;while(p!==void 0){var y=p.S;if(y.v===p.v){for(var v=y.t;v!==void 0;v=v.x)if(v.i===p.i)v.i=y.i}p=p.o}})();while(gc!==void 0){var $=gc;gc=void 0,la++;while($!==void 0){var s=$.u;if($.u=void 0,$.f&=-3,!(8&$.f)&&Q1($))try{$.c()}catch(p){if(!c)a=p,c=!0}$=s}}if(la=0,dc--,c)throw a}else dc--}function Ea(a){if(dc>0)return a();Oa=++e$,dc++;try{return a()}finally{ka()}}var Bc,n=void 0;function ic(a){var c=n,$=Bc;n=void 0,Bc=void 0;try{return a()}finally{n=c,Bc=$}}var gc=void 0,dc=0,la=0,e$=0,Oa=0,da=void 0,Ma=0;function j1(a){if(n!==void 0){var c=a.n;if(c===void 0||c.t!==n){if(c={i:0,S:a,p:n.s,n:void 0,t:n,e:void 0,x:void 0,r:c},n.s!==void 0)n.s.n=c;if(n.s=c,a.n=c,32&n.f)a.S(c);return c}else if(c.i===-1){if(c.i=0,c.n!==void 0){if(c.n.p=c.p,c.p!==void 0)c.p.n=c.n;c.p=n.s,c.n=void 0,n.s.n=c,n.s=c}return c}}}function q(a,c){this.v=a,this.i=0,this.n=void 0,this.t=void 0,this.l=0,this.W=c==null?void 0:c.watched,this.Z=c==null?void 0:c.unwatched,this.name=c==null?void 0:c.name}q.prototype.brand=f$;q.prototype.h=function(){return!0};q.prototype.S=function(a){var c=this,$=this.t;if($!==a&&a.e===void 0)if(a.x=$,this.t=a,$!==void 0)$.e=a;else ic(function(){var s;(s=c.W)==null||s.call(c)})};q.prototype.U=function(a){var c=this;if(this.t!==void 0){var{e:$,x:s}=a;if($!==void 0)$.x=s,a.e=void 0;if(s!==void 0)s.e=$,a.x=void 0;if(a===this.t){if(this.t=s,s===void 0)ic(function(){var p;(p=c.Z)==null||p.call(c)})}}};q.prototype.subscribe=function(a){var c=this;return t(function(){var $=c.value;ic(function(){return a($)})},{name:"sub"})};q.prototype.valueOf=function(){return this.value};q.prototype.toString=function(){return this.value+""};q.prototype.toJSON=function(){return this.value};q.prototype.peek=function(){var a=this;return ic(function(){return a.value})};Object.defineProperty(q.prototype,"value",{get:function(){var a=j1(this);if(a!==void 0)a.i=this.i;return this.v},set:function(a){if(a!==this.v){if(la>100)throw Error("Cycle detected");(function($){if(dc!==0&&la===0){if($.l!==Oa)$.l=Oa,da={S:$,v:$.v,i:$.i,o:da}}})(this),this.v=a,this.i++,Ma++,dc++;try{for(var c=this.t;c!==void 0;c=c.x)c.t.N()}finally{ka()}}}});function V(a,c){return new q(a,c)}function Q1(a){for(var c=a.s;c!==void 0;c=c.n)if(c.S.i!==c.i||!c.S.h()||c.S.i!==c.i)return!0;return!1}function U1(a){for(var c=a.s;c!==void 0;c=c.n){var $=c.S.n;if($!==void 0)c.r=$;if(c.S.n=c,c.i=-1,c.n===void 0){a.s=c;break}}}function z1(a){var c=a.s,$=void 0;while(c!==void 0){var s=c.p;if(c.i===-1){if(c.S.U(c),s!==void 0)s.n=c.n;if(c.n!==void 0)c.n.p=s}else $=c;if(c.S.n=c.r,c.r!==void 0)c.r=void 0;c=s}a.s=$}function Xc(a,c){q.call(this,void 0,c),this.x=a,this.s=void 0,this.g=Ma-1,this.f=4}Xc.prototype=new q;Xc.prototype.h=function(){if(this.f&=-3,1&this.f)return!1;if((36&this.f)==32)return!0;if(this.f&=-5,this.g===Ma)return!0;if(this.g=Ma,this.f|=1,this.i>0&&!Q1(this))return this.f&=-2,!0;var a=n;try{U1(this),n=this;var c=this.x();if(16&this.f||this.v!==c||this.i===0)this.v=c,this.f&=-17,this.i++}catch($){this.v=$,this.f|=16,this.i++}return n=a,z1(this),this.f&=-2,!0};Xc.prototype.S=function(a){if(this.t===void 0){this.f|=36;for(var c=this.s;c!==void 0;c=c.n)c.S.S(c)}q.prototype.S.call(this,a)};Xc.prototype.U=function(a){if(this.t!==void 0){if(q.prototype.U.call(this,a),this.t===void 0){this.f&=-33;for(var c=this.s;c!==void 0;c=c.n)c.S.U(c)}}};Xc.prototype.N=function(){if(!(2&this.f)){this.f|=6;for(var a=this.t;a!==void 0;a=a.x)a.t.N()}};Object.defineProperty(Xc.prototype,"value",{get:function(){if(1&this.f)throw Error("Cycle detected");var a=j1(this);if(this.h(),a!==void 0)a.i=this.i;if(16&this.f)throw this.v;return this.v}});function Dc(a,c){return new Xc(a,c)}function G1(a){var c=a.j;if(a.j=void 0,typeof c=="function"){dc++;var $=n;n=void 0;try{c()}catch(s){throw a.f&=-2,a.f|=8,Ia(a),s}finally{n=$,ka()}}}function Ia(a){for(var c=a.s;c!==void 0;c=c.n)c.S.U(c);a.x=void 0,a.s=void 0,G1(a)}function m$(a){if(n!==this)throw Error("Out-of-order effect");z1(this),n=a,this.f&=-2;try{if(8&this.f)Ia(this)}finally{ka()}}function jc(a,c){if(this.x=a,this.j=void 0,this.s=void 0,this.u=void 0,this.f=32,this.name=c==null?void 0:c.name,Bc)Bc.push(this)}jc.prototype.c=function(){var a=this.S();try{if(8&this.f)return;if(this.x===void 0)return;var c=this.x();if(typeof c=="function")this.j=c}finally{a()}};jc.prototype.S=function(){if(1&this.f)throw Error("Cycle detected");this.f|=1,this.f&=-9,G1(this),U1(this),dc++;var a=n;return n=this,m$.bind(this,a)};jc.prototype.N=function(){if(!(2&this.f))this.f|=2,this.u=gc,gc=this};jc.prototype.d=function(){if(this.f|=8,!(1&this.f))Ia(this)};jc.prototype.dispose=function(){this.d()};function t(a,c){var $=new jc(a,c);try{$.c()}catch(p){throw $.d(),p}var s=$.d.bind($);return s[Symbol.dispose]=s,s}var F1,xa,ua,r$=typeof window<"u"&&!!window.__PREACT_SIGNALS_DEVTOOLS__;var n1=[];t(function(){F1=this.N})();function Qc(a,c){J[a]=c.bind(null,J[a]||function(){})}function hc(a){if(ua){var c=ua;ua=void 0,c()}ua=a&&a.S()}function K1(a){var c=this,$=a.data,s=cs($);s.name="ReactiveDom",s.value=$;var p=Ca(function(){var d=c,x=c.__v;while(x=x.__)if(x.__c){x.__c.__$f|=4;break}var k=Dc(function(){var u=s.value.value;return u===0?0:u===!0?"":u||""}),M=Dc(function(){return!Array.isArray(k.value)&&!ja(k.value)}),W=t(function(){if(this.N=C1,M.value){var u=k.value;if(d.__v&&d.__v.__e&&d.__v.__e.nodeType===3)d.__v.__e.data=u}}),A=c.__$u.d;return c.__$u.d=function(){W(),A.call(this)},[M,k]},[]),y=p[0],v=p[1];return y.value?v.peek():v.value}K1.displayName="ReactiveTextNode";Object.defineProperties(q.prototype,{constructor:{configurable:!0,value:wc(Lc,null).constructor},type:{configurable:!0,value:K1},props:{configurable:!0,get:function(){var a=this;return{data:{get value(){return a.value}}}}},__b:{configurable:!0,value:1}});Qc("__b",function(a,c){if(hc(),xa=void 0,typeof c.type=="string"){var $,s=c.props;for(var p in s)if(p!=="children"){var y=s[p];if(y instanceof q){if(!$)c.__np=$={};$[p]=y,s[p]=y.peek()}}}a(c)});Qc("__r",function(a,c){if(a(c),c.type!==Lc){hc();var $,s=c.__c;if(s){if(s.__$f&=-2,($=s.__$u)===void 0)s.__$u=$=function(p,y){var v;return t(function(){v=this},{name:y}),v.c=p,v}(function(p){return function(){var y;if(r$)(y=this.y)==null||y.call(this);p.__$f|=1,p.setState({})}}(s),typeof c.type=="function"?c.type.displayName||c.type.name:"")}xa=s,hc($)}});Qc("__e",function(a,c,$,s){hc(),xa=void 0,a(c,$,s)});Qc("diffed",function(a,c){hc(),xa=void 0;var $;if(typeof c.type=="string"&&($=c.__e)){var{__np:s,props:p}=c,y=$.U;if(y)for(var v in y){var d=y[v];if(!(d===void 0||s&&(v in s)))d.d(),y[v]=void 0}if(s){if(!y)y={},$.U=y;for(var x in s){var k=y[x],M=s[x];if(k===void 0)k=t$($,x,M,p),y[x]=k;else k.o(M,p)}}}a(c)});function t$(a,c,$,s){var p=c in a&&a.ownerSVGElement===void 0,y=V($);return{o:function(v,d){y.value=v,s=d},d:t(function(){this.N=C1;var v=y.value.value;if(s[c]!==v)if(s[c]=v,p)a[c]=v;else if(v!=null&&(v!==!1||c[4]==="-"))a.setAttribute(c,v);else a.removeAttribute(c)})}}Qc("unmount",function(a,c){if(typeof c.type=="string"){var $=c.__e;if($){var s=$.U;if(s){$.U=void 0;for(var p in s){var y=s[p];if(y)y.d()}}}var v=c.__np;if(v){var d=c.props;for(var x in v)d[x]=v[x]}c.__np=void 0}else{var k=c.__c;if(k){k.__$f|=8;var M=k.__$u;if(M)k.__$u=void 0,M.d()}}a(c)});Qc("__h",function(a,c,$,s){if(s<3)c.__$f|=2;a(c,$,s)});oc.prototype.shouldComponentUpdate=function(a,c){if(this.__R)return!0;var $=this.__$u,s=$&&$.s!==void 0;for(var p in c)return!0;if(this.__f||typeof this.u=="boolean"&&this.u===!0){var y=2&this.__$f;if(!(s||y||4&this.__$f))return!0;if(1&this.__$f)return!0}else{if(!(s||4&this.__$f))return!0;if(3&this.__$f)return!0}for(var v in a)if(v!=="__source"&&a[v]!==this.props[v])return!0;for(var d in this.props)if(!(d in a))return!0;return!1};function cs(a,c){return Ca(function(){return V(a,c)},[])}var as=function(a){queueMicrotask(function(){queueMicrotask(a)})};function $s(){Ea(function(){var a;while(a=n1.shift())F1.call(a)})}function C1(){if(n1.push(this)===1)(J.requestAnimationFrame||as)($s)}var qa={home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',square:'<rect x="4" y="4" width="16" height="16" rx="3"/>',letter:'<path d="M4 20 12 4l8 16"/><path d="M8.5 14h7"/>',headphones:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',pen:'<path d="m16 3 5 5-9.5 9.5L7 19l1.5-4.5z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',flag:'<path d="M5 21V4h13l-2.5 4.5L18 13H5"/>',check:'<path d="m4 12.5 5 5L20 6.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',chevronRight:'<path d="m9 5 7 7-7 7"/>',chevronLeft:'<path d="m15 5-7 7 7 7"/>',chevronDown:'<path d="m5 9 7 7 7-7"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.1 2.1M19.1 4.9 16.9 7.1M7.1 16.9 4.9 19.1"/>',download:'<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M4 21h16"/>',upload:'<path d="M12 21V9m0 0 4 4M12 9 8 13"/><path d="M4 3h16"/>',database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',shield:'<path d="M12 3 4 6v6c0 5 3.4 7.7 8 9 4.6-1.3 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',sparkles:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2"/>',warn:'<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17.5v.5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 8v.5M12 11v6"/>',keyboard:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.5M9 10h.5M12 10h.5M15 10h.5M18 10h.5M6 14h12"/>',play:'<path d="M7 4.5v15l12-7.5z"/>',pause:'<path d="M7 4v16M17 4v16"/>',edit:'<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="m13 7 4 4"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',plus:'<path d="M12 5v14M5 12h14"/>',external:'<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v6H4V6h6"/>',brain:'<path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5.5A3 3 0 0 0 6 17a3 3 0 0 0 3 3 2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z"/><path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5.5A3 3 0 0 1 18 17a3 3 0 0 1-3 3 2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'};var ss=(a,c)=>a===null||a===void 0?c:a,_=({name:a,size:c=20,label:$})=>l`
  <svg width=${c} height=${c} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden=${$?void 0:"true"} role=${$?"img":void 0} aria-label=${$}
    dangerouslySetInnerHTML=${{__html:qa[a]||qa.square}}></svg>`,R=({variant:a="subtle",size:c="md",loading:$,disabled:s,icon:p,children:y,...v})=>l`
  <button class=${["btn",`btn-${a}`,c==="sm"?"btn-sm":"",c==="lg"?"btn-lg":"",$?"loading":""].join(" ")}
    disabled=${s||$} aria-busy=${$?"true":"false"} ...${v}>
    ${p?_({name:p,size:c==="sm"?14:16}):null}${y}
  </button>`,O1=({name:a,label:c,size:$=18,...s})=>l`
  <button class="icon-btn" aria-label=${c} title=${c} ...${s}>${_({name:a,size:$})}</button>`,o=({variant:a="",children:c,...$})=>l`
  <span class=${["badge",a?`badge-${a}`:""].join(" ")} ...${$}>${c}</span>`,ec={"not-started":"",learned:"accent",practised:"warning",mastered:"success",needs:"danger",uncertain:"warning",missed:"danger",completed:"success"},Mc=({value:a,max:c=100,variant:$=""})=>l`
  <div class=${["progress",$].join(" ")} role="progressbar" aria-valuenow=${Math.round(a)} aria-valuemin="0" aria-valuemax=${c}>
    <span style=${"width:"+Math.max(0,Math.min(100,a/c*100))+"%"}></span>
  </div>`,T=({pad:a=!0,children:c,...$})=>l`<div class="card ${a?"card-pad":""}" ...${$}>${c}</div>`;var H=({label:a,value:c,unit:$,delta:s,icon:p,empty:y})=>l`
  <div class="card stat">
    ${p?l`<div class="row muted">${_({name:p,size:16})}</div>`:null}
    <span class="kicker">${a}</span>
    <b class="num">${y?"—":c}${$?l`<span class="xs muted"> ${$}</span>`:null}</b>
    ${s!==void 0?l`<span class="delta">${s}</span>`:null}
  </div>`,E1=({tabs:a,active:c,onSelect:$})=>l`
  <div class="tabs" role="tablist">
    ${a.map((s)=>l`
      <button class="tab" role="tab" aria-selected=${String(c===s.id)} onClick=${()=>$(s.id)}>${s.label}</button>`)}
  </div>`,Ra=()=>l`<span class="spin" role="status" aria-label="Loading"></span>`,Y=({lines:a=3})=>l`<div aria-hidden="true">${Array.from({length:a},()=>l`<div class="skeleton" style=${"height:14px;margin:8px 0"}>·</div>`)}</div>`,N=({icon:a="info",title:c,body:$,action:s})=>l`
  <div class="empty">
    ${_({name:a,size:28})}
    <b>${c}</b>
    ${$?l`<p class="small">${$}</p>`:null}
    ${s||null}
  </div>`,cc=({label:a,help:c,error:$,children:s})=>l`
  <div class="field">
    ${a?l`<label>${a}</label>`:null}
    ${s}
    ${c&&!$?l`<span class="help">${c}</span>`:null}
    ${$?l`<span class="error" role="alert">${$}</span>`:null}
  </div>`,f=(a)=>l`<input class="input" ...${a} />`;var Zc=({options:a,...c})=>l`
  <select class="select" ...${c}>
    ${a.map(($)=>l`<option value=${$.value} selected=${$.value===c.value?!0:void 0}>${$.label}</option>`)}
  </select>`;var I1=({value:a,onInput:c,placeholder:$,...s})=>l`
  <div class="search">
    <span class="search-icon">${_({name:"search",size:14})}</span>
    <input class="input" type="search" value=${a} placeholder=${$||"Search…"} onInput=${(p)=>c(p.target.value)} ...${s} />
  </div>`,Jc=({columns:a,rows:c,rowKey:$,empty:s})=>l`
  ${c.length===0&&s?s:l`
  <div class="table-wrap"><table class="data">
    <thead><tr>${a.map((p)=>l`<th class=${p.sortable?"sortable":""} style=${p.align?"text-align:"+p.align:""} title=${p.sortable?"Sort":void 0}>${p.title}</th>`)}</tr></thead>
    <tbody>${c.map((p,y)=>l`<tr>${a.map((v)=>l`<td class=${v.mono?"mono":""}>${v.render?v.render(p,y):ss(p[v.key],"—")}</td>`)}</tr>`)}</tbody>
  </table></div>`}`,mc=({page:a,pages:c,total:$,onPage:s})=>l`
  <nav class="pagination" aria-label="Pagination">
    <button class="icon-btn" aria-label="Previous page" disabled=${a<=1} onClick=${()=>s(a-1)}>${_({name:"chevronLeft",size:16})}</button>
    <span class="num">${$===0?0:(a-1)*1+1}–${Math.min(a*1,c)} / ${c} pages · ${$}</span>
    <button class="icon-btn" aria-label="Next page" disabled=${a>=c} onClick=${()=>s(a+1)}>${_({name:"chevronRight",size:16})}</button>
  </nav>`,q1=(a)=>{if(!a)return;a.querySelectorAll("button, input, select, textarea, a\u005bhref\u005d, [tabindex]:not([tabindex='-1'])")[0]?.focus()},ba=({open:a,title:c,onClose:$,children:s,footer:p,width:y})=>a?l`
  <div class="overlay-scrim" role="presentation" onClick=${(v)=>{if(v.target===v.currentTarget)$()}}>
    <div class="dialog" role="dialog" aria-modal="true" aria-label=${c} ref=${q1} style=${y?"width:min("+y+",100%)":""}>
      <div class="dialog-head"><h2>${c}</h2>${O1({name:"x",label:"Close",onClick:$})}</div>
      <div class="dialog-body">${s}</div>
      ${p?l`<div class="dialog-foot">${p}</div>`:null}
    </div>
  </div>`:null,P1=({open:a,title:c,onClose:$,children:s})=>a?l`
  <div class="drawer-scrim" role="presentation" onClick=${$}></div>
  <aside class="drawer" role="dialog" aria-modal="true" aria-label=${c} ref=${q1}>
    <div class="drawer-head"><h3>${c}</h3>${O1({name:"x",label:"Close",onClick:$})}</div>
    <div class="drawer-body">${s}</div>
  </aside>`:null,fc=V([]),ps=0;function L(a,c="ok"){let $=++ps;fc.value=[...fc.value,{id:$,text:a,kind:c}],setTimeout(()=>{fc.value=fc.value.filter((s)=>s.id!==$)},3600)}var w1=()=>l`<div class="toast-root" aria-live="polite" aria-atomic="true">
  ${fc.value.map((a)=>l`<div class=${["toast",a.kind].join(" ")} key=${a.id}>${a.text}</div>`)}
</div>`;var oa=({series:a,labels:c,width:$=560,height:s=180,yMax:p})=>{let y=c.length;if(!y)return N({title:"No data yet",body:"Charts appear after your first attempts."});let v=p||Math.max(1,...a.flatMap((k)=>k.map((M)=>M||0))),d=(k)=>k/Math.max(1,y-1)*($-40)+30,x=(k)=>s-24-(k||0)/v*(s-40);return l`<svg class="chart" viewBox=${"0 0 "+$+" "+s} role="img" aria-label="Line chart">
    ${[0,0.5,1].map((k)=>l`<line class="grid-line" x1="30" x2=${$-10} y1=${s-24-k*(s-40)} y2=${s-24-k*(s-40)} />`)}
    ${a.map((k,M)=>l`<polyline class="series" style=${"stroke:var(--chart-"+(M%6+1)+")"} points=${k.map((W,A)=>d(A)+","+x(W)).join(" ")} />`)}
    ${a.length===1?a[0].map((k,M)=>l`<circle cx=${d(M)} cy=${x(k)} r="2.5" style=${"fill:var(--accent)"} />`):null}
    ${c.map((k,M)=>(y<=14||M%Math.ceil(y/8)===0)&&M>0?l`<text x=${d(M)} y=${s-8} text-anchor="middle">${k}</text>`:null)}
  </svg>`},Pa=({values:a,labels:c,width:$=560,height:s=180,color:p=1})=>{let y=a.length;if(!y)return N({title:"No data yet"});let v=Math.max(1,...a),d=($-40)/y,x=(k)=>s-24-k/v*(s-40);return l`<svg class="chart" viewBox=${"0 0 "+$+" "+s} role="img" aria-label="Bar chart">
    ${a.map((k,M)=>l`<rect class="bar" x=${20+M*d+d*0.15} y=${x(k)} width=${d*0.7} height=${Math.max(1,s-24-x(k))} style=${"fill:var(--chart-"+p+")"} />`)}
    ${c.map((k,M)=>y<=12||M%Math.ceil(y/8)===0?l`<text x=${20+M*d+d/2} y=${s-8} text-anchor="middle">${k}</text>`:null)}
  </svg>`};var wa={offline:!1};async function Ta(a,c="GET",$){try{let s=await fetch(a,{method:c,headers:$===void 0?void 0:{"content-type":"application/json"},body:$===void 0?void 0:JSON.stringify($)}),y=(s.headers.get("content-type")||"").includes("json")?await s.json().catch(()=>({})):await s.text();if(!s.ok){let v=y&&y.error||`Request failed (${s.status})`;if(s.status>=500)throw wa.offline=!0,Error(v);if(s.status>=400&&s.status<500)L(v,"err");let d=Error(v);throw d.status=s.status,d}return wa.offline=!1,y}catch(s){if(s instanceof TypeError)wa.offline=!0,L("Cannot reach the local Rainforce server.","err");throw s}}var Z=(a)=>Ta(a),U=(a,c)=>Ta(a,"POST",c);var Va=(a,c)=>Ta(a,"PUT",c),Wa=(a)=>Ta(a,"DELETE");function Aa(a,c,$="application/json"){let s=new Blob([c],{type:`${$}; charset=utf-8`}),p=URL.createObjectURL(s),y=document.createElement("a");y.href=p,y.download=a,y.click(),setTimeout(()=>URL.revokeObjectURL(p),4000)}var I=V(null),Uc=V(!1),h=V("idle"),zc=V("system"),e=V("/"),Tc=V(!1);async function Vc(){try{I.value=await Z("/api/bootstrap"),Uc.value=!0,zc.value=I.value?.settings?.theme||"system",S1()}catch{Uc.value=!1}}function S1(){let a=zc.value,c=a==="dark"||a==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.setAttribute("data-theme",c?"dark":"light"),document.documentElement.setAttribute("data-density",I.value?.settings?.density||"standard"),document.documentElement.setAttribute("data-text",I.value?.settings?.text_size==="large"?"large":"standard")}async function _a(a){zc.value=a,S1(),await ys({theme:a})}async function ys(a){h.value="saving";try{await vs(a),h.value="saved",setTimeout(()=>{if(h.value==="saved")h.value="idle"},1800)}catch{h.value="failed"}}var vs=async(a)=>{if(!(await fetch("/api/settings",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify(a)})).ok)throw Error("Settings update failed")};function ac(){h.value="saving"}function $c(){h.value="saved",setTimeout(()=>{if(h.value==="saved")h.value="idle"},1800)}function sc(){h.value="failed"}function B1(){U("/api/state/route",{route:e.value,selectedDay:I.value?.state?.selected_day??2,anchor:null}).catch(()=>{})}var yp=Dc(()=>I.value?.counters??null);var ls=[{from:"/home",to:"/",match:"exact"},{from:"/math",to:"/sat/math",match:"exact"},{from:"/reading",to:"/sat/reading-writing",match:"exact"},{from:"/math/",to:"/sat/topic/",match:"legacyTopic"},{from:"/reading/",to:"/sat/topic/",match:"legacyTopic"},{from:"/desmos",to:"/sat/desmos",match:"exact"},{from:"/desmos/",to:"/sat/desmos/",match:"prefix"},{from:"/vocabulary",to:"/revision/vocabulary",match:"exact"},{from:"/vocabulary/day-",to:"/revision/vocabulary?day=",match:"legacyVocab"},{from:"/mocks",to:"/analytics/mocks",match:"exact"},{from:"/mocks/day-",to:"/analytics/mocks",match:"dropSuffix"}];function g1(a,c=""){for(let $ of ls){if($.match==="exact"&&a===$.from)return $.to+(c||"");if($.match==="prefix"&&a.startsWith($.from)&&a!==$.from)return $.to+a.slice($.from.length);if($.match==="dropSuffix"&&a.startsWith($.from))return $.to+(c||"");if($.match==="legacyTopic"&&a.startsWith($.from)){let s=a.split("/").filter(Boolean);if(s.length===4)return`/sat/topic/${s[2]}/${s[3]}`+(c||"");continue}if($.match==="legacyVocab"&&a.startsWith("/vocabulary/day-"))return`/revision/vocabulary?day=${a.slice(16)}`+(c&&!c.startsWith("?")?`&${c.slice(1)}`:c||"")}if(/^\/task\/[^/]+$/.test(a))return"/plan"+(c||"");return null}var i1=[];function Q(a,c,$,s){i1.push({path:a,title:c,render:$,sub:s})}function ds(a,c){let $=a.split("/").filter(Boolean),s=c.split("/").filter(Boolean);if($.length!==s.length)return null;let p={};for(let y=0;y<$.length;y++){if($[y].startsWith(":")){p[$[y].slice(1)]=decodeURIComponent(s[y]);continue}if($[y]!==s[y])return null}return p}function b(a,c=!1){if(c)history.replaceState(null,"",a);else history.pushState(null,"",a);e.value=a,Tc.value=!1,B1(),window.scrollTo({top:0})}function h1(a){let c=g1(a,location.search||"");if(c&&c!==a)return{redirect:c};for(let $ of i1){let s=ds($.path,a);if(s)return{def:$,params:s}}return null}function f1(){window.addEventListener("popstate",()=>{e.value=location.pathname}),document.addEventListener("click",(a)=>{let c=a.target?.closest?.("a");if(!c)return;let $=c.getAttribute("href");if(!$||!$.startsWith("/")||$.startsWith("//"))return;if(c.hasAttribute("download")||c.getAttribute("target")==="_blank")return;a.preventDefault(),b($)})}var e1=[{group:"Workspace",items:[{path:"/",label:"Overview",icon:"home"},{path:"/plan",label:"Plan",icon:"calendar"}]},{group:"Outcomes",items:[{path:"/dual",label:"Outcomes",icon:"target"}]},{group:"SAT",items:[{path:"/sat",label:"SAT Workspace",icon:"target"},{path:"/sat/math",label:"Math",icon:"square"},{path:"/sat/reading-writing",label:"Reading & Writing",icon:"book"},{path:"/sat/desmos",label:"Desmos mini-course",icon:"chart"},{path:"/sat/progress",label:"SAT Progress",icon:"layers"}]},{group:"IELTS",items:[{path:"/ielts",label:"IELTS Workspace",icon:"globe"},{path:"/ielts/assessments",label:"Assessments",icon:"pen"},{path:"/ielts/progress",label:"IELTS Progress",icon:"layers"}]},{group:"Shared",items:[{path:"/practice",label:"Practice",icon:"brain"},{path:"/practice/exam",label:"Examination Center",icon:"clock"},{path:"/revision",label:"Revision",icon:"refresh"},{path:"/revision/vocabulary",label:"Vocabulary Deck",icon:"letter"},{path:"/revision/mistakes",label:"Mistake Library",icon:"warn"},{path:"/analytics",label:"Analytics",icon:"chart"},{path:"/resources",label:"Resources",icon:"list"}]},{group:"System",items:[{path:"/data",label:"Data",icon:"database"},{path:"/settings",label:"Settings",icon:"settings"}]}],pc=V(!1),Sa=V(""),Gc=V([]);function Ba(){let a=[];for(let c of e1)for(let $ of c.items)a.push({label:$.label,kicker:"Page",run:()=>b($.path)});a.push({label:"Start exam module",kicker:"Action",run:()=>b("/practice/exam")},{label:"Review due vocabulary",kicker:"Action",run:()=>b("/revision/vocabulary?due=true")},{label:"Mistake library",kicker:"Action",run:()=>b("/revision/mistakes")},{label:"Export backup",kicker:"Action",run:()=>b("/data")},{label:"Data inspection",kicker:"Action",run:()=>b("/data/inspect")},{label:"Settings",kicker:"Action",run:()=>b("/settings")}),Z("/api/sat/topics").then((c)=>{for(let $ of c.topics||[])a.push({label:$.title,kicker:`SAT · ${$.domain}`,run:()=>b(`/sat/topic/${$.id}/foundation`)});Gc.value=a}).catch(()=>{Gc.value=a}),Z("/api/revision/vocabulary?pageSize=100").then((c)=>{for(let $ of c.items||[])a.push({label:$.word,kicker:"Vocabulary",run:()=>b("/revision/vocabulary")});Gc.value=a}).catch(()=>{}),Gc.value=a}var Ms=()=>{let a=Sa.value.toLowerCase().trim();if(!a)return Gc.value.slice(0,30);return Gc.value.filter((c)=>c.label.toLowerCase().includes(a)||c.kicker.toLowerCase().includes(a)).slice(0,30)};function ks(){if(!pc.value)return null;let a=Ms();return l`<div class="palette-scrim" role="presentation" onClick=${(c)=>{if(c.target===c.currentTarget)pc.value=!1}}>
    <div class="palette" onKeyDown=${(c)=>{if(c.key==="Escape")pc.value=!1}}>
      <input placeholder="Search pages, topics, words, actions…" value=${Sa.value}
        onInput=${(c)=>Sa.value=c.target.value}
        onKeyDown=${(c)=>{if(c.key==="Enter"&&a[0])a[0].run(),pc.value=!1}} autoFocus />
      <div class="palette-list" role="listbox">
        ${a.map((c,$)=>l`<button class="palette-item" role="option" aria-selected=${$===0}
          onClick=${()=>{c.run(),pc.value=!1}}>${_({name:"chevronRight",size:14})}<span>${c.label}</span><span class="kicker">${c.kicker}</span></button>`)}
        ${a.length===0?l`<div class="empty" style=${"padding:16px"}><span class="small muted">No matches.</span></div>`:null}
      </div>
    </div>
  </div>`}function m1({page:a}){let c=(s)=>s==="/"?e.value==="/":e.value===s||e.value.startsWith(s+"/")||s==="/sat"&&e.value.startsWith("/sat/"),$=zc.value!=="light";return l`<div class=${["app",Tc.value?"nav-open":""].join(" ")}>
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="brand"><div class="brand-mark">R</div><b>Rainforce</b></div>
      ${e1.map((s)=>l`
        <div class="nav-group">
          <div class="nav-group-label">${s.group}</div>
          ${s.items.map((p)=>l`
            <button class="nav-item" aria-current=${c(p.path)?"page":void 0} onClick=${()=>b(p.path)}>
              ${_({name:p.icon,size:16})}<span class="nav-label">${p.label}</span>
            </button>`)}
        </div>`)}
      <div style=${"margin-top:auto"} class="row small muted">
        <span>v${I.value?.app?.version||"2.0.0"} · local-first</span>
      </div>
    </aside>
    ${Tc.value?l`<button class="nav-scrim" aria-label="Close navigation" onClick=${()=>Tc.value=!1}></button>`:null}
    <div class="main">
      <header class="topbar">
        <button class="icon-btn" aria-label="Toggle navigation" onClick=${()=>Tc.value=!Tc.value}>${_({name:"menu",size:18})}</button>
        <div>
          <h1>${a?.title||"Rainforce"}</h1>
          ${a?.sub?l`<div class="sub">${a.sub}</div>`:null}
        </div>
        <div class="topbar-actions">
          <span class=${"save-state "+(h.value==="saving"?"saving":h.value==="failed"?"failed":"")} role="status">
            <span class="save-dot"></span>${h.value==="saving"?"Saving…":h.value==="failed"?"Save failed":"All changes saved"}
          </span>
          <button class="icon-btn" aria-label="Search (Ctrl+K)" onClick=${()=>{Ba(),pc.value=!0}}>${_({name:"search",size:16})}</button>
          <button class="icon-btn" aria-label="Toggle theme" onClick=${()=>_a($?"light":"dark")}>${_({name:$?"sun":"moon",size:16})}</button>
        </div>
      </header>
      ${h.value==="failed"?l`<div class="banner offline" style=${"margin:12px 24px"}>${_({name:"warn",size:16})} Some changes could not be saved. Your latest actions may not have persisted.</div>`:null}
      <main class="content" id="main">
        ${Uc.value?a?.content:l`<div class="stack">${Ra()}<span class="muted small">Opening Rainforce…</span></div>`}
      </main>
    </div>
    ${ks()}
    ${w1()}
  </div>`}function r1(){document.addEventListener("keydown",(a)=>{if((a.ctrlKey||a.metaKey)&&a.key.toLowerCase()==="k")a.preventDefault(),Ba(),pc.value=!pc.value;if(a.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName||""))a.preventDefault(),Ba(),pc.value=!0;if(a.key==="Escape")pc.value=!1}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(zc.value==="system")document.documentElement.setAttribute("data-theme",window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")})}var Fc=new Map,t1="",us=64;t(()=>{let a=e.value;if(a!==t1){t1=a;for(let c of Fc.values())c.stale=!0}});function P(a,c){let $=Fc.get(a);if(!$){let s=V({loading:!0,data:null,error:null}),p=async()=>{try{await c(s)}catch(y){s.value={loading:!1,data:null,error:y?.message||"Failed to load"}}};if($={s,run:p,stale:!1},Fc.size>us)Fc.clear();Fc.set(a,$),queueMicrotask(p)}else if($.stale)$.stale=!1,queueMicrotask($.run);return $.s}function K(a){let c=Fc.get(a);if(c)queueMicrotask(c.run)}function E(a){return P(`api:${a}`,async(c)=>{let $=await Z(a);c.value={loading:!1,data:$,error:null}})}var C=(a)=>a?String(a).slice(0,10):"—";var r=(a)=>a>=60?`${Math.floor(a/60)}h ${a%60}m`:`${a}m`,rc=(a)=>a<=7?"Foundation":a===8?"Checkpoint 1":a<=14?"Correction":a===15?"Checkpoint 2":a<=18?"Consolidation":"Taper";function a$(){let a=E("/api/analytics/trend"),c=I.value;if(!c)return Y({lines:5});let $=c.today||{day_num:1,tasks:[]},s=($.tasks||[]).find((M)=>!M.completed),p=c.counters,y=Number(p?.today?.completed||0),v=Number(p?.today?.total||0),x=(a.value.data?.series||[]).slice(-7),k=window.__streak??null;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div>
        <span class="kicker">Today · Day ${$.day_num} · ${rc($.day_num)}</span>
        <h1 style=${"font-size:24px"}>${$.focus||"Your study day"}</h1>
      </div>
      <div class="actions">
        <${R} variant="primary" icon="play" onClick=${()=>s?c$(s):b("/plan")}>${s?"Continue: next task":"Open the plan"}<//>
        <${R} icon="clock" onClick=${()=>b("/practice/exam")}>Exam center<//>
      </div>
    </div>

    <div class="grid-2">
      <${T} pad=${!1}>
        <div class="card-header"><div><span class="kicker">Today</span><h3>Day ${$.day_num} of 19</h3></div>
          <${o} variant="accent">${rc($.day_num)}</${o}></div>
        <div class="card-body stack">
          <div class="spread"><span class="muted small">${y}/${v} tasks complete</span><span class="muted small">${r($.tasks?.reduce?.((M,W)=>M+W.estimate_min,0)||0)} planned</span></div>
          <${Mc} value=${y} max=${Math.max(1,v)} variant=${y>=v?"success":""} />
          ${s?l`<button class="task-row" style=${"cursor:pointer;width:100%"} onClick=${()=>c$(s)}>
            <input type="checkbox" class="task-check" aria-label="Complete task" onClick=${(M)=>{M.preventDefault()}} />
            <div style=${"flex:1;text-align:left"}><div class="task-title">${s.title}</div>
              <div class="xs muted">${s.kind} · ${r(s.estimate_min)} ${s.topic_id?"· lesson":""}</div></div>
            ${_({name:"chevronRight",size:16})}
          </button>`:l`<${N} icon="check" title="Day complete" body="All of today's tasks are done. Rest is part of the plan." />`}
          ${c.resume?.openSessions?.length?l`<button class="banner info" onClick=${()=>b("/practice/session/"+c.resume.openSessions[0].id)} style=${"cursor:pointer"}>${_({name:"play",size:16})} Resume ${c.resume.openSessions[0].mode} session from earlier</button>`:null}
        </div>
      <//>

      <div class="grid-2">
        <${H} label=${"Accuracy (n="+p.attempts.total+")"} value=${p.attempts.accuracy===null?"—":p.attempts.accuracy} unit="%" icon="target" empty=${p.attempts.total===0} delta=${p.attempts.correct+" correct of "+p.attempts.total} />
        <${H} label="Tasks completed" value=${p.tasks.completed} unit=${"/ "+p.tasks.total} icon="check" />
        <${H} label="Due now" value=${(p.dueTopicsCount||0)+(p.vocabDue||0)} unit="items" icon="refresh" delta=${(p.dueTopicsCount||0)+" topics · "+(p.vocabDue||0)+" words"} />
        <${H} label="Mastered topics" value=${p.mastery?.mastered||0} unit="/ 26" icon="layers" />
      </div>
    </div>

    <div class="grid-3">
      <${T}>
        <span class="kicker">Due strip</span>
        <h3>Revision needs you</h3>
        <div class="stack" style=${"margin-top:8px"}>
          <button class="task-row" onClick=${()=>b("/revision")}><div style=${"flex:1;text-align:left"}><div class="task-title">${p.dueTopicsCount||0} topics due</div><div class="xs muted">Spaced revision queue</div></div>${_({name:"chevronRight",size:16})}</button>
          <button class="task-row" onClick=${()=>b("/revision/vocabulary?due=true")}><div style=${"flex:1;text-align:left"}><div class="task-title">${p.vocabDue||0} vocabulary words due</div><div class="xs muted">Flashcard retrieval</div></div>${_({name:"chevronRight",size:16})}</button>
        </div>
      <//>
      <${T}>
        <span class="kicker">Checkpoint radar</span><h3>Official mocks</h3>
        <div class="stack" style=${"margin-top:8px"}>
          ${(p.mocks||[]).map((M)=>l`<div class="spread"><span class="small">Day ${M.planned_day} (${C(M.test_date)})</span>
            ${M.total_score?l`<${o} variant="success">${M.total_score} · ${M.rw_score}R + ${M.math_score}M</${o}>`:l`<${o}>not taken</${o}>`}</div>`)}
          <${R} size="sm" onClick=${()=>b("/analytics/mocks")}>Record mock scores<//>
        </div>
      <//>
      <${T}>
        <span class="kicker">Consistency</span><h3>Last 7 active days</h3>
        ${a.value.loading?Y({lines:2}):x.length===0?l`<${N} icon="chart" title="No attempts yet" body="Activity appears after your first practice session." />`:l`<div class="stack" style=${"gap:6px"}>${x.map((M)=>l`<div class="spread"><span class="xs muted">${M.date.slice(5)}</span><${Mc} value=${M.attempts} max=${Math.max(1,...x.map((W)=>W.attempts))} /></div>`)}</div>`}
      <//>
    </div>

    <${T}>
      <div class="spread"><div><span class="kicker">Campaign</span><h3>Targets</h3></div><${o} variant="accent">SAT 200–800 per section</${o}></div>
      <div class="grid-3" style=${"margin-top:8px"}>
        <${H} label="Total target" value=${c.settings.target_total} />
        <${H} label="R&W target" value=${c.settings.target_rw} />
        <${H} label="Math target" value=${c.settings.target_math} />
      </div>
    <//>
  </div>`}function c$(a){let c=I.value?.today?.day_num||1;b("/plan/day/"+c+"?task="+encodeURIComponent(a.id))}var Ha=V(null);function $$(){let a=E("/api/plan");if(a.value.loading)return Y({lines:6});let c=a.value.data?.days||[],$=["Foundation","Checkpoint 1","Correction","Checkpoint 2","Consolidation","Taper"],s=(y)=>y.day_num<=7?"Foundation":y.day_num===8?"Checkpoint 1":y.day_num<=14?"Correction":y.day_num===15?"Checkpoint 2":y.day_num<=18?"Consolidation":"Taper",p=a.value.data?.todayDay;return l`<div class="stack">
    <div class="page-head">
      <div><span class="kicker">Campaign</span><h1 style=${"font-size:24px"}>The 19-day plan</h1>
      <p class="muted small" style=${"max-width:640px"}>A fixed arc: foundation, two official checkpoints, correction, consolidation, and a light final taper. Day details keep the tasks and IELTS missions in one place.</p></div>
      <${R} icon="refresh" onClick=${()=>a.value.refetch()}>Refresh<//>
    </div>
    ${$.map((y)=>{let v=c.filter((d)=>s(d)===y);if(!v.length)return null;return l`<section key=${y}>
        <div class="section-head" style=${"position:sticky;top:56px;background:var(--canvas);padding:4px 0;z-index:5"}><h2>${y}</h2><span class="xs muted">${v.length} days</span></div>
        <div class="stack" style=${"gap:8px"}>
        ${v.map((d)=>l`<button class="card card-pad" style=${"cursor:pointer;display:flex;gap:16px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit"}
          aria-label=${"Open day "+d.day_num} onClick=${()=>b("/plan/day/"+d.day_num)}>
          <div style=${"width:52px;flex:none"}><b class="num">${d.day_num}</b><div class="xs muted">${C(d.date)}</div></div>
          <div style=${"flex:1;min-width:0"}>
            <div class="row" style=${"gap:6px"}>${d.mock_number?o({variant:"warning",children:"Official checkpoint "+d.mock_number}):null}${d.day_num===p?o({variant:"accent",children:"Today"}):null}</div>
            <div class="small" style=${"margin-top:4px"}>${d.focus}</div>
            <div class="xs muted">${d.taskCount} tasks · ${d.completedCount}/${d.taskCount} done</div>
            <${Mc} value=${d.completedCount} max=${Math.max(1,d.taskCount)} />
          </div>
          ${_({name:"chevronRight",size:18})}
        </button>`)}
        </div>
      </section>`})}
    ${y$()}
  </div>`}function s$({n:a}){let c=E("/api/plan/day/"+a);if(c.value.loading)return Y({lines:6});let $=c.value.data;if(!$)return N({title:"Day not found",body:"Days run from 1 to 19.",action:R({children:"Back to the plan",onClick:()=>b("/plan")})});let s=(v)=>{Ha.value=v},p=$.blocks||[],y=p.reduce((v,d)=>v+Number(d.minutes||0),0);return l`<div class="stack">
    <nav class="crumbs"><a href="/plan" onClick=${(v)=>{v.preventDefault(),b("/plan")}}>Plan</a><span class="sep">/</span><span>Day ${$.day_num}</span></nav>
    <div class="page-head">
      <div><span class="kicker">${rc($.day_num)} · ${C($.date)}</span><h1 style=${"font-size:24px"}>Day ${$.day_num}: ${$.focus}</h1></div>
      <div class="actions">
        <${R} size="sm" icon="chevronLeft" disabled=${$.day_num<=1} onClick=${()=>b("/plan/day/"+$.prevDay)}>Day ${$.prevDay}<//>
        <${R} size="sm" disabled=${!$.nextDay} onClick=${()=>b("/plan/day/"+$.nextDay)}>Day ${$.nextDay}<//>
      </div>
    </div>

    <${T}>
      <div class="card-header"><div><span class="kicker">The daily battle</span><h3>Timed blocks</h3></div>
        <${o} variant="accent">${r(y)} scheduled<//></div>
      <p class="xs muted" style=${"margin:4px 0 8px"}>Blocks are the day's discipline: minute budgets and item quotas, blocks done as timed work. External drills (Question Bank, Bluebook) are logged in <a href="/dual" onClick=${(v)=>{v.preventDefault(),b("/dual")}}>Outcomes → volume ledger</a>.</p>
      <div class="stack" style=${"gap:6px"}>
        ${p.map((v)=>l`
          <div class="spread" style=${"padding:6px 8px;border:1px solid var(--line);border-radius:8px"}>
            <div style=${"flex:1;min-width:0"}>
              <div class="small"><b>${v.code}.</b> ${v.title}</div>
              <div class="xs muted">${v.note}</div>
            </div>
            <div style=${"text-align:right;flex:none"}>
              <div class="small">${r(v.minutes)}</div>
              ${v.items!=null?l`<div class="xs muted">${v.items} items</div>`:null}
            </div>
          </div>`)}
      </div>
    <//>

    <${T}>
      <div class="stack" style=${"gap:8px"}>
        ${$.tasks.map((v)=>xs({task:v,onOpen:()=>s(v)}))}
      </div>
    <//>
    ${y$()}
  </div>`}function xs({task:a,onOpen:c}){let $=async(p)=>{ac();try{await U("/api/tasks/"+p.id,{completed:!p.completed}),p.completed=!p.completed,$c(),L(p.completed?"Task completed":"Task reopened"),window.dispatchEvent(new CustomEvent("rf-refresh")),K("api:/api/plan/day/"+p.day_num),K("api:/api/plan")}catch{sc()}},s=p$(a.href);return l`<div class=${["task-row",a.completed?"done":""].join(" ")}>
    <input type="checkbox" class="task-check" checked=${a.completed} aria-label=${"Complete "+a.title} onChange=${()=>$(a)} />
    <div style=${"flex:1;min-width:0"}>
      <div class="task-title" onClick=${c}>${a.title}</div>
      <div class="xs muted">${a.kind} · ${r(a.estimate_min)}${a.optional?" · optional":""}</div>
    </div>
    <button class="icon-btn" aria-label="Task details" onClick=${c}>${_({name:"info",size:16})}</button>
    <a class="icon-btn" href=${s} onClick=${(p)=>{p.preventDefault(),b(s)}} aria-label="Open task destination">${_({name:"external",size:16})}</a>
  </div>`}function p$(a){let c={"/mocks":"/analytics/mocks","/revision":"/revision","/practice":"/practice","/resources":"/resources","/ielts/assessments":"/ielts/assessments"};if(c[a])return c[a];if(a.startsWith("/vocabulary/day-"))return"/revision/vocabulary?day="+a.slice(16);if(a.startsWith("/mocks/day-"))return"/analytics/mocks";if(a.startsWith("/desmos/"))return"/sat/desmos/"+a.slice(8);let $=a.match(/^\/(math|reading)\/[^/]+\/([^/]+)\/(foundation|advanced)$/);if($)return"/sat/topic/"+$[2]+"/"+$[3];if(a.startsWith("/ielts/mission/"))return"/ielts/mission/"+a.slice(15);return a.startsWith("/ielts")?a:"/"}function y$(){let a=Ha.value,c=async()=>{if(!a)return;ac();try{await U("/api/tasks/"+a.id,{completed:!a.completed}),a.completed=!a.completed,$c(),L("Saved"),window.dispatchEvent(new CustomEvent("rf-refresh"))}catch{sc()}};return P1({open:Boolean(a),title:a?.title||"",onClose:()=>Ha.value=null,children:a?l`<div class="stack">
      <p class="small">${a.description}</p>
      <div class="row">${o({children:a.kind})}${a.completed?o({variant:"success",children:"Completed"}):o({children:"Open"})}${r(a.estimate_min)}</div>
      <${R} variant="primary" icon="external" onClick=${()=>{b(p$(a.href)),Ha.value=null}}>Open<//>
      <${R} icon=${a.completed?"x":"check"} onClick=${c}>${a.completed?"Reopen task":"Complete task"}<//>
    </div>`:null})}function v$(){let a=E("/api/sat/overview");if(a.value.loading)return Y({lines:6});let c=a.value.data;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div><span class="kicker">SAT Workspace</span><h1 style=${"font-size:24px"}>Digital SAT · your position</h1></div>
      <div class="actions"><${R} icon="square" onClick=${()=>b("/sat/math")}>Math topics<//><${R} icon="book" onClick=${()=>b("/sat/reading-writing")}>Reading & Writing<//></div>
    </div>
    <div class="grid-3">
      <${H} label="Topics" value=${c.topicCount} icon="layers" delta="26 across 4 domains each side" />
      <${H} label="Mastered" value=${Object.values(c.domains).filter(($)=>$.mastered).reduce(($,s)=>$+s.mastered,0)} icon="check" />
      <${H} label="Desmos lessons" value=${c.desmosCount} icon="chart" />
    </div>
    <${T}>
      <div class="spread"><div><span class="kicker">Mastery heat</span><h3>By domain</h3></div><${o} variant="accent">SAT sections 200–800</${o}></div>
      <div class="stack" style=${"margin-top:10px;gap:10px"}>
        ${Object.entries(c.domains).map(([$,s])=>l`<div>
          <div class="spread"><span class="small">${$}</span><span class="xs muted">${s.started}/${s.total} started · ${s.mastered} mastered · ${s.attempts} attempts${s.accuracy!==null?" · "+s.accuracy+"%":""}</span></div>
          <${Mc} value=${s.started} max=${s.total} />
        </div>`)}
      </div>
    <//>
    ${c.resume.length?l`<${T}><span class="kicker">Lesson continuity</span><h3>Resume where you stopped</h3>
      <div class="stack" style=${"margin-top:8px"}>
        ${c.resume.map(($)=>l`<button class="task-row" onClick=${()=>b("/sat/topic/"+$.id+"/"+$.lessonsRead)}>
          <div style=${"flex:1;text-align:left"}><div class="task-title">${$.title}</div><div class="xs muted">Last read: ${$.lessonsRead} page</div></div>${_({name:"chevronRight",size:16})}</button>`)}
      </div><//>`:null}
    <div class="grid-2">
      <${T}><span class="kicker">Checkpoints</span><h3>Official Bluebook tests</h3>
        <div class="stack" style=${"margin-top:8px"}>${c.mocks.map(($)=>l`<div class="spread"><span class="small">Day ${$.planned_day} · ${C($.test_date)}</span>${$.total_score?o({variant:"success",children:""+$.total_score+" ("+$.rw_score+" + "+$.math_score+")"}):o({children:"not taken"})}</div>`)}</div>
      <//>
      <${T}><span class="kicker">Mini-course</span><h3>Desmos calculator</h3>
        <p class="small muted">Nine short lessons on the tool you will actually use on test day.</p>
        <${R} onClick=${()=>b("/sat/desmos")}>Open the mini-course<//>
      <//>
    </div>
  </div>`}function ga({subject:a}){let c=E("/api/sat/topics?subject="+a);if(c.value.loading)return Y({lines:6});let $=c.value.data?.topics||[],s=a==="math"?"Math":"Reading & Writing",p=[...new Set($.map((y)=>y.domain))];return l`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><span>${s}</span></nav>
    <div class="page-head"><div><span class="kicker">SAT curriculum</span><h1 style=${"font-size:24px"}>${s} topics</h1></div></div>
    ${p.map((y)=>l`<section key=${y}>
      <div class="section-head"><h2>${y}</h2><span class="xs muted">${$.filter((v)=>v.domain===y).length} topics</span></div>
      <div class="grid-3">
        ${$.filter((v)=>v.domain===y).map((v)=>l`
          <button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:8px"}
            onClick=${()=>b("/sat/topic/"+v.id+"/foundation")}>
            <div class="spread"><b>${v.title}</b>${o({variant:ec[v.mastery?.status]||"",children:v.mastery?.status||"not-started"})}</div>
            <p class="xs muted" style=${"margin:0;flex:1"}>${v.summary}</p>
            <div class="row xs muted" style=${"gap:10px"}><span>${v.question_count} questions</span>${v.mastery?.attempts?l`<span>${v.mastery.correct}/${v.mastery.attempts} correct</span>`:null}</div>
            ${v.prerequisites?.length?l`<div class="row">${v.prerequisites.slice(0,2).map((d)=>o({children:"needs "+d.split("-")[0]}))}${v.prerequisites.length>2?o({children:"+"+(v.prerequisites.length-2)}):null}</div>`:null}
          </button>`)}
      </div>
    </section>`)}
    ${$.length===0?N({title:"No topics"}):null}
  </div>`}var Ya=V("foundation");function l$({topicId:a,page:c}){Ya.value=c||"foundation";let $=E("/api/sat/topic/"+a);if($.value.loading)return Y({lines:8});let s=$.value.data;if(!s?.topic)return N({title:"Topic not found",action:R({children:"Back to SAT",onClick:()=>b("/sat")})});let p=s.topic,y=s.lessons.find((d)=>d.page===Ya.value)||s.lessons[0],v=async()=>{ac();try{await U("/api/lessons/"+p.id+"-"+Ya.value+"/read",{});let d=bs(p.id);if(d)await U("/api/tasks/"+d.id,{completed:!0});else await Rs(p.id);$c(),L("Lesson marked complete"),$.value.refetch()}catch{sc()}};return l`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><a href=${p.subject==="Math"?"/sat/math":"/sat/reading-writing"}>${p.subject}</a><span class="sep">/</span><span>${p.title}</span></nav>
    <div class="page-head">
      <div><span class="kicker">${p.domain} · ${p.subject}</span><h1 style=${"font-size:24px"}>${p.title}</h1></div>
      <${E1} tabs=${[{id:"foundation",label:"Foundation + Intermediate"},{id:"advanced",label:"Advanced + Complete Revision"}]} active=${Ya.value} onSelect=${(d)=>b("/sat/topic/"+p.id+"/"+d)} />
    </div>
    <div style=${"display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:24px"}>
      <article class="lesson-body stack">
        ${(y?.content?.sections||[]).map((d,x)=>l`<section key=${x}>
          <h3>${d.heading}</h3>
          ${(d.paragraphs||[]).map((k,M)=>l`<p key=${M}>${k}</p>`)}
          ${d.list?l`<ul>${d.list.map((k,M)=>l`<li key=${M}><b>${k.lead}</b> — ${k.detail}</li>`)}</ul>`:null}
        </section>`)}
        ${y?.content?.example?l`<section>
          <h3>Worked example</h3>
          <pre>${y.content.example.prompt||""}\n${y.content.example.steps?.map((d)=>d.step+": "+d.detail).join(`
`)||y.content.example.reasoning||""}</pre>
          ${y.content.example.answer?l`<p><b>Answer:</b> <span class="mono">${y.content.example.answer}</span></p>`:null}
        </section>`:null}
        <hr class="divider" />
        <${R} variant="primary" icon="check" size="lg" onClick=${v}>Mark lesson complete →<//>
        <p class="xs muted">Performs exactly the calendar checkbox: task completion, mastery status, and revision enrollment.</p>
      </article>
      <aside class="lesson-side stack">
        <${T}><span class="kicker">Status</span>
          <div class="row" style=${"margin-top:6px"}>${o({variant:ec[s.mastery?.status]||"",children:s.mastery?.status||"not-started"})}${s.mastery?.attempt_count?o({children:s.mastery.correct+"/"+s.mastery.attempt_count}):null}</div>
          <${R} size="sm" icon="brain" style=${"margin-top:10px"} onClick=${()=>b("/practice?topic="+p.id)}>Practice this topic<//>
        <//>
        ${s.related?.length?l`<${T}><span class="kicker">Prerequisites</span>
          <div class="stack" style=${"margin-top:8px;gap:6px"}>${s.related.map((d)=>l`<a class="small" href=${"/sat/topic/"+d.id+"/foundation"} onClick=${(x)=>{x.preventDefault(),b("/sat/topic/"+d.id+"/foundation")}}>${d.title}</a>`)}</div><//>`:null}
        <${T}><span class="kicker">Skills</span><div class="stack xs muted" style=${"margin-top:6px;gap:4px"}>${(p.skills||[]).map((d)=>l`<div>· ${d}</div>`)}</div><//>
      </aside>
    </div>
  </div>`}async function Rs(a){let c=await fetch("/api/plan").then(($)=>$.json());for(let $ of c.days||[]){let p=((await fetch("/api/plan/day/"+$.day_num).then((y)=>y.json())).tasks||[]).find((y)=>y.topic_id===a&&y.kind==="lesson"&&!y.completed);if(p){await U("/api/tasks/"+p.id,{completed:!0});return}}}async function bs(a){return null}function d$(){let a=E("/api/sat/desmos");if(a.value.loading)return Y({lines:5});let c=a.value.data?.lessons||[];return l`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><span>Desmos mini-course</span></nav>
    <div class="page-head"><div><span class="kicker">Tools</span><h1 style=${"font-size:24px"}>Desmos mini-course</h1></div></div>
    <div class="grid-3">
      ${c.map(($)=>l`<button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit"} onClick=${()=>b("/sat/desmos/"+$.id)}>
        <b>${$.title}</b><p class="xs muted" style=${"margin:6px 0 0"}>${$.body.slice(0,120)}…</p>
      </button>`)}
    </div>
  </div>`}function M$({id:a}){let c=E("/api/sat/desmos/"+a);if(c.value.loading)return Y({lines:4});let $=c.value.data?.lesson;if(!$)return N({title:"Lesson not found",action:R({children:"Back to mini-course",onClick:()=>b("/sat/desmos")})});return l`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><a href="/sat/desmos">Desmos mini-course</a><span class="sep">/</span><span>${$.title}</span></nav>
    <${T}><span class="kicker">Lesson ${$.sort_order}</span><h2>${$.title}</h2><p>${$.body}</p>
      <${T} pad=${!0} style=${"background:var(--surface-2)"}><b class="small">Practice prompt</b><p class="small" style=${"margin:6px 0 0"}>${$.practice}</p><//>
    <//>
  </div>`}function k$(){let a=E("/api/sat/progress");if(a.value.loading)return Y({lines:6});let c=a.value.data;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">SAT only</span><h1 style=${"font-size:24px"}>SAT progress</h1></div></div>
    <div class="grid-4">
      ${Object.entries(c.counts).map(([$,s])=>H({label:$,value:s,icon:"layers"}))}
    </div>
    <${T}><span class="kicker">Accuracy</span><h3>By domain and difficulty</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Domain</th><th>Difficulty</th><th>Attempts</th><th>Accuracy</th></tr></thead>
        <tbody>${c.domainDifficulty.map(($)=>l`<tr><td>${$.domain}</td><td>${$.difficulty}</td><td class="num">${$.attempts}</td><td>${$.accuracy===null?"—":""+$.accuracy+"% ("+$.attempts+")"}</td></tr>`)}</tbody></table></div>
    <//>
    <${T}><span class="kicker">Needs work</span><h3>Topics below 70% (3+ attempts)</h3>
      ${c.needingWork.length===0?N({icon:"check",title:"Nothing flagged yet",body:"Topics appear here once they have three or more attempts below 70%."}):l`<div class="stack" style=${"margin-top:8px;gap:6px"}>${c.needingWork.map(($)=>l`<button class="task-row" onClick=${()=>b("/sat/topic/"+$.id+"/foundation")}><div style=${"flex:1;text-align:left"}><div class="task-title">${$.title}</div><div class="xs muted">${$.correct}/${$.attempts} correct</div></div>${_({name:"chevronRight",size:16})}</button>`)}</div>`}
    <//>
  </div>`}var os=[{id:"rw",label:"Reading & Writing",questions:27,minutes:32},{id:"math",label:"Math",questions:22,minutes:35}],G=V({mode:"learning",subject:"",difficulty:"",topic:"",size:10}),ia=V(!1);function u$(){let a=E("/api/questions?limit=120"),c=async()=>{ia.value=!0;try{let s={};if(G.value.subject)s.subject=G.value.subject;if(G.value.difficulty)s.difficulty=G.value.difficulty;if(G.value.topic)s.topic=G.value.topic;let p=G.value.mode==="exam"?{mode:"exam",subject:G.value.subject==="Math"?"math":"rw"}:{mode:"learning",filters:s,size:Number(G.value.size)||10},y=await U("/api/practice/sessions",p);b("/practice/session/"+y.sessionId)}catch{L("Could not start the session","err")}ia.value=!1},$=a.value.data?.questions||[];return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div><span class="kicker">Shared practice</span><h1 style=${"font-size:24px"}>Practice</h1>
        <p class="muted small" style=${"max-width:640px"}>Build a question set and keep it running in a server-side session — reloads resume. Learning mode reveals verdicts per question; the exam center hides everything until submit.</p></div>
    </div>
    <${T}>
      <div class="spread"><div><span class="kicker">Session builder</span><h3>New set</h3></div>
        <${Ts} /></div>
      <div class="grid-3" style=${"margin-top:12px"}>
        <${Zc} options=${[{value:"",label:"Either subject"},{value:"Math",label:"Math"},{value:"Reading & Writing",label:"Reading & Writing"}]} value=${G.value.subject}
          onChange=${(s)=>G.value={...G.value,subject:s.target.value}} aria-label="Subject" />
        <${Zc} options=${[{value:"",label:"Any difficulty"},{value:"Easy",label:"Easy"},{value:"Medium",label:"Medium"},{value:"Hard",label:"Hard"}]} value=${G.value.difficulty}
          onChange=${(s)=>G.value={...G.value,difficulty:s.target.value}} aria-label="Difficulty" />
        <${f} type="number" min="1" max="40" value=${G.value.size} onInput=${(s)=>G.value={...G.value,size:s.target.value}} aria-label="Set size" />
      </div>
      ${G.value.mode==="exam"?l`<p class="xs muted" style=${"margin:12px 0 0"}>Examination mode uses the official module composition: 27 R&W questions in 32 minutes, or 22 Math questions in 35 minutes. The server holds the timer.</p>`:null}
      <div class="row" style=${"margin-top:12px"}>
        <${R} variant="primary" icon="play" loading=${ia.value} onClick=${c}>Start session<//>
        <${R} icon="clock" onClick=${()=>b("/practice/exam")}>Exam center<//>
      </div>
    <//>
    <div class="banner info">${_({name:"info",size:16})} Original SAT-style items authored for this application; they are not official College Board questions. ${$.length} items in the pool.</div>
    ${a.value.loading?Y({lines:4}):null}
  </div>`}var Ts=()=>l`
  <div class="tabs" role="tablist">
    <button class="tab" role="tab" aria-selected=${String(G.value.mode==="learning")} onClick=${()=>G.value={...G.value,mode:"learning"}}>Learning</button>
    <button class="tab" role="tab" aria-selected=${String(G.value.mode==="exam")} onClick=${()=>G.value={...G.value,mode:"exam"}}>Examination</button>
  </div>`,yc=V({loading:!0,data:null,error:null}),vc=V(0),kc=V(""),g=V(null),nc=V(null),Kc=V(!1),ha=V("sure");function x$({id:a}){if(yc.value.id!==a)yc.value={id:a,loading:!0,data:null,error:null},(async()=>{try{let M=await Z("/api/practice/sessions/"+a);if(yc.value={id:a,loading:!1,data:M,error:null},vc.value=Math.min(M.session.currentIndex,(M.questions||[]).length-1),!M.session.finishedAt)nc.value=null}catch(M){yc.value={id:a,loading:!1,data:null,error:M?.message}}})();if(yc.value.loading)return Y({lines:6});if(yc.value.error)return N({icon:"warn",title:"Session not found",action:R({children:"Back to practice",onClick:()=>b("/practice")})});let c=yc.value.data.session,$=yc.value.data.questions||[];if(c.finishedAt&&!nc.value)return(async()=>{nc.value=await U("/api/practice/sessions/"+a+"/finish",{})})(),l`<div class="stack">${Ra()}<span class="muted small">Loading results…</span></div>`;if(nc.value)return Vs(nc.value,()=>b("/practice"));if(!$.length)return N({title:"Empty session",action:R({children:"New session",onClick:()=>b("/practice")})});let s=$[vc.value],p=c.mode==="exam",y=yc.value.data.answered?.length||0,v=(s.choices||[]).map((M,W)=>{let A=g.value&&!p?W===Number(g.value.correctAnswer)?"choice correct":kc.value===String(W)?"choice wrong":"choice":"choice";return l`<button class=${A} aria-pressed=${kc.value===String(W)}
      onClick=${()=>kc.value=String(W)} disabled=${Boolean(g.value)}>
      <b class="num">${String.fromCharCode(65+W)}</b><span>${M}</span>
    </button>`}),d=async()=>{if(!kc.value)return L("Select or enter an answer first","err");Kc.value=!0;try{let M=await U("/api/practice/sessions/"+a+"/attempt",{questionId:s.id,selectedAnswer:kc.value,mode:c.mode,timeMs:30000,confidence:ha.value});g.value=M;let W=await Z("/api/practice/sessions/"+a);yc.value={id:a,loading:!1,data:W,error:null}}catch{}Kc.value=!1},x=()=>{if(g.value=null,kc.value="",vc.value<$.length-1)vc.value=vc.value+1},k=async()=>{Kc.value=!0;try{nc.value=await U("/api/practice/sessions/"+a+"/finish",{})}catch{}Kc.value=!1};return l`<div class="stack" style=${"gap:16px"}>
    <div class="page-head">
      <div><span class="kicker">${p?"Examination":"Learning"} session</span><h1 style=${"font-size:24px"}>Question ${vc.value+1} of ${$.length}</h1></div>
      <${R} icon="x" variant="ghost" onClick=${k} loading=${Kc.value}>End session<//>
    </div>
    <${Mc} value=${y} max=${$.length} />
    ${p&&c.exam?l`<div class="banner">${_({name:"clock",size:16})} Window closes ${new Date(c.exam.endsAt).toLocaleTimeString()} — the server clock is authoritative.</div>`:null}
    <${T} pad=${!0}>
      ${s.passage?l`<blockquote class="small muted" style=${"border-left:3px solid var(--line);padding-left:12px;margin:0 0 12px"}>${s.passage}</blockquote>`:null}
      <p style=${"font-weight:600"}>${s.stem}</p>
      ${s.questionType==="mcq"?l`<div class="stack" style=${"gap:8px;margin-top:12px"}>${v}</div>`:l`<${f} placeholder="Enter your answer (fractions like 7/2 accepted)" value=${kc.value} onInput=${(M)=>kc.value=M.target.value} disabled=${Boolean(g.value)} aria-label="Numeric answer" />`}
      ${!p?l`<div class="row" style=${"margin-top:12px"}>
        <${Zc} value=${ha.value} options=${[{value:"sure",label:"Confident"},{value:"unsure",label:"Unsure"},{value:"guess",label:"Guessed"}]} onChange=${(M)=>ha.value=M.target.value} aria-label="Confidence" />
      </div>`:null}
      <div class="row" style=${"margin-top:16px"}>
        ${g.value&&!p?l`<${R} variant="primary" icon="chevronRight" onClick=${x}>${vc.value===$.length-1?"See summary":"Next question"}<//>`:l`<${R} variant="primary" icon="check" loading=${Kc.value} disabled=${Boolean(g.value)} onClick=${d}>Submit answer<//>`}
        ${g.value&&!p&&vc.value===$.length-1?l`<${R} onClick=${k}>Finish session<//>`:null}
        ${!p&&s.hints?.length&&!g.value?l`<${R} icon="info" variant="ghost" onClick=${()=>L(s.hints[0])}>Hint<//>`:null}
      </div>
      ${g.value&&!p?l`<div class=${["banner",g.value.correct?"info":""].join(" ")} style=${"margin-top:16px"}>
        ${_({name:g.value.correct?"check":"warn",size:16})}
        <div><b>${g.value.correct?"Correct":"Incorrect — answer: "+g.value.correctAnswer}</b>
        <p class="xs" style=${"margin:4px 0 0"}>${g.value.explanation}</p></div>
      </div>`:null}
    <//>
    <div class="row">${$.map((M,W)=>l`<button class="flag-pill ${W===vc.value?"flagged":""}" aria-label=${"Question "+(W+1)} onClick=${()=>{g.value=null,kc.value="",vc.value=W}}>${W+1}</button>`)}</div>
  </div>`}function Vs(a,c){let $=a.summary;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Session complete</span><h1 style=${"font-size:24px"}>${$.correct}/${$.answered} correct${$.accuracy!==null?" · "+$.accuracy+"%":""}</h1></div>
      <div class="actions"><${R} variant="primary" onClick=${c}>Back to practice<//></div></div>
    <div class="grid-4">
      <${H} label="Answered" value=${$.answered} unit=${"/ "+$.questions} />
      <${H} label="Accuracy" value=${$.accuracy===null?"—":$.accuracy} unit="%" />
      <${H} label="Time on task" value=${r(Math.round($.totalSeconds/60))} />
      ${$.timing?l`<${H} label="Exam window" value=${$.timing.withinWindow?"within":"late"} />`:null}
    </div>
    ${a.questions?l`<${T}><span class="kicker">Review</span><h3>Per-question results</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>#</th><th>Answered</th><th>Correct</th><th>Right answer</th></tr></thead><tbody>
        ${a.questions.map((s,p)=>l`<tr><td class="num">${p+1}</td><td>${s.answered?s.selectedAnswer:"—"}</td><td>${s.answered?s.correct?"✓":"✗":"—"}</td><td class="mono">${s.answered?String(s.answer):"—"}</td></tr>`)}
      </tbody></table></div><//>`:null}
  </div>`}var fa=V(!1);function R$(){let a=async(c)=>{fa.value=!0;try{let $=await U("/api/practice/sessions",{mode:"exam",subject:c});b("/practice/session/"+$.sessionId)}catch{}fa.value=!1};return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Examination center</span><h1 style=${"font-size:24px"}>Timed module simulator</h1>
      <p class="muted small" style=${"max-width:640px"}>Each module matches the official Digital SAT composition and timing. The server owns the clock: reloads resume with the remaining window, and results appear only after you submit.</p></div></div>
    <div class="grid-2">
      ${os.map((c)=>l`<${T}>
        <div class="spread"><div><span class="kicker">Digital SAT module</span><h3>${c.label}</h3></div><${o} variant="accent">${c.questions} q · ${c.minutes} min</${o}></div>
        <p class="small muted">Fixed composition drawn from the original item pool, shuffled. No reveals until submit; flag and return inside the runner.</p>
        <${R} variant="primary" icon="play" loading=${fa.value} onClick=${()=>a(c.id)}>Start ${c.label} module<//>
      <//>`)}
    </div>
    ${I.value?.resume?.openSessions?.some((c)=>c.mode==="exam")?l`<${T}><span class="kicker">Resume</span><h3>An exam window is open</h3>
      <${R} onClick=${()=>b("/practice/session/"+I.value.resume.openSessions.find((c)=>c.mode==="exam").id)}>Continue the running exam<//><//>`:null}
  </div>`}function b$(){let a=P("revision-hub",async(s)=>{s.value={loading:!1,data:await Z("/api/revision/queue"),error:null}});if(a.value.loading)return Y({lines:6});let c=a.value.data,$=async(s,p)=>{ac();try{await U("/api/revision/"+s,{rating:p}),$c(),L("Topic rated "+p),K("revision-hub")}catch{sc()}};return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Spaced repetition</span><h1 style=${"font-size:24px"}>Revision</h1>
      <p class="muted small" style=${"max-width:640px"}>Due topics and vocabulary in one hub. Ratings use the same three buttons as the calendar; intervals adapt (SM-2-lite).</p></div>
      <div class="actions"><${R} icon="letter" onClick=${()=>b("/revision/vocabulary?due=true")}>Vocabulary deck<//><${R} icon="warn" onClick=${()=>b("/revision/mistakes")}>Mistake library<//></div></div>
    <div class="grid-3">
      <${H} label="Topics due" value=${c.dueTopics.length} icon="refresh" />
      <${H} label="Words due" value=${c.vocabDue} icon="letter" />
      <${H} label="Upcoming topics" value=${c.upcomingTopics.length} icon="calendar" />
    </div>
    <${T}><span class="kicker">Due now</span><h3>Topic rating</h3>
      ${c.dueTopics.length===0?N({icon:"check",title:"Nothing due",body:"Complete lessons and attempts to enroll topics in the queue."}):l`<div class="stack" style=${"margin-top:8px;gap:10px"}>
        ${c.dueTopics.map((s)=>l`<div class="task-row">
          <div style=${"flex:1;min-width:0"}><div class="task-title">${s.title}</div><div class="xs muted">${s.subject} · ${s.domain} · interval ${s.interval_days}d</div></div>
          <div class="row">${o({variant:s.difficulty==="needs-work"?"danger":s.difficulty==="uncertain"?"warning":"",children:s.difficulty})}
            ${["known","unsure","missed"].map((p)=>R({size:"sm",variant:p==="known"?"primary":p==="missed"?"danger":"subtle",children:p==="known"?"Known":p==="unsure"?"Unsure":"Missed",onClick:()=>$(s.topic_id,p)}))}
          </div>
        </div>`)}
      </div>`}
    <//>
  </div>`}var j=V({q:"",day:"",status:"",due:new URLSearchParams(location.search).get("due")||"",page:1,pageSize:25}),Cc=V(null),o$=()=>`vocab:${j.value.q}:${j.value.day}:${j.value.status}:${j.value.due}:${j.value.page}:${j.value.pageSize}`,Oc=()=>K(o$());function T$(){let a=P(o$(),async(s)=>{let p=new URLSearchParams;if(j.value.q)p.set("q",j.value.q);if(j.value.day)p.set("day",j.value.day);if(j.value.status)p.set("status",j.value.status);if(j.value.due)p.set("due",j.value.due);p.set("page",String(j.value.page)),p.set("pageSize",String(j.value.pageSize)),s.value={loading:!1,data:await Z("/api/revision/vocabulary?"+p),error:null}});if(a.value.loading)return Y({lines:6});let c=a.value.data,$=async(s,p)=>{ac();try{let y=await U("/api/vocabulary/review",{id:s,rating:p});if($c(),L("Next review in "+y.srs.intervalDays+"d (ease "+y.srs.ease+")"),Cc.value)Cc.value={...Cc.value,res:y.srs};Oc()}catch{sc()}};return l`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/revision">Revision</a><span class="sep">/</span><span>Vocabulary</span></nav>
    <div class="page-head"><div><span class="kicker">380-word academic deck</span><h1 style=${"font-size:24px"}>Vocabulary</h1></div>
      <div class="actions">${c.items?.some((s)=>s.next_review&&s.next_review<=new Date().toISOString())?R({variant:"primary",icon:"refresh",children:"Flashcards: due set",onClick:()=>{Cc.value={list:c.items.filter((s)=>s.next_review&&s.next_review<=new Date().toISOString()),i:0,flipped:!1}}}):null}</div></div>
    <div class="row" style=${"gap:12px;align-items:end;flex-wrap:wrap"}>
      <${I1} value=${j.value.q} onInput=${(s)=>{j.value={...j.value,q:s,page:1},Oc()}} placeholder="Search words, definitions, examples… (FTS)" style=${"min-width:260px;flex:1"} />
      <select class="select" style=${"max-width:140px"} value=${j.value.day} onChange=${(s)=>{j.value={...j.value,day:s.target.value,page:1},Oc()}} aria-label="Day filter">
        <option value="">Any day</option>${Array.from({length:19},(s,p)=>l`<option value=${String(p+1)}>Day ${p+1}</option>`)}
      </select>
      <select class="select" style=${"max-width:160px"} value=${j.value.status} onChange=${(s)=>{j.value={...j.value,status:s.target.value,page:1},Oc()}} aria-label="Status filter">
        <option value="">Any status</option><option value="new">New</option><option value="learned">Learned</option><option value="uncertain">Uncertain</option><option value="missed">Missed</option>
      </select>
      <${R} icon="refresh" variant=${j.value.due?"primary":"ghost"} onClick=${()=>{j.value={...j.value,due:j.value.due?"":"true",page:1},Oc()}}>Due only<//>
    </div>
    ${c.fts?l`<span class="xs muted">Search mode: ${c.fts}</span>`:null}
    ${Cc.value?Ws(Cc,$):l`
    <${Jc} columns=${[{key:"word",title:"Word",render:(s)=>l`<b>${s.word}</b>`},{key:"definition",title:"Definition"},{key:"day_num",title:"Day"},{key:"status",title:"Status",render:(s)=>o({variant:ec[s.status]||"",children:s.status})},{key:"next_review",title:"Next review",render:(s)=>l`<span class="xs muted">${s.next_review?C(s.next_review):"—"}</span>`},{key:"ease",title:"Ease",render:(s)=>l`<span class="num xs">${s.ease??2.5}</span>`}]} rows=${c.items} rowKey="id" empty=${N({title:"No words match",body:"Adjust the search or filters."})} />
    <${mc} page=${c.page} pages=${c.pages} total=${c.total} onPage=${(s)=>{j.value={...j.value,page:s},Oc()}} />`}
  </div>`}function Ws(a,c){let $=a.value,s=$.list[$.i];if(!s)return l`<div>${N({icon:"check",title:"Deck done",body:"All due words reviewed.",action:R({children:"Close",onClick:()=>a.value=null})})}</div>`;return l`<div class="stack" style=${"gap:12px"}>
    <div class=${"flashcard "+($.flipped?"flipped":"")} role="button" tabIndex="0" aria-label="Vocabulary card — press to flip" onClick=${()=>a.value={...$,flipped:!$.flipped}}>
      <div class="word">${s.word}</div>
      <div class="def"><p>${s.definition}</p><p class="xs muted">${s.example}</p></div>
      <span class="xs muted">${$.flipped?"Grade yourself below":"Tap to reveal"}</span>
    </div>
    <div class="row" style=${"justify-content:center;gap:12px"}>
      <${R} variant="danger" icon="x" onClick=${()=>{c(s.id,"missed"),a.value={...$,i:Math.min($.i+1,$.list.length-1),flipped:!1}}}>Missed<//>
      <${R} icon="warn" onClick=${()=>{c(s.id,"unsure"),a.value={...$,i:Math.min($.i+1,$.list.length-1),flipped:!1}}}>Unsure<//>
      <${R} variant="primary" icon="check" onClick=${()=>{c(s.id,"known"),a.value={...$,i:Math.min($.i+1,$.list.length-1),flipped:!1}}}>Known<//>
    </div>
    <div class="row xs muted" style=${"justify-content:center"}>${$.i+1} / ${$.list.length} in the due set</div>
  </div>`}var uc=V({mode:"",page:1,pageSize:25}),ea=V(null),ma=()=>`mistakes:${uc.value.mode}:${uc.value.page}:${uc.value.pageSize}`,As=()=>K(ma());function V$(){let a=P(ma(),async(y)=>{let v=new URLSearchParams;if(uc.value.mode)v.set("mode",uc.value.mode);v.set("page",String(uc.value.page)),v.set("pageSize",String(uc.value.pageSize)),y.value={loading:!1,data:await Z("/api/practice/mistakes?"+v),error:null}}),c=P("tribunal:now",async(y)=>{y.value={loading:!1,data:await Z("/api/errors/tribunal"),error:null}});if(a.value.loading)return Y({lines:6});let $=a.value.data,s=c.value.data;return l`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/revision">Revision</a><span class="sep">/</span><span>Mistake library</span></nav>
    <div class="page-head"><div><span class="kicker">Wrong or low-confidence</span><h1 style=${"font-size:24px"}>Mistake library · Error tribunal</h1></div>
      <div class="actions"><${R} variant="primary" icon="refresh" onClick=${async()=>{let y=($.items||[]).filter((v)=>v.kind==="attempt").map((v)=>v.questionId);if(!y.length)return L("No question mistakes to re-quiz","err");try{let v=await U("/api/practice/sessions",{mode:"learning",questionIds:y.slice(0,40)});b("/practice/session/"+v.sessionId)}catch{}}}>Re-quiz these<//></div></div>

    ${s?Hs({t:s,reload:()=>{K("tribunal:now"),K(ma())}}):Y({lines:3})}

    ${$.total===0?N({icon:"check",title:"No mistakes recorded yet",body:"Wrong answers, unsure and guessed attempts, plus missed vocabulary will collect here."}):l`
    <${Jc} columns=${[{key:"kind",title:"Type",render:(y)=>o({variant:y.kind==="attempt"?"danger":"warning",children:y.kind})},{key:"stem",title:"Item",render:(y)=>y.kind==="attempt"?l`<button class="small" style=${"text-align:left;cursor:pointer;font:inherit;border:0;background:none;color:var(--ink)"} onClick=${()=>ea.value=y}>${y.stem.slice(0,90)}…</button>`:l`<b>${y.word}</b> — ${y.definition.slice(0,80)}…`},{key:"chosen",title:"Chosen / status",render:(y)=>y.kind==="attempt"?l`<span class="mono xs">${y.selectedAnswer}</span>`:o({children:y.status})},{key:"topic",title:"Topic / mode",render:(y)=>l`<span class="xs muted">${y.kind==="attempt"?y.topicTitle+" · "+y.mode:"vocabulary"}</span>`},{key:"created",title:"When",render:(y)=>l`<span class="xs muted">${y.createdAt?C(y.createdAt):"—"}</span>`}]} rows=${$.items} rowKey=${(y)=>y.kind==="attempt"?"a"+y.attemptId:"v"+y.wordId} />
    <${mc} page=${$.page} pages=${$.pages} total=${$.total} onPage=${(y)=>{uc.value={...uc.value,page:y},As()}} />`}
    ${ea.value?Ys(ea):null}
  </div>`}var _s=[["concept","Concept"],["trap","Trap"],["careless","Careless"],["pace","Pace"],["knowledge-gap","Knowledge gap"]];function Hs({t:a,reload:c}){let $=a.stats||{total:0,open:0,cleared:0,unclassified:0,dueNow:0,clearRate:null},s=async(y,v)=>{let d={},x=v.get("category");if(x)d.category=x;if(v.get("missedClue"))d.missedClue=v.get("missedClue");if(v.get("correctReasoning"))d.correctReasoning=v.get("correctReasoning");if(v.get("lesson"))d.lesson=v.get("lesson");try{await U(`/api/errors/${y}/classify`,d),L("Saved."),c()}catch{}},p=async(y,v)=>{try{let d=await U(`/api/errors/${y}/requiz`,{correct:v});L(d.note||"Recorded."),c()}catch{}};return l`<${T}>
    <div class="card-header"><div><span class="kicker">Error tribunal</span><h3>Open errors: ${$.open}</h3></div>
      <div class="row" style=${"gap:8px"}>
        <${o} variant=${$.clearRate!==null&&$.clearRate>=50?"success":""}>clear rate ${$.clearRate??"—"}%<//>
        ${$.unclassified?o({variant:"warning",children:$.unclassified+" unclassified"}):null}
      </div></div>
    <div class="card-body stack">
      <p class="xs muted" style=${"margin:0"}>${a.note||""} Due now: ${$.dueNow}. Every miss needs one category, the missed clue, and a one-line lesson ("When I see X, I will Y").</p>
      ${(a.queue||[]).length===0?l`<div class="banner info">${$.open>0?"Nothing is due on the ladder right now — re-quizzes return on their spaced rungs.":"The open-error queue is empty. New misses appear here automatically."}</div>`:null}
      ${(a.queue||[]).map((y)=>l`
        <div class="stack" style=${"gap:8px;padding:10px;border:1px solid var(--line);border-radius:10px"}>
          <div class="spread">
            <div class="small"><b>${y.kind==="vocabulary"?"Vocabulary: "+y.vocabWord:(y.questionStem||"").slice(0,100)}</b></div>
            <div class="row" style=${"gap:6px"}>${y.confidence?o({variant:y.confidence==="sure"?"danger":"",children:"confident-wrong"}):null}${y.cleanStreak?o({variant:"success",children:y.cleanStreak+" clean"}):null}</div>
          </div>
          ${y.topicTitle?l`<div class="xs muted">${y.topicTitle} · entered ${C(y.createdAt)}</div>`:null}
          ${y.category?l`<div class="xs">Category: <b>${y.category}</b>${y.lesson?" · "+y.lesson:""}</div>`:l`
            <form class="stack" style=${"gap:6px"} onSubmit=${(v)=>{v.preventDefault(),s(y.id,new FormData(v.target))}}>
              <div class="grid-3">
                <select class="input" name="category" aria-label="Error category">${_s.map(([v,d])=>l`<option value=${v}>${d}</option>`)}</select>
                <input class="input" name="missedClue" placeholder="Missed clue (30-second capture)" aria-label="Missed clue" />
                <input class="input" name="lesson" placeholder="When I see X, I will Y" aria-label="One-line lesson" />
              </div>
              <div><${R} size="sm" type="submit">Save classification<//></div>
            </form>`}
          <div class="row" style=${"gap:8px"}>
            <${R} size="sm" variant="primary" icon="check" onClick=${()=>p(y.id,!0)}>Re-quiz: I got it right<//>
            <${R} size="sm" variant="danger" icon="x" onClick=${()=>p(y.id,!1)}>Re-quiz: I got it wrong<//>
            <span class="xs muted">ladder rung ${y.ladderStep+1} · next due ${C(y.nextDue)}</span>
          </div>
        </div>`)}
      ${(a.openAll||[]).length>(a.queue||[]).length?l`<p class="xs muted" style=${"margin:0"}>${(a.openAll||[]).length-(a.queue||[]).length} more open error(s) waiting on future rungs.</p>`:null}
    </div>
  <//>`}function Ys(a){let c=a.value,$=c.answerIndex!==void 0?c.answerIndex:"?";return l`<div class="drawer-scrim" onClick=${()=>a.value=null} role="presentation"></div>
  <aside class="drawer" role="dialog" aria-label="Question review">
    <div class="drawer-head"><h3>Question review</h3><button class="icon-btn" aria-label="Close" onClick=${()=>a.value=null}>${_({name:"x",size:16})}</button></div>
    <div class="drawer-body stack">
      <p class="small">${c.stem}</p>
      ${c.choices?.length?l`<div class="stack" style=${"gap:6px"}>${c.choices.map((s,p)=>l`<div class=${["choice",p===Number($)?"correct":"",String(p)===c.selectedAnswer?"wrong":""].join(" ")} style=${"cursor:default"}><b class="num">${String.fromCharCode(65+p)}</b><span>${s}</span></div>`)}</div>`:l`<p><b>Correct answer:</b> <span class="mono">${$}</span> — you wrote <span class="mono">${c.selectedAnswer}</span></p>`}
      ${c.explanation?l`<div class="banner info">${_({name:"info",size:16})}${c.explanation}</div>`:null}
      <${R} icon="brain" onClick=${()=>b("/practice?topic="+c.topicId)}>Practice this topic<//>
    </div>
  </aside>`}var W$=(a,c)=>a===null||a===void 0?c:a,A$=[["listening","Listening"],["academic-reading","Academic Reading"],["writing-task-1","Writing Task 1"],["writing-task-2","Writing Task 2"],["speaking","Speaking"]];function _$(){let a=P("ielts-overview",async($)=>{$.value={loading:!1,data:await Z("/api/ielts/overview")}});if(a.value.loading)return Y({lines:6});let c=a.value.data;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">IELTS Academic Workspace</span><h1 style=${"font-size:24px"}>IELTS position</h1></div>
      <div class="actions"><${R} icon="pen" onClick=${()=>b("/ielts/assessments")}>Assessments<//><${R} icon="layers" onClick=${()=>b("/ielts/progress")}>Progress<//></div></div>
    <div class="banner">${_({name:"info",size:16})} ${c.boundary}</div>
    <div class="grid-3">
      ${c.modules.map(($)=>l`<button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:8px"}
        onClick=${()=>b("/ielts/"+$.module)}>
        <div class="spread"><b>${A$.find((s)=>s[0]===$.module)?.[1]||$.module}</b>${$.latestBand!==null&&$.latestBand!==void 0?o({variant:"accent",children:"band "+$.latestBand}):o({children:"no band yet"})}</div>
        <div class="xs muted">${$.assessmentsLogged} assessments logged${$.bandsTotal?" · "+$.bandsTotal+" bands":""}</div>
        ${_({name:"chevronRight",size:16})}
      </button>`)}
    </div>
    <${T}><span class="kicker">Fixed mission timeline</span><h3>IELTS missions inside the 19-day plan</h3>
      <div class="stack" style=${"margin-top:8px;gap:6px"}>
        ${c.missions.map(($)=>l`<div class="task-row ${$.completed?"done":""}">
          <input type="checkbox" class="task-check" checked=${$.completed} disabled aria-label=${$.title} />
          <div style=${"flex:1"}><div class="task-title" onClick=${()=>b("/ielts/mission/day-"+String($.day).padStart(2,"0"))}>${$.title}</div><div class="xs muted">Day ${$.day} · ${$.minutes} min</div></div>
        </div>`)}
      </div>
    <//>
  </div>`}function H$({module:a}){let c=A$.find((v)=>v[0]===a)?.[1];if(!c)return N({title:"Module not found",action:R({children:"Back to IELTS",onClick:()=>b("/ielts")})});let $=P("ielts-statics",async(v)=>{v.value={loading:!1,data:await Z("/api/ielts/statics")}});if($.value.loading)return Y({lines:6});let s=$.value.data,p=(s.lessons||[]).find((v)=>v.module===a),y=(s.actions||[]).filter((v)=>v.module===a);return l`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/ielts">IELTS</a><span class="sep">/</span><span>${c}</span></nav>
    <div class="page-head"><div><span class="kicker">IELTS module</span><h1 style=${"font-size:24px"}>${c}</h1></div>
      <${R} icon="pen" onClick=${()=>b("/ielts/assessments")}>Log an assessment<//></div>
    ${p?l`<${T}><span class="kicker">Lesson</span><h3>${p.title}</h3>
      <div class="lesson-body stack" style=${"margin-top:8px"}>${(p.pages||[]).map((v,d)=>l`<section key=${d}><h4>${v.heading}</h4><p class="small">${v.body}</p></section>`)}</div>
    <//>`:null}
    <${T}><span class="kicker">Pillar actions</span><h3>Practice actions for this module</h3>
      <div class="stack" style=${"margin-top:8px;gap:6px"}>${y.map((v)=>l`<div class="task-row"><div style=${"flex:1"}><div class="task-title small">${v.title}</div><div class="xs muted">${W$(v.minutes,20)} min · ${v.kind||"practice"}</div></div></div>`)}</div>
    <//>
  </div>`}function Y$({day:a}){let c=P("ielts-overview",async(s)=>{s.value={loading:!1,data:await Z("/api/ielts/overview")}});if(c.value.loading)return Y({lines:4});let $=(c.value.data?.missions||[]).filter((s)=>String(s.day)===a);if(!$.length)return N({title:"No mission on this day",action:R({children:"Back to IELTS",onClick:()=>b("/ielts")})});return l`<div class="stack">
    <nav class="crumbs"><a href="/ielts">IELTS</a><span class="sep">/</span><span>Day ${a}</span></nav>
    <div class="page-head"><div><span class="kicker">Fixed mission</span><h1 style=${"font-size:24px"}>Day ${a} IELTS mission</h1></div></div>
    ${$.map((s)=>l`<${T}><div class="spread"><h3>${s.title}</h3>${s.completed?o({variant:"success",children:"completed"}):o({children:"open"})}</div>
      <p class="small">${s.description}</p>
      <div class="row xs muted" style=${"gap:12px"}><span>${s.minutes} min</span><span>${(s.actionIds||[]).length} actions</span></div>
      <${R} size="sm" icon="pen" style=${"margin-top:8px"} onClick=${()=>b("/ielts/assessments")}>Record the outcome<//>
    <//>`)}
  </div>`}var Ec=V(null);function L$(){let a=P("ielts-assessments",async(p)=>{p.value={loading:!1,data:await Z("/api/ielts/assessments")}}),c=()=>K("ielts-assessments");if(a.value.loading)return Y({lines:6});let $=a.value.data?.assessments||[],s=async(p)=>{if(!confirm("Delete this assessment record? This cannot be undone."))return;await Wa("/api/ielts/assessments/"+p),L("Assessment deleted"),c()};return l`<div class="stack" style=${"gap:16px"}>
    <div class="page-head"><div><span class="kicker">Score tracker · manual entry</span><h1 style=${"font-size:24px"}>IELTS assessments</h1>
      <p class="muted small" style=${"max-width:640px"}>Bands are entered by hand from a teacher or a scored practice test — Rainforce never auto-scores essays or speech. Full mocks carry five component bands.</p></div>
      <div class="actions"><${R} variant="primary" icon="plus" onClick=${()=>Ec.value={date:"",type:"listening",scores:[]}}>New assessment<//></div></div>
    ${$.length===0?N({icon:"pen",title:"No assessments yet",body:"Log your first scored practice to start the band history.",action:R({variant:"primary",children:"Add assessment",onClick:()=>Ec.value={date:"",type:"listening",scores:[]}})}):l`
    <${Jc} columns=${[{key:"assessmentDate",title:"Date",render:(p)=>C(p.assessmentDate)},{key:"type",title:"Type",render:(p)=>o({children:p.type})},{key:"title",title:"Title / provider",render:(p)=>l`<span class="small">${p.title||"—"}<span class="xs muted"> · ${p.provider||""}</span></span>`},{key:"bands",title:"Bands (0–9)",render:(p)=>l`<span class="num">${(p.scores||[]).map((y)=>y.component.split("-")[0]+" "+y.band).join(" · ")||"planned"}</span>`},{key:"completionState",title:"State",render:(p)=>o({variant:p.completionState==="completed"?"success":p.completionState==="planned"?"":"accent",children:p.completionState})},{key:"actions",title:"",render:(p)=>l`<div class="row"><button class="icon-btn" aria-label="Edit" onClick=${()=>Ec.value=p}>${_({name:"edit",size:14})}</button><button class="icon-btn" aria-label="Delete" onClick=${()=>s(p.id)}>${_({name:"trash",size:14})}</button></div>`}]} rows=${$} rowKey="id" />`}
    ${Ec.value?Ls(Ec,()=>{Ec.value=null,c()}):null}
  </div>`}var Ic=V(null);function Ls(a,c){let $=a.value,s=!$.id;if(Ic.value===null||Ic.value._id!==($.id||"new"))Ic.value={...$,band:$.scores?.[0]?.band??null,_id:$.id||"new"};let p=Ic,y=async()=>{let v={assessmentDate:p.value.date||$.assessmentDate,type:$.type||p.value.type,completionState:$.completionState||"completed",title:$.title,provider:$.provider,scores:p.value.band!==null&&p.value.band!==""?[{component:$.type==="full-mock"?"listening":$.type,band:Number(p.value.band)}]:[]};try{if(s)await U("/api/ielts/assessments",v);else await Va("/api/ielts/assessments/"+$.id,v);Ic.value=null,L(s?"Assessment recorded":"Assessment updated"),c()}catch{}};return ba({open:!0,title:s?"New IELTS assessment":"Edit: "+($.title||$.type),onClose:()=>{a.value=null,Ic.value=null},children:l`<div>
      <${cc} label="Assessment date"><${f} type="date" value=${p.value.date||$.assessmentDate||""} onInput=${(v)=>p.value={...p.value,date:v.target.value}} /><//>
      <${cc} label="Band (0–9, half steps)" help="Entered manually from your scored practice or teacher feedback."><${f} type="number" step="0.5" min="0" max="9" value=${W$(p.value.band,"")} onInput=${(v)=>p.value={...p.value,band:v.target.value}} /><//>
      <p class="xs muted">Type: ${$.type} · provider: ${$.provider||"—"}</p>
    </div>`,footer:[R({variant:"ghost",children:"Cancel",onClick:()=>a.value=null}),R({variant:"primary",children:s?"Record":"Save",onClick:y})]})}function X$(){let a=P("ielts-progress",async($)=>{$.value={loading:!1,data:await Z("/api/ielts/progress")}});if(a.value.loading)return Y({lines:6});let c=a.value.data;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">IELTS only</span><h1 style=${"font-size:24px"}>Band history</h1></div>
      <${o} variant="accent">IELTS 0–9 half bands</${o}></div>
    ${c.n===0?N({icon:"chart",title:"No assessments yet",body:"Band trends appear after your first logged assessment."}):l`<div class="grid-2">
      ${Object.entries(c.series).filter(([,$])=>$.length).map(([$,s])=>l`<${T}>
        <span class="kicker">${$}</span><h3>Band over time</h3>
        ${oa({series:[s.map((p)=>p.band)],labels:s.map((p)=>p.date.slice(5))})}
        <div class="xs muted">Latest: <b class="num">${s[s.length-1].band}</b> over ${s.length} assessments</div>
      <//>`)}
    </div>`}
  </div>`}var ra=(a,c)=>a===null||a===void 0?c:a;function Z$(){let a=P("analytics-main",async(d)=>{let[x,k,M,W,A]=await Promise.all([Z("/api/analytics/summary"),Z("/api/analytics/trend"),Z("/api/analytics/domains"),Z("/api/analytics/weakness"),Z("/api/analytics/pace")]);d.value={loading:!1,data:{summary:x,trend:k,domains:M,weakness:W,pace:A}}});if(a.value.loading)return Y({lines:8});let{summary:c,trend:$,domains:s,weakness:p,pace:y}=a.value.data,v=c.attempts.total>0;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Measured, honestly</span><h1 style=${"font-size:24px"}>Analytics</h1></div>
      <div class="actions"><${R} icon="clock" onClick=${()=>b("/analytics/mocks")}>Mocks & bands<//><${R} icon="list" onClick=${()=>b("/analytics/history")}>Attempt history<//></div></div>
    ${!v?l`<div class="banner info">${_({name:"info",size:16})} Accuracy and pace charts appear after your first 10 attempts — small samples mislead.</div>`:null}
    <div class="grid-4">
      <${H} label="Accuracy" value=${c.attempts.accuracy} unit="%" icon="target" delta=${"n = "+c.attempts.n} empty=${c.attempts.n===0} />
      <${H} label="Learning pace" value=${c.pace.learning.secondsPerQuestion} unit="s/q" icon="clock" delta=${"n = "+c.pace.learning.n} empty=${!c.pace.learning.n} />
      <${H} label="Active days" value=${c.streakDays} icon="calendar" />
      <${H} label="Coverage" value=${c.coverage.topicsPractised} unit=${"/ "+c.coverage.topicsTotal+" topics"} icon="layers" />
    </div>
    <div class="grid-2">
      <${T}><span class="kicker">Trend</span><h3>Accuracy over time</h3>
        ${$.series.length===0?N({icon:"chart",title:"No attempts yet"}):oa({series:[$.series.map((d)=>d.rolling7??d.accuracy??0)],labels:$.series.map((d)=>d.date.slice(5)),yMax:100})}
        <div class="xs muted">7-day rolling accuracy; each point carries its n.</div>
      <//>
      <${T}><span class="kicker">Domains</span><h3>Accuracy by area</h3>
        ${Pa({values:s.domains.map((d)=>d.accuracy??0),labels:s.domains.map((d)=>d.domain.split(" ").map((x)=>x.slice(0,6)).join(" ")),color:2})}
        <div class="xs muted">${s.domains.map((d)=>d.subject+" · "+d.domain+": "+(d.accuracy===null?"—":d.accuracy+"%")+" (n="+d.attempts+")").join(" · ")}</div>
      <//>
    </div>
    <div class="grid-2">
      <${T}><span class="kicker">Weakness ranking</span><h3>Where to spend time</h3>
        ${p.weakness.length===0?N({title:"Nothing ranked yet",body:p.note}):l`<div class="stack" style=${"margin-top:8px;gap:6px"}>${p.weakness.slice(0,8).map((d)=>l`<div class="spread"><span class="small">${d.title}</span><span class="xs muted">${d.accuracy}% (n=${d.attempts}) · score ${d.score}</span></div>`)}</div>`}
        <div class="xs muted">${p.note}</div>
      <//>
      <${T}><span class="kicker">Pace</span><h3>Seconds per question</h3>
        ${Pa({values:[y.distribution.under15,y.distribution.from15to30,y.distribution.from30to45,y.distribution.from45to60,y.distribution.over60],labels:["<15s","15–30","30–45","45–60",">60s"],color:3})}
        <div class="xs muted">n = ${y.n} timed attempts.</div>
      <//>
    </div>
  </div>`}function J$(){let a=P("analytics-mocks",async(s)=>{let[p,y]=await Promise.all([Z("/api/analytics/mocks"),Z("/api/ielts/progress")]);s.value={loading:!1,data:{mocks:p,ielts:y}}});if(a.value.loading)return Y({lines:6});let c=a.value.data.mocks.mocks,$=a.value.data.ielts;return l`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/analytics">Analytics</a><span class="sep">/</span><span>Mocks & assessments</span></nav>
    <div class="page-head"><div><span class="kicker">Official checkpoints</span><h1 style=${"font-size:24px"}>Mock results</h1></div></div>
    <${T}><div class="spread"><div><span class="kicker">SAT scale</span><h3>Bluebook practice tests</h3></div><${o} variant="accent">Sections 200–800</${o}></div>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Test</th><th>Planned day</th><th>R&W</th><th>Math</th><th>Total</th><th>Submitted</th></tr></thead><tbody>
        ${c.map((s)=>l`<tr><td>${s.id===1?"Bluebook 1":"Bluebook 2"}</td><td>Day ${s.planned_day} (${C(s.test_date)})</td>
          <td class="num">${ra(s.rw_score,"—")}</td><td class="num">${ra(s.math_score,"—")}</td><td class="num">${ra(s.total_score,"—")}</td><td class="xs">${s.submitted_at?C(s.submitted_at):"—"}</td></tr>`)}
      </tbody></table></div>
    <//>
    <${T}><div class="spread"><div><span class="kicker">IELTS scale</span><h3>Assessment bands</h3></div><${o} variant="accent">0–9 half bands</${o}></div>
      ${$.n===0?N({title:"No IELTS assessments yet",action:R({children:"Open assessments",onClick:()=>b("/ielts/assessments")})}):l`<div class="stack" style=${"margin-top:8px;gap:8px"}>
        ${Object.entries($.series).filter(([,s])=>s.length).map(([s,p])=>l`<div class="spread"><span class="small">${s}</span><span class="num"><b>${p[p.length-1].band}</b> <span class="xs muted">· ${p.length} assessments</span></span></div>`)}
        <${R} size="sm" onClick=${()=>b("/ielts/progress")}>Open band history<//>
      </div>`}
    <//>
  </div>`}var B=V({topic:"",mode:"",outcome:"",page:1,pageSize:25});function N$(){let a=()=>`history:${B.value.mode}:${B.value.outcome}:${B.value.page}:${B.value.pageSize}`,c=P(a(),async(y)=>{let v=new URLSearchParams;if(B.value.mode)v.set("mode",B.value.mode);if(B.value.outcome)v.set("outcome",B.value.outcome);v.set("page",String(B.value.page)),v.set("pageSize",String(B.value.pageSize)),y.value={loading:!1,data:await Z("/api/analytics/history?"+v)}}),$=()=>K(a());if(c.value.loading)return Y({lines:6});let s=c.value.data;return l`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/analytics">Analytics</a><span class="sep">/</span><span>Attempt history</span></nav>
    <div class="page-head"><div><span class="kicker">Append-only log</span><h1 style=${"font-size:24px"}>Attempt history</h1></div>
      <div class="actions"><${R} icon="download" onClick=${()=>{let y=[["id","date","question","topic","mode","selected","correct","seconds","confidence"]].concat(s.items.map((v)=>[v.id,v.createdAt,v.stem.replace(/"/g,"'").slice(0,80),v.topicTitle,v.mode,v.selectedAnswer,v.correct?1:0,v.seconds,v.confidence||""]));Aa("rainforce-attempt-history.csv",y.map((v)=>v.map((d)=>`"${d}"`).join(",")).join(`
`),"text/csv"),L("CSV downloaded")}}>Export CSV (page)<//></div></div>
    <div class="row" style=${"gap:12px"}>
      <${Zc} options=${[{value:"",label:"Any mode"},{value:"learning",label:"Learning"},{value:"exam",label:"Exam"}]} value=${B.value.mode}
        onChange=${(y)=>{B.value={...B.value,mode:y.target.value,page:1},$()}} aria-label="Mode filter" />
      <${Zc} options=${[{value:"",label:"Any outcome"},{value:"correct",label:"Correct"},{value:"wrong",label:"Wrong"}]} value=${B.value.outcome}
        onChange=${(y)=>{B.value={...B.value,outcome:y.target.value,page:1},$()}} aria-label="Outcome filter" />
    </div>
    ${s.total===0?N({title:"No attempts match"}):l`
    <${Jc} columns=${[{key:"createdAt",title:"Date",render:(y)=>C(y.createdAt)},{key:"stem",title:"Question",render:(y)=>l`<span class="small">${y.stem.slice(0,70)}…</span>`},{key:"topicTitle",title:"Topic"},{key:"mode",title:"Mode",render:(y)=>o({children:y.mode})},{key:"correct",title:"Result",render:(y)=>o({variant:y.correct?"success":"danger",children:y.correct?"correct":"wrong"})},{key:"confidence",title:"Confidence"},{key:"seconds",title:"Time",render:(y)=>l`<span class="num xs">${y.seconds}s</span>`}]} rows=${s.items} rowKey="id" />
    <${mc} page=${s.page} pages=${s.pages} total=${s.total} onPage=${(y)=>{B.value={...B.value,page:y},$()}} />`}
  </div>`}function D$(a,c,$,s){let p=[a,c,$,s];for(let k of p)if(typeof k!=="number"||!Number.isFinite(k)||k<0||k>9||!Number.isInteger(k*2))throw Error("Component bands must be numbers from 0 to 9 in half-band steps.");let y=(a+c+$+s)/4,v=Math.floor(y),d=Math.round((y-v)*1000)/1000,x;if(d<=0.125)x=v;else if(d<0.375)x=v+0.5;else if(d<=0.625)x=v+0.5;else x=v+1;return Math.round(Math.min(9,Math.max(0,x))*2)/2}var j$={"cb-question-bank":"CB Student Question Bank",bluebook:"Bluebook",khan:"Khan Academy",cambridge:"Cambridge material",bc:"British Council",idp:"IDP IELTS","ielts-org":"ielts.org",other:"Other"},Q$={math:"Math",rw:"Reading & Writing",listening:"IELTS Listening",reading:"IELTS Reading",writing:"IELTS Writing",speaking:"IELTS Speaking",mixed:"Mixed"};function Xs(a){if(a==="met")return l`<${o} variant="success">band met<//>`;if(a==="below")return l`<${o} variant="danger">below band<//>`;if(a==="unknown")return l`<${o}>partial data<//>`;return l`<${o}>pending<//>`}function U$(){let a=E("/api/dual/overview"),c=E("/api/dual/shared-skills"),$=E("/api/dual/gates"),s=E("/api/dual/volume"),p=E("/api/dual/verdict"),y=E("/api/dual/practice-log"),v=a.value.data;if(!v)return Y({lines:8});let d=v.evidence,x=v.sharedCoverage.skills;return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div>
        <span class="kicker">Dual outcome · Day ${v.campaign.todayDay} of 19</span>
        <h1 style=${"font-size:24px"}>Outcomes: SAT ${v.targets.sat.total} + IELTS ${v.targets.ielts.band}</h1>
      </div>
      <div class="actions">
        <${R} variant="primary" icon="target" onClick=${()=>b("/settings")}>Set baseline & targets<//>
      </div>
    </div>

    <p class="muted small" style=${"margin:0"}>${v.honestNote}</p>

    <div class="grid-2">
      <${T}>
        <div class="card-header"><div><span class="kicker">Primary outcome</span><h3>Digital SAT</h3></div>
        <${o} variant="accent">target ${v.targets.sat.total} · acceptable ${v.targets.sat.acceptable}<//></div>
        <div class="card-body stack">
          <div class="grid-2">
            <${H} label="Latest full mock" value=${d.sat.latest?d.sat.latest.total:"—"} empty=${!d.sat.latest} delta=${d.sat.latest?d.sat.latest.rw+" R&W + "+d.sat.latest.math+" Math":"No official mock recorded yet"} icon="target" />
            <${H} label="Gap to target" value=${d.sat.gapToTarget??"—"} unit=${d.sat.gapToTarget!==null?"points":""} empty=${d.sat.latest===null} delta=${d.sat.best?`best recorded ${d.sat.best.total}`:"—"} icon="chart" />
          </div>
          <div class="spread"><span class="xs muted">Baseline</span>
            ${v.baseline.sat.total!=null?l`<span class="small">${v.baseline.sat.total} (${v.baseline.sat.rw} + ${v.baseline.sat.math}) · <span class="muted">${v.baseline.source||"user-entered"}</span></span>`:l`<${R} size="sm" onClick=${()=>b("/settings")}>Enter your baseline<//>`}</div>
          <div class="spread"><span class="xs muted">Exam deadline</span><span class="small">${C(v.deadlines.sat.date)} · ${v.deadlines.sat.daysRemaining!==null?v.deadlines.sat.daysRemaining+" days left":"no date set"}</span></div>
        </div>
      <//>

      <${T}>
        <div class="card-header"><div><span class="kicker">Second outcome</span><h3>IELTS Academic</h3></div>
        <${o} variant="accent">target band ${v.targets.ielts.band}<//></div>
        <div class="card-body stack">
          <div class="grid-2">
            <${H} label="Latest full mock overall" value=${d.ielts.latest?d.ielts.latest.overall:"—"} empty=${!d.ielts.latest} delta=${d.ielts.latest?`L ${d.ielts.latest.listening} · R ${d.ielts.latest.reading} · W ${d.ielts.latest.writing} · S ${d.ielts.latest.speaking}`:"No full mock recorded yet"} icon="globe" />
            <${H} label="Gap to band target" value=${d.ielts.gapToTarget??"—"} unit=${d.ielts.gapToTarget!==null?"bands":""} empty=${!d.ielts.latest} delta=${d.ielts.bestOverall?`best recorded ${d.ielts.bestOverall}`:"—"} icon="chart" />
          </div>
          <div class="spread"><span class="xs muted">Baseline</span>
            ${v.baseline.ielts.overall!=null?l`<span class="small">${v.baseline.ielts.overall} overall (${v.baseline.ielts.listening} L · ${v.baseline.ielts.reading} R · ${v.baseline.ielts.writing} W · ${v.baseline.ielts.speaking} S)</span>`:l`<${R} size="sm" onClick=${()=>b("/settings")}>Enter your baseline<//>`}</div>
          <div class="spread"><span class="xs muted">Exam deadline</span><span class="small">${C(v.deadlines.ielts.date)} · ${v.deadlines.ielts.daysRemaining!==null?v.deadlines.ielts.daysRemaining+" days left":"no date set"}</span></div>
        </div>
      <//>
    </div>

    <${T}>
      <div class="spread"><div><span class="kicker">One stone, two birds</span><h3>Shared-skill coverage</h3></div>
        <div class="stack" style=${"gap:2px;text-align:right"}><span class="small">${x.both||0} both</span><span class="xs muted">${x["sat-only"]||0} SAT-only · ${x["ielts-only"]||0} IELTS-only · ${x.none||0} not started</span></div></div>
      <p class="xs muted" style=${"margin:6px 0 0"}>${c.value.data?.skills?.[0]?.note||"Trained once, evidenced on both exams."}</p>
      <div class="stack" style=${"margin-top:10px;gap:6px"}>
        ${(c.value.data?.skills||[]).map((k)=>l`
          <button class="task-row" onClick=${()=>b("/sat/progress")}>
            <div style=${"flex:1;text-align:left"}><div class="task-title">${k.title}</div>
              <div class="xs muted">SAT: ${k.evidence.sat.attempts} attempts · IELTS: ${k.evidence.ielts.completed}/${k.evidence.ielts.total} mapped missions done</div></div>
            ${k.coverage==="both"?l`<${o} variant="success">both<//>`:k.coverage==="sat-only"?l`<${o}>SAT<//>`:k.coverage==="ielts-only"?l`<${o}>IELTS<//>`:l`<span class="xs muted">—</span>`}
          </button>`)}
      </div>
    <//>

    <div class="grid-2">
      <${T}>
        <div class="card-header"><div><span class="kicker">Checkpoints</span><h3>Gate assessment</h3></div></div>
        <div class="card-body stack">
          ${($.value.data?.gates||[]).map((k)=>l`
            <div class="stack" style=${"gap:4px"}>
              <div class="spread"><span class="small"><b>${k.label}</b></span>${Xs(String(k.status))}</div>
              <div class="xs muted">Band: ${k.band.band}${k.band.derivedFrom==="default"?" (default — no baseline entered)":""}</div>
              ${k.mock?l`<div class="xs">Recorded: ${k.mock.total??k.mock.overall??"partial"}</div>`:null}
            </div>`)}
          <div class="spread">
            <span class="xs muted">Active contingency</span>
            ${$.value.data?.activeContingency?l`<${o} variant="warning">${$.value.data.activeContingency} active<//>`:l`<span class="xs muted">none</span>`}
          </div>
          <${Zs} gatesData=${$.value.data} onDone=${()=>{K("api:/api/dual/gates"),K("api:/api/dual/overview")}} />
        </div>
      <//>

      <${T}>
        <div class="card-header"><div><span class="kicker">Volume ledger</span><h3>Planned vs delivered</h3></div></div>
        <div class="card-body stack">
          ${s.value.data?l`
            <div class="grid-2">
              <${H} label="Planned items (19 days)" value=${s.value.data.planned.items} delta=${r(s.value.data.planned.minutes)+" scheduled"} icon="list" />
              <${H} label="Delivered so far" value=${s.value.data.delivered.items} delta=${s.value.data.delivered.sets+" logged sets + in-app attempts"} icon="check" empty=${s.value.data.delivered.items===0} />
            </div>
            <p class="xs muted" style=${"margin:0"}>${s.value.data.note}</p>`:Y({lines:3})}
          <${Js} onLogged=${()=>{K("api:/api/dual/volume"),K("api:/api/dual/practice-log"),K("api:/api/dual/verdict")}} />
          <div class="stack" style=${"gap:4px;max-height:180px;overflow:auto"}>
            ${(y.value.data?.items||[]).slice(0,8).map((k)=>l`
              <div class="spread"><span class="xs">${C(k.logDate)} · ${j$[k.source]||k.source} · ${Q$[k.subject]||k.subject}</span>
                <span class="xs">${k.items} items${k.correct!=null?` · ${k.correct} correct`:""}${k.minutes?` · ${k.minutes}m`:""} <button class="xs muted" style=${"background:none;border:none;cursor:pointer;text-decoration:underline"} onClick=${async()=>{await Wa(`/api/dual/practice-log/${k.id}`),K("api:/api/dual/practice-log"),K("api:/api/dual/volume"),K("api:/api/dual/verdict")}}>remove</button></span></div>`)}
          </div>
        </div>
      <//>
    </div>

    <${Ns} verdict=${p} />
  </div>`}function Zs({gatesData:a,onDone:c}){if(!a?.contingencies)return null;let $=a.activeContingency;return l`<details style=${"margin-top:4px"}>
    <summary class="small" style=${"cursor:pointer"}>Pre-written contingencies (content swaps only — the frame never moves)</summary>
    <div class="stack" style=${"gap:6px;margin-top:8px"}>
      ${a.contingencies.map((s)=>l`
        <div class="stack" style=${"gap:2px;padding:8px;border:1px solid var(--line);border-radius:8px"}>
          <div class="spread"><span class="small"><b>${s.code}</b> · ${s.signal}</span>
            <${R} size="sm" variant=${$===s.code?"primary":""} onClick=${async()=>{let p=await U("/api/dual/contingency",{code:s.code});L(p.note||"Updated."),c()}}>${$===s.code?"Deactivate":"Activate"}<//></div>
          <div class="xs muted">${s.swap}</div>
        </div>`)}
    </div>
  </details>`}function Js({onLogged:a}){return l`<form class="stack" style=${"gap:6px"} onSubmit=${async($)=>{$.preventDefault();let s=new FormData($.target),p={logDate:s.get("logDate"),source:s.get("source"),subject:s.get("subject"),items:Number(s.get("items"))};if(s.get("correct"))p.correct=Number(s.get("correct"));if(s.get("minutes"))p.minutes=Number(s.get("minutes"));if(s.get("notes"))p.notes=s.get("notes");let y=await U("/api/dual/practice-log",p);if(y?.ok)L(y.note||"Practice set logged."),$.target.reset(),a()}}>
    <span class="xs muted">Log an external practice set (Question Bank, Bluebook, Khan…):</span>
    <div class="grid-3">
      <input type="date" name="logDate" required value=${new Date().toISOString().slice(0,10)} class="input" aria-label="Practice date" />
      <select name="source" class="input" aria-label="Source">${Object.entries(j$).map(([$,s])=>l`<option value=${$}>${s}</option>`)}</select>
      <select name="subject" class="input" aria-label="Subject">${Object.entries(Q$).map(([$,s])=>l`<option value=${$}>${s}</option>`)}</select>
    </div>
    <div class="grid-3">
      <input type="number" name="items" min="1" max="500" placeholder="items" class="input" required aria-label="Items" />
      <input type="number" name="correct" min="0" placeholder="correct (optional)" class="input" aria-label="Correct" />
      <input type="number" name="minutes" min="1" placeholder="minutes (optional)" class="input" aria-label="Minutes" />
    </div>
    <div><${R} size="sm" type="submit">Log set<//></div>
  </form>`}function Ns({verdict:a}){let c=a.value.data;if(!c)return l`<${T}><span class="kicker">Verdict</span><h3>Day 19 report</h3>${Y({lines:4})}<//>`;let $=c.errors;return l`<${T}>
    <div class="card-header"><div><span class="kicker">Verdict</span><h3>Campaign report (all figures from recorded data)</h3></div><${o}>Day ${c.generatedFor.todayDay}<//></div>
    <div class="card-body stack">
      <div class="grid-3">
        <${H} label="Mocks recorded" value=${c.satTrajectory.length} delta=${c.satTrajectory.map((s)=>"D"+s.day+": "+s.total).join(" · ")||"none yet"} icon="target" />
        <${H} label="Error clear rate" value=${$.clearRate??"—"} unit=${$.total?"% of "+$.total:""} empty=${$.total===0} delta=${`${$.cleared} cleared · ${$.open} open`} icon="check" />
        <${H} label="Latest IELTS full mock" value=${c.ieltsPicture.latestFullMock?c.ieltsPicture.latestFullMock.overall:"—"} empty=${!c.ieltsPicture.latestFullMock} delta=${c.ieltsPicture.suggestedOverall!=null?"rule suggests "+c.ieltsPicture.suggestedOverall:"no components entered"} icon="globe" />
      </div>
      ${c.residualWeakSpots.length?l`<div>
        <span class="xs muted">Residual weak spots (n ≥ 3 attempts)</span>
        <div class="stack" style=${"gap:4px;margin-top:4px"}>${c.residualWeakSpots.map((s)=>Ds(s))}</div>
      </div>`:null}
      <div class="banner info">${c.cycleDecision}</div>
      <p class="xs muted" style=${"margin:0"}>${c.honestNote}</p>
    </div>
  <//>`}function z$(){let c=E("/api/dual/baseline").value.data?.baseline;if(!c)return Y({lines:4});let $=async(p)=>{p.preventDefault();let y=new FormData(p.target),v=(k)=>y.get(k)===""||y.get(k)===null?null:Number(y.get(k)),d={sat:{rw:v("rw"),math:v("math"),total:v("total")},ielts:{listening:v("listening"),reading:v("reading"),writing:v("writing"),speaking:v("speaking"),overall:v("overall")},source:y.get("source")||void 0};if((await Va("/api/dual/baseline",d))?.ok)L("Baseline saved."),K("api:/api/dual/baseline"),K("api:/api/dual/overview")},s=(p,y,v,d="1")=>l`
    <label class="stack" style=${"gap:2px"}><span class="xs muted">${y}</span>
      <input class="input" type="number" name=${p} step=${d} min="0" defaultValue=${v??""} placeholder="—" /></label>`;return l`<${T}>
    <div class="card-header"><div><span class="kicker">Baseline</span><h3>Where you started</h3></div>
      <${o} variant="accent">${c.recordedAt?"recorded "+C(c.recordedAt):"not entered"}<//></div>
    <div class="card-body stack">
      <p class="xs muted" style=${"margin:0"}>Enter real scores from an official full-length test (for example, a Bluebook practice test). A source note is required. Baselines are preserved by reset.</p>
      <form class="stack" style=${"gap:10px"} onSubmit=${$}>
        <div class="grid-3">
          ${s("rw","SAT R&W (200–800)",c.sat.rw)}
          ${s("math","SAT Math (200–800)",c.sat.math)}
          ${s("total","SAT total (400–1600)",c.sat.total)}
        </div>
        <div class="grid-3">
          ${s("listening","IELTS Listening",c.ielts.listening,"0.5")}
          ${s("reading","IELTS Reading",c.ielts.reading,"0.5")}
          ${s("writing","IELTS Writing",c.ielts.writing,"0.5")}
          ${s("speaking","IELTS Speaking",c.ielts.speaking,"0.5")}
          ${s("overall","IELTS overall",c.ielts.overall,"0.5")}
        </div>
        <input class="input" name="source" placeholder="Source (required when any value is set), e.g. 'Bluebook full-length, 2026-12-06'" defaultValue=${c.source||""} aria-label="Baseline source" />
        <div class="actions"><${R} type="submit" variant="primary" size="sm">Save baseline<//></div>
      </form>
      ${c.ielts.listening!=null&&c.ielts.reading!=null&&c.ielts.writing!=null&&c.ielts.speaking!=null?l`
        <div class="banner info">Official rounding rule on your four baseline bands suggests overall ${D$(c.ielts.listening,c.ielts.reading,c.ielts.writing,c.ielts.speaking)} — keep the band your assessor reported.</div>`:null}
    </div>
  <//>`}function Ds(a){return l`<div class="spread"><span class="small">${a.title}</span><span class="xs muted">${a.accuracy}% of ${a.attempts} · ${a.domain}</span></div>`}var xc=V(null),ta=V(!1);function G$(){let a=async()=>{let y=await(await fetch("/api/export")).text();Aa("rainforce-study-backup.json",y),L("Backup v3 downloaded")},c=async(p)=>{let y=p.target.files?.[0];if(!y)return;try{let v=JSON.parse(await y.text()),d=Object.keys(v.tables||{});xc.value={version:v.schemaVersion,tables:d,counts:d.map((x)=>`${x}: ${v.tables[x].length}`),parsed:v}}catch{L("Not a valid Rainforce backup","err")}p.target.value=""},$=async()=>{if(!confirm("Importing replaces current progress with the backup's snapshot. Continue?"))return;ta.value=!0;try{let p=await U("/api/import",xc.value.parsed);L(p.message||"Backup restored"),xc.value=null,await Vc()}catch{}ta.value=!1},s=async()=>{let p=prompt("Type RESET STUDY PROGRESS to erase all study records:");if(p!=="RESET STUDY PROGRESS")return;await U("/api/reset",{confirm:p}),L("Study progress reset"),await Vc()};return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Data</span><h1 style=${"font-size:24px"}>Import, export, inspect</h1>
      <p class="muted small" style=${"max-width:640px"}>The only place study data is moved or erased. Imports replace progress with the backup's snapshot; the reset is the single destructive action and stays behind a typed confirmation.</p></div></div>
    <div class="grid-3">
      <${T}><span class="kicker">Backup</span><h3>Export (format v3)</h3>
        <p class="small muted">Full superset: SAT + IELTS records, sessions, SRS state, campaign.</p>
        <${R} variant="primary" icon="download" onClick=${a}>Download backup<//>
      <//>
      <${T}><span class="kicker">Restore</span><h3>Import (v1/v2/v3)</h3>
        <p class="small muted">A preview summary appears before anything changes.</p>
        <label class="btn btn-subtle" style=${"cursor:pointer"}>${_({name:"upload",size:16})} Choose backup file<input type="file" accept=".json,application/json" style=${"display:none"} onChange=${c} /></label>
      <//>
      <${T}><span class="kicker">Inspection</span><h3>Integrity & counts</h3>
        <p class="small muted">Table counts, integrity check, schema and pack versions.</p>
        <${R} icon="database" onClick=${()=>b("/data/inspect")}>Open inspector<//>
      <//>
    </div>
    <div class="danger-zone">
      <span class="kicker" style=${"color:var(--danger)"}>Danger zone</span>
      <h3 style=${"margin-top:4px"}>Reset study progress</h3>
      <p class="small">Erases attempts, reviews, assessments, and task completion. Content stays. Requires the typed confirmation.</p>
      <${R} variant="danger" icon="trash" onClick=${s}>Reset study progress<//>
    </div>
    ${xc.value?ba({open:!0,title:"Import preview",onClose:()=>xc.value=null,children:l`<div class="stack">
        <p class="small">Backup format v${xc.value.version} · ${xc.value.tables.length} tables</p>
        <ul class="small muted" style=${"max-height:220px;overflow:auto"}>${xc.value.counts.map((p)=>l`<li>${p}</li>`)}</ul>
        <p class="xs muted">This replaces current progress with the snapshot above.</p>
      </div>`,footer:[R({variant:"ghost",children:"Cancel",onClick:()=>xc.value=null}),R({variant:"primary",loading:ta.value,children:"Import backup",onClick:$})]}):null}
  </div>`}function F$(){let a=P("data-inspect",async($)=>{$.value={loading:!1,data:await Z("/api/data/inspect")}});if(a.value.loading)return Y({lines:6});let c=a.value.data;return l`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/data">Data</a><span class="sep">/</span><span>Inspect</span></nav>
    <div class="page-head"><div><span class="kicker">Integrity</span><h1 style=${"font-size:24px"}>Database inspection</h1></div>
      <${o} variant=${c.integrity==="ok"?"success":"danger"}>integrity_check: ${c.integrity}<//></div>
    <div class="grid-4">
      <${H} label="Schema version" value=${c.schemaVersion} icon="database" />
      <${H} label="DB size" value=${(c.dbSizeBytes/1024).toFixed(1)} unit="KB" icon="database" />
      <${H} label="Vocabulary search" value=${c.ftsMode} icon="search" />
      <${H} label="Content packs" value=${Object.keys(c.packs).length} icon="layers" delta=${Object.entries(c.packs).map(([$,s])=>`${$} v${s}`).join(" · ")} />
    </div>
    <${T}><span class="kicker">Record counts</span><h3>Every table</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Table</th><th>Rows</th></tr></thead>
        <tbody>${Object.entries(c.counts).map(([$,s])=>l`<tr><td>${$}</td><td class="num">${s}</td></tr>`)}</tbody></table></div>
    <//>
  </div>`}var La=V(""),Xa=V("");function n$(){let a=P("resources",async(p)=>{p.value={loading:!1,data:await Z("/api/resources")}});if(a.value.loading)return Y({lines:5});let c=(a.value.data?.resources||[]).filter((p)=>(!La.value||(p.name+p.supports).toLowerCase().includes(La.value.toLowerCase()))&&(!Xa.value||p.kind===Xa.value)),$=[...new Set((a.value.data?.resources||[]).map((p)=>p.kind))],s={};for(let p of c)(s[p.kind]||=[]).push(p);return l`<div class="stack" style=${"gap:16px"}>
    <div class="page-head"><div><span class="kicker">Curated</span><h1 style=${"font-size:24px"}>Resources</h1>
      <p class="muted small" style=${"max-width:640px"}>Official, partner, and tool links with their context. External links open in a new tab; Rainforce stays local.</p></div></div>
    <div class="row" style=${"gap:12px"}>
      <input class="input" style=${"max-width:320px"} placeholder="Search resources…" value=${La.value} onInput=${(p)=>La.value=p.target.value} aria-label="Search resources" />
      <select class="select" style=${"max-width:200px"} value=${Xa.value} onChange=${(p)=>Xa.value=p.target.value} aria-label="Kind filter">
        <option value="">All kinds</option>${$.map((p)=>l`<option value=${p}>${p}</option>`)}
      </select>
    </div>
    ${Object.entries(s).map(([p,y])=>l`<section key=${p}>
      <div class="section-head"><h2>${p}</h2><span class="xs muted">${y.length} links</span></div>
      <div class="grid-2">${y.map((v)=>l`<a class="card card-pad" href=${v.url} target="_blank" rel="noopener noreferrer" style=${"text-decoration:none;color:inherit;display:block"}>
        <div class="spread"><b class="small">${v.name}</b>${v.recommended==="yes"?o({variant:"success",children:"recommended"}):null}</div>
        <p class="xs muted" style=${"margin:6px 0 0"}>${v.supports}</p>
        <div class="row xs muted" style=${"gap:10px"}><span>${v.access}</span><span>${v.kind}</span></div>
      </a>`)}</div>
    </section>`)}
    ${c.length===0?N({title:"No resources match"}):null}
  </div>`}var Za=V(null);function K$(){if(Za.value===null||Za.value._b!==I.value)Za.value={...I.value?.settings,_b:I.value};let a=Za,c=async()=>{ac();let p=await fetch("/api/settings",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({deadline:a.value.deadline,dailyTargetHours:Number(a.value.daily_target_hours),targetTotal:Number(a.value.target_total),targetRW:Number(a.value.target_rw),targetMath:Number(a.value.target_math),ieltsTargetBand:Number(a.value.ielts_target_band),ieltsDeadline:a.value.ielts_deadline||""})});if(p.ok)$c(),L("Settings saved"),await Vc();else{sc();let y=await p.json();L(y.error||"Invalid settings","err")}},$=I.value,s=Number(a.value?.target_rw||0)+Number(a.value?.target_math||0)===Number(a.value?.target_total||0);return l`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">System</span><h1 style=${"font-size:24px"}>Settings</h1></div></div>
    <${T}><span class="kicker">Campaign targets</span><h3>SAT totals (200–800 per section)</h3>
      <div class="grid-3" style=${"margin-top:10px"}>
        <${cc} label="Deadline"><${f} type="date" value=${a.value?.deadline} onInput=${(p)=>a.value={...a.value,deadline:p.target.value}} /><//>
        <${cc} label="Daily target hours (1–16)"><${f} type="number" min="1" max="16" step="0.5" value=${a.value?.daily_target_hours} onInput=${(p)=>a.value={...a.value,daily_target_hours:p.target.value}} /><//>
        <${cc} label="Total target (400–1600)"><${f} type="number" value=${a.value?.target_total} onInput=${(p)=>a.value={...a.value,target_total:p.target.value}} /><//>
        <${cc} label="R&W target (200–800)" error=${s?void 0:"Section targets must add up to the total."}><${f} type="number" value=${a.value?.target_rw} onInput=${(p)=>a.value={...a.value,target_rw:p.target.value}} /><//>
        <${cc} label="Math target (200–800)"><${f} type="number" value=${a.value?.target_math} onInput=${(p)=>a.value={...a.value,target_math:p.target.value}} /><//>
      </div>
      <${R} variant="primary" icon="check" disabled=${!s} onClick=${c}>Save targets<//>
    <//>
    <${T}><span class="kicker">Campaign calendar</span><h3>Start date</h3>
      <p class="small muted">Day 1 of the 19-day arc. Changing it shifts the current-day mapping and re-derives every day's calendar date; study records are untouched.</p>
      <${js} />
    <//>
    <${z$} />
    <${T}><span class="kicker">Second outcome</span><h3>IELTS Academic target</h3>
      <div class="grid-3" style=${"margin-top:10px"}>
        <${cc} label="IELTS target band (0–9, half bands)"><${f} type="number" min="0" max="9" step="0.5" value=${a.value?.ielts_target_band} onInput=${(p)=>a.value={...a.value,ielts_target_band:p.target.value}} /><//>
        <${cc} label="IELTS exam date (optional)"><${f} type="date" value=${a.value?.ielts_deadline||""} onInput=${(p)=>a.value={...a.value,ielts_deadline:p.target.value}} /><//>
        <div class="stack" style=${"gap:4px;justify-content:flex-end"}><span class="xs muted">The band is your goal, never a prediction. Rainforce records assessed bands only.</span></div>
      </div>
      <${R} variant="primary" icon="check" disabled=${!s} onClick=${c}>Save targets<//>
    <//>
    <${T}><span class="kicker">Appearance</span><h3>Theme</h3>
      <div class="row" style=${"margin-top:10px"}>${["system","light","dark"].map((p)=>R({variant:$?.settings?.theme===p?"primary":"ghost",children:p,onClick:()=>_a(p)}))}</div>
    <//>
    <${T}><span class="kicker">About</span><h3>Rainforce ${$?.app?.version||"2.1.0"}</h3>
      <div class="stack xs muted" style=${"gap:4px;margin-top:8px"}>
        <div>Local-first: binds 127.0.0.1 only; no cloud, no telemetry.</div>
        <div>Database: ${$?$.settings?"rainforce.sqlite (schema v5)":"":""}</div>
        <div>Honest boundaries: original SAT-style items (not College Board); IELTS bands are manually assessed.</div>
      </div>
    <//>
  </div>`}function js(){let a=V(I.value?.campaignStart||"2026-12-07"),c=async()=>{if(ac(),(await fetch("/api/settings",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({startDate:a.value})})).ok)$c(),L("Campaign start updated"),await Vc();else sc(),L("Invalid date","err")};return l`<div class="row" style=${"margin-top:10px"}>
    <${f} type="date" value=${a.value} onInput=${($)=>a.value=$.target.value} aria-label="Campaign start date" />
    <${R} icon="check" onClick=${c}>Update<//>
  </div>`}Q("/plan","Plan",()=>$$(),"The 19-day campaign spine");Q("/plan/day/:n","Plan · Day",({n:a})=>s$({n:a}),"Day detail");Q("/dual","Outcomes",()=>U$(),"Both targets vs real evidence");Q("/","Overview",()=>a$(),"What do I do now");Q("/sat/overview","SAT Workspace",()=>v$(),"Digital SAT position");Q("/sat/math","SAT · Math",()=>ga({subject:"math"}),"Math topics");Q("/sat/reading-writing","SAT · Reading & Writing",()=>ga({subject:"rw"}),"R&W topics");Q("/sat/desmos","SAT · Desmos mini-course",()=>d$(),"Calculator skills");Q("/sat/desmos/:id","SAT · Desmos lesson",({id:a})=>M$({id:a}),"Lesson");Q("/sat/progress","SAT Progress",()=>k$(),"SAT-only mastery map");Q("/sat/topic/:topicId/:page","SAT · Topic lesson",({topicId:a,page:c})=>l$({topicId:a,page:c}),"Lesson + on-page completion");Q("/ielts/assessments","IELTS · Assessments",()=>L$(),"Band tracker");Q("/ielts/progress","IELTS Progress",()=>X$(),"Band history");Q("/ielts/mission/:day","IELTS · Mission",({day:a})=>Y$({day:a}),"Fixed mission");Q("/ielts","IELTS Workspace",()=>_$(),"IELTS Academic position");Q("/ielts/:module","IELTS · Module",({module:a})=>H$({module:a}),"Module lessons");Q("/practice/exam","Examination Center",()=>R$(),"Timed module simulator");Q("/practice/session/:id","Practice · Session",({id:a})=>x$({id:a}),"Resumable session");Q("/practice","Practice",()=>u$(),"Question sets");Q("/revision/vocabulary","Revision · Vocabulary",()=>T$(),"380-word deck");Q("/revision/mistakes","Revision · Mistakes",()=>V$(),"Mistake library");Q("/revision","Revision",()=>b$(),"Spaced repetition hub");Q("/analytics/mocks","Analytics · Mocks",()=>J$(),"Checkpoints & bands");Q("/analytics/history","Analytics · History",()=>N$(),"Attempt log");Q("/analytics","Analytics",()=>Z$(),"Performance, honestly");Q("/resources","Resources",()=>n$(),"Curated links");Q("/data/inspect","Data · Inspect",()=>F$(),"Integrity & counts");Q("/data","Data",()=>G$(),"Import/export/inspect");Q("/settings","Settings",()=>K$(),"Campaign & appearance");var c1=V(null);t(()=>{let a=h1(e.value);if(!a){c1.value={title:"Rainforce",sub:"Page not found",content:Qs()};return}if("redirect"in a){let s=a.redirect;queueMicrotask(()=>b(s,!0));return}let{def:c,params:$}=a;c1.value={title:c.title,sub:c.sub,content:c.render($)},document.title=`${c.title} · Rainforce`});window.addEventListener("rf-refresh",()=>{Vc()});function Qs(){return l`<div class="empty"><b>404</b><p class="small muted">The link may be from an older release; the navigation has moved.</p><button class="btn btn-primary" onClick=${()=>b("/")}>Go to Overview</button></div>`}var Us=()=>Uc.value?l`<${m1} page=${c1.value} />`:l`<div style=${"display:grid;place-items:center;min-height:100vh"}><div class="brand"><div class="brand-mark">R</div><b>Rainforce</b></div></div>`;f1();r1();if("serviceWorker"in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});Vc().then(()=>{e.value=location.pathname});ya(l`<${Us} />`,document.getElementById("app"));

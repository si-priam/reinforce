var w,ia,Mt,me,Ct,st,oa,tt,ra,Pt,Tt,Rs,Ue=Symbol.for("pv"),nt={},it=[],Is=/^m(i|n|o|s|text|space)$/,la=Array.isArray,At=it.slice,be=Object.assign;function ke(t){t&&t.parentNode&&t.remove()}function Fe(t,e,a){var s,n,i,o={},l=arguments.length;for(i in e)i=="key"?s=e[i]:i=="ref"&&typeof t!="function"?n=e[i]:o[i]=e[i];return l>2&&(o.children=l>3?At.call(arguments,2):a),We(t,o,s,n,null)}function We(t,e,a,s,n){var i={type:t,props:e,key:a,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Ue,__v:n||++ia,__i:-1,__u:0};return!n&&w.vnode&&w.vnode(i),i}function we(t){return t.children}function he(t,e){this.props=t,this.context=e,this.__g=0}function xe(t,e){if(e!=null){for(var a;e<t.__k.length;e++)if((a=t.__k[e])&&a.__e)return a.__e;if(typeof t.type!="function"||t.props.__P)return null}return t.__&&xe(t.__,t.__i+1)}function sa(t){(8&t.__g||(t.__g|=8,me.push(t),st++))&&Ct==w.debounceRendering||((Ct=w.debounceRendering)||queueMicrotask)(ca)}function ca(){try{for(var t,e,a,s,n,i,o,l=1;me.length;)if(w.__k&&w.__k(),me.length>l&&me.sort(oa),t=me.shift(),l=me.length,t&&8&t.__g&&(n=t.__P)&&(s=(e=t.__v).__e,i=[],o=[],(a=be({constructor:Ue},e)).__v=e.__v+1,w.vnode&&w.vnode(a),Dt(n,a,e,t.__n,n.namespaceURI,32&e.__u?[s]:null,i,s||xe(e),32&e.__u,o),a.__v=e.__v,a.__.__k[a.__i]=a,va(i,a,o),e.__=e.__e=null,a.__e!=s))for(;(a=a.__)&&a.__c&&!a.props.__P;)a.__e=null,a.__k.some(function(u){return u&&(a.__e=u.__e)})}finally{(st=me.length)&&(Ct||queueMicrotask)(ca)}}function da(t,e,a,s,n,i,o,l,u,p,c){var h,_,d,b,O,E,L,M=s.__k||it;for(la(e)||(e=[e]),u=Ls(a,e,M,u,E=e.length),h=0;h<E;h++)(d=a.__k[h])!=null&&(_=~d.__i&&M[d.__i]||nt,d.__i=h,L=Dt(t,d,_,n,i,o,l,u,p,c),b=d.__e,(_.ref!=d.ref||8&_.__u)&&(_.ref&&Et(_.ref,null,d,_),d.ref&&c.push(d.ref,d.__c||b,d)),O=O||b,!(4&d.__u)||d.__v&&u&&u==_.__e&&typeof d.type=="function"?typeof d.type=="function"&&L!==void 0?u=L:b&&(u=b.nextSibling):u=ua(d,u,t,!_.__v),_.__&&(_.__=_.__e=null),d.__u&=-21);return a.__e=O,u}function Ls(t,e,a,s,n){var i,o,l,u,p,c,h,_,d,b=a.length,O=b,E=0,L=0,M=t.__k=Array(n);for(i=0;i<n;i++)(o=e[i])!=null&&typeof o!="boolean"&&typeof o!="function"?(typeof o!="object"||o.constructor===String?o=M[i]=We(null,o):la(o)?o=M[i]=We(we,{children:o}):o.constructor===Ue&&o.__b?o=M[i]=We(o.type,o.props,o.key,o.ref,o.__v):M[i]=o,u=i+E,o.__=t,o.__b=t.__b+1,l=null,~(p=o.__i=zs(o,a,u,O))&&(O--,(l=a[p])&&(l.__u|=2)),l&&l.__v?(o.__u|=16,p==u-1?E--:p==u+1?E++:p!=u&&(p>u?E--:E++,L=1)):(~p||(n>b?E--:n<b&&E++),typeof o.type!="function"&&(o.__u|=4))):M[i]=null;if(L){for(c=[],h=[],i=0;i<n;i++)if((o=M[i])&&16&o.__u){for(E=0,_=c.length;E<_;)c[d=E+_>>1]<o.__i?E=d+1:_=d;c[E]=o.__i,h[i]=E+1}for(E=c.length;i--;)h[i]&&(h[i]==E?E--:M[i].__u|=4)}if(O)for(i=0;i<b;i++)!(l=a[i])||2&l.__u||(l.__e==s&&(s=xe(l)),Rt(l,l));return s}function ua(t,e,a,s){var n,i,o,l,u;if(typeof t.type=="function"){if(t.props.__P)return e;if(n=t.__k)for(i=0;i<n.length;i++)(o=n[i])&&(o.__=t,e=ua(o,e,a,!1));return e}for(e&&!e.parentNode&&(e=xe(t))&&!e.parentNode&&(e=null),l=t.__e,u=e;u&&u.nodeType==8;)u=u.nextSibling;for(l!=u&&(!s&&a.moveBefore&&l.parentNode?a.moveBefore(l,e):a.insertBefore(l,e||null)),e=l;(e=e&&e.nextSibling)&&e.nodeType==8&&!e.data.startsWith("$s"););return e}function zs(t,e,a,s){var n,{key:i,type:o}=t,l=e[a],u=l&&!(2&l.__u);if(l===null&&i==null||u&&i==l.key&&o==l.type)return a;if(s>(u?1:0)){for(n=a-1;n>=0;n--)if((l=e[n])&&!(2&l.__u)&&i==l.key&&o==l.type)return n;for(n=a+1;n<e.length;n++)if((l=e[n])&&!(2&l.__u)&&i==l.key&&o==l.type)return n}return-1}function na(t,e,a){a==null&&(a=""),e[0]=="-"?t.setProperty(e,a):t[e]=a}function et(t,e,a,s,n){var i,o;if(e=="style")if(typeof a=="string")t.style.cssText=a;else{if(typeof s=="string"&&(t.style.cssText=s=""),s)for(e in s)a&&e in a||na(t.style,e);if(a)for(e in a)s&&a[e]===s[e]||na(t.style,e,a[e])}else if(e[0]=="o"&&e[1]=="n")typeof a!="function"&&(a=null),(t.__e||(t.__e={}))[e]=a,a&&typeof s=="function"||(o=Tt[e]||(Tt[e]=Ns(e)),(t.__a||(t.__a={}))[e]=Pt,i=e!=(e=e.replace(ra,"$1")),(e=e.slice(2))[0]<"a"&&(e=e.toLowerCase()),a?t.addEventListener(e,o,i):t.removeEventListener(e,o,i));else{if(n=="http://www.w3.org/2000/svg")e=e.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(e!="width"&&e!="height"&&e!="href"&&e!="list"&&e!="form"&&e!="tabIndex"&&e!="download"&&e!="rowSpan"&&e!="colSpan"&&e!="role"&&e!="popover"&&e in t)try{return void(t[e]=a==null?"":a)}catch(l){}if(typeof a=="function")return;a==null||a===!1&&e[4]!="-"?t.removeAttribute(e):t.setAttribute(e,e=="popover"&&a==1?"":a)}}function Ns(t){return function(e){var a=this.__e;if(a){if(a=a[t],e[tt]==null)e[tt]=Pt++;else if(e[tt]<this.__a[t])return;return a(w.event?w.event(e):e)}}}function Dt(t,e,a,s,n,i,o,l,u,p){var c,h,_,d,b,O,E,L,M,B,N,St,Zt,ea,ge,ta,ve,_e,oe=e.type;if(e.constructor!==Ue)return null;128&a.__u&&(u=32&a.__u,c=a.__c.__z)&&(e.__u|=u,h=i=[],c.nodeType==8?l=at(c,i):i.push(c),l=i[0]||l),(c=w.__b)&&c(e);e:if(typeof oe=="function"){_=o.length;try{if(L=e.props,M=(c=oe.prototype)&&c.render,B=(c=oe.contextType)&&s[c.__c],N=c?B?B.props.value:c.__:s,(d=a.__c)?(e.__c=d,2&d.__g&&(d.__g|=1)):(M?e.__c=d=new oe(L,N):(e.__c=d=new he(L,N),d.constructor=oe,d.render=qs),B&&B.sub(d),d.state||(d.state={}),d.__n=s,d.__g|=8,d.__h=[],d.__k=[]),M&&(d.__s||(d.__s=d.state),oe.getDerivedStateFromProps&&(d.__s==d.state&&(d.__s=be({},d.__s)),be(d.__s,oe.getDerivedStateFromProps(L,d.__s)))),b=d.props,O=d.state,d.__v=e,a.__c){if(L!==b&&M&&!oe.getDerivedStateFromProps&&d.componentWillReceiveProps&&d.componentWillReceiveProps(L,N),e.__v==a.__v&&!(8&d.__g)||!(4&d.__g)&&d.shouldComponentUpdate&&d.shouldComponentUpdate(L,d.__s,N)===!1){e.__v!=a.__v&&(d.props=L,d.state=d.__s,d.__g&=-9),e.__e=a.__e,e.__k=a.__k,e.__k.some(function(Y){Y&&(Y.__=e)}),it.push.apply(d.__h,d.__k),d.__k=[],d.__h.length&&o.push(d),l=xe(a);break e}d.componentWillUpdate&&d.componentWillUpdate(L,d.__s,N),M&&d.componentDidUpdate&&d.__h.push(function(){d.componentDidUpdate(b,O,E)})}else M&&!oe.getDerivedStateFromProps&&d.componentWillMount&&d.componentWillMount(),M&&d.componentDidMount&&d.__h.push(d.componentDidMount);d.context=N,d.props=L,d.__P=t,d.__g&=-5,St=w.__r,Zt=M?1:25;do d.__g&=-9,St&&St(e),c=d.render(d.props,d.state=d.__s,d.context);while(8&d.__g&&--Zt);M&&(it.push.apply(d.__h,d.__k),d.__k=[]),d.state=d.__s,d.getChildContext&&(s=be({},s,d.getChildContext())),M&&a.__c&&d.getSnapshotBeforeUpdate&&(E=d.getSnapshotBeforeUpdate(b,O)),ea=c&&c.type===we&&c.key==null?c.props.children:c,L.__P&&(c=l,n=(t=L.__P).namespaceURI,u=i=null,a.props&&a.props.__P!=t&&(a.__k.some(function(Y){Y&&Rt(Y,Y)}),a.__k=null),l=a.__k&&xe(a,0)),l=da(t,ea,e,a,s,n,i,o,l,u,p),L.__P&&(e.__e=null,l=c),e.__u&=-161,h&&h.some(ke),d.__h.length&&o.push(d),1&d.__g&&(d.__g&=-4)}catch(Y){if(o.length=_,e.__v=null,u||i)if(Y&&Y.then){if(e.__u|=128|u,i){for(~(ve=i.indexOf(l||void 0))||(ve=i.length);(_e=i[ve-1])&&_e.nodeType==8;)ve--;for(;ve<i.length;ve++)if(_e=i[ve])if(i[ve]=null,ge){if(_e==ta)break}else{if(_e.nodeType!=8)break;_e.data.startsWith("$s")&&(ta=at(ge=_e))}}if(!ge){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;ge=l}(c=at(ge=e.__c.__z||(e.__c.__z=ge)))?(e.__e=ge,l=c):e.__e=l,l=l&&l.nextSibling}else i&&i.some(ke);else e.__e=a.__e;e.__k||(e.__k=a.__k||[]),e.__k.some(function(aa){aa&&(aa.__=e)}),Y&&Y.then||pa(e),(c=a.__c)&&c.__v!=e&&((e.__c=c).__v=e),w.__e(Y,e,a)}}else l=e.__e=js(a.__e,e,a,s,n,i,o,u,p,t);return(c=w.diffed)&&c(e),l}function at(t,e){if(t&&t.nodeType==8&&t.data.startsWith("$s"))for(var a=1;t=t.nextSibling;){if(t.nodeType==8){if(t.data.startsWith("$s"))a++;else if(t.data.startsWith("/$s")&&!--a)return t}e&&e.push(t)}}function pa(t){t&&(t.__c&&(t.__c.__g|=4),t.__k&&t.__k.some(pa))}function va(t,e,a){for(var s=0;s<a.length;)Et(a[s++],a[s++],a[s++]);w.__c&&w.__c(e,t),t.some(function(n){try{t=n.__h,n.__h=[],t.some(function(i){i.call(n)})}catch(i){w.__e(i,n.__v)}})}function js(t,e,a,s,n,i,o,l,u,p){var c,h,_,d,b,O,E,L,M=a.props||nt,{props:B,type:N}=e;if(N=="svg"?n="http://www.w3.org/2000/svg":N=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(c=0;c<i.length;c++)if((b=i[c])&&(N?b.localName==N:b.nodeType==3)){t=b,i[c]=null;break}}if(!t){if(L=p.ownerDocument||document,!N)return L.createTextNode(B);t=L.createElementNS(n,N,B.is?B:p),l&&(w.__m&&w.__m(e,i),l=!1),i=null}if(N){if(p=N=="template"&&t.content||t,i=N=="textarea"&&B.defaultValue!=null?null:i&&At.call(p.childNodes),!l&&i)for(M={},c=0;c<t.attributes.length;c++)M[(b=t.attributes[c]).name]=b.value;for(c in M)b=M[c],c=="dangerouslySetInnerHTML"?_=b:c=="children"||(c in B)||c=="value"&&("defaultValue"in B)||c=="checked"&&("defaultChecked"in B)||et(t,c,null,b,n);for(c in B)b=B[c],c=="children"?d=b:c=="dangerouslySetInnerHTML"?h=b:c=="value"?O=b:c=="checked"?E=b:l&&typeof b!="function"||M[c]===b||et(t,c,b,M[c],n);h?(l||_&&(h.__html==_.__html||h.__html==t.innerHTML)||(t.innerHTML=h.__html),e.__k=[]):(_&&(t.textContent=""),(N=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Is.test(N))&&(n="http://www.w3.org/1999/xhtml"),da(p,d,e,a,s,n,i,o,i?i[0]:a.__k&&xe(a,0),l,u),i&&i.some(ke)),l&&N!="textarea"||(c="value",N=="progress"&&O==null?t.removeAttribute(c):O==null||O===t[c]&&(N!="progress"||O)||et(t,c,O,M[c],n),c="checked",E!=null&&E!=t[c]&&et(t,c,E,M[c],n))}else M===B||l&&t.data==B||(t.data=B);return t}function Et(t,e,a,s){try{typeof t=="function"?e?e.__x=t(e)||1:s&&(s=s.__c||s.__e)&&(e=s.__x)&&(s.__x=null,typeof e=="function"?e():t(null)):t.current=e}catch(n){w.__e(n,a)}}function Rt(t,e,a){var s,n,i,o;if(w.unmount&&w.unmount(t),!(s=t.ref)||s.current&&s.current!=t.__e||Et(s,null,e,t),s=t.__c){if(s.componentWillUnmount)try{s.componentWillUnmount()}catch(l){w.__e(l,e)}s.__P=s.__n=null}if(s=t.__k)for(o=0;o<s.length;o++)s[o]&&Rt(s[o],e,typeof t.type!="function"||a&&!t.props.__P);a||((s=t.__c)&&(s=s.__z)&&(n=at(s,i=[]))&&(s==t.__e&&i.some(ke),ke(n),ke(s)),ke(t.__e)),t.__e=t.__c=t.__=null}function qs(t,e,a){return this.constructor(t,a)}function ot(t,e){var a,s,n,i;w.__&&w.__(t,e),e.nodeType==9&&(e=e.documentElement),s=(a=t&&32&t.__u)?null:e.__k,e.__k=We(we,{children:[t]}),n=[],i=[],Dt(e,e.__k,s||nt,nt,e.namespaceURI,s?null:e.firstChild?At.call(e.childNodes):null,n,s?s.__e:e.firstChild,a,i),va(n,e.__k,i),e.__k.props.children=null}w={__e:function(t,e,a,s){for(var n,i,o;e=e.__;)if((n=e.__c)&&(e=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((o=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(t)),n.componentDidCatch&&(n.componentDidCatch(t,s||{}),o=1),o&&8&n.__g)return void(n.__g|=2)}catch(l){t=l}}throw st=0,t}},ia=0,Mt=function(t){return t!=null&&t.constructor===Ue},he.prototype.setState=function(t,e){var a=this.__s;a&&a!=this.state||(a=this.__s=be({},this.state)),typeof t=="function"&&(t=t(be({},a),this.props)),t&&(be(a,t),this.__v&&(e&&this.__k.push(e),sa(this)))},he.prototype.forceUpdate=function(t){this.__v&&(this.__g|=4,t&&this.__h.push(t),sa(this))},he.prototype.render=we,me=[],st=0,oa=function(t,e){return t.__v.__b-e.__v.__b},tt=Symbol(),ra=/(PointerCapture)$|Capture$/i,Pt=0,Tt={},Rs=0;var ha=function(t,e,a,s){var n;e[0]=0;for(var i=1;i<e.length;i++){var o=e[i++],l=e[i]?(e[0]|=o?1:2,a[e[i++]]):e[++i];o===3?s[0]=l:o===4?s[1]=Object.assign(s[1]||{},l):o===5?(s[1]=s[1]||{})[e[++i]]=l:o===6?s[1][e[++i]]+=l+"":o?(n=t.apply(l,ha(t,l,a,["",null])),s.push(n),l[0]?e[0]|=2:(e[i-2]=0,e[i]=n)):s.push(l)}return s},ma=new Map;function It(t){var e=ma.get(this);return e||(e=new Map,ma.set(this,e)),(e=ha(this,e.get(t)||(e.set(t,e=function(a){for(var s,n,i=1,o="",l="",u=[0],p=function(_){i===1&&(_||(o=o.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?u.push(0,_,o):i===3&&(_||o)?(u.push(3,_,o),i=2):i===2&&o==="..."&&_?u.push(4,_,0):i===2&&o&&!_?u.push(5,0,!0,o):i>=5&&((o||!_&&i===5)&&(u.push(i,0,o,n),i=6),_&&(u.push(i,_,0,n),i=6)),o=""},c=0;c<a.length;c++){c&&(i===1&&p(),p(c));for(var h=0;h<a[c].length;h++)s=a[c][h],i===1?s==="<"?(p(),u=[u],i=3):o+=s:i===4?o==="--"&&s===">"?(i=1,o=""):o=s+o[0]:l?s===l?l="":o+=s:s==='"'||s==="'"?l=s:s===">"?(p(),i=1):i&&(s==="="?(i=5,n=o,o=""):s==="/"&&(i<5||a[c][h+1]===">")?(p(),i===3&&(u=u[0]),i=u,(u=u[0]).push(2,0,i),i=0):s===" "||s==="\t"||s===`
`||s==="\r"?(p(),i=2):o+=s),i===3&&o==="!--"&&(i=4,u=u[0])}return p(),u}(t)),e),arguments,[])).length>1?e:e[0]}var r=It.bind(Fe);var wa,Me,fa,Os=Object.is,ya=0,Sa=[],rt=[],H=w,{__r:$a,diffed:ga,__c:_a,unmount:ka}=H;function Bs(t){var e=wa++;H.__h&&H.__h(Me,e,ya||t),ya=0;var a=Me.__H||(Me.__H={__:[],__h:[]});return a.__[e]||(a.__[e]={})}function zt(t,e){var a=Bs(7);return Fs(a.__H,e)&&(a.__=t(),a.__H=e),a.__}function Ca(t){for(var e,a=[],s=function(){try{He(e)}catch(n){t?H.__e(n,{__:(e=e.__P)&&e.__v}):(e.__c=function(){throw n},a.push(e))}};e=rt.shift();)s();rt=a}function Ws(){var t;do for(Ca(1);t=Sa.shift();){var e=t.__H;if(t.__P&&e)try{e.__h.some(He),e.__h.some(Lt),e.__h=[]}catch(a){e.__h=[],H.__e(a,t.__v)}}while(rt.length)}H.__k=Ca,H.__r=function(t){$a&&$a(t);var e=t.__c,a=e.__H;a&&(Me==e?e.__h=[]:(a.__h.some(He),a.__h.some(Lt)),a.__h=[],a.__.some(function(s){s.__N&&(s.__=s.__N),s.u=s.__N=void 0})),Me=e,wa=0},H.diffed=function(t){ga&&ga(t);var e=t.__c;e&&e.__H&&(e.__H.__h.length&&xa(Sa.push(e)),e.__H.__.some(function(a){a.u&&(a.__H=a.u)})),Me=null},H.__c=function(t,e){e.some(function(a){try{a.__h.some(He),a.__h=a.__h.filter(function(s){return!s.__||Lt(s)})}catch(s){a.__h=[function(){throw s}]}}),_a&&_a(t,e)},H.unmount=function(t){ka&&ka(t);var e,a,s=t.__c;s&&s.__H&&(s.__H.__.some(function(n){try{if(n.__P&&n.__c){if(a===void 0){for(a=t.__;a&&(!a.__c||!a.__c.__P);)a=a.__;a=a&&a.__c}n.__P=a,xa(rt.push(n))}else He(n)}catch(i){e=i}}),s.__H=void 0,e&&H.__e(e,s.__v))};var ba=typeof requestAnimationFrame=="function";function Us(t){var e=function(){clearTimeout(a),ba&&cancelAnimationFrame(s),setTimeout(t)},a=setTimeout(e,35),s=ba&&requestAnimationFrame(e)}function xa(t){t!=1&&fa==H.requestAnimationFrame||((fa=H.requestAnimationFrame)||Us)(Ws)}function He(t){var e=t.__c;typeof e=="function"&&(t.__c=void 0,e())}function Lt(t){t.__c=t.__()}function Fs(t,e){return!t||t.length!=e.length||e.some(function(a,s){return!Os(a,t[s])})}var Hs=Symbol.for("preact-signals");function ut(){if(!(re>1)){var t,e=!1;(function(){var n=ct;ct=void 0;while(n!==void 0){var i=n.S;if(i.v===n.v){for(var o=i.t;o!==void 0;o=o.x)if(o.i===n.i)o.i=i.i}n=n.o}})();while(Ke!==void 0){var a=Ke;Ke=void 0,lt++;while(a!==void 0){var s=a.u;if(a.u=void 0,a.f&=-3,!(8&a.f)&&Ma(a))try{a.c()}catch(n){if(!e)t=n,e=!0}a=s}}if(lt=0,re--,e)throw t}else re--}function jt(t){if(re>0)return t();Nt=++Vs,re++;try{return t()}finally{ut()}}var Ve,z=void 0;function Ge(t){var e=z,a=Ve;z=void 0,Ve=void 0;try{return t()}finally{z=e,Ve=a}}var Ke=void 0,re=0,lt=0,Vs=0,Nt=0,ct=void 0,dt=0;function Ta(t){if(z!==void 0){var e=t.n;if(e===void 0||e.t!==z){if(e={i:0,S:t,p:z.s,n:void 0,t:z,e:void 0,x:void 0,r:e},z.s!==void 0)z.s.n=e;if(z.s=e,t.n=e,32&z.f)t.S(e);return e}else if(e.i===-1){if(e.i=0,e.n!==void 0){if(e.n.p=e.p,e.p!==void 0)e.p.n=e.n;e.p=z.s,e.n=void 0,z.s.n=e,z.s=e}return e}}}function q(t,e){this.v=t,this.i=0,this.n=void 0,this.t=void 0,this.l=0,this.W=e==null?void 0:e.watched,this.Z=e==null?void 0:e.unwatched,this.name=e==null?void 0:e.name}q.prototype.brand=Hs;q.prototype.h=function(){return!0};q.prototype.S=function(t){var e=this,a=this.t;if(a!==t&&t.e===void 0)if(t.x=a,this.t=t,a!==void 0)a.e=t;else Ge(function(){var s;(s=e.W)==null||s.call(e)})};q.prototype.U=function(t){var e=this;if(this.t!==void 0){var{e:a,x:s}=t;if(a!==void 0)a.x=s,t.e=void 0;if(s!==void 0)s.e=a,t.x=void 0;if(t===this.t){if(this.t=s,s===void 0)Ge(function(){var n;(n=e.Z)==null||n.call(e)})}}};q.prototype.subscribe=function(t){var e=this;return X(function(){var a=e.value;Ge(function(){return t(a)})},{name:"sub"})};q.prototype.valueOf=function(){return this.value};q.prototype.toString=function(){return this.value+""};q.prototype.toJSON=function(){return this.value};q.prototype.peek=function(){var t=this;return Ge(function(){return t.value})};Object.defineProperty(q.prototype,"value",{get:function(){var t=Ta(this);if(t!==void 0)t.i=this.i;return this.v},set:function(t){if(t!==this.v){if(lt>100)throw Error("Cycle detected");(function(a){if(re!==0&&lt===0){if(a.l!==Nt)a.l=Nt,ct={S:a,v:a.v,i:a.i,o:ct}}})(this),this.v=t,this.i++,dt++,re++;try{for(var e=this.t;e!==void 0;e=e.x)e.t.N()}finally{ut()}}}});function g(t,e){return new q(t,e)}function Ma(t){for(var e=t.s;e!==void 0;e=e.n)if(e.S.i!==e.i||!e.S.h()||e.S.i!==e.i)return!0;return!1}function Pa(t){for(var e=t.s;e!==void 0;e=e.n){var a=e.S.n;if(a!==void 0)e.r=a;if(e.S.n=e,e.i=-1,e.n===void 0){t.s=e;break}}}function Aa(t){var e=t.s,a=void 0;while(e!==void 0){var s=e.p;if(e.i===-1){if(e.S.U(e),s!==void 0)s.n=e.n;if(e.n!==void 0)e.n.p=s}else a=e;if(e.S.n=e.r,e.r!==void 0)e.r=void 0;e=s}t.s=a}function Se(t,e){q.call(this,void 0,e),this.x=t,this.s=void 0,this.g=dt-1,this.f=4}Se.prototype=new q;Se.prototype.h=function(){if(this.f&=-3,1&this.f)return!1;if((36&this.f)==32)return!0;if(this.f&=-5,this.g===dt)return!0;if(this.g=dt,this.f|=1,this.i>0&&!Ma(this))return this.f&=-2,!0;var t=z;try{Pa(this),z=this;var e=this.x();if(16&this.f||this.v!==e||this.i===0)this.v=e,this.f&=-17,this.i++}catch(a){this.v=a,this.f|=16,this.i++}return z=t,Aa(this),this.f&=-2,!0};Se.prototype.S=function(t){if(this.t===void 0){this.f|=36;for(var e=this.s;e!==void 0;e=e.n)e.S.S(e)}q.prototype.S.call(this,t)};Se.prototype.U=function(t){if(this.t!==void 0){if(q.prototype.U.call(this,t),this.t===void 0){this.f&=-33;for(var e=this.s;e!==void 0;e=e.n)e.S.U(e)}}};Se.prototype.N=function(){if(!(2&this.f)){this.f|=6;for(var t=this.t;t!==void 0;t=t.x)t.t.N()}};Object.defineProperty(Se.prototype,"value",{get:function(){if(1&this.f)throw Error("Cycle detected");var t=Ta(this);if(this.h(),t!==void 0)t.i=this.i;if(16&this.f)throw this.v;return this.v}});function Pe(t,e){return new Se(t,e)}function Da(t){var e=t.j;if(t.j=void 0,typeof e=="function"){re++;var a=z;z=void 0;try{e()}catch(s){throw t.f&=-2,t.f|=8,qt(t),s}finally{z=a,ut()}}}function qt(t){for(var e=t.s;e!==void 0;e=e.n)e.S.U(e);t.x=void 0,t.s=void 0,Da(t)}function Ks(t){if(z!==this)throw Error("Out-of-order effect");Aa(this),z=t,this.f&=-2;try{if(8&this.f)qt(this)}finally{ut()}}function Ae(t,e){if(this.x=t,this.j=void 0,this.s=void 0,this.u=void 0,this.f=32,this.name=e==null?void 0:e.name,Ve)Ve.push(this)}Ae.prototype.c=function(){var t=this.S();try{if(8&this.f)return;if(this.x===void 0)return;var e=this.x();if(typeof e=="function")this.j=e}finally{t()}};Ae.prototype.S=function(){if(1&this.f)throw Error("Cycle detected");this.f|=1,this.f&=-9,Da(this),Pa(this),re++;var t=z;return z=this,Ks.bind(this,t)};Ae.prototype.N=function(){if(!(2&this.f))this.f|=2,this.u=Ke,Ke=this};Ae.prototype.d=function(){if(this.f|=8,!(1&this.f))qt(this)};Ae.prototype.dispose=function(){this.d()};function X(t,e){var a=new Ae(t,e);try{a.c()}catch(n){throw a.d(),n}var s=a.d.bind(a);return s[Symbol.dispose]=s,s}var Ea,vt,pt,Gs=typeof window<"u"&&!!window.__PREACT_SIGNALS_DEVTOOLS__;var Ra=[];X(function(){Ea=this.N})();function De(t,e){w[t]=e.bind(null,w[t]||function(){})}function Qe(t){if(pt){var e=pt;pt=void 0,e()}pt=t&&t.S()}function Ia(t){var e=this,a=t.data,s=Js(a);s.name="ReactiveDom",s.value=a;var n=zt(function(){var l=e,u=e.__v;while(u=u.__)if(u.__c){u.__c.__$f|=4;break}var p=Pe(function(){var d=s.value.value;return d===0?0:d===!0?"":d||""}),c=Pe(function(){return!Array.isArray(p.value)&&!Mt(p.value)}),h=X(function(){if(this.N=La,c.value){var d=p.value;if(l.__v&&l.__v.__e&&l.__v.__e.nodeType===3)l.__v.__e.data=d}}),_=e.__$u.d;return e.__$u.d=function(){h(),_.call(this)},[c,p]},[]),i=n[0],o=n[1];return i.value?o.peek():o.value}Ia.displayName="ReactiveTextNode";Object.defineProperties(q.prototype,{constructor:{configurable:!0,value:Fe(we,null).constructor},type:{configurable:!0,value:Ia},props:{configurable:!0,get:function(){var t=this;return{data:{get value(){return t.value}}}}},__b:{configurable:!0,value:1}});De("__b",function(t,e){if(Qe(),vt=void 0,typeof e.type=="string"){var a,s=e.props;for(var n in s)if(n!=="children"){var i=s[n];if(i instanceof q){if(!a)e.__np=a={};a[n]=i,s[n]=i.peek()}}}t(e)});De("__r",function(t,e){if(t(e),e.type!==we){Qe();var a,s=e.__c;if(s){if(s.__$f&=-2,(a=s.__$u)===void 0)s.__$u=a=function(n,i){var o;return X(function(){o=this},{name:i}),o.c=n,o}(function(n){return function(){var i;if(Gs)(i=this.y)==null||i.call(this);n.__$f|=1,n.setState({})}}(s),typeof e.type=="function"?e.type.displayName||e.type.name:"")}vt=s,Qe(a)}});De("__e",function(t,e,a,s){Qe(),vt=void 0,t(e,a,s)});De("diffed",function(t,e){Qe(),vt=void 0;var a;if(typeof e.type=="string"&&(a=e.__e)){var{__np:s,props:n}=e,i=a.U;if(i)for(var o in i){var l=i[o];if(!(l===void 0||s&&(o in s)))l.d(),i[o]=void 0}if(s){if(!i)i={},a.U=i;for(var u in s){var p=i[u],c=s[u];if(p===void 0)p=Qs(a,u,c,n),i[u]=p;else p.o(c,n)}}}t(e)});function Qs(t,e,a,s){var n=e in t&&t.ownerSVGElement===void 0,i=g(a);return{o:function(o,l){i.value=o,s=l},d:X(function(){this.N=La;var o=i.value.value;if(s[e]!==o)if(s[e]=o,n)t[e]=o;else if(o!=null&&(o!==!1||e[4]==="-"))t.setAttribute(e,o);else t.removeAttribute(e)})}}De("unmount",function(t,e){if(typeof e.type=="string"){var a=e.__e;if(a){var s=a.U;if(s){a.U=void 0;for(var n in s){var i=s[n];if(i)i.d()}}}var o=e.__np;if(o){var l=e.props;for(var u in o)l[u]=o[u]}e.__np=void 0}else{var p=e.__c;if(p){p.__$f|=8;var c=p.__$u;if(c)p.__$u=void 0,c.d()}}t(e)});De("__h",function(t,e,a,s){if(s<3)e.__$f|=2;t(e,a,s)});he.prototype.shouldComponentUpdate=function(t,e){if(this.__R)return!0;var a=this.__$u,s=a&&a.s!==void 0;for(var n in e)return!0;if(this.__f||typeof this.u=="boolean"&&this.u===!0){var i=2&this.__$f;if(!(s||i||4&this.__$f))return!0;if(1&this.__$f)return!0}else{if(!(s||4&this.__$f))return!0;if(3&this.__$f)return!0}for(var o in t)if(o!=="__source"&&t[o]!==this.props[o])return!0;for(var l in this.props)if(!(l in t))return!0;return!1};function Js(t,e){return zt(function(){return g(t,e)},[])}var Ys=function(t){queueMicrotask(function(){queueMicrotask(t)})};function Xs(){jt(function(){var t;while(t=Ra.shift())Ea.call(t)})}function La(){if(Ra.push(this)===1)(w.requestAnimationFrame||Ys)(Xs)}var Ot={home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',square:'<rect x="4" y="4" width="16" height="16" rx="3"/>',letter:'<path d="M4 20 12 4l8 16"/><path d="M8.5 14h7"/>',headphones:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',pen:'<path d="m16 3 5 5-9.5 9.5L7 19l1.5-4.5z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',flag:'<path d="M5 21V4h13l-2.5 4.5L18 13H5"/>',check:'<path d="m4 12.5 5 5L20 6.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',chevronRight:'<path d="m9 5 7 7-7 7"/>',chevronLeft:'<path d="m15 5-7 7 7 7"/>',chevronDown:'<path d="m5 9 7 7 7-7"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.1 2.1M19.1 4.9 16.9 7.1M7.1 16.9 4.9 19.1"/>',download:'<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M4 21h16"/>',upload:'<path d="M12 21V9m0 0 4 4M12 9 8 13"/><path d="M4 3h16"/>',database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',shield:'<path d="M12 3 4 6v6c0 5 3.4 7.7 8 9 4.6-1.3 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',sparkles:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2"/>',warn:'<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17.5v.5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 8v.5M12 11v6"/>',keyboard:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.5M9 10h.5M12 10h.5M15 10h.5M18 10h.5M6 14h12"/>',play:'<path d="M7 4.5v15l12-7.5z"/>',pause:'<path d="M7 4v16M17 4v16"/>',edit:'<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="m13 7 4 4"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',plus:'<path d="M12 5v14M5 12h14"/>',external:'<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v6H4V6h6"/>',brain:'<path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5.5A3 3 0 0 0 6 17a3 3 0 0 0 3 3 2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z"/><path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5.5A3 3 0 0 1 18 17a3 3 0 0 1-3 3 2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'};var Zs=(t,e)=>t===null||t===void 0?e:t,k=({name:t,size:e=20,label:a})=>r`
  <svg width=${e} height=${e} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden=${a?void 0:"true"} role=${a?"img":void 0} aria-label=${a}
    dangerouslySetInnerHTML=${{__html:Ot[t]||Ot.square}}></svg>`,m=({variant:t="subtle",size:e="md",loading:a,disabled:s,icon:n,children:i,...o})=>r`
  <button class=${["btn",`btn-${t}`,e==="sm"?"btn-sm":"",e==="lg"?"btn-lg":"",a?"loading":""].join(" ")}
    disabled=${s||a} aria-busy=${a?"true":"false"} ...${o}>
    ${n?k({name:n,size:e==="sm"?14:16}):null}${i}
  </button>`,za=({name:t,label:e,size:a=18,...s})=>r`
  <button class="icon-btn" aria-label=${e} title=${e} ...${s}>${k({name:t,size:a})}</button>`,f=({variant:t="",children:e,...a})=>r`
  <span class=${["badge",t?`badge-${t}`:""].join(" ")} ...${a}>${e}</span>`,Ye={"not-started":"",learned:"accent",practised:"warning",mastered:"success",needs:"danger",uncertain:"warning",missed:"danger",completed:"success"},le=({value:t,max:e=100,variant:a=""})=>r`
  <div class=${["progress",a].join(" ")} role="progressbar" aria-valuenow=${Math.round(t)} aria-valuemin="0" aria-valuemax=${e}>
    <span style=${"width:"+Math.max(0,Math.min(100,t/e*100))+"%"}></span>
  </div>`,y=({pad:t=!0,children:e,...a})=>r`<div class="card ${t?"card-pad":""}" ...${a}>${e}</div>`;var S=({label:t,value:e,unit:a,delta:s,icon:n,empty:i})=>r`
  <div class="card stat">
    ${n?r`<div class="row muted">${k({name:n,size:16})}</div>`:null}
    <span class="kicker">${t}</span>
    <b class="num">${i?"—":e}${a?r`<span class="xs muted"> ${a}</span>`:null}</b>
    ${s!==void 0?r`<span class="delta">${s}</span>`:null}
  </div>`,Na=({tabs:t,active:e,onSelect:a})=>r`
  <div class="tabs" role="tablist">
    ${t.map((s)=>r`
      <button class="tab" role="tab" aria-selected=${String(e===s.id)} onClick=${()=>a(s.id)}>${s.label}</button>`)}
  </div>`,mt=()=>r`<span class="spin" role="status" aria-label="Loading"></span>`,x=({lines:t=3})=>r`<div aria-hidden="true">${Array.from({length:t},()=>r`<div class="skeleton" style=${"height:14px;margin:8px 0"}>·</div>`)}</div>`,C=({icon:t="info",title:e,body:a,action:s})=>r`
  <div class="empty">
    ${k({name:t,size:28})}
    <b>${e}</b>
    ${a?r`<p class="small">${a}</p>`:null}
    ${s||null}
  </div>`,ce=({label:t,help:e,error:a,children:s})=>r`
  <div class="field">
    ${t?r`<label>${t}</label>`:null}
    ${s}
    ${e&&!a?r`<span class="help">${e}</span>`:null}
    ${a?r`<span class="error" role="alert">${a}</span>`:null}
  </div>`,J=(t)=>r`<input class="input" ...${t} />`;var Ce=({options:t,...e})=>r`
  <select class="select" ...${e}>
    ${t.map((a)=>r`<option value=${a.value} selected=${a.value===e.value?!0:void 0}>${a.label}</option>`)}
  </select>`;var ja=({value:t,onInput:e,placeholder:a,...s})=>r`
  <div class="search">
    <span class="search-icon">${k({name:"search",size:14})}</span>
    <input class="input" type="search" value=${t} placeholder=${a||"Search…"} onInput=${(n)=>e(n.target.value)} ...${s} />
  </div>`,Te=({columns:t,rows:e,rowKey:a,empty:s})=>r`
  ${e.length===0&&s?s:r`
  <div class="table-wrap"><table class="data">
    <thead><tr>${t.map((n)=>r`<th class=${n.sortable?"sortable":""} style=${n.align?"text-align:"+n.align:""} title=${n.sortable?"Sort":void 0}>${n.title}</th>`)}</tr></thead>
    <tbody>${e.map((n,i)=>r`<tr>${t.map((o)=>r`<td class=${o.mono?"mono":""}>${o.render?o.render(n,i):Zs(n[o.key],"—")}</td>`)}</tr>`)}</tbody>
  </table></div>`}`,Xe=({page:t,pages:e,total:a,onPage:s})=>r`
  <nav class="pagination" aria-label="Pagination">
    <button class="icon-btn" aria-label="Previous page" disabled=${t<=1} onClick=${()=>s(t-1)}>${k({name:"chevronLeft",size:16})}</button>
    <span class="num">${a===0?0:(t-1)*1+1}–${Math.min(t*1,e)} / ${e} pages · ${a}</span>
    <button class="icon-btn" aria-label="Next page" disabled=${t>=e} onClick=${()=>s(t+1)}>${k({name:"chevronRight",size:16})}</button>
  </nav>`,qa=(t)=>{if(!t)return;t.querySelectorAll("button, input, select, textarea, a[href], [tabindex]:not([tabindex='-1'])")[0]?.focus()},ht=({open:t,title:e,onClose:a,children:s,footer:n,width:i})=>t?r`
  <div class="overlay-scrim" role="presentation" onClick=${(o)=>{if(o.target===o.currentTarget)a()}}>
    <div class="dialog" role="dialog" aria-modal="true" aria-label=${e} ref=${qa} style=${i?"width:min("+i+",100%)":""}>
      <div class="dialog-head"><h2>${e}</h2>${za({name:"x",label:"Close",onClick:a})}</div>
      <div class="dialog-body">${s}</div>
      ${n?r`<div class="dialog-foot">${n}</div>`:null}
    </div>
  </div>`:null,Oa=({open:t,title:e,onClose:a,children:s})=>t?r`
  <div class="drawer-scrim" role="presentation" onClick=${a}></div>
  <aside class="drawer" role="dialog" aria-modal="true" aria-label=${e} ref=${qa}>
    <div class="drawer-head"><h3>${e}</h3>${za({name:"x",label:"Close",onClick:a})}</div>
    <div class="drawer-body">${s}</div>
  </aside>`:null,Je=g([]),en=0;function A(t,e="ok"){let a=++en;Je.value=[...Je.value,{id:a,text:t,kind:e}],setTimeout(()=>{Je.value=Je.value.filter((s)=>s.id!==a)},3600)}var Ba=()=>r`<div class="toast-root" aria-live="polite" aria-atomic="true">
  ${Je.value.map((t)=>r`<div class=${["toast",t.kind].join(" ")} key=${t.id}>${t.text}</div>`)}
</div>`;var ft=({series:t,labels:e,width:a=560,height:s=180,yMax:n})=>{let i=e.length;if(!i)return C({title:"No data yet",body:"Charts appear after your first attempts."});let o=n||Math.max(1,...t.flatMap((p)=>p.map((c)=>c||0))),l=(p)=>p/Math.max(1,i-1)*(a-40)+30,u=(p)=>s-24-(p||0)/o*(s-40);return r`<svg class="chart" viewBox=${"0 0 "+a+" "+s} role="img" aria-label="Line chart">
    ${[0,0.5,1].map((p)=>r`<line class="grid-line" x1="30" x2=${a-10} y1=${s-24-p*(s-40)} y2=${s-24-p*(s-40)} />`)}
    ${t.map((p,c)=>r`<polyline class="series" style=${"stroke:var(--chart-"+(c%6+1)+")"} points=${p.map((h,_)=>l(_)+","+u(h)).join(" ")} />`)}
    ${t.length===1?t[0].map((p,c)=>r`<circle cx=${l(c)} cy=${u(p)} r="2.5" style=${"fill:var(--accent)"} />`):null}
    ${e.map((p,c)=>(i<=14||c%Math.ceil(i/8)===0)&&c>0?r`<text x=${l(c)} y=${s-8} text-anchor="middle">${p}</text>`:null)}
  </svg>`},Bt=({values:t,labels:e,width:a=560,height:s=180,color:n=1})=>{let i=t.length;if(!i)return C({title:"No data yet"});let o=Math.max(1,...t),l=(a-40)/i,u=(p)=>s-24-p/o*(s-40);return r`<svg class="chart" viewBox=${"0 0 "+a+" "+s} role="img" aria-label="Bar chart">
    ${t.map((p,c)=>r`<rect class="bar" x=${20+c*l+l*0.15} y=${u(p)} width=${l*0.7} height=${Math.max(1,s-24-u(p))} style=${"fill:var(--chart-"+n+")"} />`)}
    ${e.map((p,c)=>i<=12||c%Math.ceil(i/8)===0?r`<text x=${20+c*l+l/2} y=${s-8} text-anchor="middle">${p}</text>`:null)}
  </svg>`};var Wt={offline:!1};async function yt(t,e="GET",a){try{let s=await fetch(t,{method:e,headers:a===void 0?void 0:{"content-type":"application/json"},body:a===void 0?void 0:JSON.stringify(a)}),i=(s.headers.get("content-type")||"").includes("json")?await s.json().catch(()=>({})):await s.text();if(!s.ok){let o=i&&i.error||`Request failed (${s.status})`;if(s.status>=500)throw Wt.offline=!0,Error(o);if(s.status>=400&&s.status<500)A(o,"err");let l=Error(o);throw l.status=s.status,l}return Wt.offline=!1,i}catch(s){if(s instanceof TypeError)Wt.offline=!0,A("Cannot reach the local Rainforce server.","err");throw s}}var T=(t)=>yt(t),R=(t,e)=>yt(t,"POST",e);var Wa=(t,e)=>yt(t,"PUT",e),Ua=(t)=>yt(t,"DELETE");function $t(t,e,a="application/json"){let s=new Blob([e],{type:`${a}; charset=utf-8`}),n=URL.createObjectURL(s),i=document.createElement("a");i.href=n,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(n),4000)}var j=g(null),Ee=g(!1),V=g("idle"),Re=g("system"),G=g("/"),fe=g(!1);async function ye(){try{j.value=await T("/api/bootstrap"),Ee.value=!0,Re.value=j.value?.settings?.theme||"system",Fa()}catch{Ee.value=!1}}function Fa(){let t=Re.value,e=t==="dark"||t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.setAttribute("data-theme",e?"dark":"light"),document.documentElement.setAttribute("data-density",j.value?.settings?.density||"standard"),document.documentElement.setAttribute("data-text",j.value?.settings?.text_size==="large"?"large":"standard")}async function gt(t){Re.value=t,Fa(),await tn({theme:t})}async function tn(t){V.value="saving";try{await an(t),V.value="saved",setTimeout(()=>{if(V.value==="saved")V.value="idle"},1800)}catch{V.value="failed"}}var an=async(t)=>{if(!(await fetch("/api/settings",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify(t)})).ok)throw Error("Settings update failed")};function Z(){V.value="saving"}function ee(){V.value="saved",setTimeout(()=>{if(V.value==="saved")V.value="idle"},1800)}function te(){V.value="failed"}function Ha(){R("/api/state/route",{route:G.value,selectedDay:j.value?.state?.selected_day??2,anchor:null}).catch(()=>{})}var Qn=Pe(()=>j.value?.counters??null);var sn=[{from:"/home",to:"/",match:"exact"},{from:"/math",to:"/sat/math",match:"exact"},{from:"/reading",to:"/sat/reading-writing",match:"exact"},{from:"/math/",to:"/sat/topic/",match:"legacyTopic"},{from:"/reading/",to:"/sat/topic/",match:"legacyTopic"},{from:"/desmos",to:"/sat/desmos",match:"exact"},{from:"/desmos/",to:"/sat/desmos/",match:"prefix"},{from:"/vocabulary",to:"/revision/vocabulary",match:"exact"},{from:"/vocabulary/day-",to:"/revision/vocabulary?day=",match:"legacyVocab"},{from:"/mocks",to:"/analytics/mocks",match:"exact"},{from:"/mocks/day-",to:"/analytics/mocks",match:"dropSuffix"}];function Va(t,e=""){for(let a of sn){if(a.match==="exact"&&t===a.from)return a.to+(e||"");if(a.match==="prefix"&&t.startsWith(a.from)&&t!==a.from)return a.to+t.slice(a.from.length);if(a.match==="dropSuffix"&&t.startsWith(a.from))return a.to+(e||"");if(a.match==="legacyTopic"&&t.startsWith(a.from)){let s=t.split("/").filter(Boolean);if(s.length===4)return`/sat/topic/${s[2]}/${s[3]}`+(e||"");continue}if(a.match==="legacyVocab"&&t.startsWith("/vocabulary/day-"))return`/revision/vocabulary?day=${t.slice(16)}`+(e&&!e.startsWith("?")?`&${e.slice(1)}`:e||"")}if(/^\/task\/[^/]+$/.test(t))return"/plan"+(e||"");return null}var Ka=[];function D(t,e,a,s){Ka.push({path:t,title:e,render:a,sub:s})}function nn(t,e){let a=t.split("/").filter(Boolean),s=e.split("/").filter(Boolean);if(a.length!==s.length)return null;let n={};for(let i=0;i<a.length;i++){if(a[i].startsWith(":")){n[a[i].slice(1)]=decodeURIComponent(s[i]);continue}if(a[i]!==s[i])return null}return n}function v(t,e=!1){if(e)history.replaceState(null,"",t);else history.pushState(null,"",t);G.value=t,fe.value=!1,Ha(),window.scrollTo({top:0})}function Ga(t){let e=Va(t,location.search||"");if(e&&e!==t)return{redirect:e};for(let a of Ka){let s=nn(a.path,t);if(s)return{def:a,params:s}}return null}function Qa(){window.addEventListener("popstate",()=>{G.value=location.pathname}),document.addEventListener("click",(t)=>{let e=t.target?.closest?.("a");if(!e)return;let a=e.getAttribute("href");if(!a||!a.startsWith("/")||a.startsWith("//"))return;if(e.hasAttribute("download")||e.getAttribute("target")==="_blank")return;t.preventDefault(),v(a)})}var Ja=[{group:"Workspace",items:[{path:"/",label:"Overview",icon:"home"},{path:"/plan",label:"Plan",icon:"calendar"}]},{group:"SAT",items:[{path:"/sat",label:"SAT Workspace",icon:"target"},{path:"/sat/math",label:"Math",icon:"square"},{path:"/sat/reading-writing",label:"Reading & Writing",icon:"book"},{path:"/sat/desmos",label:"Desmos mini-course",icon:"chart"},{path:"/sat/progress",label:"SAT Progress",icon:"layers"}]},{group:"IELTS",items:[{path:"/ielts",label:"IELTS Workspace",icon:"globe"},{path:"/ielts/assessments",label:"Assessments",icon:"pen"},{path:"/ielts/progress",label:"IELTS Progress",icon:"layers"}]},{group:"Shared",items:[{path:"/practice",label:"Practice",icon:"brain"},{path:"/practice/exam",label:"Examination Center",icon:"clock"},{path:"/revision",label:"Revision",icon:"refresh"},{path:"/revision/vocabulary",label:"Vocabulary Deck",icon:"letter"},{path:"/revision/mistakes",label:"Mistake Library",icon:"warn"},{path:"/analytics",label:"Analytics",icon:"chart"},{path:"/resources",label:"Resources",icon:"list"}]},{group:"System",items:[{path:"/data",label:"Data",icon:"database"},{path:"/settings",label:"Settings",icon:"settings"}]}],se=g(!1),Ut=g(""),Ie=g([]);function Ft(){let t=[];for(let e of Ja)for(let a of e.items)t.push({label:a.label,kicker:"Page",run:()=>v(a.path)});t.push({label:"Start exam module",kicker:"Action",run:()=>v("/practice/exam")},{label:"Review due vocabulary",kicker:"Action",run:()=>v("/revision/vocabulary?due=true")},{label:"Mistake library",kicker:"Action",run:()=>v("/revision/mistakes")},{label:"Export backup",kicker:"Action",run:()=>v("/data")},{label:"Data inspection",kicker:"Action",run:()=>v("/data/inspect")},{label:"Settings",kicker:"Action",run:()=>v("/settings")}),T("/api/sat/topics").then((e)=>{for(let a of e.topics||[])t.push({label:a.title,kicker:`SAT · ${a.domain}`,run:()=>v(`/sat/topic/${a.id}/foundation`)});Ie.value=t}).catch(()=>{Ie.value=t}),T("/api/revision/vocabulary?pageSize=100").then((e)=>{for(let a of e.items||[])t.push({label:a.word,kicker:"Vocabulary",run:()=>v("/revision/vocabulary")});Ie.value=t}).catch(()=>{}),Ie.value=t}var on=()=>{let t=Ut.value.toLowerCase().trim();if(!t)return Ie.value.slice(0,30);return Ie.value.filter((e)=>e.label.toLowerCase().includes(t)||e.kicker.toLowerCase().includes(t)).slice(0,30)};function rn(){if(!se.value)return null;let t=on();return r`<div class="palette-scrim" role="presentation" onClick=${(e)=>{if(e.target===e.currentTarget)se.value=!1}}>
    <div class="palette" onKeyDown=${(e)=>{if(e.key==="Escape")se.value=!1}}>
      <input placeholder="Search pages, topics, words, actions…" value=${Ut.value}
        onInput=${(e)=>Ut.value=e.target.value}
        onKeyDown=${(e)=>{if(e.key==="Enter"&&t[0])t[0].run(),se.value=!1}} autoFocus />
      <div class="palette-list" role="listbox">
        ${t.map((e,a)=>r`<button class="palette-item" role="option" aria-selected=${a===0}
          onClick=${()=>{e.run(),se.value=!1}}>${k({name:"chevronRight",size:14})}<span>${e.label}</span><span class="kicker">${e.kicker}</span></button>`)}
        ${t.length===0?r`<div class="empty" style=${"padding:16px"}><span class="small muted">No matches.</span></div>`:null}
      </div>
    </div>
  </div>`}function Ya({page:t}){let e=(s)=>s==="/"?G.value==="/":G.value===s||G.value.startsWith(s+"/")||s==="/sat"&&G.value.startsWith("/sat/"),a=Re.value!=="light";return r`<div class=${["app",fe.value?"nav-open":""].join(" ")}>
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="brand"><div class="brand-mark">R</div><b>Rainforce</b></div>
      ${Ja.map((s)=>r`
        <div class="nav-group">
          <div class="nav-group-label">${s.group}</div>
          ${s.items.map((n)=>r`
            <button class="nav-item" aria-current=${e(n.path)?"page":void 0} onClick=${()=>v(n.path)}>
              ${k({name:n.icon,size:16})}<span class="nav-label">${n.label}</span>
            </button>`)}
        </div>`)}
      <div style=${"margin-top:auto"} class="row small muted">
        <span>v${j.value?.app?.version||"2.0.0"} · local-first</span>
      </div>
    </aside>
    ${fe.value?r`<button class="nav-scrim" aria-label="Close navigation" onClick=${()=>fe.value=!1}></button>`:null}
    <div class="main">
      <header class="topbar">
        <button class="icon-btn" aria-label="Toggle navigation" onClick=${()=>fe.value=!fe.value}>${k({name:"menu",size:18})}</button>
        <div>
          <h1>${t?.title||"Rainforce"}</h1>
          ${t?.sub?r`<div class="sub">${t.sub}</div>`:null}
        </div>
        <div class="topbar-actions">
          <span class=${"save-state "+(V.value==="saving"?"saving":V.value==="failed"?"failed":"")} role="status">
            <span class="save-dot"></span>${V.value==="saving"?"Saving…":V.value==="failed"?"Save failed":"All changes saved"}
          </span>
          <button class="icon-btn" aria-label="Search (Ctrl+K)" onClick=${()=>{Ft(),se.value=!0}}>${k({name:"search",size:16})}</button>
          <button class="icon-btn" aria-label="Toggle theme" onClick=${()=>gt(a?"light":"dark")}>${k({name:a?"sun":"moon",size:16})}</button>
        </div>
      </header>
      ${V.value==="failed"?r`<div class="banner offline" style=${"margin:12px 24px"}>${k({name:"warn",size:16})} Some changes could not be saved. Your latest actions may not have persisted.</div>`:null}
      <main class="content" id="main">
        ${Ee.value?t?.content:r`<div class="stack">${mt()}<span class="muted small">Opening Rainforce…</span></div>`}
      </main>
    </div>
    ${rn()}
    ${Ba()}
  </div>`}function Xa(){document.addEventListener("keydown",(t)=>{if((t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k")t.preventDefault(),Ft(),se.value=!se.value;if(t.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName||""))t.preventDefault(),Ft(),se.value=!0;if(t.key==="Escape")se.value=!1}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(Re.value==="system")document.documentElement.setAttribute("data-theme",window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")})}var Le=new Map,Za="",ln=64;X(()=>{let t=G.value;if(t!==Za){Za=t;for(let e of Le.values())e.stale=!0}});function W(t,e){let a=Le.get(t);if(!a){let s=g({loading:!0,data:null,error:null}),n=async()=>{try{await e(s)}catch(i){s.value={loading:!1,data:null,error:i?.message||"Failed to load"}}};if(a={s,run:n,stale:!1},Le.size>ln)Le.clear();Le.set(t,a),queueMicrotask(n)}else if(a.stale)a.stale=!1,queueMicrotask(a.run);return a.s}function ae(t){let e=Le.get(t);if(e)queueMicrotask(e.run)}function Q(t){return W(`api:${t}`,async(e)=>{let a=await T(t);e.value={loading:!1,data:a,error:null}})}var K=(t)=>t?String(t).slice(0,10):"—";var $e=(t)=>t>=60?`${Math.floor(t/60)}h ${t%60}m`:`${t}m`,Ze=(t)=>t<=7?"Foundation":t===8?"Checkpoint 1":t<=14?"Correction":t===15?"Checkpoint 2":t<=18?"Consolidation":"Taper";function ts(){let t=Q("/api/analytics/trend"),e=j.value;if(!e)return x({lines:5});let a=e.nextAction,s=e.today||{day_num:1,tasks:[]},n=(s.tasks||[]).find((h)=>!h.completed),i=e.counters,o=Number(i?.today?.completed||0),l=Number(i?.today?.total||0),p=(t.value.data?.series||[]).slice(-7),c=window.__streak??null;return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div>
        <span class="kicker">Today · Day ${s.day_num} · ${Ze(s.day_num)}</span>
        <h1 style=${"font-size:24px"}>${s.focus||"Your study day"}</h1>
      </div>
      <div class="actions">
        <${m} variant="primary" icon="play" onClick=${()=>a?.route?v(a.route):n?es(n):v("/plan")}>${a?.title?`Next: ${a.title}`:n?"Continue: next task":"Open the plan"}<//>
        <${m} icon="clock" onClick=${()=>v("/practice/exam")}>Exam center<//>
      </div>
    </div>
    ${a?r`<${y}><div class="spread"><div><span class="kicker">Next action</span><h3>${a.title}</h3><p class="small muted" style=${"margin:6px 0 0"}>${a.why||""}</p></div>${f({variant:a.blocked?"warning":"accent",children:a.kind||"next"})}</div><div class="row" style=${"gap:10px;margin-top:10px;flex-wrap:wrap"}>${a.durationMin?f({children:`${a.durationMin} min`}):null}${a.quota?.items?f({children:`${a.quota.items} items`}):null}${a.successCriteria?.[0]?r`<span class="xs muted">Done when: ${a.successCriteria[0]}</span>`:null}</div></${y}>`:null}

    <div class="grid-2">
      <${y} pad=${!1}>
        <div class="card-header"><div><span class="kicker">Today</span><h3>Day ${s.day_num} of 19</h3></div>
          <${f} variant="accent">${Ze(s.day_num)}</${f}></div>
        <div class="card-body stack">
          <div class="spread"><span class="muted small">${o}/${l} tasks complete</span><span class="muted small">${$e(s.tasks?.reduce?.((h,_)=>h+_.estimate_min,0)||0)} planned</span></div>
          <${le} value=${o} max=${Math.max(1,l)} variant=${o>=l?"success":""} />
          ${n?r`<button class="task-row" style=${"cursor:pointer;width:100%"} onClick=${()=>es(n)}>
            <input type="checkbox" class="task-check" aria-label="Complete task" onClick=${(h)=>{h.preventDefault()}} />
            <div style=${"flex:1;text-align:left"}><div class="task-title">${n.title}</div>
              <div class="xs muted">${n.kind} · ${$e(n.estimate_min)} ${n.topic_id?"· lesson":""}</div></div>
            ${k({name:"chevronRight",size:16})}
          </button>`:r`<${C} icon="check" title="Day complete" body="All of today's tasks are done. Rest is part of the plan." />`}
          ${e.resume?.openSessions?.length?r`<button class="banner info" onClick=${()=>v("/practice/session/"+e.resume.openSessions[0].id)} style=${"cursor:pointer"}>${k({name:"play",size:16})} Resume ${e.resume.openSessions[0].mode} session from earlier</button>`:null}
        </div>
      <//>

      <div class="grid-2">
        <${S} label=${"Accuracy (n="+i.attempts.total+")"} value=${i.attempts.accuracy===null?"—":i.attempts.accuracy} unit="%" icon="target" empty=${i.attempts.total===0} delta=${i.attempts.correct+" correct of "+i.attempts.total} />
        <${S} label="Tasks completed" value=${i.tasks.completed} unit=${"/ "+i.tasks.total} icon="check" />
        <${S} label="Due now" value=${(i.dueTopicsCount||0)+(i.vocabDue||0)} unit="items" icon="refresh" delta=${(i.dueTopicsCount||0)+" topics · "+(i.vocabDue||0)+" words"} />
        <${S} label="Mastered topics" value=${i.mastery?.mastered||0} unit="/ 26" icon="layers" />
      </div>
    </div>

    <div class="grid-3">
      <${y}>
        <span class="kicker">Due strip</span>
        <h3>Revision needs you</h3>
        <div class="stack" style=${"margin-top:8px"}>
          <button class="task-row" onClick=${()=>v("/revision")}><div style=${"flex:1;text-align:left"}><div class="task-title">${i.dueTopicsCount||0} topics due</div><div class="xs muted">Spaced revision queue</div></div>${k({name:"chevronRight",size:16})}</button>
          <button class="task-row" onClick=${()=>v("/revision/vocabulary?due=true")}><div style=${"flex:1;text-align:left"}><div class="task-title">${i.vocabDue||0} vocabulary words due</div><div class="xs muted">Flashcard retrieval</div></div>${k({name:"chevronRight",size:16})}</button>
        </div>
      <//>
      <${y}>
        <span class="kicker">Checkpoint radar</span><h3>Official mocks</h3>
        <div class="stack" style=${"margin-top:8px"}>
          ${(i.mocks||[]).map((h)=>r`<div class="spread"><span class="small">Day ${h.planned_day} (${K(h.test_date)})</span>
            ${h.total_score?r`<${f} variant="success">${h.total_score} · ${h.rw_score}R + ${h.math_score}M</${f}>`:r`<${f}>not taken</${f}>`}</div>`)}
          <${m} size="sm" onClick=${()=>v("/analytics/mocks")}>Record mock scores<//>
        </div>
      <//>
      <${y}>
        <span class="kicker">Consistency</span><h3>Last 7 active days</h3>
        ${t.value.loading?x({lines:2}):p.length===0?r`<${C} icon="chart" title="No attempts yet" body="Activity appears after your first practice session." />`:r`<div class="stack" style=${"gap:6px"}>${p.map((h)=>r`<div class="spread"><span class="xs muted">${h.date.slice(5)}</span><${le} value=${h.attempts} max=${Math.max(1,...p.map((_)=>_.attempts))} /></div>`)}</div>`}
      <//>
    </div>

    <${y}>
      <div class="spread"><div><span class="kicker">Campaign</span><h3>Targets</h3></div><${f} variant="accent">SAT 200–800 per section</${f}></div>
      <div class="grid-3" style=${"margin-top:8px"}>
        <${S} label="Total target" value=${e.settings.target_total} />
        <${S} label="R&W target" value=${e.settings.target_rw} />
        <${S} label="Math target" value=${e.settings.target_math} />
      </div>
    <//>
  </div>`}function es(t){let e=j.value?.today?.day_num||1;v("/plan/day/"+e+"?task="+encodeURIComponent(t.id))}var _t=g(null);function as(){let t=Q("/api/plan");if(t.value.loading)return x({lines:6});let e=t.value.data?.days||[],a=t.value.data?.nextAction,s=["Foundation","Checkpoint 1","Correction","Checkpoint 2","Consolidation","Taper"],n=(o)=>o.day_num<=7?"Foundation":o.day_num===8?"Checkpoint 1":o.day_num<=14?"Correction":o.day_num===15?"Checkpoint 2":o.day_num<=18?"Consolidation":"Taper",i=t.value.data?.todayDay;return r`<div class="stack">
    <div class="page-head">
      <div><span class="kicker">Campaign</span><h1 style=${"font-size:24px"}>The 19-day plan</h1>
      <p class="muted small" style=${"max-width:640px"}>A fixed arc: foundation, two official checkpoints, correction, consolidation, and a light final taper. Day details keep the tasks and IELTS missions in one place.</p></div>
      <${m} icon="refresh" onClick=${()=>t.value.refetch()}>Refresh<//>
    </div>
    ${a?r`<${y}><div class="spread"><div><span class="kicker">Next action</span><h3>${a.title}</h3><p class="small muted" style=${"margin:6px 0 0"}>${a.why||""}</p></div><${f} variant=${a.blocked?"warning":"accent"}>${a.kind||"next"}</${f}></div><div class="row" style=${"gap:10px;margin-top:10px;flex-wrap:wrap"}>${a.durationMin?f({children:`${a.durationMin} min`}):null}${a.quota?.items?f({children:`${a.quota.items} items`}):null}${a.route?m({size:"sm",variant:"primary",icon:"play",children:"Open",onClick:()=>v(a.route)}):null}</div></${y}>`:null}
    ${s.map((o)=>{let l=e.filter((u)=>n(u)===o);if(!l.length)return null;return r`<section key=${o}>
        <div class="section-head" style=${"position:sticky;top:56px;background:var(--canvas);padding:4px 0;z-index:5"}><h2>${o}</h2><span class="xs muted">${l.length} days</span></div>
        <div class="stack" style=${"gap:8px"}>
        ${l.map((u)=>r`<button class="card card-pad" style=${"cursor:pointer;display:flex;gap:16px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit"}
          aria-label=${"Open day "+u.day_num} onClick=${()=>v("/plan/day/"+u.day_num)}>
          <div style=${"width:52px;flex:none"}><b class="num">${u.day_num}</b><div class="xs muted">${K(u.date)}</div></div>
          <div style=${"flex:1;min-width:0"}>
            <div class="row" style=${"gap:6px"}>${u.mock_number?f({variant:"warning",children:"Official checkpoint "+u.mock_number}):null}${u.day_num===i?f({variant:"accent",children:"Today"}):null}</div>
            <div class="small" style=${"margin-top:4px"}>${u.focus}</div>
            <div class="xs muted">${u.taskCount} tasks · ${u.completedCount}/${u.taskCount} done</div>
            <${le} value=${u.completedCount} max=${Math.max(1,u.taskCount)} />
          </div>
          ${k({name:"chevronRight",size:18})}
        </button>`)}
        </div>
      </section>`})}
    ${is()}
  </div>`}function ss({n:t}){let e=Q("/api/plan/day/"+t);if(e.value.loading)return x({lines:6});let a=e.value.data;if(!a)return C({title:"Day not found",body:"Days run from 1 to 19.",action:m({children:"Back to the plan",onClick:()=>v("/plan")})});let s=(n)=>{_t.value=n};return r`<div class="stack">
    <nav class="crumbs"><a href="/plan" onClick=${(n)=>{n.preventDefault(),v("/plan")}}>Plan</a><span class="sep">/</span><span>Day ${a.day_num}</span></nav>
    <div class="page-head">
      <div><span class="kicker">${Ze(a.day_num)} · ${K(a.date)}</span><h1 style=${"font-size:24px"}>Day ${a.day_num}: ${a.focus}</h1></div>
      <div class="actions">
        <${m} size="sm" icon="chevronLeft" disabled=${a.day_num<=1} onClick=${()=>v("/plan/day/"+a.prevDay)}>Day ${a.prevDay}<//>
        <${m} size="sm" disabled=${!a.nextDay} onClick=${()=>v("/plan/day/"+a.nextDay)}>Day ${a.nextDay}<//>
      </div>
    </div>
    <${y}>
      <div class="stack" style=${"gap:8px"}>
        ${a.tasks.map((n)=>cn({task:n,onOpen:()=>s(n)}))}
      </div>
    <//>
    ${is()}
  </div>`}function cn({task:t,onOpen:e}){let a=async(n)=>{Z();try{await R("/api/tasks/"+n.id,{completed:!n.completed}),n.completed=!n.completed,ee(),A(n.completed?"Task completed":"Task reopened"),window.dispatchEvent(new CustomEvent("rf-refresh")),ae("api:/api/plan/day/"+n.day_num),ae("api:/api/plan")}catch{te()}},s=ns(t.href);return r`<div class=${["task-row",t.completed?"done":""].join(" ")}>
    <input type="checkbox" class="task-check" checked=${t.completed} aria-label=${"Complete "+t.title} onChange=${()=>a(t)} />
    <div style=${"flex:1;min-width:0"}>
      <div class="task-title" onClick=${e}>${t.title}</div>
      <div class="xs muted">${t.kind} · ${$e(t.estimate_min)}${t.optional?" · optional":""}</div>
    </div>
    <button class="icon-btn" aria-label="Task details" onClick=${e}>${k({name:"info",size:16})}</button>
    <a class="icon-btn" href=${s} onClick=${(n)=>{n.preventDefault(),v(s)}} aria-label="Open task destination">${k({name:"external",size:16})}</a>
  </div>`}function ns(t){let e={"/mocks":"/analytics/mocks","/revision":"/revision","/practice":"/practice","/resources":"/resources","/ielts/assessments":"/ielts/assessments"};if(e[t])return e[t];if(t.startsWith("/vocabulary/day-"))return"/revision/vocabulary?day="+t.slice(16);if(t.startsWith("/mocks/day-"))return"/analytics/mocks";if(t.startsWith("/desmos/"))return"/sat/desmos/"+t.slice(8);let a=t.match(/^\/(math|reading)\/[^/]+\/([^/]+)\/(foundation|advanced)$/);if(a)return"/sat/topic/"+a[2]+"/"+a[3];if(t.startsWith("/ielts/mission/"))return"/ielts/mission/"+t.slice(15);return t.startsWith("/ielts")?t:"/"}function is(){let t=_t.value,e=async()=>{if(!t)return;Z();try{await R("/api/tasks/"+t.id,{completed:!t.completed}),t.completed=!t.completed,ee(),A("Saved"),window.dispatchEvent(new CustomEvent("rf-refresh"))}catch{te()}};return Oa({open:Boolean(t),title:t?.title||"",onClose:()=>_t.value=null,children:t?r`<div class="stack">
      <p class="small">${t.description}</p>
      <div class="row">${f({children:t.kind})}${t.completed?f({variant:"success",children:"Completed"}):f({children:"Open"})}${$e(t.estimate_min)}</div>
      <${m} variant="primary" icon="external" onClick=${()=>{v(ns(t.href)),_t.value=null}}>Open<//>
      <${m} icon=${t.completed?"x":"check"} onClick=${e}>${t.completed?"Reopen task":"Complete task"}<//>
    </div>`:null})}function os(){let t=Q("/api/sat/overview");if(t.value.loading)return x({lines:6});let e=t.value.data;return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div><span class="kicker">SAT Workspace</span><h1 style=${"font-size:24px"}>Digital SAT · your position</h1></div>
      <div class="actions"><${m} icon="square" onClick=${()=>v("/sat/math")}>Math topics<//><${m} icon="book" onClick=${()=>v("/sat/reading-writing")}>Reading & Writing<//></div>
    </div>
    <div class="grid-3">
      <${S} label="Topics" value=${e.topicCount} icon="layers" delta="26 across 4 domains each side" />
      <${S} label="Mastered" value=${Object.values(e.domains).filter((a)=>a.mastered).reduce((a,s)=>a+s.mastered,0)} icon="check" />
      <${S} label="Desmos lessons" value=${e.desmosCount} icon="chart" />
    </div>
    <${y}>
      <div class="spread"><div><span class="kicker">Mastery heat</span><h3>By domain</h3></div><${f} variant="accent">SAT sections 200–800</${f}></div>
      <div class="stack" style=${"margin-top:10px;gap:10px"}>
        ${Object.entries(e.domains).map(([a,s])=>r`<div>
          <div class="spread"><span class="small">${a}</span><span class="xs muted">${s.started}/${s.total} started · ${s.mastered} mastered · ${s.attempts} attempts${s.accuracy!==null?" · "+s.accuracy+"%":""}</span></div>
          <${le} value=${s.started} max=${s.total} />
        </div>`)}
      </div>
    <//>
    ${e.resume.length?r`<${y}><span class="kicker">Lesson continuity</span><h3>Resume where you stopped</h3>
      <div class="stack" style=${"margin-top:8px"}>
        ${e.resume.map((a)=>r`<button class="task-row" onClick=${()=>v("/sat/topic/"+a.id+"/"+a.lessonsRead)}>
          <div style=${"flex:1;text-align:left"}><div class="task-title">${a.title}</div><div class="xs muted">Last read: ${a.lessonsRead} page</div></div>${k({name:"chevronRight",size:16})}</button>`)}
      </div><//>`:null}
    <div class="grid-2">
      <${y}><span class="kicker">Checkpoints</span><h3>Official Bluebook tests</h3>
        <div class="stack" style=${"margin-top:8px"}>${e.mocks.map((a)=>r`<div class="spread"><span class="small">Day ${a.planned_day} · ${K(a.test_date)}</span>${a.total_score?f({variant:"success",children:""+a.total_score+" ("+a.rw_score+" + "+a.math_score+")"}):f({children:"not taken"})}</div>`)}</div>
      <//>
      <${y}><span class="kicker">Mini-course</span><h3>Desmos calculator</h3>
        <p class="small muted">Nine short lessons on the tool you will actually use on test day.</p>
        <${m} onClick=${()=>v("/sat/desmos")}>Open the mini-course<//>
      <//>
    </div>
  </div>`}function Ht({subject:t}){let e=Q("/api/sat/topics?subject="+t);if(e.value.loading)return x({lines:6});let a=e.value.data?.topics||[],s=t==="math"?"Math":"Reading & Writing",n=[...new Set(a.map((i)=>i.domain))];return r`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><span>${s}</span></nav>
    <div class="page-head"><div><span class="kicker">SAT curriculum</span><h1 style=${"font-size:24px"}>${s} topics</h1></div></div>
    ${n.map((i)=>r`<section key=${i}>
      <div class="section-head"><h2>${i}</h2><span class="xs muted">${a.filter((o)=>o.domain===i).length} topics</span></div>
      <div class="grid-3">
        ${a.filter((o)=>o.domain===i).map((o)=>r`
          <button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:8px"}
            onClick=${()=>v("/sat/topic/"+o.id+"/foundation")}>
            <div class="spread"><b>${o.title}</b>${f({variant:Ye[o.mastery?.status]||"",children:o.mastery?.status||"not-started"})}</div>
            <p class="xs muted" style=${"margin:0;flex:1"}>${o.summary}</p>
            <div class="row xs muted" style=${"gap:10px"}><span>${o.question_count} questions</span>${o.mastery?.attempts?r`<span>${o.mastery.correct}/${o.mastery.attempts} correct</span>`:null}</div>
            ${o.prerequisites?.length?r`<div class="row">${o.prerequisites.slice(0,2).map((l)=>f({children:"needs "+l.split("-")[0]}))}${o.prerequisites.length>2?f({children:"+"+(o.prerequisites.length-2)}):null}</div>`:null}
          </button>`)}
      </div>
    </section>`)}
    ${a.length===0?C({title:"No topics"}):null}
  </div>`}var kt=g("foundation");function rs({topicId:t,page:e}){kt.value=e||"foundation";let a=Q("/api/sat/topic/"+t);if(a.value.loading)return x({lines:8});let s=a.value.data;if(!s?.topic)return C({title:"Topic not found",action:m({children:"Back to SAT",onClick:()=>v("/sat")})});let n=s.topic,i=s.lessons.find((l)=>l.page===kt.value)||s.lessons[0],o=async()=>{Z();try{await R("/api/lessons/"+n.id+"-"+kt.value+"/read",{});let l=un(n.id);if(l)await R("/api/tasks/"+l.id,{completed:!0});else await dn(n.id);ee(),A("Lesson marked complete"),a.value.refetch()}catch{te()}};return r`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><a href=${n.subject==="Math"?"/sat/math":"/sat/reading-writing"}>${n.subject}</a><span class="sep">/</span><span>${n.title}</span></nav>
    <div class="page-head">
      <div><span class="kicker">${n.domain} · ${n.subject}</span><h1 style=${"font-size:24px"}>${n.title}</h1></div>
      <${Na} tabs=${[{id:"foundation",label:"Foundation + Intermediate"},{id:"advanced",label:"Advanced + Complete Revision"}]} active=${kt.value} onSelect=${(l)=>v("/sat/topic/"+n.id+"/"+l)} />
    </div>
    <div style=${"display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:24px"}>
      <article class="lesson-body stack">
        ${(i?.content?.sections||[]).map((l,u)=>r`<section key=${u}>
          <h3>${l.heading}</h3>
          ${(l.paragraphs||[]).map((p,c)=>r`<p key=${c}>${p}</p>`)}
          ${l.list?r`<ul>${l.list.map((p,c)=>r`<li key=${c}><b>${p.lead}</b> — ${p.detail}</li>`)}</ul>`:null}
        </section>`)}
        ${i?.content?.example?r`<section>
          <h3>Worked example</h3>
          <pre>${i.content.example.prompt||""}\n${i.content.example.steps?.map((l)=>l.step+": "+l.detail).join(`
`)||i.content.example.reasoning||""}</pre>
          ${i.content.example.answer?r`<p><b>Answer:</b> <span class="mono">${i.content.example.answer}</span></p>`:null}
        </section>`:null}
        <hr class="divider" />
        <${m} variant="primary" icon="check" size="lg" onClick=${o}>Mark lesson complete →<//>
        <p class="xs muted">Performs exactly the calendar checkbox: task completion, mastery status, and revision enrollment.</p>
      </article>
      <aside class="lesson-side stack">
        <${y}><span class="kicker">Status</span>
          <div class="row" style=${"margin-top:6px"}>${f({variant:Ye[s.mastery?.status]||"",children:s.mastery?.status||"not-started"})}${s.mastery?.attempt_count?f({children:s.mastery.correct+"/"+s.mastery.attempt_count}):null}</div>
          <${m} size="sm" icon="brain" style=${"margin-top:10px"} onClick=${()=>v("/practice?topic="+n.id)}>Practice this topic<//>
        <//>
        ${s.related?.length?r`<${y}><span class="kicker">Prerequisites</span>
          <div class="stack" style=${"margin-top:8px;gap:6px"}>${s.related.map((l)=>r`<a class="small" href=${"/sat/topic/"+l.id+"/foundation"} onClick=${(u)=>{u.preventDefault(),v("/sat/topic/"+l.id+"/foundation")}}>${l.title}</a>`)}</div><//>`:null}
        <${y}><span class="kicker">Skills</span><div class="stack xs muted" style=${"margin-top:6px;gap:4px"}>${(n.skills||[]).map((l)=>r`<div>· ${l}</div>`)}</div><//>
      </aside>
    </div>
  </div>`}async function dn(t){let e=await fetch("/api/plan").then((a)=>a.json());for(let a of e.days||[]){let n=((await fetch("/api/plan/day/"+a.day_num).then((i)=>i.json())).tasks||[]).find((i)=>i.topic_id===t&&i.kind==="lesson"&&!i.completed);if(n){await R("/api/tasks/"+n.id,{completed:!0});return}}}async function un(t){return null}function ls(){let t=Q("/api/sat/desmos");if(t.value.loading)return x({lines:5});let e=t.value.data?.lessons||[];return r`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><span>Desmos mini-course</span></nav>
    <div class="page-head"><div><span class="kicker">Tools</span><h1 style=${"font-size:24px"}>Desmos mini-course</h1></div></div>
    <div class="grid-3">
      ${e.map((a)=>r`<button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit"} onClick=${()=>v("/sat/desmos/"+a.id)}>
        <b>${a.title}</b><p class="xs muted" style=${"margin:6px 0 0"}>${a.body.slice(0,120)}…</p>
      </button>`)}
    </div>
  </div>`}function cs({id:t}){let e=Q("/api/sat/desmos/"+t);if(e.value.loading)return x({lines:4});let a=e.value.data?.lesson;if(!a)return C({title:"Lesson not found",action:m({children:"Back to mini-course",onClick:()=>v("/sat/desmos")})});return r`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><a href="/sat/desmos">Desmos mini-course</a><span class="sep">/</span><span>${a.title}</span></nav>
    <${y}><span class="kicker">Lesson ${a.sort_order}</span><h2>${a.title}</h2><p>${a.body}</p>
      <${y} pad=${!0} style=${"background:var(--surface-2)"}><b class="small">Practice prompt</b><p class="small" style=${"margin:6px 0 0"}>${a.practice}</p><//>
    <//>
  </div>`}function ds(){let t=Q("/api/sat/progress");if(t.value.loading)return x({lines:6});let e=t.value.data;return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">SAT only</span><h1 style=${"font-size:24px"}>SAT progress</h1></div></div>
    <div class="grid-4">
      ${Object.entries(e.counts).map(([a,s])=>S({label:a,value:s,icon:"layers"}))}
    </div>
    <${y}><span class="kicker">Accuracy</span><h3>By domain and difficulty</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Domain</th><th>Difficulty</th><th>Attempts</th><th>Accuracy</th></tr></thead>
        <tbody>${e.domainDifficulty.map((a)=>r`<tr><td>${a.domain}</td><td>${a.difficulty}</td><td class="num">${a.attempts}</td><td>${a.accuracy===null?"—":""+a.accuracy+"% ("+a.attempts+")"}</td></tr>`)}</tbody></table></div>
    <//>
    <${y}><span class="kicker">Needs work</span><h3>Topics below 70% (3+ attempts)</h3>
      ${e.needingWork.length===0?C({icon:"check",title:"Nothing flagged yet",body:"Topics appear here once they have three or more attempts below 70%."}):r`<div class="stack" style=${"margin-top:8px;gap:6px"}>${e.needingWork.map((a)=>r`<button class="task-row" onClick=${()=>v("/sat/topic/"+a.id+"/foundation")}><div style=${"flex:1;text-align:left"}><div class="task-title">${a.title}</div><div class="xs muted">${a.correct}/${a.attempts} correct</div></div>${k({name:"chevronRight",size:16})}</button>`)}</div>`}
    <//>
  </div>`}var pn=[{id:"rw",label:"Reading & Writing",questions:27,minutes:32},{id:"math",label:"Math",questions:22,minutes:35}],I=g({mode:"learning",subject:"",difficulty:"",topic:"",size:10}),Vt=g(!1);function us(){let t=Q("/api/questions?limit=120"),e=async()=>{Vt.value=!0;try{let s={};if(I.value.subject)s.subject=I.value.subject;if(I.value.difficulty)s.difficulty=I.value.difficulty;if(I.value.topic)s.topic=I.value.topic;let n=I.value.mode==="exam"?{mode:"exam",subject:I.value.subject==="Math"?"math":"rw"}:{mode:"learning",filters:s,size:Number(I.value.size)||10},i=await R("/api/practice/sessions",n);v("/practice/session/"+i.sessionId)}catch{A("Could not start the session","err")}Vt.value=!1},a=t.value.data?.questions||[];return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div><span class="kicker">Shared practice</span><h1 style=${"font-size:24px"}>Practice</h1>
        <p class="muted small" style=${"max-width:640px"}>Build a question set and keep it running in a server-side session — reloads resume. Learning mode reveals verdicts per question; the exam center hides everything until submit.</p></div>
    </div>
    <${y}>
      <div class="spread"><div><span class="kicker">Session builder</span><h3>New set</h3></div>
        <${vn} /></div>
      <div class="grid-3" style=${"margin-top:12px"}>
        <${Ce} options=${[{value:"",label:"Either subject"},{value:"Math",label:"Math"},{value:"Reading & Writing",label:"Reading & Writing"}]} value=${I.value.subject}
          onChange=${(s)=>I.value={...I.value,subject:s.target.value}} aria-label="Subject" />
        <${Ce} options=${[{value:"",label:"Any difficulty"},{value:"Easy",label:"Easy"},{value:"Medium",label:"Medium"},{value:"Hard",label:"Hard"}]} value=${I.value.difficulty}
          onChange=${(s)=>I.value={...I.value,difficulty:s.target.value}} aria-label="Difficulty" />
        <${J} type="number" min="1" max="40" value=${I.value.size} onInput=${(s)=>I.value={...I.value,size:s.target.value}} aria-label="Set size" />
      </div>
      ${I.value.mode==="exam"?r`<p class="xs muted" style=${"margin:12px 0 0"}>Examination mode uses the official module composition: 27 R&W questions in 32 minutes, or 22 Math questions in 35 minutes. The server holds the timer.</p>`:null}
      <div class="row" style=${"margin-top:12px"}>
        <${m} variant="primary" icon="play" loading=${Vt.value} onClick=${e}>Start session<//>
        <${m} icon="clock" onClick=${()=>v("/practice/exam")}>Exam center<//>
      </div>
    <//>
    <div class="banner info">${k({name:"info",size:16})} Original SAT-style items authored for this application; they are not official College Board questions. ${a.length} items in the pool.</div>
    ${t.value.loading?x({lines:4}):null}
  </div>`}var vn=()=>r`
  <div class="tabs" role="tablist">
    <button class="tab" role="tab" aria-selected=${String(I.value.mode==="learning")} onClick=${()=>I.value={...I.value,mode:"learning"}}>Learning</button>
    <button class="tab" role="tab" aria-selected=${String(I.value.mode==="exam")} onClick=${()=>I.value={...I.value,mode:"exam"}}>Examination</button>
  </div>`,ne=g({loading:!0,data:null,error:null}),ie=g(0),de=g(""),F=g(null),ze=g(null),Ne=g(!1),Kt=g("sure");function ps({id:t}){if(ne.value.id!==t)ne.value={id:t,loading:!0,data:null,error:null},(async()=>{try{let c=await T("/api/practice/sessions/"+t);if(ne.value={id:t,loading:!1,data:c,error:null},ie.value=Math.min(c.session.currentIndex,(c.questions||[]).length-1),!c.session.finishedAt)ze.value=null}catch(c){ne.value={id:t,loading:!1,data:null,error:c?.message}}})();if(ne.value.loading)return x({lines:6});if(ne.value.error)return C({icon:"warn",title:"Session not found",action:m({children:"Back to practice",onClick:()=>v("/practice")})});let e=ne.value.data.session,a=ne.value.data.questions||[];if(e.finishedAt&&!ze.value)return(async()=>{ze.value=await R("/api/practice/sessions/"+t+"/finish",{})})(),r`<div class="stack">${mt()}<span class="muted small">Loading results…</span></div>`;if(ze.value)return mn(ze.value,()=>v("/practice"));if(!a.length)return C({title:"Empty session",action:m({children:"New session",onClick:()=>v("/practice")})});let s=a[ie.value],n=e.mode==="exam",i=ne.value.data.answered?.length||0,o=(s.choices||[]).map((c,h)=>{let _=F.value&&!n?h===Number(F.value.correctAnswer)?"choice correct":de.value===String(h)?"choice wrong":"choice":"choice";return r`<button class=${_} aria-pressed=${de.value===String(h)}
      onClick=${()=>de.value=String(h)} disabled=${Boolean(F.value)}>
      <b class="num">${String.fromCharCode(65+h)}</b><span>${c}</span>
    </button>`}),l=async()=>{if(!de.value)return A("Select or enter an answer first","err");Ne.value=!0;try{let c=await R("/api/practice/sessions/"+t+"/attempt",{questionId:s.id,selectedAnswer:de.value,mode:e.mode,timeMs:30000,confidence:Kt.value});F.value=c;let h=await T("/api/practice/sessions/"+t);ne.value={id:t,loading:!1,data:h,error:null}}catch{}Ne.value=!1},u=()=>{if(F.value=null,de.value="",ie.value<a.length-1)ie.value=ie.value+1},p=async()=>{Ne.value=!0;try{ze.value=await R("/api/practice/sessions/"+t+"/finish",{})}catch{}Ne.value=!1};return r`<div class="stack" style=${"gap:16px"}>
    <div class="page-head">
      <div><span class="kicker">${n?"Examination":"Learning"} session</span><h1 style=${"font-size:24px"}>Question ${ie.value+1} of ${a.length}</h1></div>
      <${m} icon="x" variant="ghost" onClick=${p} loading=${Ne.value}>End session<//>
    </div>
    <${le} value=${i} max=${a.length} />
    ${n&&e.exam?r`<div class="banner">${k({name:"clock",size:16})} Window closes ${new Date(e.exam.endsAt).toLocaleTimeString()} — the server clock is authoritative.</div>`:null}
    <${y} pad=${!0}>
      ${s.passage?r`<blockquote class="small muted" style=${"border-left:3px solid var(--line);padding-left:12px;margin:0 0 12px"}>${s.passage}</blockquote>`:null}
      <p style=${"font-weight:600"}>${s.stem}</p>
      ${s.questionType==="mcq"?r`<div class="stack" style=${"gap:8px;margin-top:12px"}>${o}</div>`:r`<${J} placeholder="Enter your answer (fractions like 7/2 accepted)" value=${de.value} onInput=${(c)=>de.value=c.target.value} disabled=${Boolean(F.value)} aria-label="Numeric answer" />`}
      ${!n?r`<div class="row" style=${"margin-top:12px"}>
        <${Ce} value=${Kt.value} options=${[{value:"sure",label:"Confident"},{value:"unsure",label:"Unsure"},{value:"guess",label:"Guessed"}]} onChange=${(c)=>Kt.value=c.target.value} aria-label="Confidence" />
      </div>`:null}
      <div class="row" style=${"margin-top:16px"}>
        ${F.value&&!n?r`<${m} variant="primary" icon="chevronRight" onClick=${u}>${ie.value===a.length-1?"See summary":"Next question"}<//>`:r`<${m} variant="primary" icon="check" loading=${Ne.value} disabled=${Boolean(F.value)} onClick=${l}>Submit answer<//>`}
        ${F.value&&!n&&ie.value===a.length-1?r`<${m} onClick=${p}>Finish session<//>`:null}
        ${!n&&s.hints?.length&&!F.value?r`<${m} icon="info" variant="ghost" onClick=${()=>A(s.hints[0])}>Hint<//>`:null}
      </div>
      ${F.value&&!n?r`<div class=${["banner",F.value.correct?"info":""].join(" ")} style=${"margin-top:16px"}>
        ${k({name:F.value.correct?"check":"warn",size:16})}
        <div><b>${F.value.correct?"Correct":"Incorrect — answer: "+F.value.correctAnswer}</b>
        <p class="xs" style=${"margin:4px 0 0"}>${F.value.explanation}</p></div>
      </div>`:null}
    <//>
    <div class="row">${a.map((c,h)=>r`<button class="flag-pill ${h===ie.value?"flagged":""}" aria-label=${"Question "+(h+1)} onClick=${()=>{F.value=null,de.value="",ie.value=h}}>${h+1}</button>`)}</div>
  </div>`}function mn(t,e){let a=t.summary;return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Session complete</span><h1 style=${"font-size:24px"}>${a.correct}/${a.answered} correct${a.accuracy!==null?" · "+a.accuracy+"%":""}</h1></div>
      <div class="actions"><${m} variant="primary" onClick=${e}>Back to practice<//></div></div>
    <div class="grid-4">
      <${S} label="Answered" value=${a.answered} unit=${"/ "+a.questions} />
      <${S} label="Accuracy" value=${a.accuracy===null?"—":a.accuracy} unit="%" />
      <${S} label="Time on task" value=${$e(Math.round(a.totalSeconds/60))} />
      ${a.timing?r`<${S} label="Exam window" value=${a.timing.withinWindow?"within":"late"} />`:null}
    </div>
    ${t.questions?r`<${y}><span class="kicker">Review</span><h3>Per-question results</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>#</th><th>Answered</th><th>Correct</th><th>Right answer</th></tr></thead><tbody>
        ${t.questions.map((s,n)=>r`<tr><td class="num">${n+1}</td><td>${s.answered?s.selectedAnswer:"—"}</td><td>${s.answered?s.correct?"✓":"✗":"—"}</td><td class="mono">${s.answered?String(s.answer):"—"}</td></tr>`)}
      </tbody></table></div><//>`:null}
  </div>`}var Gt=g(!1);function vs(){let t=async(e)=>{Gt.value=!0;try{let a=await R("/api/practice/sessions",{mode:"exam",subject:e});v("/practice/session/"+a.sessionId)}catch{}Gt.value=!1};return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Examination center</span><h1 style=${"font-size:24px"}>Timed module simulator</h1>
      <p class="muted small" style=${"max-width:640px"}>Each module matches the official Digital SAT composition and timing. The server owns the clock: reloads resume with the remaining window, and results appear only after you submit.</p></div></div>
    <div class="grid-2">
      ${pn.map((e)=>r`<${y}>
        <div class="spread"><div><span class="kicker">Digital SAT module</span><h3>${e.label}</h3></div><${f} variant="accent">${e.questions} q · ${e.minutes} min</${f}></div>
        <p class="small muted">Fixed composition drawn from the original item pool, shuffled. No reveals until submit; flag and return inside the runner.</p>
        <${m} variant="primary" icon="play" loading=${Gt.value} onClick=${()=>t(e.id)}>Start ${e.label} module<//>
      <//>`)}
    </div>
    ${j.value?.resume?.openSessions?.some((e)=>e.mode==="exam")?r`<${y}><span class="kicker">Resume</span><h3>An exam window is open</h3>
      <${m} onClick=${()=>v("/practice/session/"+j.value.resume.openSessions.find((e)=>e.mode==="exam").id)}>Continue the running exam<//><//>`:null}
  </div>`}function ms(){let t=W("revision-hub",async(s)=>{s.value={loading:!1,data:await T("/api/revision/queue"),error:null}});if(t.value.loading)return x({lines:6});let e=t.value.data,a=async(s,n)=>{Z();try{await R("/api/revision/"+s,{rating:n}),ee(),A("Topic rated "+n),ae("revision-hub")}catch{te()}};return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Spaced repetition</span><h1 style=${"font-size:24px"}>Revision</h1>
      <p class="muted small" style=${"max-width:640px"}>Due topics and vocabulary in one hub. Ratings use the same three buttons as the calendar; intervals adapt (SM-2-lite).</p></div>
      <div class="actions"><${m} icon="letter" onClick=${()=>v("/revision/vocabulary?due=true")}>Vocabulary deck<//><${m} icon="warn" onClick=${()=>v("/revision/mistakes")}>Mistake library<//></div></div>
    <div class="grid-3">
      <${S} label="Topics due" value=${e.dueTopics.length} icon="refresh" />
      <${S} label="Words due" value=${e.vocabDue} icon="letter" />
      <${S} label="Upcoming topics" value=${e.upcomingTopics.length} icon="calendar" />
    </div>
    <${y}><span class="kicker">Due now</span><h3>Topic rating</h3>
      ${e.dueTopics.length===0?C({icon:"check",title:"Nothing due",body:"Complete lessons and attempts to enroll topics in the queue."}):r`<div class="stack" style=${"margin-top:8px;gap:10px"}>
        ${e.dueTopics.map((s)=>r`<div class="task-row">
          <div style=${"flex:1;min-width:0"}><div class="task-title">${s.title}</div><div class="xs muted">${s.subject} · ${s.domain} · interval ${s.interval_days}d</div></div>
          <div class="row">${f({variant:s.difficulty==="needs-work"?"danger":s.difficulty==="uncertain"?"warning":"",children:s.difficulty})}
            ${["known","unsure","missed"].map((n)=>m({size:"sm",variant:n==="known"?"primary":n==="missed"?"danger":"subtle",children:n==="known"?"Known":n==="unsure"?"Unsure":"Missed",onClick:()=>a(s.topic_id,n)}))}
          </div>
        </div>`)}
      </div>`}
    <//>
  </div>`}var P=g({q:"",day:"",status:"",due:new URLSearchParams(location.search).get("due")||"",page:1,pageSize:25}),je=g(null),hs=()=>`vocab:${P.value.q}:${P.value.day}:${P.value.status}:${P.value.due}:${P.value.page}:${P.value.pageSize}`,qe=()=>ae(hs());function fs(){let t=W(hs(),async(s)=>{let n=new URLSearchParams;if(P.value.q)n.set("q",P.value.q);if(P.value.day)n.set("day",P.value.day);if(P.value.status)n.set("status",P.value.status);if(P.value.due)n.set("due",P.value.due);n.set("page",String(P.value.page)),n.set("pageSize",String(P.value.pageSize)),s.value={loading:!1,data:await T("/api/revision/vocabulary?"+n),error:null}});if(t.value.loading)return x({lines:6});let e=t.value.data,a=async(s,n)=>{Z();try{let i=await R("/api/vocabulary/review",{id:s,rating:n});if(ee(),A("Next review in "+i.srs.intervalDays+"d (ease "+i.srs.ease+")"),je.value)je.value={...je.value,res:i.srs};qe()}catch{te()}};return r`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/revision">Revision</a><span class="sep">/</span><span>Vocabulary</span></nav>
    <div class="page-head"><div><span class="kicker">380-word academic deck</span><h1 style=${"font-size:24px"}>Vocabulary</h1></div>
      <div class="actions">${e.items?.some((s)=>s.next_review&&s.next_review<=new Date().toISOString())?m({variant:"primary",icon:"refresh",children:"Flashcards: due set",onClick:()=>{je.value={list:e.items.filter((s)=>s.next_review&&s.next_review<=new Date().toISOString()),i:0,flipped:!1}}}):null}</div></div>
    <div class="row" style=${"gap:12px;align-items:end;flex-wrap:wrap"}>
      <${ja} value=${P.value.q} onInput=${(s)=>{P.value={...P.value,q:s,page:1},qe()}} placeholder="Search words, definitions, examples… (FTS)" style=${"min-width:260px;flex:1"} />
      <select class="select" style=${"max-width:140px"} value=${P.value.day} onChange=${(s)=>{P.value={...P.value,day:s.target.value,page:1},qe()}} aria-label="Day filter">
        <option value="">Any day</option>${Array.from({length:19},(s,n)=>r`<option value=${String(n+1)}>Day ${n+1}</option>`)}
      </select>
      <select class="select" style=${"max-width:160px"} value=${P.value.status} onChange=${(s)=>{P.value={...P.value,status:s.target.value,page:1},qe()}} aria-label="Status filter">
        <option value="">Any status</option><option value="new">New</option><option value="learned">Learned</option><option value="uncertain">Uncertain</option><option value="missed">Missed</option>
      </select>
      <${m} icon="refresh" variant=${P.value.due?"primary":"ghost"} onClick=${()=>{P.value={...P.value,due:P.value.due?"":"true",page:1},qe()}}>Due only<//>
    </div>
    ${e.fts?r`<span class="xs muted">Search mode: ${e.fts}</span>`:null}
    ${je.value?hn(je,a):r`
    <${Te} columns=${[{key:"word",title:"Word",render:(s)=>r`<b>${s.word}</b>`},{key:"definition",title:"Definition"},{key:"day_num",title:"Day"},{key:"status",title:"Status",render:(s)=>f({variant:Ye[s.status]||"",children:s.status})},{key:"next_review",title:"Next review",render:(s)=>r`<span class="xs muted">${s.next_review?K(s.next_review):"—"}</span>`},{key:"ease",title:"Ease",render:(s)=>r`<span class="num xs">${s.ease??2.5}</span>`}]} rows=${e.items} rowKey="id" empty=${C({title:"No words match",body:"Adjust the search or filters."})} />
    <${Xe} page=${e.page} pages=${e.pages} total=${e.total} onPage=${(s)=>{P.value={...P.value,page:s},qe()}} />`}
  </div>`}function hn(t,e){let a=t.value,s=a.list[a.i];if(!s)return r`<div>${C({icon:"check",title:"Deck done",body:"All due words reviewed.",action:m({children:"Close",onClick:()=>t.value=null})})}</div>`;return r`<div class="stack" style=${"gap:12px"}>
    <div class=${"flashcard "+(a.flipped?"flipped":"")} role="button" tabIndex="0" aria-label="Vocabulary card — press to flip" onClick=${()=>t.value={...a,flipped:!a.flipped}}>
      <div class="word">${s.word}</div>
      <div class="def"><p>${s.definition}</p><p class="xs muted">${s.example}</p></div>
      <span class="xs muted">${a.flipped?"Grade yourself below":"Tap to reveal"}</span>
    </div>
    <div class="row" style=${"justify-content:center;gap:12px"}>
      <${m} variant="danger" icon="x" onClick=${()=>{e(s.id,"missed"),t.value={...a,i:Math.min(a.i+1,a.list.length-1),flipped:!1}}}>Missed<//>
      <${m} icon="warn" onClick=${()=>{e(s.id,"unsure"),t.value={...a,i:Math.min(a.i+1,a.list.length-1),flipped:!1}}}>Unsure<//>
      <${m} variant="primary" icon="check" onClick=${()=>{e(s.id,"known"),t.value={...a,i:Math.min(a.i+1,a.list.length-1),flipped:!1}}}>Known<//>
    </div>
    <div class="row xs muted" style=${"justify-content:center"}>${a.i+1} / ${a.list.length} in the due set</div>
  </div>`}var ue=g({mode:"",page:1,pageSize:25}),Qt=g(null),ys=()=>`mistakes:${ue.value.mode}:${ue.value.page}:${ue.value.pageSize}`,fn=()=>ae(ys());function $s(){let t=W(ys(),async(s)=>{let n=new URLSearchParams;if(ue.value.mode)n.set("mode",ue.value.mode);n.set("page",String(ue.value.page)),n.set("pageSize",String(ue.value.pageSize)),s.value={loading:!1,data:await T("/api/practice/mistakes?"+n),error:null}});if(t.value.loading)return x({lines:6});let e=t.value.data;return r`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/revision">Revision</a><span class="sep">/</span><span>Mistake library</span></nav>
    <div class="page-head"><div><span class="kicker">Wrong or low-confidence</span><h1 style=${"font-size:24px"}>Mistake library</h1></div>
      <div class="actions"><${m} variant="primary" icon="refresh" onClick=${async()=>{let s=(e.items||[]).filter((n)=>n.kind==="attempt").map((n)=>n.questionId);if(!s.length)return A("No question mistakes to re-quiz","err");try{let n=await R("/api/practice/sessions",{mode:"learning",questionIds:s.slice(0,40)});v("/practice/session/"+n.sessionId)}catch{}}}>Re-quiz these<//></div></div>
    ${e.total===0?C({icon:"check",title:"No mistakes recorded yet",body:"Wrong answers, unsure and guessed attempts, plus missed vocabulary will collect here."}):r`
    <${Te} columns=${[{key:"kind",title:"Type",render:(s)=>f({variant:s.kind==="attempt"?"danger":"warning",children:s.kind})},{key:"stem",title:"Item",render:(s)=>s.kind==="attempt"?r`<button class="small" style=${"text-align:left;cursor:pointer;font:inherit;border:0;background:none;color:var(--ink)"} onClick=${()=>Qt.value=s}>${s.stem.slice(0,90)}…</button>`:r`<b>${s.word}</b> — ${s.definition.slice(0,80)}…`},{key:"chosen",title:"Chosen / status",render:(s)=>s.kind==="attempt"?r`<span class="mono xs">${s.selectedAnswer}</span>`:f({children:s.status})},{key:"topic",title:"Topic / mode",render:(s)=>r`<span class="xs muted">${s.kind==="attempt"?s.topicTitle+" · "+s.mode:"vocabulary"}</span>`},{key:"created",title:"When",render:(s)=>r`<span class="xs muted">${s.createdAt?K(s.createdAt):"—"}</span>`}]} rows=${e.items} rowKey=${(s)=>s.kind==="attempt"?"a"+s.attemptId:"v"+s.wordId} />
    <${Xe} page=${e.page} pages=${e.pages} total=${e.total} onPage=${(s)=>{ue.value={...ue.value,page:s},fn()}} />`}
    ${Qt.value?yn(Qt):null}
  </div>`}function yn(t){let e=t.value,a=e.answerIndex!==void 0?e.answerIndex:"?";return r`<div class="drawer-scrim" onClick=${()=>t.value=null} role="presentation"></div>
  <aside class="drawer" role="dialog" aria-label="Question review">
    <div class="drawer-head"><h3>Question review</h3><button class="icon-btn" aria-label="Close" onClick=${()=>t.value=null}>${k({name:"x",size:16})}</button></div>
    <div class="drawer-body stack">
      <p class="small">${e.stem}</p>
      ${e.choices?.length?r`<div class="stack" style=${"gap:6px"}>${e.choices.map((s,n)=>r`<div class=${["choice",n===Number(a)?"correct":"",String(n)===e.selectedAnswer?"wrong":""].join(" ")} style=${"cursor:default"}><b class="num">${String.fromCharCode(65+n)}</b><span>${s}</span></div>`)}</div>`:r`<p><b>Correct answer:</b> <span class="mono">${a}</span> — you wrote <span class="mono">${e.selectedAnswer}</span></p>`}
      ${e.explanation?r`<div class="banner info">${k({name:"info",size:16})}${e.explanation}</div>`:null}
      <${m} icon="brain" onClick=${()=>v("/practice?topic="+e.topicId)}>Practice this topic<//>
    </div>
  </aside>`}var gs=(t,e)=>t===null||t===void 0?e:t,_s=[["listening","Listening"],["academic-reading","Academic Reading"],["writing-task-1","Writing Task 1"],["writing-task-2","Writing Task 2"],["speaking","Speaking"]];function ks(){let t=W("ielts-overview",async(a)=>{a.value={loading:!1,data:await T("/api/ielts/overview")}});if(t.value.loading)return x({lines:6});let e=t.value.data;return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">IELTS Academic Workspace</span><h1 style=${"font-size:24px"}>IELTS position</h1></div>
      <div class="actions"><${m} icon="pen" onClick=${()=>v("/ielts/assessments")}>Assessments<//><${m} icon="layers" onClick=${()=>v("/ielts/progress")}>Progress<//></div></div>
    <div class="banner">${k({name:"info",size:16})} ${e.boundary}</div>
    <div class="grid-3">
      ${e.modules.map((a)=>r`<button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:8px"}
        onClick=${()=>v("/ielts/"+a.module)}>
        <div class="spread"><b>${_s.find((s)=>s[0]===a.module)?.[1]||a.module}</b>${a.latestBand!==null&&a.latestBand!==void 0?f({variant:"accent",children:"band "+a.latestBand}):f({children:"no band yet"})}</div>
        <div class="xs muted">${a.assessmentsLogged} assessments logged${a.bandsTotal?" · "+a.bandsTotal+" bands":""}</div>
        ${k({name:"chevronRight",size:16})}
      </button>`)}
    </div>
    <${y}><span class="kicker">Fixed mission timeline</span><h3>IELTS missions inside the 19-day plan</h3>
      <div class="stack" style=${"margin-top:8px;gap:6px"}>
        ${e.missions.map((a)=>r`<div class="task-row ${a.completed?"done":""}">
          <input type="checkbox" class="task-check" checked=${a.completed} disabled aria-label=${a.title} />
          <div style=${"flex:1"}><div class="task-title" onClick=${()=>v("/ielts/mission/day-"+String(a.day).padStart(2,"0"))}>${a.title}</div><div class="xs muted">Day ${a.day} · ${a.minutes} min</div></div>
        </div>`)}
      </div>
    <//>
  </div>`}function bs({module:t}){let e=_s.find((o)=>o[0]===t)?.[1];if(!e)return C({title:"Module not found",action:m({children:"Back to IELTS",onClick:()=>v("/ielts")})});let a=W("ielts-statics",async(o)=>{o.value={loading:!1,data:await T("/api/ielts/statics")}});if(a.value.loading)return x({lines:6});let s=a.value.data,n=(s.lessons||[]).find((o)=>o.module===t),i=(s.actions||[]).filter((o)=>o.module===t);return r`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/ielts">IELTS</a><span class="sep">/</span><span>${e}</span></nav>
    <div class="page-head"><div><span class="kicker">IELTS module</span><h1 style=${"font-size:24px"}>${e}</h1></div>
      <${m} icon="pen" onClick=${()=>v("/ielts/assessments")}>Log an assessment<//></div>
    ${n?r`<${y}><span class="kicker">Lesson</span><h3>${n.title}</h3>
      <div class="lesson-body stack" style=${"margin-top:8px"}>${(n.pages||[]).map((o,l)=>r`<section key=${l}><h4>${o.heading}</h4><p class="small">${o.body}</p></section>`)}</div>
    <//>`:null}
    <${y}><span class="kicker">Pillar actions</span><h3>Practice actions for this module</h3>
      <div class="stack" style=${"margin-top:8px;gap:6px"}>${i.map((o)=>r`<div class="task-row"><div style=${"flex:1"}><div class="task-title small">${o.title}</div><div class="xs muted">${gs(o.minutes,20)} min · ${o.kind||"practice"}</div></div></div>`)}</div>
    <//>
  </div>`}function xs({day:t}){let e=W("ielts-overview",async(s)=>{s.value={loading:!1,data:await T("/api/ielts/overview")}});if(e.value.loading)return x({lines:4});let a=(e.value.data?.missions||[]).filter((s)=>String(s.day)===t);if(!a.length)return C({title:"No mission on this day",action:m({children:"Back to IELTS",onClick:()=>v("/ielts")})});return r`<div class="stack">
    <nav class="crumbs"><a href="/ielts">IELTS</a><span class="sep">/</span><span>Day ${t}</span></nav>
    <div class="page-head"><div><span class="kicker">Fixed mission</span><h1 style=${"font-size:24px"}>Day ${t} IELTS mission</h1></div></div>
    ${a.map((s)=>r`<${y}><div class="spread"><h3>${s.title}</h3>${s.completed?f({variant:"success",children:"completed"}):f({children:"open"})}</div>
      <p class="small">${s.description}</p>
      <div class="row xs muted" style=${"gap:12px"}><span>${s.minutes} min</span><span>${(s.actionIds||[]).length} actions</span></div>
      <${m} size="sm" icon="pen" style=${"margin-top:8px"} onClick=${()=>v("/ielts/assessments")}>Record the outcome<//>
    <//>`)}
  </div>`}var Oe=g(null);function ws(){let t=W("ielts-assessments",async(n)=>{n.value={loading:!1,data:await T("/api/ielts/assessments")}}),e=()=>ae("ielts-assessments");if(t.value.loading)return x({lines:6});let a=t.value.data?.assessments||[],s=async(n)=>{if(!confirm("Delete this assessment record? This cannot be undone."))return;await Ua("/api/ielts/assessments/"+n),A("Assessment deleted"),e()};return r`<div class="stack" style=${"gap:16px"}>
    <div class="page-head"><div><span class="kicker">Score tracker · manual entry</span><h1 style=${"font-size:24px"}>IELTS assessments</h1>
      <p class="muted small" style=${"max-width:640px"}>Bands are entered by hand from a teacher or a scored practice test — Rainforce never auto-scores essays or speech. Full mocks carry five component bands.</p></div>
      <div class="actions"><${m} variant="primary" icon="plus" onClick=${()=>Oe.value={date:"",type:"listening",scores:[]}}>New assessment<//></div></div>
    ${a.length===0?C({icon:"pen",title:"No assessments yet",body:"Log your first scored practice to start the band history.",action:m({variant:"primary",children:"Add assessment",onClick:()=>Oe.value={date:"",type:"listening",scores:[]}})}):r`
    <${Te} columns=${[{key:"assessmentDate",title:"Date",render:(n)=>K(n.assessmentDate)},{key:"type",title:"Type",render:(n)=>f({children:n.type})},{key:"title",title:"Title / provider",render:(n)=>r`<span class="small">${n.title||"—"}<span class="xs muted"> · ${n.provider||""}</span></span>`},{key:"bands",title:"Bands (0–9)",render:(n)=>r`<span class="num">${(n.scores||[]).map((i)=>i.component.split("-")[0]+" "+i.band).join(" · ")||"planned"}</span>`},{key:"completionState",title:"State",render:(n)=>f({variant:n.completionState==="completed"?"success":n.completionState==="planned"?"":"accent",children:n.completionState})},{key:"actions",title:"",render:(n)=>r`<div class="row"><button class="icon-btn" aria-label="Edit" onClick=${()=>Oe.value=n}>${k({name:"edit",size:14})}</button><button class="icon-btn" aria-label="Delete" onClick=${()=>s(n.id)}>${k({name:"trash",size:14})}</button></div>`}]} rows=${a} rowKey="id" />`}
    ${Oe.value?$n(Oe,()=>{Oe.value=null,e()}):null}
  </div>`}var Be=g(null);function $n(t,e){let a=t.value,s=!a.id;if(Be.value===null||Be.value._id!==(a.id||"new"))Be.value={...a,band:a.scores?.[0]?.band??null,_id:a.id||"new"};let n=Be,i=async()=>{let o={assessmentDate:n.value.date||a.assessmentDate,type:a.type||n.value.type,completionState:a.completionState||"completed",title:a.title,provider:a.provider,scores:n.value.band!==null&&n.value.band!==""?[{component:a.type==="full-mock"?"listening":a.type,band:Number(n.value.band)}]:[]};try{if(s)await R("/api/ielts/assessments",o);else await Wa("/api/ielts/assessments/"+a.id,o);Be.value=null,A(s?"Assessment recorded":"Assessment updated"),e()}catch{}};return ht({open:!0,title:s?"New IELTS assessment":"Edit: "+(a.title||a.type),onClose:()=>{t.value=null,Be.value=null},children:r`<div>
      <${ce} label="Assessment date"><${J} type="date" value=${n.value.date||a.assessmentDate||""} onInput=${(o)=>n.value={...n.value,date:o.target.value}} /><//>
      <${ce} label="Band (0–9, half steps)" help="Entered manually from your scored practice or teacher feedback."><${J} type="number" step="0.5" min="0" max="9" value=${gs(n.value.band,"")} onInput=${(o)=>n.value={...n.value,band:o.target.value}} /><//>
      <p class="xs muted">Type: ${a.type} · provider: ${a.provider||"—"}</p>
    </div>`,footer:[m({variant:"ghost",children:"Cancel",onClick:()=>t.value=null}),m({variant:"primary",children:s?"Record":"Save",onClick:i})]})}function Ss(){let t=W("ielts-progress",async(a)=>{a.value={loading:!1,data:await T("/api/ielts/progress")}});if(t.value.loading)return x({lines:6});let e=t.value.data;return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">IELTS only</span><h1 style=${"font-size:24px"}>Band history</h1></div>
      <${f} variant="accent">IELTS 0–9 half bands</${f}></div>
    ${e.n===0?C({icon:"chart",title:"No assessments yet",body:"Band trends appear after your first logged assessment."}):r`<div class="grid-2">
      ${Object.entries(e.series).filter(([,a])=>a.length).map(([a,s])=>r`<${y}>
        <span class="kicker">${a}</span><h3>Band over time</h3>
        ${ft({series:[s.map((n)=>n.band)],labels:s.map((n)=>n.date.slice(5))})}
        <div class="xs muted">Latest: <b class="num">${s[s.length-1].band}</b> over ${s.length} assessments</div>
      <//>`)}
    </div>`}
  </div>`}var Jt=(t,e)=>t===null||t===void 0?e:t;function Cs(){let t=W("analytics-main",async(l)=>{let[u,p,c,h,_]=await Promise.all([T("/api/analytics/summary"),T("/api/analytics/trend"),T("/api/analytics/domains"),T("/api/analytics/weakness"),T("/api/analytics/pace")]);l.value={loading:!1,data:{summary:u,trend:p,domains:c,weakness:h,pace:_}}});if(t.value.loading)return x({lines:8});let{summary:e,trend:a,domains:s,weakness:n,pace:i}=t.value.data,o=e.attempts.total>0;return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Measured, honestly</span><h1 style=${"font-size:24px"}>Analytics</h1></div>
      <div class="actions"><${m} icon="clock" onClick=${()=>v("/analytics/mocks")}>Mocks & bands<//><${m} icon="list" onClick=${()=>v("/analytics/history")}>Attempt history<//></div></div>
    ${!o?r`<div class="banner info">${k({name:"info",size:16})} Accuracy and pace charts appear after your first 10 attempts — small samples mislead.</div>`:null}
    <div class="grid-4">
      <${S} label="Accuracy" value=${e.attempts.accuracy} unit="%" icon="target" delta=${"n = "+e.attempts.n} empty=${e.attempts.n===0} />
      <${S} label="Learning pace" value=${e.pace.learning.secondsPerQuestion} unit="s/q" icon="clock" delta=${"n = "+e.pace.learning.n} empty=${!e.pace.learning.n} />
      <${S} label="Active days" value=${e.streakDays} icon="calendar" />
      <${S} label="Coverage" value=${e.coverage.topicsPractised} unit=${"/ "+e.coverage.topicsTotal+" topics"} icon="layers" />
    </div>
    <div class="grid-2">
      <${y}><span class="kicker">Trend</span><h3>Accuracy over time</h3>
        ${a.series.length===0?C({icon:"chart",title:"No attempts yet"}):ft({series:[a.series.map((l)=>l.rolling7??l.accuracy??0)],labels:a.series.map((l)=>l.date.slice(5)),yMax:100})}
        <div class="xs muted">7-day rolling accuracy; each point carries its n.</div>
      <//>
      <${y}><span class="kicker">Domains</span><h3>Accuracy by area</h3>
        ${Bt({values:s.domains.map((l)=>l.accuracy??0),labels:s.domains.map((l)=>l.domain.split(" ").map((u)=>u.slice(0,6)).join(" ")),color:2})}
        <div class="xs muted">${s.domains.map((l)=>l.subject+" · "+l.domain+": "+(l.accuracy===null?"—":l.accuracy+"%")+" (n="+l.attempts+")").join(" · ")}</div>
      <//>
    </div>
    <div class="grid-2">
      <${y}><span class="kicker">Weakness ranking</span><h3>Where to spend time</h3>
        ${n.weakness.length===0?C({title:"Nothing ranked yet",body:n.note}):r`<div class="stack" style=${"margin-top:8px;gap:6px"}>${n.weakness.slice(0,8).map((l)=>r`<div class="spread"><span class="small">${l.title}</span><span class="xs muted">${l.accuracy}% (n=${l.attempts}) · score ${l.score}</span></div>`)}</div>`}
        <div class="xs muted">${n.note}</div>
      <//>
      <${y}><span class="kicker">Pace</span><h3>Seconds per question</h3>
        ${Bt({values:[i.distribution.under15,i.distribution.from15to30,i.distribution.from30to45,i.distribution.from45to60,i.distribution.over60],labels:["<15s","15–30","30–45","45–60",">60s"],color:3})}
        <div class="xs muted">n = ${i.n} timed attempts.</div>
      <//>
    </div>
  </div>`}function Ts(){let t=W("analytics-mocks",async(s)=>{let[n,i]=await Promise.all([T("/api/analytics/mocks"),T("/api/ielts/progress")]);s.value={loading:!1,data:{mocks:n,ielts:i}}});if(t.value.loading)return x({lines:6});let e=t.value.data.mocks.mocks,a=t.value.data.ielts;return r`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/analytics">Analytics</a><span class="sep">/</span><span>Mocks & assessments</span></nav>
    <div class="page-head"><div><span class="kicker">Official checkpoints</span><h1 style=${"font-size:24px"}>Mock results</h1></div></div>
    <${y}><div class="spread"><div><span class="kicker">SAT scale</span><h3>Bluebook practice tests</h3></div><${f} variant="accent">Sections 200–800</${f}></div>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Test</th><th>Planned day</th><th>R&W</th><th>Math</th><th>Total</th><th>Submitted</th></tr></thead><tbody>
        ${e.map((s)=>r`<tr><td>${s.id===1?"Bluebook 1":"Bluebook 2"}</td><td>Day ${s.planned_day} (${K(s.test_date)})</td>
          <td class="num">${Jt(s.rw_score,"—")}</td><td class="num">${Jt(s.math_score,"—")}</td><td class="num">${Jt(s.total_score,"—")}</td><td class="xs">${s.submitted_at?K(s.submitted_at):"—"}</td></tr>`)}
      </tbody></table></div>
    <//>
    <${y}><div class="spread"><div><span class="kicker">IELTS scale</span><h3>Assessment bands</h3></div><${f} variant="accent">0–9 half bands</${f}></div>
      ${a.n===0?C({title:"No IELTS assessments yet",action:m({children:"Open assessments",onClick:()=>v("/ielts/assessments")})}):r`<div class="stack" style=${"margin-top:8px;gap:8px"}>
        ${Object.entries(a.series).filter(([,s])=>s.length).map(([s,n])=>r`<div class="spread"><span class="small">${s}</span><span class="num"><b>${n[n.length-1].band}</b> <span class="xs muted">· ${n.length} assessments</span></span></div>`)}
        <${m} size="sm" onClick=${()=>v("/ielts/progress")}>Open band history<//>
      </div>`}
    <//>
  </div>`}var U=g({topic:"",mode:"",outcome:"",page:1,pageSize:25});function Ms(){let t=()=>`history:${U.value.mode}:${U.value.outcome}:${U.value.page}:${U.value.pageSize}`,e=W(t(),async(i)=>{let o=new URLSearchParams;if(U.value.mode)o.set("mode",U.value.mode);if(U.value.outcome)o.set("outcome",U.value.outcome);o.set("page",String(U.value.page)),o.set("pageSize",String(U.value.pageSize)),i.value={loading:!1,data:await T("/api/analytics/history?"+o)}}),a=()=>ae(t());if(e.value.loading)return x({lines:6});let s=e.value.data;return r`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/analytics">Analytics</a><span class="sep">/</span><span>Attempt history</span></nav>
    <div class="page-head"><div><span class="kicker">Append-only log</span><h1 style=${"font-size:24px"}>Attempt history</h1></div>
      <div class="actions"><${m} icon="download" onClick=${()=>{let i=[["id","date","question","topic","mode","selected","correct","seconds","confidence"]].concat(s.items.map((o)=>[o.id,o.createdAt,o.stem.replace(/"/g,"'").slice(0,80),o.topicTitle,o.mode,o.selectedAnswer,o.correct?1:0,o.seconds,o.confidence||""]));$t("rainforce-attempt-history.csv",i.map((o)=>o.map((l)=>`"${l}"`).join(",")).join(`
`),"text/csv"),A("CSV downloaded")}}>Export CSV (page)<//></div></div>
    <div class="row" style=${"gap:12px"}>
      <${Ce} options=${[{value:"",label:"Any mode"},{value:"learning",label:"Learning"},{value:"exam",label:"Exam"}]} value=${U.value.mode}
        onChange=${(i)=>{U.value={...U.value,mode:i.target.value,page:1},a()}} aria-label="Mode filter" />
      <${Ce} options=${[{value:"",label:"Any outcome"},{value:"correct",label:"Correct"},{value:"wrong",label:"Wrong"}]} value=${U.value.outcome}
        onChange=${(i)=>{U.value={...U.value,outcome:i.target.value,page:1},a()}} aria-label="Outcome filter" />
    </div>
    ${s.total===0?C({title:"No attempts match"}):r`
    <${Te} columns=${[{key:"createdAt",title:"Date",render:(i)=>K(i.createdAt)},{key:"stem",title:"Question",render:(i)=>r`<span class="small">${i.stem.slice(0,70)}…</span>`},{key:"topicTitle",title:"Topic"},{key:"mode",title:"Mode",render:(i)=>f({children:i.mode})},{key:"correct",title:"Result",render:(i)=>f({variant:i.correct?"success":"danger",children:i.correct?"correct":"wrong"})},{key:"confidence",title:"Confidence"},{key:"seconds",title:"Time",render:(i)=>r`<span class="num xs">${i.seconds}s</span>`}]} rows=${s.items} rowKey="id" />
    <${Xe} page=${s.page} pages=${s.pages} total=${s.total} onPage=${(i)=>{U.value={...U.value,page:i},a()}} />`}
  </div>`}var pe=g(null),Yt=g(!1);function Ps(){let t=async()=>{let i=await(await fetch("/api/export")).text();$t("rainforce-study-backup.json",i),A("Backup v4 downloaded")},e=async(n)=>{let i=n.target.files?.[0];if(!i)return;try{let o=JSON.parse(await i.text()),l=Object.keys(o.tables||{});pe.value={version:o.schemaVersion,tables:l,counts:l.map((u)=>`${u}: ${o.tables[u].length}`),parsed:o}}catch{A("Not a valid Rainforce backup","err")}n.target.value=""},a=async()=>{if(!confirm("Importing replaces current progress with the backup's snapshot. Continue?"))return;Yt.value=!0;try{let n=await R("/api/import",pe.value.parsed);A(n.message||"Backup restored"),pe.value=null,await ye()}catch{}Yt.value=!1},s=async()=>{let n=prompt("Type RESET STUDY PROGRESS to erase all study records:");if(n!=="RESET STUDY PROGRESS")return;await R("/api/reset",{confirm:n}),A("Study progress reset"),await ye()};return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Data</span><h1 style=${"font-size:24px"}>Import, export, inspect</h1>
      <p class="muted small" style=${"max-width:640px"}>The only place study data is moved or erased. Imports replace progress with the backup's snapshot; the reset is the single destructive action and stays behind a typed confirmation.</p></div></div>
    <div class="grid-3">
      <${y}><span class="kicker">Backup</span><h3>Export (format v4)</h3>
        <p class="small muted">Full superset: SAT + IELTS records, sessions, SRS state, campaign.</p>
        <${m} variant="primary" icon="download" onClick=${t}>Download backup<//>
      <//>
      <${y}><span class="kicker">Restore</span><h3>Import (v1/v2/v3/v4)</h3>
        <p class="small muted">A preview summary appears before anything changes.</p>
        <label class="btn btn-subtle" style=${"cursor:pointer"}>${k({name:"upload",size:16})} Choose backup file<input type="file" accept=".json,application/json" style=${"display:none"} onChange=${e} /></label>
      <//>
      <${y}><span class="kicker">Inspection</span><h3>Integrity & counts</h3>
        <p class="small muted">Table counts, integrity check, schema and pack versions.</p>
        <${m} icon="database" onClick=${()=>v("/data/inspect")}>Open inspector<//>
      <//>
    </div>
    <div class="danger-zone">
      <span class="kicker" style=${"color:var(--danger)"}>Danger zone</span>
      <h3 style=${"margin-top:4px"}>Reset study progress</h3>
      <p class="small">Erases attempts, reviews, assessments, and task completion. Content stays. Requires the typed confirmation.</p>
      <${m} variant="danger" icon="trash" onClick=${s}>Reset study progress<//>
    </div>
    ${pe.value?ht({open:!0,title:"Import preview",onClose:()=>pe.value=null,children:r`<div class="stack">
        <p class="small">Backup format v${pe.value.version} · ${pe.value.tables.length} tables</p>
        <ul class="small muted" style=${"max-height:220px;overflow:auto"}>${pe.value.counts.map((n)=>r`<li>${n}</li>`)}</ul>
        <p class="xs muted">This replaces current progress with the snapshot above.</p>
      </div>`,footer:[m({variant:"ghost",children:"Cancel",onClick:()=>pe.value=null}),m({variant:"primary",loading:Yt.value,children:"Import backup",onClick:a})]}):null}
  </div>`}function As(){let t=W("data-inspect",async(a)=>{a.value={loading:!1,data:await T("/api/data/inspect")}});if(t.value.loading)return x({lines:6});let e=t.value.data;return r`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/data">Data</a><span class="sep">/</span><span>Inspect</span></nav>
    <div class="page-head"><div><span class="kicker">Integrity</span><h1 style=${"font-size:24px"}>Database inspection</h1></div>
      <${f} variant=${e.integrity==="ok"?"success":"danger"}>integrity_check: ${e.integrity}<//></div>
    <div class="grid-4">
      <${S} label="Schema version" value=${e.schemaVersion} icon="database" />
      <${S} label="DB size" value=${(e.dbSizeBytes/1024).toFixed(1)} unit="KB" icon="database" />
      <${S} label="Vocabulary search" value=${e.ftsMode} icon="search" />
      <${S} label="Content packs" value=${Object.keys(e.packs).length} icon="layers" delta=${Object.entries(e.packs).map(([a,s])=>`${a} v${s}`).join(" · ")} />
    </div>
    <${y}><span class="kicker">Record counts</span><h3>Every table</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Table</th><th>Rows</th></tr></thead>
        <tbody>${Object.entries(e.counts).map(([a,s])=>r`<tr><td>${a}</td><td class="num">${s}</td></tr>`)}</tbody></table></div>
    <//>
  </div>`}var bt=g(""),xt=g("");function Ds(){let t=W("resources",async(n)=>{n.value={loading:!1,data:await T("/api/resources")}});if(t.value.loading)return x({lines:5});let e=(t.value.data?.resources||[]).filter((n)=>(!bt.value||(n.name+n.supports).toLowerCase().includes(bt.value.toLowerCase()))&&(!xt.value||n.kind===xt.value)),a=[...new Set((t.value.data?.resources||[]).map((n)=>n.kind))],s={};for(let n of e)(s[n.kind]||=[]).push(n);return r`<div class="stack" style=${"gap:16px"}>
    <div class="page-head"><div><span class="kicker">Curated</span><h1 style=${"font-size:24px"}>Resources</h1>
      <p class="muted small" style=${"max-width:640px"}>Official, partner, and tool links with their context. External links open in a new tab; Rainforce stays local.</p></div></div>
    <div class="row" style=${"gap:12px"}>
      <input class="input" style=${"max-width:320px"} placeholder="Search resources…" value=${bt.value} onInput=${(n)=>bt.value=n.target.value} aria-label="Search resources" />
      <select class="select" style=${"max-width:200px"} value=${xt.value} onChange=${(n)=>xt.value=n.target.value} aria-label="Kind filter">
        <option value="">All kinds</option>${a.map((n)=>r`<option value=${n}>${n}</option>`)}
      </select>
    </div>
    ${Object.entries(s).map(([n,i])=>r`<section key=${n}>
      <div class="section-head"><h2>${n}</h2><span class="xs muted">${i.length} links</span></div>
      <div class="grid-2">${i.map((o)=>r`<a class="card card-pad" href=${o.url} target="_blank" rel="noopener noreferrer" style=${"text-decoration:none;color:inherit;display:block"}>
        <div class="spread"><b class="small">${o.name}</b>${o.recommended==="yes"?f({variant:"success",children:"recommended"}):null}</div>
        <p class="xs muted" style=${"margin:6px 0 0"}>${o.supports}</p>
        <div class="row xs muted" style=${"gap:10px"}><span>${o.access}</span><span>${o.kind}</span></div>
      </a>`)}</div>
    </section>`)}
    ${e.length===0?C({title:"No resources match"}):null}
  </div>`}var wt=g(null);function Es(){if(wt.value===null||wt.value._b!==j.value)wt.value={...j.value?.settings,_b:j.value};let t=wt,e=async()=>{Z();try{await R("/api/settings",{method:"PATCH"})}catch{}let n=await fetch("/api/settings",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({deadline:t.value.deadline,dailyTargetHours:Number(t.value.daily_target_hours),targetTotal:Number(t.value.target_total),targetRW:Number(t.value.target_rw),targetMath:Number(t.value.target_math)})});if(n.ok)ee(),A("Settings saved"),await ye();else{te();let i=await n.json();A(i.error||"Invalid settings","err")}},a=j.value,s=Number(t.value?.target_rw||0)+Number(t.value?.target_math||0)===Number(t.value?.target_total||0);return r`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">System</span><h1 style=${"font-size:24px"}>Settings</h1></div></div>
    <${y}><span class="kicker">Campaign targets</span><h3>SAT totals (200–800 per section)</h3>
      <div class="grid-3" style=${"margin-top:10px"}>
        <${ce} label="Deadline"><${J} type="date" value=${t.value?.deadline} onInput=${(n)=>t.value={...t.value,deadline:n.target.value}} /><//>
        <${ce} label="Daily target hours (1–16)"><${J} type="number" min="1" max="16" step="0.5" value=${t.value?.daily_target_hours} onInput=${(n)=>t.value={...t.value,daily_target_hours:n.target.value}} /><//>
        <${ce} label="Total target (400–1600)"><${J} type="number" value=${t.value?.target_total} onInput=${(n)=>t.value={...t.value,target_total:n.target.value}} /><//>
        <${ce} label="R&W target (200–800)" error=${s?void 0:"Section targets must add up to the total."}><${J} type="number" value=${t.value?.target_rw} onInput=${(n)=>t.value={...t.value,target_rw:n.target.value}} /><//>
        <${ce} label="Math target (200–800)"><${J} type="number" value=${t.value?.target_math} onInput=${(n)=>t.value={...t.value,target_math:n.target.value}} /><//>
      </div>
      <${m} variant="primary" icon="check" disabled=${!s} onClick=${e}>Save targets<//>
    <//>
    <${y}><span class="kicker">Campaign calendar</span><h3>Start date</h3>
      <p class="small muted">Day 1 of the 19-day arc. Changing it shifts the current-day mapping; study records are untouched.</p>
      <${gn} />
    <//>
    <${y}><span class="kicker">Appearance</span><h3>Theme</h3>
      <div class="row" style=${"margin-top:10px"}>${["system","light","dark"].map((n)=>m({variant:a?.settings?.theme===n?"primary":"ghost",children:n,onClick:()=>gt(n)}))}</div>
    <//>
    <${y}><span class="kicker">About</span><h3>Rainforce ${a?.app?.version||"2.1.0"}</h3>
      <div class="stack xs muted" style=${"gap:4px;margin-top:8px"}>
        <div>Local-first: binds 127.0.0.1 only; no cloud, no telemetry.</div>
        <div>Database: ${a?a.settings?"rainforce.sqlite (schema v5)":"":""}</div>
        <div>Honest boundaries: original SAT-style items (not College Board); IELTS bands are manually assessed.</div>
      </div>
    <//>
  </div>`}function gn(){let t=g(j.value?.campaignStart||"2026-12-07"),e=async()=>{if(Z(),(await fetch("/api/settings",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({startDate:t.value})})).ok)ee(),A("Campaign start updated"),await ye();else te(),A("Invalid date","err")};return r`<div class="row" style=${"margin-top:10px"}>
    <${J} type="date" value=${t.value} onInput=${(a)=>t.value=a.target.value} aria-label="Campaign start date" />
    <${m} icon="check" onClick=${e}>Update<//>
  </div>`}D("/plan","Plan",()=>as(),"The 19-day campaign spine");D("/plan/day/:n","Plan · Day",({n:t})=>ss({n:t}),"Day detail");D("/","Overview",()=>ts(),"What do I do now");D("/sat/overview","SAT Workspace",()=>os(),"Digital SAT position");D("/sat/math","SAT · Math",()=>Ht({subject:"math"}),"Math topics");D("/sat/reading-writing","SAT · Reading & Writing",()=>Ht({subject:"rw"}),"R&W topics");D("/sat/desmos","SAT · Desmos mini-course",()=>ls(),"Calculator skills");D("/sat/desmos/:id","SAT · Desmos lesson",({id:t})=>cs({id:t}),"Lesson");D("/sat/progress","SAT Progress",()=>ds(),"SAT-only mastery map");D("/sat/topic/:topicId/:page","SAT · Topic lesson",({topicId:t,page:e})=>rs({topicId:t,page:e}),"Lesson + on-page completion");D("/ielts/assessments","IELTS · Assessments",()=>ws(),"Band tracker");D("/ielts/progress","IELTS Progress",()=>Ss(),"Band history");D("/ielts/mission/:day","IELTS · Mission",({day:t})=>xs({day:t}),"Fixed mission");D("/ielts","IELTS Workspace",()=>ks(),"IELTS Academic position");D("/ielts/:module","IELTS · Module",({module:t})=>bs({module:t}),"Module lessons");D("/practice/exam","Examination Center",()=>vs(),"Timed module simulator");D("/practice/session/:id","Practice · Session",({id:t})=>ps({id:t}),"Resumable session");D("/practice","Practice",()=>us(),"Question sets");D("/revision/vocabulary","Revision · Vocabulary",()=>fs(),"380-word deck");D("/revision/mistakes","Revision · Mistakes",()=>$s(),"Mistake library");D("/revision","Revision",()=>ms(),"Spaced repetition hub");D("/analytics/mocks","Analytics · Mocks",()=>Ts(),"Checkpoints & bands");D("/analytics/history","Analytics · History",()=>Ms(),"Attempt log");D("/analytics","Analytics",()=>Cs(),"Performance, honestly");D("/resources","Resources",()=>Ds(),"Curated links");D("/data/inspect","Data · Inspect",()=>As(),"Integrity & counts");D("/data","Data",()=>Ps(),"Import/export/inspect");D("/settings","Settings",()=>Es(),"Campaign & appearance");var Xt=g(null);X(()=>{let t=Ga(G.value);if(!t){Xt.value={title:"Rainforce",sub:"Page not found",content:_n()};return}if("redirect"in t){let s=t.redirect;queueMicrotask(()=>v(s,!0));return}let{def:e,params:a}=t;Xt.value={title:e.title,sub:e.sub,content:e.render(a)},document.title=`${e.title} · Rainforce`});window.addEventListener("rf-refresh",()=>{ye()});function _n(){return r`<div class="empty"><b>404</b><p class="small muted">The link may be from an older release; the navigation has moved.</p><button class="btn btn-primary" onClick=${()=>v("/")}>Go to Overview</button></div>`}var kn=()=>Ee.value?r`<${Ya} page=${Xt.value} />`:r`<div style=${"display:grid;place-items:center;min-height:100vh"}><div class="brand"><div class="brand-mark">R</div><b>Rainforce</b></div></div>`;Qa();Xa();if("serviceWorker"in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});ye().then(()=>{G.value=location.pathname});ot(r`<${kn} />`,document.getElementById("app"));

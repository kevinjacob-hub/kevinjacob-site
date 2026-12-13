// Small polyfills so older TV browsers (older Chromium / WebKit) can run the site's scripts. ES5 on purpose.
(function(){
if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};
if(!Object.fromEntries)Object.fromEntries=function(it){var o={};for(var e of it)o[e[0]]=e[1];return o};
if(!Object.entries)Object.entries=function(o){return Object.keys(o).map(function(k){return[k,o[k]]})};
if(!Object.values)Object.values=function(o){return Object.keys(o).map(function(k){return o[k]})};
if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return d<1?this.slice():this.reduce(function(a,x){return a.concat(Array.isArray(x)?x.flat(d-1):x)},[])};
if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f,t){return this.map(f,t).flat()};
if(!Array.prototype.at)Array.prototype.at=function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this[i]};
if(!String.prototype.at)String.prototype.at=function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this.charAt(i)};
if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return a instanceof RegExp?this.replace(a,b):this.split(a).join(b)};
if(!String.prototype.padEnd)String.prototype.padEnd=function(n,s){s=s===undefined?' ':String(s);var t=String(this);while(t.length<n)t+=s;return t.slice(0,Math.max(n,t.length))};
if(!String.prototype.padStart)String.prototype.padStart=function(n,s){s=s===undefined?' ':String(s);var t=String(this),p='';while(p.length+t.length<n)p+=s;return p.slice(0,Math.max(0,n-t.length))+t};
if(typeof globalThis==='undefined')window.globalThis=window;
if(!window.requestAnimationFrame)window.requestAnimationFrame=function(f){return setTimeout(f,16)};
if(window.MediaQueryList&&!MediaQueryList.prototype.addEventListener)MediaQueryList.prototype.addEventListener=function(t,f){this.addListener(f)};
if(!Element.prototype.closest)Element.prototype.closest=function(s){var n=this;while(n&&n.nodeType===1){if((n.matches||n.msMatchesSelector||n.webkitMatchesSelector).call(n,s))return n;n=n.parentElement}return null};
['append','prepend','after','before'].forEach(function(m){if(Element.prototype[m])return;Element.prototype[m]=function(){var a=[].slice.call(arguments).map(function(x){return typeof x==='string'?document.createTextNode(x):x});
 if(m==='append')a.forEach(function(x){this.appendChild(x)},this);else if(m==='prepend')a.reverse().forEach(function(x){this.insertBefore(x,this.firstChild)},this);
 else if(m==='after')a.reverse().forEach(function(x){this.parentNode.insertBefore(x,this.nextSibling)},this);else a.forEach(function(x){this.parentNode.insertBefore(x,this)},this)}});
})();

'use strict';
importScripts('app.js');
self.onmessage = event => {
 try {
  const {project,only}=event.data;
  const b=render(project,only);
  self.postMessage({ok:true,buffer:b},[b.L.buffer,b.R.buffer]);
 } catch(e) {self.postMessage({ok:false,error:e.message||'Audio render failed'});}
};

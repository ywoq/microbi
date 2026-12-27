import {Game} from './game.js';
const g=new Game(document.getElementById('view'));window.HV=g;
g.init().then(()=>g.loop()).catch(e=>{console.error(e);document.getElementById('ltxt').textContent='A játék nem tudott elindulni. Ehhez WebGL 2-t támogató böngésző és bekapcsolt hardveres gyorsítás kell.'});

// Játékadatok: hősök, képességek, szörnyek, tárgyak, nehézség
export const DIFFS=[
 {id:'konnyu',name:'Csendes láp',tag:'Könnyű',hp:.7,dmg:.55,count:.8,luck:1,affix:1,desc:'Történet és hangulat. Gyengébb szörnyek, bőséges gyógyital.',potions:6},
 {id:'normal',name:'Első kondulás',tag:'Normál',hp:1,dmg:1,count:1,luck:1.15,affix:1,desc:'Az ajánlott kihívás. Figyelj a földön megjelenő jelekre.',potions:5},
 {id:'nehez',name:'Vészharang',tag:'Nehéz',hp:1.55,dmg:1.55,count:1.2,luck:1.5,affix:2,desc:'Több és szívósabb ellenfél, jobb zsákmány.',potions:4},
 {id:'pokoli',name:'Örök éj',tag:'Kegyetlen',hp:2.2,dmg:2.2,count:1.35,luck:2,affix:3,desc:'Egyetlen életed van. Ha elesel, a kaland véget ér.',potions:3,oneLife:true}];

export const HEROES={
 w:{id:'w',name:'Harangőr',role:'Közelharcos',res:'Zengés',resCol:'#d9a441',col:0xd9a441,hp:165,dmg:11,speed:6.1,range:2.5,atk:.52,armor:14,
  bio:'Az apátság utolsó őrének leszármazottja. Pöröllyel zúz, bronzbőrrel véd.',
  skills:{lmb:{n:'Pörölycsapás',i:'hammer',d:'Széles ívű ütés. 8 zengést tölt.',mult:1},
   rmb:{n:'Kondulás',i:'ring',d:'Körkörös lökéshullám a hős körül.',cost:26,mult:2.1,cd:.45},
   1:{n:'Roham',i:'charge',d:'Előretörsz, és mindenkit félresöpörsz az útból.',cd:6,mult:1.6},
   2:{n:'Bronzbőr',i:'shield',d:'6 másodpercig pajzs nyeli el a sebzést, és visszaüt a támadóra.',cd:14,mult:.8},
   3:{n:'Lánchorog',i:'chain',d:'Magadhoz rántod a kurzor környékén álló ellenfeleket.',cd:9,mult:1.1},
   4:{n:'Törjön a föld!',i:'quake',d:'Négy egyre nagyobb földrengés hullámzik végig a csatatéren.',cd:42,mult:3.6,ult:true}}},
 s:{id:'s',name:'Viharszövő',role:'Varázsló',res:'Töltés',resCol:'#7fb8ff',col:0x7fb8ff,hp:105,dmg:12.5,speed:6,range:13,atk:.46,armor:5,
  bio:'A láp fölött gyűlő viharok vén mestere. Villámot fon, jeget virágoztat.',
  skills:{lmb:{n:'Szikra',i:'bolt',d:'Célkövető villámgolyó. 6 töltést ad.',mult:.95},
   rmb:{n:'Láncvillám',i:'chainbolt',d:'Öt ellenfél között ugráló villám.',cost:24,mult:1.75,cd:.4},
   1:{n:'Villámlépés',i:'blink',d:'Azonnal a kurzorhoz ugrasz, villámcsapással érkezel.',cd:5.5,mult:1.5},
   2:{n:'Jégvirág',i:'frost',d:'Fagyrobbanás, amely 2,5 másodpercre megfagyaszt.',cd:11,mult:1.5},
   3:{n:'Gömbvillám',i:'orb',d:'Lassan sodródó gömb, amely mindent megráz maga körül.',cd:12,mult:.75},
   4:{n:'Szakadjon le az ég!',i:'storm',d:'5 másodpercig villámok csapnak le a kurzor körül.',cd:42,mult:2.6,ult:true}}},
 r:{id:'r',name:'Lápjáró',role:'Íjász',res:'Lendület',resCol:'#8fd08a',col:0x8fd08a,hp:120,dmg:11.5,speed:6.7,range:15,atk:.4,armor:8,
  bio:'A nádas vadásza. Gyors, pontos, és mindig egy lépéssel távolabb jár.',
  skills:{lmb:{n:'Lövés',i:'arrow',d:'Gyors nyílvessző. 7 lendületet ad.',mult:.9},
   rmb:{n:'Legyező',i:'fan',d:'Öt átütő nyíl legyező alakban.',cost:25,mult:1.15,cd:.35},
   1:{n:'Szökkenés',i:'leap',d:'Hátraugrasz, és robbanó magot hagysz magad után.',cd:5,mult:2},
   2:{n:'Nádcsapda',i:'trap',d:'Gyökerek tartják fogva és sebzik a belelépőket.',cd:9,mult:.55},
   3:{n:'Szelíd lidérc',i:'wisp',d:'9 másodpercig melletted harcoló lángocska.',cd:15,mult:.8},
   4:{n:'Nyílzápor!',i:'rain',d:'4 másodpercig nyilak hullanak a kijelölt területre.',cd:40,mult:1.15,ult:true}}}};

export const MOBS={
 husk:{name:'Fuldokló',hp:62,dmg:10,speed:2.7,range:1.7,r:.5,xp:9,wind:.5,cd:1.3,scale:1},
 reed:{name:'Nádjáró',hp:42,dmg:9,speed:4.7,range:1.6,r:.45,xp:8,wind:.32,cd:1,scale:1},
 wisp:{name:'Lidérc',hp:48,dmg:11,speed:2.6,range:10,r:.45,xp:11,wind:.55,cd:2.2,scale:1,ranged:true},
 brute:{name:'Bronzhátú',hp:290,dmg:28,speed:1.9,range:2.9,r:.9,xp:34,wind:1.05,cd:2.4,scale:1.5,slam:3.1},
 boss:{name:'A Harangozó',hp:21000,dmg:52,speed:2.7,range:4.4,r:1.7,xp:900,wind:1,cd:1.6,scale:2.6}};

export const AFFIX={
 villam:{n:'Villámló',c:'#9fc8ff'},fagy:{n:'Dermesztő',c:'#a9ecff'},gyors:{n:'Fürge',c:'#ffe08a'},ver:{n:'Vérszívó',c:'#ff8f7d'},pajzs:{n:'Bronzkérgű',c:'#e0b060'}};
export const ELITE_NAMES=['Sárfogú Bertold','Néma Orsolya','Iszapszemű Gergely','Kétszer Holt Mátyás','Hínárhajú Dorka','Rozsdás Benedek'];

export const RAR=[
 {n:'Közönséges',c:'#c9c6ba',k:1,a:0},{n:'Bűvös',c:'#86b4f2',k:1.18,a:1},{n:'Ritka',c:'#f0cf5b',k:1.38,a:2},{n:'Ereklye',c:'#ff9a5c',k:1.7,a:3}];
export const SLOTS={weapon:'Fegyver',armor:'Páncél',ring:'Gyűrű',charm:'Talizmán'};
export const BASES={
 weapon:{w:['Kovácspöröly','Harangnyelv','Kapuzúzó'],s:['Fűzfabot','Viharvessző','Ezüstág'],r:['Tiszafa íj','Szarvíj','Nádverő']},
 armor:['Kátrányos vért','Révészköpeny','Bronzpikkely'],ring:['Kötélgyűrű','Lápi pecsét','Holdkarika'],charm:['Csontcsengő','Vízcsepp-medál','Áldott szilánk']};
export const STATS={dmg:['% sebzés',5,11],hp:[' életerő',12,26],crit:['% kritikus esély',3,7],aspd:['% támadási sebesség',4,9],armor:[' páncél',4,9],steal:[' életerő ölésenként',2,5],cdr:['% rövidebb töltődés',4,8],move:['% mozgási sebesség',3,7]};
export const POWERS={
 lanc:{n:'Visszhang',d:'A megölt ellenfelek 35% eséllyel felrobbannak.',slot:'weapon',name:'Az Elveszett Kondulás'},
 villam:{n:'Égi adósság',d:'A találataid 15% eséllyel villámot hívnak.',slot:'weapon',name:'Viharadós'},
 tuske:{n:'Tövisbronz',d:'Aki megüt, a sebzés háromszorosát kapja vissza.',slot:'armor',name:'A Kapuőr Bőre'},
 ital:{n:'Forráskút',d:'A gyógyital fagyrobbanást is kivált.',slot:'charm',name:'Utolsó Tiszta Csepp'},
 vegzet:{n:'Végső szó',d:'A végső képesség 40%-kal gyorsabban töltődik.',slot:'ring',name:'Az Apát Pecsétje'},
 futo:{n:'Lidércláb',d:'Kitérés után 3 másodpercig 40%-kal többet sebzel.',slot:'ring',name:'Lángkarika'}};
export const xpNeed=l=>Math.round(105*Math.pow(1.34,l-1));

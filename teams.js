/* Every 2026 FBS program: [id, school, mascot, abbreviation, color, prestige].
   Prestige (1-100) is a made-up long-term program strength used to set each season's ratings.
   Conference lineups follow the 2026 realignment. */
window.FBS=(function(){
const C={
 SEC:['SEC',[
  ['ala','Alabama','Crimson Tide','ALA','#9e1b32',95],['ark','Arkansas','Razorbacks','ARK','#9d2235',55],['aub','Auburn','Tigers','AUB','#0c2340',72],
  ['fla','Florida','Gators','FLA','#0021a5',75],['uga','Georgia','Bulldogs','UGA','#ba0c2f',96],['uk','Kentucky','Wildcats','UK','#0033a0',55],
  ['lsu','LSU','Tigers','LSU','#461d7c',90],['miss','Ole Miss','Rebels','MISS','#ce1126',82],['msst','Mississippi State','Bulldogs','MSST','#5d1725',50],
  ['miz','Missouri','Tigers','MIZ','#1c1c1c',70],['ou','Oklahoma','Sooners','OU','#841617',80],['sc','South Carolina','Gamecocks','SC','#73000a',66],
  ['tenn','Tennessee','Volunteers','TENN','#e07400',82],['tex','Texas','Longhorns','TEX','#bf5700',94],['tamu','Texas A&M','Aggies','TAMU','#500000',80],
  ['van','Vanderbilt','Commodores','VAN','#6e5a3c',50]]],
 B1G:['Big Ten',[
  ['ill','Illinois','Fighting Illini','ILL','#e84a27',62],['ind','Indiana','Hoosiers','IND','#990000',82],['iowa','Iowa','Hawkeyes','IOWA','#1c1c1c',70],
  ['md','Maryland','Terrapins','MD','#e03a3e',52],['mich','Michigan','Wolverines','MICH','#00274c',88],['msu','Michigan State','Spartans','MSU','#18453b',58],
  ['minn','Minnesota','Golden Gophers','MINN','#7a0019',58],['neb','Nebraska','Cornhuskers','NEB','#e41c38',62],['nw','Northwestern','Wildcats','NW','#4e2a84',48],
  ['osu','Ohio State','Buckeyes','OSU','#bb0000',96],['ore','Oregon','Ducks','ORE','#154733',90],['psu','Penn State','Nittany Lions','PSU','#041e42',85],
  ['pur','Purdue','Boilermakers','PUR','#1c1c1c',45],['rutg','Rutgers','Scarlet Knights','RUTG','#cc0033',42],['ucla','UCLA','Bruins','UCLA','#2d68c4',55],
  ['usc','USC','Trojans','USC','#990000',78],['wash','Washington','Huskies','WASH','#4b2e83',72],['wis','Wisconsin','Badgers','WIS','#c5050c',62]]],
 B12:['Big 12',[
  ['ariz','Arizona','Wildcats','ARIZ','#cc0033',58],['asu','Arizona State','Sun Devils','ASU','#8c1d40',68],['bay','Baylor','Bears','BAY','#154734',62],
  ['byu','BYU','Cougars','BYU','#002e5d',72],['cin','Cincinnati','Bearcats','CIN','#e00122',55],['colo','Colorado','Buffaloes','COLO','#1c1c1c',58],
  ['hou','Houston','Cougars','HOU','#c8102e',52],['isu','Iowa State','Cyclones','ISU','#c8102e',62],['ku','Kansas','Jayhawks','KU','#0051ba',55],
  ['ksu','Kansas State','Wildcats','KSU','#512888',68],['okst','Oklahoma State','Cowboys','OKST','#e86a10',62],['tcu','TCU','Horned Frogs','TCU','#4d1979',65],
  ['ttu','Texas Tech','Red Raiders','TTU','#cc0000',70],['ucf','UCF','Knights','UCF','#1c1c1c',56],['utah','Utah','Utes','UTAH','#cc0000',74],
  ['wvu','West Virginia','Mountaineers','WVU','#002855',58]]],
 ACC:['ACC',[
  ['bc','Boston College','Eagles','BC','#98002b',55],['cal','California','Golden Bears','CAL','#003262',50],['clem','Clemson','Tigers','CLEM','#f56600',85],
  ['duke','Duke','Blue Devils','DUKE','#003087',55],['fsu','Florida State','Seminoles','FSU','#782f40',78],['gt','Georgia Tech','Yellow Jackets','GT','#003057',60],
  ['lou','Louisville','Cardinals','LOU','#ad0000',68],['mia','Miami','Hurricanes','MIA','#005030',82],['ncst','NC State','Wolfpack','NCST','#cc0000',60],
  ['unc','North Carolina','Tar Heels','UNC','#13294b',62],['pitt','Pittsburgh','Panthers','PITT','#003594',58],['smu','SMU','Mustangs','SMU','#0033a0',66],
  ['stan','Stanford','Cardinal','STAN','#8c1515',45],['syr','Syracuse','Orange','SYR','#d44500',52],['uva','Virginia','Cavaliers','UVA','#232d4b',48],
  ['vt','Virginia Tech','Hokies','VT','#630031',60],['wake','Wake Forest','Demon Deacons','WAKE','#2b2b2b',50]]],
 AAC:['American',[
  ['army','Army','Black Knights','ARMY','#2c2a29',55],['clt','Charlotte','49ers','CLT','#046a38',30],['ecu','East Carolina','Pirates','ECU','#592a8a',45],
  ['fau','Florida Atlantic','Owls','FAU','#003366',38],['mem','Memphis','Tigers','MEM','#003087',58],['navy','Navy','Midshipmen','NAVY','#00205b',55],
  ['unt','North Texas','Mean Green','UNT','#00853e',48],['rice','Rice','Owls','RICE','#00205b',35],['tem','Temple','Owls','TEM','#9d2235',33],
  ['tul','Tulane','Green Wave','TUL','#006747',60],['tlsa','Tulsa','Golden Hurricane','TLSA','#002d72',35],['uab','UAB','Blazers','UAB','#1e6b52',38],
  ['usf','USF','Bulls','USF','#00594c',45],['utsa','UTSA','Roadrunners','UTSA','#0c2340',50]]],
 P12:['Pac-12',[
  ['bsu','Boise State','Broncos','BSU','#0033a0',66],['csu','Colorado State','Rams','CSU','#1e4d2b',40],['fres','Fresno State','Bulldogs','FRES','#db0032',48],
  ['orst','Oregon State','Beavers','ORST','#dc4405',45],['sdsu','San Diego State','Aztecs','SDSU','#a6192e',45],['txst','Texas State','Bobcats','TXST','#501214',45],
  ['usu','Utah State','Aggies','USU','#0f2439',38],['wsu','Washington State','Cougars','WSU','#981e32',45]]],
 MWC:['Mountain West',[
  ['af','Air Force','Falcons','AF','#003087',45],['haw','Hawaii','Rainbow Warriors','HAW','#024731',33],['nev','Nevada','Wolf Pack','NEV','#003366',30],
  ['unm','New Mexico','Lobos','UNM','#ba0c2f',32],['ndsu','North Dakota State','Bison','NDSU','#0a5640',48],['niu','Northern Illinois','Huskies','NIU','#ba0c2f',42],
  ['sjsu','San Jose State','Spartans','SJSU','#0055a2',38],['unlv','UNLV','Rebels','UNLV','#cf0a2c',48],['utep','UTEP','Miners','UTEP','#041e42',25],
  ['wyo','Wyoming','Cowboys','WYO','#492f24',38]]],
 SBC:['Sun Belt',[
  ['app','App State','Mountaineers','APP','#222222',50],['arst','Arkansas State','Red Wolves','ARST','#cc092f',38],['ccu','Coastal Carolina','Chanticleers','CCU','#006f71',42],
  ['gaso','Georgia Southern','Eagles','GASO','#041e42',42],['gast','Georgia State','Panthers','GAST','#0039a6',30],['jmu','James Madison','Dukes','JMU','#450084',60],
  ['ull','Louisiana','Ragin\' Cajuns','ULL','#ce181e',45],['latech','Louisiana Tech','Bulldogs','LT','#002f8b',38],['mrsh','Marshall','Thundering Herd','MRSH','#00843d',48],
  ['odu','Old Dominion','Monarchs','ODU','#003057',35],['usa','South Alabama','Jaguars','USA','#00205b',40],['usm','Southern Miss','Golden Eagles','USM','#1d1d1d',35],
  ['troy','Troy','Trojans','TROY','#8a2432',42],['ulm','UL Monroe','Warhawks','ULM','#840029',22]]],
 CUSA:['Conference USA',[
  ['del','Delaware','Blue Hens','DEL','#00539f',30],['fiu','FIU','Panthers','FIU','#081e3f',28],['jvst','Jacksonville State','Gamecocks','JVST','#cc0000',38],
  ['kenn','Kennesaw State','Owls','KENN','#0b1315',25],['lib','Liberty','Flames','LIB','#002d62',52],['mtsu','Middle Tennessee','Blue Raiders','MTSU','#0066cc',32],
  ['most','Missouri State','Bears','MOST','#5e0009',30],['nmsu','New Mexico State','Aggies','NMSU','#8c0b42',30],['shsu','Sam Houston','Bearkats','SHSU','#e35205',32],
  ['wku','Western Kentucky','Hilltoppers','WKU','#c60c30',42]]],
 MAC:['MAC',[
  ['akr','Akron','Zips','AKR','#041e42',20],['ball','Ball State','Cardinals','BALL','#ba0c2f',30],['bgsu','Bowling Green','Falcons','BGSU','#fe5000',35],
  ['buff','Buffalo','Bulls','BUFF','#005bbb',32],['cmu','Central Michigan','Chippewas','CMU','#6a0032',35],['emu','Eastern Michigan','Eagles','EMU','#006633',28],
  ['kent','Kent State','Golden Flashes','KENT','#002664',20],['m-oh','Miami (OH)','RedHawks','M-OH','#c3142d',42],['ohio','Ohio','Bobcats','OHIO','#00694e',42],
  ['sac','Sacramento State','Hornets','SAC','#043927',30],['tol','Toledo','Rockets','TOL','#003e7e',45],['umass','UMass','Minutemen','UMASS','#881c1c',18],
  ['wmu','Western Michigan','Broncos','WMU','#6c4023',38]]],
 IND:['Independent',[['nd','Notre Dame','Fighting Irish','ND','#0c2340',90],['conn','UConn','Huskies','CONN','#000e2f',35]]]
};
const P4=['SEC','B1G','B12','ACC'],G6=['AAC','P12','MWC','SBC','CUSA','MAC'];
const CONF_GAMES={SEC:9,B1G:9,B12:9,ACC:8,AAC:8,P12:7,MWC:8,SBC:8,CUSA:8,MAC:8,IND:0};
const teams=[],byId={},confs={};
for(const [k,[name,list]] of Object.entries(C)){
 confs[k]={id:k,n:name,teams:[]};
 for(const [id,n,m,ab,c,p] of list){const t={id,n,m,ab,c,p,conf:k};teams.push(t);byId[id]=t;confs[k].teams.push(t)}
}
/* how each school likes to play offense: air raid, spread, balanced, power run or the option. Schools not listed are balanced.
   In Dynasty a school starts here and then follows whoever its offensive coordinator is (the academies always run the option) */
const STY={};for(const [k,l] of Object.entries({
 option:'army navy af',
 air:'ttu miss tenn wsu haw unt wku hou msst usc lou smu shsu txst nmsu',
 power:'iowa wis mich uga minn stan bc ksu utah iowa isu pitt uk ark nw rutg ndsu gaso jmu troy buff niu sdsu wyo conn tem',
 spread:'osu ore lsu fla aub ou tcu bay okst ucf asu colo clem fsu unc wake vt syr uva ind md pur ill neb mem tul usf utsa ecu tlsa clt fau bsu fres usu app ccu arst mrsh odu lib jvst kenn tol ohio wmu unlv unm van sc mia rice uab'}))for(const id of l.split(' '))STY[id]=k;
for(const t of teams)t.sty=STY[t.id]||'bal';
/* stable default offense/defense ratings for Exhibition (made up, from prestige) */
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
for(const t of teams){const b=50+t.p*.42,sp=(hash(t.id)%9)-4;t.o=Math.round(b+sp/2);t.d=Math.round(b-sp/2)}
/* a team color light enough to see as a bar on the game's dark panels (navy, black and maroon get lifted, the rest stay as they are) */
const vz={};
function vis(c){if(vz[c])return vz[c];const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),lin=x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4),lum=a=>.2126*lin(a[0])+.7152*lin(a[1])+.0722*lin(a[2]);
 if(lum(v)>=.2)return vz[c]=c;const mx=Math.max(...v),mn=Math.min(...v),d=mx-mn,L0=(mx+mn)/2,h=!d?0:mx===v[0]?((v[1]-v[2])/d+6)%6:mx===v[1]?(v[2]-v[0])/d+2:(v[0]-v[1])/d+4,s=d<.06?0:Math.max(.55,d/(1-Math.abs(2*L0-1)));
 let o=v;for(let l=L0;l<.95;l+=.02){const k=s*Math.min(l,1-l),f=n=>{const q=(n+h*2)%12;return l-k*Math.max(-1,Math.min(q-3,9-q,1))};o=[f(0),f(8),f(4)];if(lum(o)>=.2)break}
 return vz[c]='#'+o.map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
return {vis,teams,byId,confs,P4,G6,CONF_GAMES,order:Object.keys(C)};
})();

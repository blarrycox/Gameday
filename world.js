/* The real-world layer: school states (for recruiting distance), annual rivalries and their trophies,
   bowl conference tie-ins, NFL teams for the draft, and real history (Heisman winners and national
   champions) that the record book shows before your league's own years. */
window.World=(function(){
const ST={ala:'AL',ark:'AR',aub:'AL',fla:'FL',uga:'GA',uk:'KY',lsu:'LA',miss:'MS',msst:'MS',miz:'MO',ou:'OK',sc:'SC',tenn:'TN',tex:'TX',tamu:'TX',van:'TN',
 ill:'IL',ind:'IN',iowa:'IA',md:'MD',mich:'MI',msu:'MI',minn:'MN',neb:'NE',nw:'IL',osu:'OH',ore:'OR',psu:'PA',pur:'IN',rutg:'NJ',ucla:'CA',usc:'CA',wash:'WA',wis:'WI',
 ariz:'AZ',asu:'AZ',bay:'TX',byu:'UT',cin:'OH',colo:'CO',hou:'TX',isu:'IA',ku:'KS',ksu:'KS',okst:'OK',tcu:'TX',ttu:'TX',ucf:'FL',utah:'UT',wvu:'WV',
 bc:'MA',cal:'CA',clem:'SC',duke:'NC',fsu:'FL',gt:'GA',lou:'KY',mia:'FL',ncst:'NC',unc:'NC',pitt:'PA',smu:'TX',stan:'CA',syr:'NY',uva:'VA',vt:'VA',wake:'NC',
 army:'NY',clt:'NC',ecu:'NC',fau:'FL',mem:'TN',navy:'MD',unt:'TX',rice:'TX',tem:'PA',tul:'LA',tlsa:'OK',uab:'AL',usf:'FL',utsa:'TX',
 bsu:'ID',csu:'CO',fres:'CA',orst:'OR',sdsu:'CA',txst:'TX',usu:'UT',wsu:'WA',af:'CO',haw:'HI',nev:'NV',unm:'NM',ndsu:'ND',niu:'IL',sjsu:'CA',unlv:'NV',utep:'TX',wyo:'WY',
 app:'NC',arst:'AR',ccu:'SC',gaso:'GA',gast:'GA',jmu:'VA',ull:'LA',latech:'LA',mrsh:'WV',odu:'VA',usa:'AL',usm:'MS',troy:'AL',ulm:'LA',
 del:'DE',fiu:'FL',jvst:'AL',kenn:'GA',lib:'VA',mtsu:'TN',most:'MO',nmsu:'NM',shsu:'TX',wku:'KY',
 akr:'OH',ball:'IN',bgsu:'OH',buff:'NY',cmu:'MI',emu:'MI',kent:'OH',"m-oh":'OH',ohio:'OH',sac:'CA',tol:'OH',umass:'MA',wmu:'MI',nd:'IN',conn:'CT'};
const REG={TX:'S',OK:'S',LA:'S',AR:'S',FL:'SE',GA:'SE',AL:'SE',MS:'SE',SC:'SE',TN:'SE',NC:'MA',VA:'MA',WV:'MA',MD:'MA',DE:'MA',KY:'MA',
 NY:'NE',NJ:'NE',PA:'NE',MA:'NE',CT:'NE',OH:'MW',MI:'MW',IN:'MW',IL:'MW',WI:'MW',MN:'MW',IA:'MW',MO:'MW',KS:'MW',NE:'MW',ND:'MW',
 CA:'W',OR:'W',WA:'W',NV:'W',AZ:'W',UT:'W',CO:'W',NM:'W',ID:'W',WY:'W',HI:'W'};
const near=(tid,hs)=>REG[ST[tid]]===REG[hs];
/* [a, b, name, trophy or '', protected (played every year)] */
const RIV=[['ala','aub','Iron Bowl','',1],['osu','mich','The Game','',1],['tex','ou','Red River Rivalry','Golden Hat',1],['miss','msst','Egg Bowl','Golden Egg',1],
 ['ala','tenn','Third Saturday in October','',1],['lsu','ark','Battle for the Golden Boot','Golden Boot',1],['lsu','miss','Magnolia Bowl','Magnolia Bowl Trophy',0],
 ['uga','fla','Florida–Georgia game','Okefenokee Oar',1],['aub','uga',"Deep South's Oldest Rivalry",'',1],['uga','gt','Clean, Old-Fashioned Hate',"Governor's Cup",1],
 ['sc','clem','Palmetto Bowl','',1],['fla','fsu','Sunshine Showdown','',1],['fsu','mia','Florida State vs. Miami','',0],['uva','vt','Commonwealth Clash','Commonwealth Cup',1],
 ['unc','duke','Battle for the Victory Bell','Victory Bell',1],['unc','ncst','UNC vs. NC State','',0],['usc','ucla','Crosstown Showdown','Victory Bell',1],['nd','usc','Notre Dame vs. USC','Jeweled Shillelagh',1],
 ['nd','navy','Notre Dame vs. Navy','',1],['army','navy','Army–Navy Game','',1],['minn','wis',"Battle for Paul Bunyan's Axe","Paul Bunyan's Axe",1],['ind','pur','Old Oaken Bucket','Old Oaken Bucket',1],
 ['iowa','minn','Floyd of Rosedale','Floyd of Rosedale',1],['mich','minn','Little Brown Jug','Little Brown Jug',0],['mich','msu','Paul Bunyan Trophy','Paul Bunyan Trophy',1],
 ['ill','nw','Land of Lincoln Trophy','Land of Lincoln Trophy',1],['iowa','isu','Cy-Hawk Game','Cy-Hawk Trophy',1],['ku','ksu','Sunflower Showdown','Governor\'s Cup',1],
 ['tex','tamu','Lone Star Showdown','',1],['pitt','wvu','Backyard Brawl','',0],['byu','utah','Holy War','',1],['asu','ariz','Territorial Cup','Territorial Cup',1],
 ['cal','stan','The Big Game','Stanford Axe',1],['wash','wsu','Apple Cup','Apple Cup',1],['wash','ore','Oregon vs. Washington','',0],['colo','csu','Rocky Mountain Showdown','',0],
 ['unlv','nev','Battle for Nevada','Fremont Cannon',1],['sdsu','fres','Battle for the Oil Can','Old Oil Can',1],['wyo','csu','Border War','Bronze Boot',0],
 ['uk','lou',"Governor's Cup","Governor's Cup",1],['tenn','van','Tennessee vs. Vanderbilt','',0],['smu','tcu','Battle for the Iron Skillet','Iron Skillet',0],
 ['hou','rice','Bayou Bucket','Bayou Bucket',0],['tol','bgsu','Battle of I-75','Battle of I-75 Trophy',1],['m-oh','ohio','Battle of the Bricks','',1],['m-oh','cin','Battle for the Victory Bell','Victory Bell',0],
 ['app','gaso','Deeper Than Hate','',1],['troy','usa','Battle for the Belt','',1],['utep','nmsu','Battle of I-10','',0],['unm','nmsu','Rio Grande Rivalry',"Maloof Trophy",0],
 ['okst','ou','Bedlam','',0],['orst','ore','Oregon vs. Oregon State','',0],['mem','usf','Memphis vs. USF','',0]];
const rivKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const RIVM={};for(const r of RIV)RIVM[rivKey(r[0],r[1])]={n:r[2],tr:r[3],prot:!!r[4]};
const rivalry=(a,b)=>RIVM[rivKey(a,b)]||null;
/* bowls: [name, conferences on one side, conferences on the other] (best available team that fits) */
const P4=['SEC','B1G','B12','ACC'],G6=['AAC','P12','MWC','SBC','CUSA','MAC'];
const BOWLS=[['Citrus Bowl',['SEC'],['B1G']],['ReliaQuest Bowl',['SEC'],['B1G']],['Alamo Bowl',['B12'],['B1G','P12']],['Gator Bowl',['SEC'],['ACC']],
 ['Holiday Bowl',['ACC','B1G'],['P12','B12']],['Music City Bowl',['SEC'],['B1G']],['Las Vegas Bowl',['SEC','B1G'],['P12','B12']],['Texas Bowl',['SEC'],['B12']],
 ['Liberty Bowl',['SEC'],['B12']],["Duke's Mayo Bowl",['ACC'],['SEC','B1G']],['Pop-Tarts Bowl',['ACC'],['B12']],['Sun Bowl',['ACC'],['P12','B12']],
 ['Pinstripe Bowl',['ACC'],['B1G']],['Fenway Bowl',['ACC'],['AAC']],['Military Bowl',['ACC'],['AAC']],['Birmingham Bowl',['SEC'],['AAC']],
 ['Armed Forces Bowl',['AAC','B12'],['MWC','CUSA']],['Independence Bowl',['B12','ACC'],['AAC','CUSA']],['First Responder Bowl',['B12','ACC'],['AAC','CUSA']],
 ['Gasparilla Bowl',['SEC','ACC'],['AAC']],['Rate Bowl',['B12'],['B1G']],['Boca Raton Bowl',['ACC','AAC'],['MAC','CUSA']],['New Mexico Bowl',['MWC'],['CUSA','AAC']],
 ['LA Bowl',['MWC','P12'],['MWC','P12','SBC']],['Frisco Bowl',['AAC'],['MWC','SBC']],['Myrtle Beach Bowl',['SBC'],['CUSA','MAC']],['Cure Bowl',['SBC'],['AAC','MAC']],
 ["Hawai'i Bowl",['MWC','P12'],['AAC','CUSA']],['Camellia Bowl',['SBC'],['MAC']],['Bahamas Bowl',['MAC'],['CUSA']],['68 Ventures Bowl',['SBC'],['MAC']],
 ['Arizona Bowl',['MWC','P12'],['MAC']],['Famous Idaho Potato Bowl',['MWC','P12'],['MAC']],['New Orleans Bowl',['SBC'],['CUSA']],['Salute to Veterans Bowl',['SBC','AAC'],['CUSA','MAC']],
 ['GameAbove Sports Bowl',['MAC'],['AAC','SBC']]];
const NFL=['Arizona Cardinals','Atlanta Falcons','Baltimore Ravens','Buffalo Bills','Carolina Panthers','Chicago Bears','Cincinnati Bengals','Cleveland Browns','Dallas Cowboys','Denver Broncos',
 'Detroit Lions','Green Bay Packers','Houston Texans','Indianapolis Colts','Jacksonville Jaguars','Kansas City Chiefs','Las Vegas Raiders','Los Angeles Chargers','Los Angeles Rams','Miami Dolphins',
 'Minnesota Vikings','New England Patriots','New Orleans Saints','New York Giants','New York Jets','Philadelphia Eagles','Pittsburgh Steelers','San Francisco 49ers','Seattle Seahawks','Tampa Bay Buccaneers','Tennessee Titans','Washington Commanders'];
/* real Heisman winners: [year, name, school, position, stat line] (stat lines from Sports Reference's Heisman page) */
const H=`2025|Fernando Mendoza|Indiana|QB|273/379, 3,535 yds, 41 TD, 6 INT
2024|Travis Hunter|Colorado|WR/CB|25 solo tackles, 4 INT (also a 1,000-yard receiver)
2023|Jayden Daniels|LSU|QB|236/327, 3,812 yds, 40 TD, 4 INT
2022|Caleb Williams|USC|QB|333/500, 4,537 yds, 42 TD, 5 INT
2021|Bryce Young|Alabama|QB|366/547, 4,872 yds, 47 TD, 7 INT
2020|DeVonta Smith|Alabama|WR|117 rec, 1,856 yds, 23 TD
2019|Joe Burrow|LSU|QB|402/527, 5,671 yds, 60 TD, 6 INT
2018|Kyler Murray|Oklahoma|QB|260/377, 4,361 yds, 42 TD, 7 INT
2017|Baker Mayfield|Oklahoma|QB|285/404, 4,627 yds, 43 TD, 6 INT
2016|Lamar Jackson|Louisville|QB|230/409, 3,543 yds, 30 TD, 9 INT
2015|Derrick Henry|Alabama|RB|395 car, 2,219 yds, 28 TD
2014|Marcus Mariota|Oregon|QB|304/445, 4,454 yds, 42 TD, 4 INT
2013|Jameis Winston|Florida State|QB|257/384, 4,057 yds, 40 TD, 10 INT
2012|Johnny Manziel|Texas A&M|QB|295/434, 3,706 yds, 26 TD, 9 INT
2011|Robert Griffin III|Baylor|QB|291/402, 4,293 yds, 37 TD, 6 INT
2010|Cam Newton|Auburn|QB|185/280, 2,854 yds, 30 TD, 7 INT
2009|Mark Ingram|Alabama|RB|271 car, 1,658 yds, 17 TD
2008|Sam Bradford|Oklahoma|QB|328/483, 4,720 yds, 50 TD, 8 INT
2007|Tim Tebow|Florida|QB|234/350, 3,286 yds, 32 TD, 6 INT
2006|Troy Smith|Ohio State|QB|203/311, 2,542 yds, 30 TD, 6 INT
2005|Reggie Bush|USC|RB|200 car, 1,740 yds, 16 TD
2004|Matt Leinart|USC|QB|269/412, 3,322 yds, 33 TD, 6 INT
2003|Jason White|Oklahoma|QB|278/451, 3,846 yds, 40 TD, 10 INT
2002|Carson Palmer|USC|QB|309/489, 3,942 yds, 33 TD, 10 INT
2001|Eric Crouch|Nebraska|QB|105/189, 1,510 yds, 7 TD, 10 INT
2000|Chris Weinke|Florida State|QB|266/431, 4,167 yds, 33 TD, 11 INT
1999|Ron Dayne|Wisconsin|RB|303 car, 1,834 yds, 19 TD
1998|Ricky Williams|Texas|RB|361 car, 2,124 yds, 27 TD
1997|Charles Woodson|Michigan|CB|7 INT
1996|Danny Wuerffel|Florida|QB|207/360, 3,625 yds, 39 TD, 13 INT
1995|Eddie George|Ohio State|RB|303 car, 1,826 yds, 23 TD
1994|Rashaan Salaam|Colorado|RB|298 car, 2,055 yds, 24 TD
1993|Charlie Ward|Florida State|QB|264/380, 3,032 yds, 27 TD, 4 INT
1992|Gino Torretta|Miami (FL)|QB|228/402, 3,060 yds, 19 TD, 7 INT
1991|Desmond Howard|Michigan|WR|61 rec, 950 yds, 19 TD
1990|Ty Detmer|BYU|QB|361/562, 5,188 yds, 41 TD, 28 INT
1989|Andre Ware|Houston|QB|365/578, 4,699 yds, 46 TD, 15 INT
1988|Barry Sanders|Oklahoma State|RB|344 car, 2,628 yds, 37 TD
1987|Tim Brown|Notre Dame|WR|39 rec, 846 yds, 3 TD
1986|Vinny Testaverde|Miami (FL)|QB|175/276, 2,557 yds, 26 TD, 9 INT
1985|Bo Jackson|Auburn|RB|278 car, 1,786 yds, 17 TD
1984|Doug Flutie|Boston College|QB|233/386, 3,454 yds, 27 TD, 11 INT
1983|Mike Rozier|Nebraska|RB|275 car, 2,148 yds, 29 TD
1982|Herschel Walker|Georgia|RB|335 car, 1,752 yds, 16 TD
1981|Marcus Allen|USC|RB|403 car, 2,342 yds, 22 TD
1980|George Rogers|South Carolina|RB|297 car, 1,781 yds, 14 TD
1979|Charles White|USC|RB|293 car, 1,803 yds, 18 TD
1978|Billy Sims|Oklahoma|RB|231 car, 1,762 yds, 20 TD
1977|Earl Campbell|Texas|RB|267 car, 1,744 yds, 18 TD
1976|Tony Dorsett|Pitt|RB|338 car, 1,948 yds, 21 TD
1975|Archie Griffin|Ohio State|RB|245 car, 1,357 yds, 4 TD
1974|Archie Griffin|Ohio State|RB|236 car, 1,620 yds, 12 TD
1973|John Cappelletti|Penn State|RB|286 car, 1,522 yds, 17 TD
1972|Johnny Rodgers|Nebraska|WR|58 car, 267 rush yds, 7 rush TD
1971|Pat Sullivan|Auburn|QB|162/281, 2,012 yds, 20 TD, 11 INT
1970|Jim Plunkett|Stanford|QB|191/358, 2,715 yds, 18 TD, 18 INT
1969|Steve Owens|Oklahoma|RB|358 car, 1,523 yds, 23 TD
1968|O.J. Simpson|USC|RB|355 car, 1,709 yds, 22 TD
1967|Gary Beban|UCLA|QB|87/156, 1,359 yds, 8 TD, 7 INT
1966|Steve Spurrier|Florida|QB|179/291, 2,012 yds, 16 TD, 8 INT
1965|Mike Garrett|USC|RB|267 car, 1,440 yds, 13 TD
1964|John Huarte|Notre Dame|QB|114/205, 2,062 yds, 16 TD, 11 INT
1963|Roger Staubach|Navy|QB|107/161, 1,474 yds, 7 TD, 6 INT
1962|Terry Baker|Oregon State|QB|112/203, 1,738 yds, 15 TD, 5 INT
1961|Ernie Davis|Syracuse|RB|150 car, 823 yds, 12 TD
1960|Joe Bellino|Navy|RB|168 car, 834 yds, 15 TD
1959|Billy Cannon|LSU|RB|139 car, 598 yds, 5 TD
1958|Pete Dawkins|Army|RB|78 car, 428 yds, 5 TD
1957|John David Crow|Texas A&M|RB|129 car, 562 yds, 6 TD
1956|Paul Hornung|Notre Dame|QB|59/111, 917 yds, 3 TD, 13 INT
1955|Howard Cassady|Ohio State|RB|161 car, 958 yds, 14 TD
1954|Alan Ameche|Wisconsin|FB|146 car, 641 yds
1953|Johnny Lattner|Notre Dame|RB|134 car, 651 yds
1952|Billy Vessels|Oklahoma|RB|
1951|Dick Kazmaier|Princeton|RB|
1950|Vic Janowicz|Ohio State|RB|
1949|Leon Hart|Notre Dame|TE|
1948|Doak Walker|SMU|RB|
1947|Johnny Lujack|Notre Dame|QB|61/109, 777 yds, 9 TD, 8 INT
1946|Glenn Davis|Army|RB|
1945|Doc Blanchard|Army|FB|
1944|Les Horvath|Ohio State|RB|
1943|Angelo Bertelli|Notre Dame|QB|
1942|Frank Sinkwich|Georgia|RB|
1941|Bruce Smith|Minnesota|RB|
1940|Tom Harmon|Michigan|RB|43/94, 506 pass yds, 6 TD
1939|Nile Kinnick|Iowa|RB|
1938|Davey O'Brien|TCU|QB|
1937|Clint Frank|Yale|RB|
1936|Larry Kelley|Yale|TE|
1935|Jay Berwanger|Chicago|RB|`.split('\n').map(l=>{const [y,n,s,p,ln]=l.split('|');return {y:+y,n,s,p,ln:ln||''}});
/* national champions: AP poll through 1997 ("A / B" = split with the coaches' poll), then BCS, then CFP */
const C=`1936 Minnesota|1937 Pittsburgh|1938 TCU|1939 Texas A&M|1940 Minnesota|1941 Minnesota|1942 Ohio State|1943 Notre Dame|1944 Army|1945 Army|1946 Notre Dame|1947 Notre Dame|1948 Michigan|1949 Notre Dame|1950 Oklahoma|1951 Tennessee|1952 Michigan State|1953 Maryland|1954 Ohio State / UCLA|1955 Oklahoma|1956 Oklahoma|1957 Auburn / Ohio State|1958 LSU|1959 Syracuse|1960 Minnesota|1961 Alabama|1962 USC|1963 Texas|1964 Alabama|1965 Alabama / Michigan State|1966 Notre Dame|1967 USC|1968 Ohio State|1969 Texas|1970 Nebraska / Texas|1971 Nebraska|1972 USC|1973 Notre Dame / Alabama|1974 Oklahoma / USC|1975 Oklahoma|1976 Pittsburgh|1977 Notre Dame|1978 Alabama / USC|1979 Alabama|1980 Georgia|1981 Clemson|1982 Penn State|1983 Miami (FL)|1984 BYU|1985 Oklahoma|1986 Penn State|1987 Miami (FL)|1988 Notre Dame|1989 Miami (FL)|1990 Colorado / Georgia Tech|1991 Miami (FL) / Washington|1992 Alabama|1993 Florida State|1994 Nebraska|1995 Nebraska|1996 Florida|1997 Michigan / Nebraska|1998 Tennessee|1999 Florida State|2000 Oklahoma|2001 Miami (FL)|2002 Ohio State|2003 LSU / USC|2004 USC|2005 Texas|2006 Florida|2007 LSU|2008 Florida|2009 Alabama|2010 Auburn|2011 Alabama|2012 Alabama|2013 Florida State|2014 Ohio State|2015 Alabama|2016 Clemson|2017 Alabama|2018 Clemson|2019 LSU|2020 Alabama|2021 Georgia|2022 Georgia|2023 Michigan|2024 Ohio State|2025 Indiana`
 .split('|').map(x=>({y:+x.slice(0,4),t:x.slice(5)}));
/* real records through the 2025 season (plus Jeremiah Smith's finished 2024–26 career): [value, holder, school, year(s)]. National: NCAA FBS record book (Wikipedia, ESPN, school sites).
   Conferences: each conference's own seasons (Sports Reference conference leaders, conference record books). null = not on file. */
const REC={
 NAT:{s:{py:[5967,'Bailey Zappe','Western Kentucky','2021'],ptd:[62,'Bailey Zappe','Western Kentucky','2021'],ry:[2628,'Barry Sanders','Oklahoma State','1988'],rtd:[37,'Barry Sanders','Oklahoma State','1988'],
   recy:[2060,'Trevor Insley','Nevada','1999'],rtd2:[27,'Troy Edwards','Louisiana Tech','1998'],sk:[24,'Terrell Suggs','Arizona State','2002'],dint:[14,'Al Worley','Washington','1968'],tk:[193,'Lawrence Flugence','Texas Tech','2002']},
  c:{py:[19217,'Case Keenum','Houston','2007–11'],ptd:[155,'Case Keenum / Dillon Gabriel','Houston / UCF, Oklahoma, Oregon','2007–11 / 2019–24'],ry:[6405,'Donnel Pumphrey','San Diego State','2013–16'],rtd:[88,'Keenan Reynolds','Navy','2012–15'],
   recy:[5285,'Corey Davis','Western Michigan','2013–16'],rtd2:[60,'Jarett Dillard','Rice','2005–08'],sk:[45,'Jaylon Ferguson','Louisiana Tech','2015–18'],dint:[29,'Al Brosky','Illinois','1950–52'],tk:[577,'Carlton Martial','Troy','2017–22']},
  g:{py:[734,'Connor Halliday / Patrick Mahomes','Washington State / Texas Tech','2014 / 2016'],ptd:[11,'David Klingler','Houston','1990'],ry:[427,'Samaje Perine','Oklahoma','2014'],recy:[405,'Troy Edwards','Louisiana Tech','1998']}},
 SEC:{s:{py:[5671,'Joe Burrow','LSU','2019'],ptd:[60,'Joe Burrow','LSU','2019'],ry:[2219,'Derrick Henry','Alabama','2015'],rtd:[28,'Derrick Henry','Alabama','2015'],recy:[1856,'DeVonta Smith','Alabama','2020'],rtd2:[23,'DeVonta Smith','Alabama','2020']},
  c:{py:[13166,'Aaron Murray','Georgia','2010–13'],ptd:[121,'Aaron Murray','Georgia','2010–13'],ry:[5259,'Herschel Walker','Georgia','1980–82'],rtd:[57,'Tim Tebow','Florida','2006–09'],recy:[3965,'DeVonta Smith','Alabama','2017–20'],rtd2:[46,'DeVonta Smith','Alabama','2017–20']}},
 B1G:{s:{py:[4831,'Dwayne Haskins','Ohio State','2018'],ptd:[50,'Dwayne Haskins','Ohio State','2018'],ry:[2587,'Melvin Gordon','Wisconsin','2014'],rtd:[33,'Montee Ball','Wisconsin','2011'],recy:[1606,'Jaxon Smith-Njigba','Ohio State','2021'],rtd2:[20,'Jeremiah Smith','Ohio State','2026']},
  c:{py:[11792,'Drew Brees','Purdue','1997–2000'],ptd:[104,'J.T. Barrett','Ohio State','2014–17'],ry:[6397,'Ron Dayne','Wisconsin','1996–99'],rtd:[77,'Montee Ball','Wisconsin','2009–12'],recy:[4130,'Jeremiah Smith','Ohio State','2024–26'],rtd2:[47,'Jeremiah Smith','Ohio State','2024–26']}},
 B12:{s:{py:[5833,'B.J. Symons','Texas Tech','2003'],ptd:[52,'B.J. Symons','Texas Tech','2003'],ry:[2185,'Troy Davis','Iowa State','1996'],rtd:[27,'Ricky Williams / Collin Klein','Texas / Kansas State','1998 / 2011'],recy:[1962,'Michael Crabtree','Texas Tech','2007'],rtd2:[25,'Stedman Bailey','West Virginia','2012']},
  c:{py:[16646,'Landry Jones','Oklahoma','2009–12'],ptd:[134,'Graham Harrell','Texas Tech','2005–08'],ry:[5540,'Cedric Benson','Texas','2001–04'],rtd:null,recy:[4586,'Ryan Broyles','Oklahoma','2008–11'],rtd2:[45,'Ryan Broyles','Oklahoma','2008–11']}},
 ACC:{s:{py:[4779,'Kyle McCord','Syracuse','2024'],ptd:[42,'Kenny Pickett','Pittsburgh','2021'],ry:[2177,'Andre Williams','Boston College','2013'],rtd:[26,'James Conner','Pittsburgh','2014'],recy:[1604,'Torry Holt','NC State','1998'],rtd2:[18,'DeAndre Hopkins','Clemson','2012']},
  c:{py:[13484,'Philip Rivers','NC State','2000–03'],ptd:[110,'Sam Hartman','Wake Forest','2018–23'],ry:[4952,'Travis Etienne','Clemson','2017–20'],rtd:[70,'Travis Etienne','Clemson','2017–20'],recy:[3830,'Rashad Greene','Florida State','2011–14'],rtd2:[38,'Clarkston Hines','Duke','1986–89']}},
 AAC:{s:{py:[4736,'Shane Carden','East Carolina','2014'],ptd:null,ry:[2017,'Malcolm Perry','Navy','2019'],rtd:[32,'Bryson Daily','Army','2024'],recy:null,rtd2:null},
  c:{py:null,ptd:[104,'Seth Henigan / Clayton Tune','Memphis / Houston','2021–24 / 2018–22'],ry:null,rtd:null,recy:[3949,'James Proche','SMU','2016–19'],rtd2:[39,'James Proche','SMU','2016–19']}},
 MWC:{s:{py:[5082,'Derek Carr','Fresno State','2013'],ptd:[50,'Derek Carr','Fresno State','2013'],ry:[2601,'Ashton Jeanty','Boise State','2024'],rtd:[31,'Kapri Bibbs','Colorado State','2013'],recy:[1785,'J.R. Tolver','San Diego State','2002'],rtd2:[24,'Davante Adams','Fresno State','2013']},
  c:{py:[13581,'Brett Rypien','Boise State','2015–18'],ptd:null,ry:[6405,'Donnel Pumphrey','San Diego State','2013–16'],rtd:null,recy:[3649,'Rashard Higgins','Colorado State','2013–15'],rtd2:null}},
 P12:{s:{py:[5579,'Anthony Gordon','Washington State','2019'],ptd:[48,'Anthony Gordon','Washington State','2019'],ry:null,rtd:[28,'Toby Gerhart','Stanford','2009'],recy:[1730,'Brandin Cooks','Oregon State','2013'],rtd2:[17,'John Ross / J.J. Stokes / Mario Bailey','Washington / UCLA / Washington','2016 / 1993 / 1991']},
  c:{py:[14481,'Luke Falk','Washington State','2014–17'],ptd:[119,'Luke Falk','Washington State','2014–17'],ry:[5621,'Royce Freeman','Oregon','2014–17'],rtd:null,recy:null,rtd2:[41,'Dwayne Jarrett','USC','2004–06']}},
 SBC:{s:{py:null,ptd:null,ry:null,rtd:null,recy:null,rtd2:null},
  c:{py:null,ptd:null,ry:null,rtd:null,recy:null,rtd2:null}},
 CUSA:{s:{py:[5967,'Bailey Zappe','Western Kentucky','2021'],ptd:[62,'Bailey Zappe','Western Kentucky','2021'],ry:[2567,'Kevin Smith','UCF','2007'],rtd:null,recy:[1902,'Jerreth Sterns','Western Kentucky','2021'],rtd2:null},
  c:{py:[19217,'Case Keenum','Houston','2007–11'],ptd:[155,'Case Keenum','Houston','2007–11'],ry:null,rtd:null,recy:null,rtd2:[60,'Jarett Dillard','Rice','2005–08']}},
 MAC:{s:{py:[4946,'Matt Johnson','Bowling Green','2015'],ptd:[46,'Matt Johnson','Bowling Green','2015'],ry:[1928,'Garrett Wolfe','Northern Illinois','2006'],rtd:null,recy:[1911,'Jordan White','Western Michigan','2011'],rtd2:null},
  c:{py:[12905,'Dan LeFevour','Central Michigan','2006–09'],ptd:[102,'Dan LeFevour','Central Michigan','2006–09'],ry:null,rtd:[73,'Travis Prentice','Miami (OH)','1996–99'],recy:[5285,'Corey Davis','Western Michigan','2013–16'],rtd2:[52,'Corey Davis','Western Michigan','2013–16']}}};
/* home stadiums (real names, nicknames and capacities; no logos). look: blue/teal/gray turf, check = checkerboard end zones, five = numbers every five yards */
const STAD={};`ala|Bryant-Denny Stadium||100077|
ark|Razorback Stadium||76212|
aub|Jordan-Hare Stadium||88043|
fla|Ben Hill Griffin Stadium|The Swamp|88548|
uga|Sanford Stadium|Between the Hedges|93033|
uk|Kroger Field||61000|
lsu|Tiger Stadium|Death Valley|102321|five
miss|Vaught-Hemingway Stadium||64038|
msst|Davis Wade Stadium||61337|
miz|Faurot Field||57321|
ou|Gaylord Family Oklahoma Memorial Stadium||80126|
sc|Williams-Brice Stadium||77559|
tenn|Neyland Stadium||101915|check
tex|Darrell K Royal-Texas Memorial Stadium||100119|
tamu|Kyle Field|Home of the 12th Man|102733|
van|FirstBank Stadium||40350|
ill|Memorial Stadium||60670|
ind|Memorial Stadium||52626|
iowa|Kinnick Stadium||69250|
md|SECU Stadium||51802|
mich|Michigan Stadium|The Big House|107601|
msu|Spartan Stadium||75005|
minn|Huntington Bank Stadium||50805|
neb|Memorial Stadium|Sea of Red|85458|
nw|Ryan Field||35000|
osu|Ohio Stadium|The Horseshoe|102780|
ore|Autzen Stadium||54000|
psu|Beaver Stadium|Happy Valley|106572|
pur|Ross-Ade Stadium||57236|
rutg|SHI Stadium||52454|
ucla|Rose Bowl||88500|
usc|Los Angeles Memorial Coliseum|The Coliseum|77500|
wash|Husky Stadium||70083|
wis|Camp Randall Stadium||76057|
ariz|Arizona Stadium||50782|
asu|Mountain America Stadium||53599|
bay|McLane Stadium||45140|
byu|LaVell Edwards Stadium||62073|
cin|Nippert Stadium||38088|
colo|Folsom Field||50183|
hou|TDECU Stadium||40000|
isu|Jack Trice Stadium||61500|
ku|David Booth Kansas Memorial Stadium|||
ksu|Bill Snyder Family Stadium||50000|
okst|Boone Pickens Stadium||55509|
tcu|Amon G. Carter Stadium||45000|
ttu|Jones AT&T Stadium||60229|
ucf|FBC Mortgage Stadium|The Bounce House|45301|
utah|Rice-Eccles Stadium||51444|
wvu|Milan Puskar Stadium||60000|
bc|Alumni Stadium||44500|
cal|California Memorial Stadium||63000|
clem|Memorial Stadium|Death Valley|81500|
duke|Wallace Wade Stadium||40004|
fsu|Doak Campbell Stadium||67277|
gt|Bobby Dodd Stadium||55000|
lou|L&N Federal Credit Union Stadium||60800|
mia|Hard Rock Stadium||65326|
ncst|Carter-Finley Stadium||56919|
unc|Kenan Memorial Stadium||50500|
pitt|Acrisure Stadium||68400|
smu|Gerald J. Ford Stadium||32000|
stan|Stanford Stadium||50424|
syr|JMA Wireless Dome|The Dome|42784|
uva|Scott Stadium||61500|
vt|Lane Stadium||65632|
wake|Allegacy Federal Credit Union Stadium||31500|
army|Michie Stadium||38000|
clt|Jerry Richardson Stadium||15314|
ecu|Dowdy-Ficklen Stadium||50000|
fau|FAU Stadium||29419|
mem|Simmons Bank Liberty Stadium||58325|
navy|Navy-Marine Corps Memorial Stadium||34000|
unt|DATCU Stadium||30500|
rice|Rice Stadium||47000|
tem|Lincoln Financial Field||69796|
tul|Yulman Stadium||30000|
tlsa|H. A. Chapman Stadium||30000|
uab|Protective Stadium||45000|
usf|Raymond James Stadium||65618|
utsa|Alamodome||64000|
bsu|Albertsons Stadium|The Blue|36387|blue
csu|Canvas Stadium||41000|
fres|Valley Children's Stadium||40727|
orst|Reser Stadium||35548|
sdsu|Snapdragon Stadium||35000|
txst|UFCU Stadium||30000|
usu|Maverik Stadium||25513|
wsu|Martin Stadium||32952|
af|Falcon Stadium||46692|
haw|Clarence T. C. Ching Athletics Complex||15194|
nev|Mackay Stadium||27000|
unm|University Stadium||39224|
ndsu|Fargodome||18700|
niu|Huskie Stadium||23595|
sjsu|CEFCU Stadium||21520|
unlv|Allegiant Stadium||65000|
utep|Sun Bowl||51500|
wyo|War Memorial Stadium||29181|
app|Kidd Brewer Stadium||30000|
arst|Centennial Bank Stadium||30406|
ccu|Brooks Stadium|Surf Turf|21000|teal
gaso|Paulson Stadium||25000|
gast|Center Parc Stadium||24333|
jmu|Bridgeforth Stadium||25000|
ull|Cajun Field|Our House|41426|
latech|Joe Aillet Stadium||28562|
mrsh|Joan C. Edwards Stadium||38227|
odu|S.B. Ballard Stadium||21944|
usa|Hancock Whitney Stadium||25450|
usm|M. M. Roberts Stadium|The Rock|36000|
troy|Veterans Memorial Stadium||30402|
ulm|Malone Stadium||30427|
del|Delaware Stadium|The Tub|18800|
fiu|Pitbull Stadium||20000|
jvst|AmFirst Stadium||24000|
kenn|Fifth Third Bank Stadium||8300|
lib|Williams Stadium||25000|
mtsu|Johnny "Red" Floyd Stadium||30788|
most|Robert W. Plaster Stadium||17500|
nmsu|Aggie Memorial Stadium||28853|
shsu|Bowers Stadium||12593|
wku|Houchens Industries-L. T. Smith Stadium||22113|
akr|InfoCision Stadium||30000|
ball|Scheumann Stadium||22500|
bgsu|Doyt L. Perry Stadium||24000|
buff|UB Stadium||25013|
cmu|Kelly/Shorts Stadium||30255|
emu|Rynearson Stadium||30200|gray
kent|Dix Stadium||25319|
m-oh|Yager Stadium||24286|
ohio|Peden Stadium||24000|
sac|Hornet Stadium||21195|
tol|Glass Bowl||26038|
umass|McGuirk Alumni Stadium||17000|
wmu|Waldo Stadium||30200|
nd|Notre Dame Stadium||77622|
conn|Rentschler Field||38066|`.split('\n').forEach(l=>{const [id,n,nick,cap,look]=l.split('|');STAD[id]={n,nick:nick||'',cap:+cap||0,look:look||''}});
/* neutral sites: postseason games and neutral-site rivalries */
const SITEV={'Rose Bowl':['Rose Bowl','Pasadena, California'],'Sugar Bowl':['Caesars Superdome','New Orleans'],'Orange Bowl':['Hard Rock Stadium','Miami Gardens, Florida'],'Cotton Bowl':['AT&T Stadium','Arlington, Texas'],'Fiesta Bowl':['State Farm Stadium','Glendale, Arizona'],'Peach Bowl':['Mercedes-Benz Stadium','Atlanta'],
 'SEC Championship':['Mercedes-Benz Stadium','Atlanta'],'Big Ten Championship':['Lucas Oil Stadium','Indianapolis'],'ACC Championship':['Bank of America Stadium','Charlotte'],'Big 12 Championship':['AT&T Stadium','Arlington, Texas'],
 'Cotton Bowl, Dallas':['Cotton Bowl','Dallas'],'Jacksonville':['EverBank Stadium','Jacksonville, Florida']};
/* Real school records (offense), keyed by team id: {s:{py:[v,name,year],...},c:{...}}.
   Every number here agreed in at least two independent sources (see HANDOFF section 6). */
const SREC={
 ala:{"s":{"py":[4872,"Bryce Young","2021"],"ptd":[47,"Bryce Young","2021"],"ry":[2219,"Derrick Henry","2015"],"rtd":[28,"Derrick Henry","2015"],"recy":[1856,"DeVonta Smith","2020"],"rtd2":[23,"DeVonta Smith","2020"]},"c":{"py":[9019,"A. J. McCarron","2010–13"],"ptd":[87,"Tua Tagovailoa","2017–19"],"ry":[3843,"Najee Harris","2017–20"],"rtd":[42,"Mark Ingram II / Derrick Henry","2008–10 / 2013–15"],"recy":[3965,"DeVonta Smith","2017–20"],"rtd2":[46,"DeVonta Smith","2017–20"]}},
 lsu:{"s":{"py":[5671,"Joe Burrow","2019"],"ptd":[60,"Joe Burrow","2019"],"ry":[1953,"Leonard Fournette","2015"],"rtd":[22,"Leonard Fournette","2015"],"recy":[1780,"Ja'Marr Chase","2019"],"rtd2":[20,"Ja'Marr Chase","2019"]},"c":{"py":[9115,"Tommy Hodson","1986–89"],"ptd":[76,"Joe Burrow","2018–19"],"ry":[4557,"Kevin Faulk","1995–98"],"rtd":[46,"Kevin Faulk","1995–98"],"recy":[3003,"Malik Nabers","2021–23"],"rtd2":[26,"Dwayne Bowe","2003–06"]}},
 ark:{"s":{"py":[3869,"Ryan Mallett","2010"],"ry":[1830,"Darren McFadden","2007"],"rtd":[20,"Alex Collins","2015"],"recy":[1335,"Cobi Hamilton","2012"],"rtd2":[12,"Jarius Wright","2011"]},"c":{"ry":[4590,"Darren McFadden","2005–07"],"recy":[2934,"Jarius Wright","2008–11"],"rtd2":[27,"Marcus Monk","2004–07"]}},
 aub:{"s":{"ptd":[30,"Cam Newton","2010"],"ry":[1816,"Tre Mason","2013"],"recy":[1068,"Ronney Daniels","1999"],"rtd2":[12,"Terry Beasley","1971"]},"c":{"py":[8016,"Stan White","1990–93"],"ry":[4303,"Bo Jackson","1982–85"],"rtd":[45,"Carnell Williams","2001–04"],"recy":[2507,"Terry Beasley","1969–71"],"rtd2":[29,"Terry Beasley","1969–71"]}},
 fla:{"s":{"py":[4283,"Kyle Trask","2020"],"ptd":[43,"Kyle Trask","2020"],"ry":[1599,"Emmitt Smith","1989"],"rtd":[23,"Tim Tebow","2007"],"recy":[1357,"Travis McGriff","1998"],"rtd2":[18,"Reidel Anthony","1996"]},"c":{"py":[11213,"Chris Leak","2003–06"],"ptd":[114,"Danny Wuerffel","1993–96"],"ry":[4163,"Errict Rhett","1990–93"],"rtd":[57,"Tim Tebow","2006–09"],"recy":[2563,"Carlos Alvarez","1969–71"]}},
 uga:{"s":{"py":[4127,"Stetson Bennett","2022"],"ptd":[36,"Aaron Murray","2012"],"ry":[1891,"Herschel Walker","1981"],"rtd":[19,"Garrison Hearst","1992"],"recy":[1004,"Terrence Edwards","2002"],"rtd2":[13,"Brock Bowers","2021"]},"c":{"py":[13166,"Aaron Murray","2010–13"],"ry":[5259,"Herschel Walker","1980–82"],"rtd":[49,"Herschel Walker","1980–82"],"recy":[3093,"Terrence Edwards","1999–02"],"rtd2":[30,"Terrence Edwards","1999–02"]}},
 uk:{"s":{"py":[4275,"Tim Couch","1998"],"ptd":[40,"Andre' Woodson","2007"],"ry":[1600,"Moe Williams","1995"],"rtd":[19,"Benny Snell","2017"],"recy":[1334,"Wan'Dale Robinson","2021"]},"c":{"py":[10354,"Jared Lorenzen","2000–03"],"ry":[3873,"Benny Snell","2016–18"],"rtd":[48,"Benny Snell","2016–18"],"recy":[2899,"Craig Yeast","1995–98"]}},
 miss:{"s":{"py":[4279,"Jaxson Dart","2024"],"ptd":[31,"Eli Manning","2001"],"ry":[1567,"Quinshon Judkins / Kewan Lacy","2022 / 2025"],"recy":[1320,"A. J. Brown","2018"],"rtd2":[11,"Laquon Treadwell","2015"]},"c":{"ptd":[84,"Eli Manning","2000–03"],"ry":[3060,"Deuce McAllister","1997–00"],"recy":[2984,"A. J. Brown","2016–18"]}},
 msst:{"s":{"py":[4739,"Will Rogers","2021"],"ptd":[36,"Will Rogers","2021"],"ry":[1391,"Anthony Dixon","2009"],"rtd":[19,"Vick Ballard","2010"],"recy":[1054,"Brenen Thompson","2025"]},"c":{"ry":[3994,"Anthony Dixon","2006–09"],"rtd":[46,"Nick Fitzgerald","2015–18"],"recy":[2528,"Fred Ross","2013–16"]}},
 miz:{"s":{"py":[4335,"Chase Daniel","2008"],"ptd":[44,"Drew Lock","2017"],"ry":[1649,"Ahmad Hardy","2025"],"rtd":[18,"Brad Smith","2003"],"recy":[1781,"Danario Alexander","2009"],"rtd2":[14,"Danario Alexander","2009"]},"c":{"py":[12515,"Chase Daniel","2005–08"],"ptd":[101,"Chase Daniel","2005–08"],"ry":[4289,"Brad Smith","2002–05"],"rtd":[45,"Brad Smith","2002–05"],"recy":[2778,"Danario Alexander","2006–09"]}},
 ou:{"s":{"py":[4720,"Sam Bradford","2008"],"ptd":[50,"Sam Bradford","2008"],"ry":[1925,"Adrian Peterson","2004"],"recy":[1622,"Ryan Broyles","2010"],"rtd2":[17,"Dede Westbrook","2016"]},"c":{"py":[16646,"Landry Jones","2009–12"],"ptd":[123,"Landry Jones","2009–12"],"ry":[4122,"Samaje Perine","2014–16"],"rtd":[57,"Steve Owens","1967–69"],"recy":[4586,"Ryan Broyles","2008–11"],"rtd2":[45,"Ryan Broyles","2008–11"]}},
 sc:{"s":{"rtd":[17,"Marcus Lattimore","2010"],"recy":[1517,"Alshon Jeffery","2010"],"rtd2":[13,"Sidney Rice","2005"]},"c":{"ry":[5204,"George Rogers","1977–80"],"rtd":[38,"Marcus Lattimore","2010–12"],"recy":[3045,"Bryan Edwards","2016–19"],"rtd2":[23,"Sidney Rice","2005–06"]}},
 tenn:{"s":{"py":[3819,"Peyton Manning","1997"],"ptd":[36,"Peyton Manning","1997"],"rtd":[22,"Dylan Sampson","2024"],"recy":[1298,"Robert Meachem","2006"],"rtd2":[15,"Jalin Hyatt","2022"]},"c":{"py":[11201,"Peyton Manning","1994–97"],"ptd":[89,"Peyton Manning","1994–97"],"ry":[3078,"Travis Henry","1997–00"]}},
 tex:{"s":{"py":[3859,"Colt McCoy","2008"],"ptd":[34,"Colt McCoy","2008"],"ry":[2124,"Ricky Williams","1998"],"rtd":[27,"Ricky Williams","1998"],"recy":[1485,"Jordan Shipley","2009"],"rtd2":[13,"Jordan Shipley","2009"]},"c":{"py":[13253,"Colt McCoy","2006–09"],"ptd":[112,"Colt McCoy","2006–09"]}},
 tamu:{"s":{"py":[4114,"Johnny Manziel","2013"],"ptd":[37,"Johnny Manziel","2013"],"ry":[1760,"Trayveon Williams","2018"],"rtd":[21,"Johnny Manziel","2012"],"recy":[1394,"Mike Evans","2013"],"rtd2":[13,"Josh Reynolds","2014"]},"c":{"py":[8011,"Jerrod Johnson","2007–10"],"ptd":[71,"Kellen Mond","2017–20"],"ry":[5012,"Darren Lewis","1987–90"],"rtd":[49,"Jorvorskie Lane","2005–08"],"rtd2":[34,"Jeff Fuller","2008–11"]}},
 van:{"s":{"py":[3539,"Diego Pavia","2025"],"ptd":[29,"Diego Pavia","2025"],"rtd":[14,"Zac Stacy","2011"],"recy":[1477,"Jordan Matthews","2013"],"rtd2":[14,"Allama Matthews","1982"]},"c":{"py":[8865,"Kyle Shurmur","2015–18"],"recy":[3759,"Jordan Matthews","2010–13"],"rtd2":[24,"Jordan Matthews","2010–13"]}},
 ill:{"s":{"py":[3671,"Tony Eason","1982"],"ptd":[27,"Kurt Kittner","2001"],"ry":[1697,"Mikel Leshoure","2010"],"rtd":[17,"Rashard Mendenhall","2007"],"recy":[1278,"David Williams","1984"]},"c":{"ptd":[70,"Kurt Kittner","1998–01"],"ry":[4105,"Robert Holcombe","1994–97"],"recy":[3392,"David Williams","1983–85"],"rtd2":[24,"David Williams","1983–85"]}},
 ind:{"s":{"py":[3573,"Nate Sudfeld","2015"],"ry":[2036,"Tevin Coleman","2014"],"recy":[1293,"Charlie Becker","2026"]},"c":{"py":[7879,"Nate Sudfeld","2012–15"],"ptd":[61,"Nate Sudfeld","2012–15"],"ry":[5299,"Anthony Thompson","1986–89"]}},
 iowa:{"s":{"py":[3738,"Chuck Hartlieb","1988"],"ptd":[27,"Chuck Long","1985"],"ry":[1850,"Shonn Greene","2008"],"recy":[1315,"Marvin McNutt","2011"],"rtd2":[12,"Marvin McNutt","2011"]},"c":{"py":[10461,"Chuck Long","1981–85"],"ptd":[74,"Chuck Long","1981–85"],"recy":[2861,"Marvin McNutt","2008–11"],"rtd2":[28,"Marvin McNutt","2008–11"]}},
 md:{"s":{"py":[3860,"Taulia Tagovailoa","2021"],"ptd":[26,"Scott Milanovich / Taulia Tagovailoa","1993 / 2021"],"rtd2":[12,"Torrey Smith","2010"]},"c":{"py":[11256,"Taulia Tagovailoa","2020–23"],"ptd":[76,"Taulia Tagovailoa","2020–23"],"rtd":[44,"Rick Badanjek","1982–85"],"rtd2":[21,"Jermaine Lewis","1992–95"]}},
 mich:{"s":{"py":[3331,"John Navarre","2003"],"ry":[1818,"Tim Biakabutuka","1995"],"rtd":[27,"Blake Corum","2023"],"recy":[1373,"Jeremy Gallon","2013"],"rtd2":[19,"Desmond Howard","1991"]},"c":{"py":[9715,"Chad Henne","2004–07"],"ptd":[87,"Chad Henne","2004–07"],"ry":[5040,"Mike Hart","2004–07"],"rtd":[72,"Willie Heston","1901–04"],"recy":[3541,"Braylon Edwards","2001–04"],"rtd2":[39,"Braylon Edwards","2001–04"]}},
 msu:{"s":{"py":[3395,"Jeff Smoker","2003"],"ptd":[27,"Payton Thorne","2021"],"ry":[2066,"Lorenzo White","1985"],"rtd":[22,"Javon Ringer","2008"],"recy":[1470,"Charles Rogers","2001"]},"c":{"py":[9194,"Connor Cook","2012–15"],"ptd":[71,"Connor Cook","2012–15"],"ry":[4887,"Lorenzo White","1984–87"],"rtd":[43,"Lorenzo White","1984–87"],"recy":[3086,"B.J. Cunningham","2008–11"],"rtd2":[27,"Charles Rogers","2001–02"]}},
 minn:{"s":{"py":[3253,"Tanner Morgan","2019"],"ptd":[30,"Tanner Morgan","2019"],"ry":[1665,"Mohamed Ibrahim","2022"],"recy":[1318,"Tyler Johnson","2019"],"rtd2":[13,"Tyler Johnson","2019"]},"c":{"ry":[4668,"Mohamed Ibrahim","2018–22"],"rtd":[53,"Mohamed Ibrahim","2018–22"],"recy":[3305,"Tyler Johnson","2016–19"]}},
 nw:{"s":{"ptd":[22,"Clayton Thorson","2016"],"ry":[2063,"Damien Anderson","2000"],"rtd":[23,"Damien Anderson","2000"],"recy":[1247,"Austin Carr","2016"],"rtd2":[12,"D'Wayne Bates","1996"]},"c":{"py":[10731,"Clayton Thorson","2015–18"],"ptd":[61,"Clayton Thorson","2015–18"],"ry":[4485,"Damien Anderson","1998–01"],"rtd":[41,"Justin Jackson","2014–17"],"recy":[3370,"D'Wayne Bates","1995–98"],"rtd2":[26,"D'Wayne Bates","1995–98"]}},
 osu:{"s":{"py":[4831,"Dwayne Haskins","2018"],"ptd":[50,"Dwayne Haskins","2018"],"ry":[2003,"J. K. Dobbins","2019"],"rtd":[25,"Pete Johnson","1975"],"recy":[1606,"Jaxon Smith-Njigba","2021"],"rtd2":[20,"Jeremiah Smith","2026"]},"c":{"py":[9434,"J. T. Barrett","2014–17"],"ptd":[104,"J. T. Barrett","2014–17"],"ry":[5589,"Archie Griffin","1972–75"],"recy":[4130,"Jeremiah Smith","2024–26"],"rtd2":[47,"Jeremiah Smith","2024–26"]}},
 ore:{"s":{"py":[4508,"Bo Nix","2023"],"ptd":[45,"Bo Nix","2023"],"ry":[1836,"Royce Freeman","2015"],"recy":[1383,"Troy Franklin","2023"],"rtd2":[14,"Troy Franklin","2023"]},"c":{"py":[10796,"Marcus Mariota","2012–14"],"ptd":[105,"Marcus Mariota","2012–14"],"ry":[5621,"Royce Freeman","2014–17"],"rtd":[60,"Royce Freeman","2014–17"]}},
 psu:{"s":{"py":[3614,"Trace McSorley","2016"],"ptd":[29,"Trace McSorley","2016"],"ry":[2087,"Larry Johnson","2002"],"rtd":[26,"Lydell Mitchell","1971"],"recy":[1432,"Allen Robinson","2013"]},"c":{"py":[10661,"Sean Clifford","2018–22"],"ptd":[86,"Sean Clifford","2018–22"],"ry":[4180,"Kaytron Allen","2022–25"],"rtd":[45,"Nicholas Singleton","2022–25"],"recy":[3026,"Bobby Engram","1993–95"],"rtd2":[31,"Bobby Engram","1993–95"]}},
 pur:{"s":{"py":[3985,"Curtis Painter","2006"],"ry":[1436,"Mike Alstott","1995"],"rtd":[16,"Tony Butkovich","1943"],"recy":[1361,"Charlie Jones","2022"],"rtd2":[16,"Taylor Stubblefield","2004"]},"c":{"py":[11792,"Drew Brees","1997–00"],"ptd":[90,"Drew Brees","1997–00"],"ry":[3635,"Mike Alstott","1992–95"],"rtd":[48,"Kory Sheets","2005–08"],"rtd2":[31,"Brian Alford","1994–97"]}},
 rutg:{"s":{"ry":[2012,"Ray Rice","2007"],"rtd":[24,"Ray Rice","2007"],"recy":[1371,"Kenny Britt","2008"]},"c":{"ry":[4926,"Ray Rice","2005–07"],"rtd":[49,"Ray Rice","2005–07"],"recy":[3043,"Kenny Britt","2006–08"],"rtd2":[29,"Leonte Carroo","2012–15"]}},
 ucla:{"s":{"py":[3756,"Josh Rosen","2017"],"ptd":[34,"Drew Olson","2005"],"ry":[1734,"Johnathan Franklin","2012"],"recy":[1494,"Freddie Mitchell","2000"],"rtd2":[17,"J. J. Stokes","1993"]},"c":{"py":[10708,"Cade McNown","1995–98"],"ptd":[88,"Dorian Thompson-Robinson","2018–22"],"ry":[4403,"Johnathan Franklin","2009–12"],"recy":[3020,"Danny Farmer","1996–99"],"rtd2":[28,"J. J. Stokes","1991–94"]}},
 usc:{"s":{"py":[4537,"Caleb Williams","2022"],"ptd":[42,"Caleb Williams","2022"],"rtd":[24,"LenDale White","2005"],"recy":[1721,"Marqise Lee","2012"],"rtd2":[16,"Mike Williams","2003"]},"c":{"py":[12327,"Matt Barkley","2009–12"],"ptd":[116,"Matt Barkley","2009–12"],"ry":[6245,"Charles White","1976–79"],"rtd":[52,"LenDale White","2003–05"],"recy":[3655,"Marqise Lee","2011–13"],"rtd2":[41,"Dwayne Jarrett","2004–06"]}},
 wash:{"s":{"py":[4903,"Michael Penix Jr.","2023"],"ry":[1870,"Bishop Sankey","2013"],"rtd":[24,"Corey Dillon","1996"],"recy":[1640,"Rome Odunze","2023"],"rtd2":[18,"Mario Bailey","1991"]},"c":{"py":[12296,"Jake Browning","2015–18"],"ptd":[94,"Jake Browning","2015–18"],"ry":[5323,"Myles Gaskin","2015–18"],"rtd":[57,"Myles Gaskin","2015–17"],"rtd2":[30,"Mario Bailey","1988–91"]}},
 wis:{"s":{"py":[3175,"Russell Wilson","2011"],"ptd":[33,"Russell Wilson","2011"],"ry":[2587,"Melvin Gordon","2014"],"rtd":[33,"Montee Ball","2011"],"recy":[1545,"Lee Evans","2001"],"rtd2":[13,"Lee Evans","2003"]},"c":{"py":[7686,"Darrell Bevell","1992–95"],"ry":[7125,"Ron Dayne","1996–99"],"rtd":[77,"Montee Ball","2009–12"]}},
 ariz:{"s":{"py":[4334,"Nick Foles","2011"],"ry":[1929,"Ka'Deem Carey","2012"],"rtd":[23,"Ka'Deem Carey","2012"],"recy":[1422,"Dennis Northcutt","1999"],"rtd2":[13,"Jacob Cowing","2023"]},"c":{"py":[12888,"Noah Fifita","2022–26"],"ptd":[102,"Noah Fifita","2022–26"],"ry":[4239,"Ka'Deem Carey","2011–13"],"rtd":[48,"Ka'Deem Carey","2011–13"],"recy":[3423,"Tetairoa McMillan","2022–24"],"rtd2":[32,"Juron Criner","2008–11"]}},
 asu:{"s":{"py":[4036,"Brock Osweiler","2011"],"ptd":[30,"Andrew Walter / Mike Bercovici","2004 / 2015"],"ry":[1711,"Cam Skattebo","2024"],"rtd":[21,"Cam Skattebo","2024"],"recy":[1405,"Shaun McDonald","2002"]},"c":{"py":[10617,"Andrew Walter","2001–04"],"ptd":[85,"Andrew Walter","2001–04"],"recy":[3939,"Derek Hagan","2002–05"]}},
 bay:{"s":{"py":[4309,"Nick Florence","2012"],"ptd":[37,"Robert Griffin III","2011"],"rtd":[21,"Terrance Ganaway","2011"],"recy":[1832,"Terrance Williams","2012"],"rtd2":[20,"Corey Coleman","2015"]},"c":{"py":[10366,"Robert Griffin III","2008–11"],"ptd":[78,"Robert Griffin III","2008–11"],"ry":[4213,"Shock Linwood","2013–16"],"rtd":[36,"Shock Linwood","2013–16"],"recy":[4004,"Kendall Wright","2008–11"]}},
 byu:{"s":{"py":[5188,"Ty Detmer","1990"],"ptd":[47,"Jim McMahon","1980"],"rtd":[24,"Luke Staley","2001"]},"c":{"py":[15031,"Ty Detmer","1988–91"],"ptd":[121,"Ty Detmer","1988–91"],"ry":[3901,"Jamaal Williams","2012–16"],"rtd2":[33,"Cody Hoffman","2010–13"]}},
 cin:{"s":{"py":[3543,"Gino Guidugli","2002"],"ptd":[31,"Ben Mauk / Gunner Kiel","2007 / 2014"],"rtd":[19,"Michael Warren II / Jerome Ford","2018 / 2021"],"recy":[1276,"Mardy Gilyard","2008"]},"c":{"py":[11453,"Gino Guidugli","2001–04"],"ptd":[87,"Desmond Ridder","2018–21"],"rtd2":[26,"Chris Moore","2012–15"]}},
 colo:{"s":{"py":[4134,"Shedeur Sanders","2024"],"ptd":[37,"Shedeur Sanders","2024"],"ry":[2055,"Rashaan Salaam","1994"],"rtd":[24,"Rashaan Salaam","1994"],"recy":[1343,"Paul Richardson","2013"]},"c":{"py":[9763,"Sefo Liufau","2013–16"],"ry":[3940,"Eric Bieniemy","1987–90"],"rtd":[41,"Eric Bieniemy","1987–90"]}},
 hou:{"s":{"py":[5671,"Case Keenum","2009"],"ptd":[54,"David Klingler","1990"],"ry":[1757,"Robert Newhouse","1971"],"rtd":[21,"Greg Ward Jr.","2015"],"recy":[1752,"Patrick Edwards","2011"]},"c":{"py":[19217,"Case Keenum","2007–11"],"ptd":[155,"Case Keenum","2007–11"],"ry":[3636,"Ketric Sanford","1996–99"],"recy":[4507,"Patrick Edwards","2008–11"],"rtd2":[43,"Patrick Edwards","2008–11"]}},
 isu:{"s":{"py":[3982,"Brock Purdy","2019"],"ptd":[27,"Brock Purdy","2019"],"ry":[2185,"Troy Davis","1996"],"rtd":[21,"Troy Davis","1996"],"recy":[1318,"Hakeem Butler","2018"],"rtd2":[10,"Allen Lazard","2017"]},"c":{"py":[12170,"Brock Purdy","2018–21"],"ptd":[81,"Brock Purdy","2018–21"],"ry":[4382,"Troy Davis","1994–96"],"rtd":[50,"Breece Hall","2019–21"],"recy":[3360,"Allen Lazard","2014–17"],"rtd2":[31,"Todd Blythe","2004–07"]}},
 ku:{"s":{"py":[3888,"Todd Reesing","2008"],"ptd":[33,"Todd Reesing","2007"],"ry":[1457,"Jon Cornish","2006"],"rtd":[17,"June Henley","1996"],"recy":[1407,"Dezmon Briscoe","2008"],"rtd2":[15,"Dezmon Briscoe","2008"]},"c":{"py":[11194,"Todd Reesing","2006–09"],"ptd":[90,"Todd Reesing","2006–09"],"ry":[4343,"Devin Neal","2021–24"],"rtd":[49,"Devin Neal","2021–24"],"recy":[3240,"Dezmon Briscoe","2007–09"],"rtd2":[31,"Dezmon Briscoe","2007–09"]}},
 ksu:{"s":{"py":[3501,"Jake Waters","2014"],"ptd":[25,"Avery Johnson","2024"],"ry":[1986,"Darren Sproles","2003"],"rtd":[27,"Collin Klein","2011"],"recy":[1606,"Jordy Nelson","2007"],"rtd2":[14,"Quincy Morgan","2000"]},"c":{"py":[8078,"Josh Freeman","2006–08"],"ptd":[58,"Avery Johnson","2023–26"],"ry":[4979,"Darren Sproles","2001–04"],"recy":[3710,"Tyler Lockett","2011–14"],"rtd2":[29,"Tyler Lockett","2011–14"]}},
 okst:{"s":{"py":[4904,"Mason Rudolph","2017"],"ry":[2850,"Barry Sanders","1988"],"rtd":[42,"Barry Sanders","1988"],"recy":[1782,"Justin Blackmon","2010"],"rtd2":[20,"Justin Blackmon","2010"]},"c":{"py":[13618,"Mason Rudolph","2014–17"],"ptd":[92,"Mason Rudolph","2014–17"],"recy":[4472,"James Washington","2014–17"],"rtd2":[42,"Rashaun Woods","2000–03"]}},
 tcu:{"s":{"py":[3949,"Josh Hoover","2024"],"ptd":[33,"Trevone Boykin","2014"],"ry":[2158,"LaDainian Tomlinson","2000"],"rtd":[22,"LaDainian Tomlinson","2000"],"recy":[1327,"Josh Doctson","2015"]},"c":{"py":[10728,"Trevone Boykin","2012–15"],"ptd":[86,"Trevone Boykin","2012–15"],"ry":[5263,"LaDainian Tomlinson","1997–00"],"rtd":[54,"LaDainian Tomlinson","1997–00"]}},
 ttu:{"s":{"py":[5833,"B. J. Symons","2003"],"ptd":[52,"B. J. Symons","2003"],"ry":[2084,"Byron Hanspard","1996"],"recy":[1962,"Michael Crabtree","2007"],"rtd2":[22,"Michael Crabtree","2007"]},"c":{"py":[15793,"Graham Harrell","2005–08"],"ptd":[134,"Graham Harrell","2005–08"],"ry":[4219,"Byron Hanspard","1994–96"],"rtd":[50,"Taurean Henderson","2002–05"],"recy":[3286,"Jakeem Grant","2012–15"],"rtd2":[41,"Michael Crabtree","2007–08"]}},
 ucf:{"s":{"py":[4037,"McKenzie Milton","2017"],"ry":[2567,"Kevin Smith","2007"],"rtd":[29,"Kevin Smith","2007"],"recy":[1241,"Gabe Davis","2019"]},"c":{"py":[11412,"Daunte Culpepper","1995–98"],"ptd":[84,"Daunte Culpepper","1995–98"],"ry":[4679,"Kevin Smith","2005–07"],"rtd":[45,"Kevin Smith","2005–07"]}},
 utah:{"s":{"py":[4322,"Scott Mitchell","1988"],"ptd":[33,"Devon Dampier","2026"],"ry":[1519,"John White","2011"],"rtd":[21,"Tavion Thomas","2021"],"recy":[1188,"David Reed","2009"]},"c":{"py":[8981,"Scott Mitchell","1987–89"],"ptd":[69,"Scott Mitchell","1987–89"],"ry":[4067,"Zack Moss","2016–19"],"rtd":[38,"Zack Moss","2016–19"]}},
 wvu:{"s":{"py":[4385,"Geno Smith","2011"],"ptd":[42,"Geno Smith","2012"],"ry":[1744,"Steve Slaton","2006"],"rtd":[21,"Michael Hawkins Jr.","2026"],"recy":[1622,"Stedman Bailey","2012"]},"c":{"py":[11662,"Geno Smith","2009–12"],"ptd":[98,"Geno Smith","2009–12"],"ry":[5164,"Avon Cobourne","1999–02"],"rtd":[50,"Steve Slaton","2005–07"],"recy":[3413,"Tavon Austin","2009–12"],"rtd2":[41,"Stedman Bailey","2010–12"]}},
 bc:{"s":{"py":[4507,"Matt Ryan","2007"],"ptd":[31,"Matt Ryan","2007"],"ry":[2177,"Andre Williams","2013"],"rtd2":[12,"Zay Flowers","2022"]},"c":{"py":[10579,"Doug Flutie","1981–84"],"ry":[4382,"A. J. Dillon","2017–19"],"rtd":[38,"A. J. Dillon","2017–19"],"recy":[3056,"Zay Flowers","2019–22"],"rtd2":[29,"Zay Flowers","2019–22"]}},
 cal:{"s":{"py":[4719,"Jared Goff","2015"],"ptd":[43,"Jared Goff","2015"],"ry":[2018,"J. J. Arrington","2004"],"rtd":[15,"J. J. Arrington","2004"],"rtd2":[14,"Sean Dawkins","1992"]},"c":{"py":[12200,"Jared Goff","2013–15"],"ptd":[96,"Jared Goff","2013–15"],"ry":[3367,"Russell White","1990–92"],"rtd":[35,"Russell White","1990–92"],"rtd2":[31,"Sean Dawkins","1990–92"]}},
 clem:{"s":{"py":[4593,"Deshaun Watson","2016"],"ry":[1658,"Travis Etienne","2018"],"rtd":[24,"Travis Etienne","2018"],"recy":[1464,"Sammy Watkins","2013"],"rtd2":[18,"DeAndre Hopkins","2012"]},"c":{"py":[11904,"Tajh Boyd","2010–13"],"ptd":[107,"Tajh Boyd","2010–13"],"ry":[4952,"Travis Etienne","2017–20"],"rtd":[70,"Travis Etienne","2017–20"],"recy":[3391,"Sammy Watkins","2011–13"],"rtd2":[27,"DeAndre Hopkins","2010–12"]}},
 duke:{"s":{"py":[3973,"Darian Mensah","2025"],"ptd":[34,"Darian Mensah","2025"],"rtd":[21,"Nate Sheppard","2026"],"recy":[1360,"Jamison Crowder","2013"]},"c":{"py":[10065,"Thaddeus Lewis","2006–09"],"ptd":[67,"Thaddeus Lewis","2006–09"],"rtd":[32,"Nate Sheppard","2025–26"],"recy":[3749,"Conner Vernon","2009–12"]}},
 fsu:{"s":{"py":[4167,"Chris Weinke","2000"],"ptd":[40,"Jameis Winston","2013"],"ry":[1765,"Dalvin Cook","2016"],"recy":[1496,"Ron Sellers","1968"],"rtd2":[15,"Andre Cooper","1995"]},"c":{"py":[9839,"Chris Weinke","1997–00"],"ptd":[79,"Chris Weinke","1997–00"],"ry":[4464,"Dalvin Cook","2014–16"],"rtd":[46,"Dalvin Cook","2014–16"],"recy":[3830,"Rashad Greene","2011–14"]}},
 gt:{"s":{"py":[3085,"George Godsey","2001"],"ry":[1562,"Eddie Lee Ivery","1978"],"rtd":[20,"Tevin Washington","2012"],"recy":[1202,"Calvin Johnson","2006"],"rtd2":[15,"Calvin Johnson","2006"]},"c":{"ptd":[65,"Joe Hamilton","1996–99"],"ry":[4066,"Robert Lavette","1981–84"],"rtd":[45,"Robert Lavette","1981–84"],"recy":[2927,"Calvin Johnson","2004–06"],"rtd2":[28,"Calvin Johnson","2004–06"]}},
 lou:{"s":{"py":[4042,"Chris Redman","1998"],"ptd":[31,"Teddy Bridgewater","2013"],"ry":[1601,"Lamar Jackson","2017"],"rtd":[23,"Michael Bush","2005"],"recy":[1276,"Tutu Atwell","2019"]},"c":{"py":[12541,"Chris Redman","1996–99"],"ptd":[84,"Chris Redman","1996–99"],"ry":[4132,"Lamar Jackson","2015–17"],"rtd":[50,"Lamar Jackson / Malik Cunningham","2015–17 / 2018–22"]}},
 mia:{"s":{"py":[4313,"Cam Ward","2024"],"ry":[1753,"Willis McGahee","2002"],"rtd":[28,"Willis McGahee","2002"],"recy":[1211,"Malachi Toney","2025"],"rtd2":[13,"Leonard Hankerson","2010"]},"c":{"py":[9968,"Brad Kaaya","2014–16"],"ptd":[86,"Ken Dorsey","1999–02"],"ry":[3519,"Duke Johnson","2012–14"],"recy":[2844,"Xavier Restrepo","2020–24"],"rtd2":[26,"Michael Irvin","1985–87"]}},
 ncst:{"s":{"py":[4491,"Philip Rivers","2003"],"ry":[1350,"Ted Brown","1978"],"recy":[1604,"Torry Holt","1998"],"rtd2":[16,"Torry Holt","1997"]},"c":{"py":[13484,"Philip Rivers","2000–18"],"ptd":[95,"Philip Rivers","2000–03"],"ry":[4602,"Ted Brown","1975–78"],"rtd":[49,"Ted Brown","1975–78"],"recy":[3379,"Torry Holt","1995–98"],"rtd2":[31,"Torry Holt","1995–98"]}},
 unc:{"s":{"py":[4321,"Drake Maye","2022"],"ptd":[38,"Sam Howell / Drake Maye","2019 / 2022"],"ry":[1720,"Don McCauley","1970"],"recy":[1335,"Josh Downs","2021"],"rtd2":[12,"Hakeem Nicks","2008"]},"c":{"py":[10283,"Sam Howell","2019–21"],"ptd":[92,"Sam Howell","2019–21"],"rtd":[43,"Leon Johnson","1993–96"],"rtd2":[25,"Quinshad Davis","2012–15"]}},
 pitt:{"s":{"py":[4319,"Kenny Pickett","2021"],"ptd":[42,"Kenny Pickett","2021"],"ry":[2150,"Tony Dorsett","1976"],"rtd":[26,"James Conner","2014"],"recy":[1672,"Larry Fitzgerald","2003"],"rtd2":[22,"Larry Fitzgerald","2003"]},"c":{"py":[12303,"Kenny Pickett","2017–21"],"ptd":[81,"Kenny Pickett","2017–21"],"recy":[3361,"Tyler Boyd","2013–15"],"rtd2":[34,"Larry Fitzgerald","2002–03"]}},
 smu:{"s":{"py":[3929,"Shane Buechele","2019"],"ry":[1617,"Eric Dickerson","1982"],"recy":[1355,"Rashee Rice","2022"],"rtd2":[15,"James Proche","2019"]},"c":{"py":[11223,"Kevin Jennings","2022–26"],"ry":[4450,"Eric Dickerson","1979–82"],"rtd":[47,"Eric Dickerson","1979–82"]}},
 stan:{"s":{"py":[3627,"Steve Stenstrom","1993"],"ry":[2118,"Bryce Love","2017"],"rtd":[28,"Toby Gerhart","2009"],"rtd2":[14,"James Lofton / J. J. Arcega-Whiteside","1977 / 2018"]},"c":{"ptd":[82,"Andrew Luck","2009–11"],"ry":[4300,"Stepfan Taylor","2009–12"],"rtd":[44,"Toby Gerhart","2006–09"],"rtd2":[32,"Ken Margerum","1977–80"]}},
 syr:{"s":{"py":[4779,"Kyle McCord","2024"],"ry":[1496,"Sean Tucker","2021"],"recy":[1482,"Amba Etta-Tawo","2016"]},"c":{"py":[9340,"Eric Dungey","2015–18"],"ptd":[77,"Donovan McNabb","1995–98"]}},
 uva:{"s":{"py":[4449,"Brennan Armstrong","2021"],"ptd":[31,"Brennan Armstrong","2021"],"ry":[1798,"Thomas Jones","1999"],"recy":[1426,"Malik Washington","2023"],"rtd2":[13,"Herman Moore","1990"]},"c":{"py":[9034,"Brennan Armstrong","2018–22"],"ptd":[58,"Brennan Armstrong","2018–22"],"ry":[3998,"Thomas Jones","1996–99"]}},
 vt:{"s":{"py":[3546,"Jerod Evans","2016"],"ptd":[29,"Jerod Evans","2016"],"ry":[1709,"David Wilson","2011"],"rtd":[27,"Lee Suggs","2000"],"recy":[1164,"Isaiah Ford","2015"],"rtd2":[11,"Isaiah Ford","2015"]},"c":{"py":[9003,"Logan Thomas","2010–13"],"ry":[3767,"Cyrus Lawrence","1979–82"],"rtd":[53,"Lee Suggs","1999–02"],"recy":[3027,"Cam Phillips","2014–17"]}},
 wake:{"s":{"py":[4228,"Sam Hartman","2021"],"ptd":[39,"Sam Hartman","2021"]},"c":{"py":[12967,"Sam Hartman","2018–22"],"ptd":[110,"Sam Hartman","2018–22"],"ry":[4032,"Chris Barclay","2002–05"],"rtd":[40,"Chris Barclay","2002–05"]}},
 nd:{"s":{"py":[3919,"Brady Quinn","2005"],"ptd":[37,"Brady Quinn","2006"],"rtd":[18,"Audric Estimé","2023"],"recy":[1496,"Golden Tate","2009"],"rtd2":[15,"Will Fuller","2014"]},"c":{"py":[11762,"Brady Quinn","2003–06"],"ptd":[95,"Brady Quinn","2003–06"],"ry":[4318,"Autry Denson","1995–98"],"rtd":[49,"Allen Pinkett","1982–85"],"recy":[3686,"Michael Floyd","2008–11"],"rtd2":[37,"Michael Floyd","2008–11"]}},
 army:{"s":{"rtd":[32,"Bryson Daily","2024"]},"c":{"ptd":[38,"Leamon Hall","1974–77"]}},
 bgsu:{"s":{"py":[4946,"Matt Johnson","2015"],"ptd":[46,"Matt Johnson","2015"],"recy":[1770,"Freddie Barnes","2009"],"rtd2":[19,"Freddie Barnes","2009"]},"c":{"py":[10280,"Brian McClure","1982–85"],"ptd":[73,"Matt Johnson","2012–15"],"rtd":[43,"Josh Harris","2000–03"],"recy":[3450,"Charles Sharon","2002–05"],"rtd2":[34,"Charles Sharon","2002–05"]}},
 bsu:{"s":{"py":[4356,"Ryan Dinwiddie","2003"],"ry":[2601,"Ashton Jeanty","2024"],"rtd":[29,"Ashton Jeanty","2024"],"recy":[1511,"Cedrick Wilson Jr.","2017"]},"c":{"py":[14667,"Kellen Moore","2008–11"],"ptd":[142,"Kellen Moore","2008–11"],"ry":[4769,"Ashton Jeanty","2022–24"],"rtd":[58,"Ian Johnson","2005–08"],"recy":[3601,"Thomas Sperbeck","2013–16"],"rtd2":[39,"Austin Pettis","2007–10"]}},
 ccu:{"s":{"ptd":[29,"Tyler Thigpen","2006"],"rtd2":[16,"Jerome Simpson","2006"]},"c":{"recy":[2825,"Jaivon Heiligh","2018–21"]}},
 cmu:{"s":{"py":[3848,"Cooper Rush","2015"],"ry":[1890,"Brian Pruitt","1994"],"rtd":[20,"Brian Pruitt","1994"]},"c":{"py":[12905,"Dan LeFevour","2006–09"],"ptd":[102,"Dan LeFevour","2006–09"],"rtd":[47,"Dan LeFevour","2006–09"],"recy":[3700,"Titus Davis","2011–14"],"rtd2":[37,"Titus Davis","2011–14"]}},
 csu:{"s":{"ptd":[32,"Garrett Grayson","2014"],"ry":[1741,"Kapri Bibbs","2013"],"recy":[1750,"Rashard Higgins","2014"],"rtd2":[17,"Rashard Higgins","2014"]},"c":{"ptd":[70,"Nick Stevens","2014–17"],"ry":[4813,"Steve Bartalo","1983–86"],"rtd":[46,"Steve Bartalo","1983–86"],"recy":[3649,"Rashard Higgins","2013–15"]}},
 ecu:{"s":{"py":[4736,"Shane Carden","2014"],"ptd":[37,"Dominique Davis","2010"],"recy":[1746,"Zay Jones","2016"]},"c":{"ptd":[97,"Holton Ahlers","2018–22"],"ry":[3745,"Junior Smith","1991–94"],"recy":[4541,"Justin Hardy","2011–14"],"rtd2":[35,"Justin Hardy","2011–14"]}},
 fres:{"s":{"ptd":[50,"Derek Carr","2013"],"ry":[1808,"Ryan Mathews","2009"],"rtd":[19,"Ryan Mathews","2009"],"rtd2":[24,"Davante Adams","2013"]},"c":{"ptd":[113,"Derek Carr","2009–13"],"ry":[4647,"Robbie Rouse","2009–12"],"rtd":[40,"Ronnie Rivers","2017–21"],"rtd2":[38,"Davante Adams","2012–13"]}},
 latech:{"s":{"py":[4943,"Tim Rattay","1998"],"ptd":[46,"Tim Rattay","1998"],"rtd":[27,"Kenneth Dixon","2012"],"recy":[1996,"Troy Edwards","1998"],"rtd2":[27,"Troy Edwards","1998"]},"c":{"py":[12994,"Luke McCown","2000–03"],"ptd":[115,"Tim Rattay","1997–99"]}},
 "m-oh":{"s":{"py":[4486,"Ben Roethlisberger","2003"],"ptd":[37,"Ben Roethlisberger","2003"],"ry":[1787,"Travis Prentice","1998"],"rtd":[25,"Travis Prentice","1997"]},"c":{"py":[12013,"Zac Dysert","2009–12"],"ptd":[84,"Ben Roethlisberger","2001–03"],"ry":[5596,"Travis Prentice","1996–99"],"rtd":[73,"Travis Prentice","1996–99"],"recy":[3697,"Ryne Robinson","2003–06"]}},
 mem:{"s":{"ry":[1964,"DeAngelo Williams","2005"],"rtd":[22,"DeAngelo Williams / Darrell Henderson","2004 / 2018"],"recy":[1462,"Anthony Miller","2017"],"rtd2":[18,"Anthony Miller","2017"]},"c":{"py":[14278,"Seth Henigan","2021–24"],"ptd":[104,"Seth Henigan","2021–24"],"ry":[6026,"DeAngelo Williams","2002–05"],"rtd":[55,"DeAngelo Williams","2002–05"],"recy":[3590,"Anthony Miller","2015–17"],"rtd2":[37,"Anthony Miller","2015–17"]}},
 mrsh:{"s":{"py":[4902,"Tony Petersen","1987"],"ptd":[40,"Rakeem Cato","2014"],"ry":[1833,"Chris Parker","1995"],"recy":[1757,"Mike Barber","1987"],"rtd2":[28,"Randy Moss","1996"]},"c":{"py":[14079,"Rakeem Cato","2011–14"],"ptd":[131,"Rakeem Cato","2011–14"],"recy":[4262,"Mike Barber","1985–88"],"rtd2":[53,"Randy Moss","1996–97"]}},
 navy:{"s":{"py":[2628,"Jim Kubiak","1993"],"ptd":[13,"Ricky Dobbs / Blake Horvath / Jackson Gutierrez","2010 / 2024 / 2026"]},"c":{"py":[6008,"Jim Kubiak","1991–94"],"ry":[4559,"Keenan Reynolds","2012–15"],"rtd":[88,"Keenan Reynolds","2012–15"],"recy":[1994,"Eli Heidenreich","2023–25"],"rtd2":[16,"Eli Heidenreich","2023–25"]}},
 nev:{"s":{"ptd":[36,"Carson Strong","2021"],"ry":[1883,"Stefphon Jefferson","2012"],"rtd":[24,"Stefphon Jefferson","2012"],"recy":[2060,"Trevor Insley","1999"]},"c":{"py":[10901,"David Neill","1998–01"],"ptd":[82,"Colin Kaepernick","2007–10"],"ry":[5333,"Frank Hawkins","1977–80"],"rtd":[59,"Colin Kaepernick","2007–10"],"recy":[5005,"Trevor Insley","1996–99"]}},
 niu:{"s":{"py":[3216,"Chandler Harnish","2011"],"ry":[1976,"LeShon Johnson","1993"],"recy":[1215,"Dave Petzke","1978"]},"c":{"py":[8944,"Chandler Harnish","2008–11"],"ptd":[68,"Chandler Harnish","2008–11"]}},
 orst:{"s":{"py":[4662,"Sean Mannion","2013"],"ptd":[37,"Sean Mannion","2013"],"ry":[1690,"Steven Jackson","2002"],"rtd":[21,"Jacquizz Rodgers","2009"],"recy":[1730,"Brandin Cooks","2013"]},"c":{"py":[13600,"Sean Mannion","2011–14"],"ptd":[83,"Sean Mannion","2011–14"],"recy":[3924,"Mike Hass","2002–05"],"rtd2":[24,"Brandin Cooks","2011–13"]}},
 rice:{"s":{"py":[4119,"Chase Clement","2008"],"ptd":[44,"Chase Clement","2008"],"ry":[1692,"Trevor Cobb","1991"],"recy":[1329,"James Casey","2008"],"rtd2":[21,"Jarett Dillard","2006"]},"c":{"py":[9785,"Chase Clement","2005–08"],"ptd":[99,"Chase Clement","2005–08"],"ry":[4948,"Trevor Cobb","1989–92"],"rtd":[38,"Trevor Cobb","1989–92"],"rtd2":[60,"Jarett Dillard","2005–08"]}},
 sdsu:{"s":{"ptd":[39,"Dennis Shaw","1969"],"ry":[2248,"Rashaad Penny","2017"],"recy":[1785,"J. R. Tolver","2002"]},"c":{"py":[12690,"Ryan Lindley","2008–11"],"ptd":[90,"Ryan Lindley","2008–11"],"ry":[6405,"Donnel Pumphrey","2013–16"],"rtd":[62,"Donnel Pumphrey","2013–16"],"recy":[3572,"J. R. Tolver","1999–02"]}},
 troy:{"s":{"py":[4254,"Levi Brown","2009"],"ry":[1661,"Kimani Vidal","2023"]},"c":{"py":[13477,"Corey Robinson","2010–13"],"ptd":[81,"Corey Robinson","2010–13"],"ry":[4010,"Kimani Vidal","2020–23"]}},
 wku:{"s":{"py":[5967,"Bailey Zappe","2021"],"ptd":[62,"Bailey Zappe","2021"],"ry":[1730,"Antonio Andrews","2013"],"recy":[1902,"Jerreth Sterns","2021"],"rtd2":[17,"Taywan Taylor / Taywan Taylor / Jerreth Sterns","2015 / 2016 / 2021"]},"c":{"py":[12855,"Brandon Doughty","2011–15"],"ptd":[111,"Brandon Doughty","2011–15"],"recy":[4234,"Taywan Taylor","2013–16"],"rtd2":[41,"Taywan Taylor","2013–16"]}},
 wmu:{"s":{"py":[3873,"Alex Carder","2011"],"ptd":[36,"Tim Hiller","2008"],"ry":[1668,"Shawn Faulkner","1983"],"recy":[1911,"Jordan White","2011"],"rtd2":[19,"Corey Davis","2016"]},"c":{"recy":[5285,"Corey Davis","2013–16"],"rtd2":[52,"Corey Davis","2013–16"]}},
 wsu:{"s":{"py":[5579,"Anthony Gordon","2019"],"ptd":[48,"Anthony Gordon","2019"],"ry":[1900,"Jerome Harrison","2005"],"recy":[1483,"Vince Mayle","2014"]},"c":{"py":[14481,"Luke Falk","2014–17"],"ptd":[119,"Luke Falk","2014–17"],"ry":[3519,"Rueben Mayes","1982–85"]}}
};
return {ST,REG,near,RIV,rivalry,rivKey,BOWLS,P4,G6,NFL,HEIS:H,CHAMPS:C,REC,SREC,STAD,SITEV};
})();

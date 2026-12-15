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
  c:{py:[16646,'Landry Jones','Oklahoma','2009–12'],ptd:[134,'Graham Harrell','Texas Tech','2005–08'],ry:[5540,'Cedric Benson','Texas','2001–04'],rtd:[64,'Cedric Benson / Ricky Williams','Texas','2001–04 / 1996–98'],recy:[4586,'Ryan Broyles','Oklahoma','2008–11'],rtd2:[45,'Ryan Broyles','Oklahoma','2008–11']}},
 ACC:{s:{py:[4779,'Kyle McCord','Syracuse','2024'],ptd:[42,'Kenny Pickett','Pitt','2021'],ry:[2177,'Andre Williams','Boston College','2013'],rtd:[26,'James Conner','Pitt','2014'],recy:[1604,'Torry Holt','NC State','1998'],rtd2:[18,'DeAndre Hopkins','Clemson','2012']},
  c:{py:[13484,'Philip Rivers','NC State','2000–03'],ptd:[110,'Sam Hartman','Wake Forest','2018–23'],ry:[4952,'Travis Etienne','Clemson','2017–20'],rtd:[70,'Travis Etienne','Clemson','2017–20'],recy:[3830,'Rashad Greene','Florida State','2011–14'],rtd2:[38,'Clarkston Hines','Duke','1986–89']}},
 AAC:{s:{py:[4736,'Shane Carden','East Carolina','2014'],ptd:null,ry:[2017,'Malcolm Perry','Navy','2019'],rtd:[32,'Bryson Daily','Army','2024'],recy:null,rtd2:null},
  c:{py:null,ptd:[104,'Seth Henigan / Clayton Tune','Memphis / Houston','2021–24 / 2018–22'],ry:null,rtd:null,recy:[3949,'James Proche','SMU','2016–19'],rtd2:[39,'James Proche','SMU','2016–19']}},
 MWC:{s:{py:[5083,'Derek Carr','Fresno State','2013'],ptd:[50,'Derek Carr','Fresno State','2013'],ry:[2601,'Ashton Jeanty','Boise State','2024'],rtd:[31,'Kapri Bibbs','Colorado State','2013'],recy:[1785,'J.R. Tolver','San Diego State','2002'],rtd2:[24,'Davante Adams','Fresno State','2013']},
  c:{py:[13581,'Brett Rypien','Boise State','2015–18'],ptd:[94,'Max Hall','BYU','2007–09'],ry:[6405,'Donnel Pumphrey','San Diego State','2013–16'],rtd:null,recy:[3649,'Rashard Higgins','Colorado State','2013–15'],rtd2:null}},
 P12:{s:{py:[5579,'Anthony Gordon','Washington State','2019'],ptd:[48,'Anthony Gordon','Washington State','2019'],ry:[2342,'Marcus Allen','USC','1981'],rtd:[28,'Toby Gerhart','Stanford','2009'],recy:[1730,'Brandin Cooks','Oregon State','2013'],rtd2:[17,'John Ross / J.J. Stokes / Mario Bailey','Washington / UCLA / Washington','2016 / 1993 / 1991']},
  c:{py:[14481,'Luke Falk','Washington State','2014–17'],ptd:[119,'Luke Falk','Washington State','2014–17'],ry:[5621,'Royce Freeman','Oregon','2014–17'],rtd:null,recy:[3986,'Troy Walters','Stanford','1996–99'],rtd2:[41,'Dwayne Jarrett','USC','2004–06']}},
 SBC:{s:{py:null,ptd:null,ry:null,rtd:null,recy:null,rtd2:null},
  c:{py:null,ptd:null,ry:null,rtd:null,recy:[3691,'Sam Pinckney','Coastal Carolina','2018–23'],rtd2:[29,'Eric Thomas','Troy','2010–13']}},
 CUSA:{s:{py:[5967,'Bailey Zappe','Western Kentucky','2021'],ptd:[62,'Bailey Zappe','Western Kentucky','2021'],ry:[2567,'Kevin Smith','UCF','2007'],rtd:null,recy:[1902,'Jerreth Sterns','Western Kentucky','2021'],rtd2:null},
  c:{py:[19217,'Case Keenum','Houston','2007–11'],ptd:[155,'Case Keenum','Houston','2007–11'],ry:null,rtd:null,recy:null,rtd2:[60,'Jarett Dillard','Rice','2005–08']}},
 MAC:{s:{py:[4946,'Matt Johnson','Bowling Green','2015'],ptd:[46,'Matt Johnson','Bowling Green','2015'],ry:[1928,'Garrett Wolfe','Northern Illinois','2006'],rtd:null,recy:[1911,'Jordan White','Western Michigan','2011'],rtd2:[25,'Randy Moss','Marshall','1997']},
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
tenn|Neyland Stadium|Rocky Top|101915|check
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
return {ST,REG,near,RIV,rivalry,rivKey,BOWLS,P4,G6,NFL,HEIS:H,CHAMPS:C,REC,STAD,SITEV};
})();

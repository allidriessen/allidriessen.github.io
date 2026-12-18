/* The Google Sheet (Release schedule) now controls when things open. The dates below are only a backup,
   used if the sheet cannot be reached or an item is missing from it. */
/* ===== TEACHER SETTINGS: the only file you edit during the year =====
   HOW TO EDIT SAFELY: change only the text between quotation marks and the dates.
   Every line inside a list ends with a comma, except the last one. A missing comma or
   quotation mark can stop this whole file from loading.

   release: the date (YYYY-MM-DD) something becomes visible and clickable.
            Before that date students see a blurry magnifying glass and "Not yet discovered".
   theme:   the picture inside the magnifying glass: earth, atoms, cells, dna, protein,
            chromo, punnett, tree, body. (An activity uses its unit's theme unless it has its own.)
   NOTE: titles in this file can be read by anyone who views the page source. */
window.BVL_CFG={
  teacherCode:"teacher",   // change this. Add ?preview=YOURCODE to a page address to see everything unlocked.
  siteTitle:"Exploratory Biology",   // or "Biology Simulations & Labs"
  siteSub:"Explore, experiment, and investigate. New units appear as we discover them in class.",
  /* the "Publish" tab of the Release Dates spreadsheet (published as CSV). If it cannot be read, the site falls back to the older tabs. */
  /* Teachers listed in the sign-in for each class. Add or change names between the quotation marks.
     Leave a list empty ([]) and students type their teacher's last name instead. */
  teachersByCourse:{
    hon:["Ms. Driessen","Ms. Bennett"],
    bio:["Mrs. Spraetz","Mr. Raebel","Mr. Brott","Ms. Bennett"],
    con:["Ms. Driessen"]
  },
  /* Always open for signed-in Honors students, whatever the sheet says. Remove an ID from this list to let the sheet decide again. */
  forceOpenHon:["iv/hon/rcc-exp"],
  scheduleUrl:"https://docs.google.com/spreadsheets/d/e/2PACX-1vRGoDKJrgFC0DdbtCc21l52gNYcXwonDIJwHQYxC_IvpXx9j5Y9Kzo1zUhP8CPOOwwqX5mFFDosfTKh/pub?gid=1090994197&single=true&output=csv"
};
window.BVL_UNITS=[
 {n:1,short:"Ecosystem Interactions\n& Dynamics",title:"Ecosystem Interactions & Dynamics",theme:"earth",release:"2026-08-17",activities:[
 ]},
 {n:2,short:"Matter & Energy",title:"Matter & Energy",theme:"atoms",release:"2026-09-21",activities:[
  {key:"ervl",id:"me/hon/enz-lab",group:"lab",title:"Enzymatic Reactions Virtual Lab",desc:"Guided lab: how do temperature, pH, and concentrations change enzyme activity?",url:"/me/hon/enz-lab.html",release:"2026-11-01"},   /* set the real release date (or the Google Sheet row me/hon/enz-lab) when ready */
  {key:"ers",id:"me/hon/enz-sim",group:"sim",title:"Enzymatic Reactions Simulator",desc:"",url:"/me/hon/enz-sim.html",release:"2026-09-21"},
  {key:"ersbe",id:"me/hon/enzeq-sim",group:"sim",title:"Enzymatic Reactions Simulator: Build the Equation",desc:"",url:"/me/hon/enzeq-sim.html",release:"2026-09-28"}
 ]},
 {n:3,short:"Cellular Dynamics",title:"Cellular Dynamics: The Life and Death of a Cell",theme:"cells",release:"2026-10-26",activities:[
  {key:"cce",id:"iv/hon/cce-exp",group:"lab",title:"Cancer Cell Exploration",desc:"How are cancer cells different from normal cells?",url:"/iv/hon/cce-exp.html",release:"2026-10-26"},
  {key:"crf",id:"iv/hon/crf-exp",group:"data",title:"Cancer Risk Factors: Who Gets Cancer, and Why?",desc:"Build an average day, explore cancer trends, carcinogens and prevention, and compare screening and survival across the states. Reference only; answer on your worksheet.",url:"/iv/hon/crf-exp.html",release:"2026-12-15"},   /* release date also set in the Google Sheet row iv/hon/crf-exp */
  {key:"ch",id:"iv/hon/ch-exp",group:"lab",title:"Cellular Homeostasis",desc:"",url:"/iv/hon/ch-exp.html",release:"2026-11-01"},   /* in development: set the real date when ready */
  {key:"csds",id:"iv/hon/csd-sim",group:"sim",title:"Cell Size Diffusion Simulator",desc:"Why are cells small? Compare how fast molecules fill cells of different sizes and shapes.",url:"/iv/hon/csd-sim.html",release:"2026-11-01"},   /* set the real release date (or the Google Sheet row iv/hon/csd-sim) when ready */
  {key:"memb",id:"iv/hon/mem-sim",group:"sim",title:"Cell Membrane Structure & Function",desc:"Zoom from a whole cell into the phospholipid bilayer and its proteins, then practice matching terms to structures.",url:"/iv/hon/mem-sim.html",release:"2026-11-01"},   /* set iv/hon/mem-sim */
  {key:"trans",id:"iv/hon/trans-sim",group:"sim",title:"Membrane Transport Simulator",desc:"Build your own membrane in the sandbox, then review and practice passive and active transport: diffusion, facilitated diffusion, osmosis, pumps and vesicles.",url:"/iv/hon/trans-sim.html",release:"2026-11-01"},   /* set iv/hon/trans-sim */
  {key:"comm",id:"iv/hon/ccs-sim",group:"sim",title:"Cell Communication Simulator",desc:"Follow a signal from sending cell to target cell and compare autocrine, direct, paracrine, endocrine and synaptic signaling, then practice.",url:"/iv/hon/ccs-sim.html",release:"2026-11-01"},   /* set iv/hon/ccs-sim */
  {key:"rcc",id:"iv/hon/rcc-exp",group:"lab",title:"Regulation of the Cell Cycle",desc:"How does a cell decide when to divide? Explore the cell cycle, its checkpoints, and the proteins that control them.",url:"/iv/hon/rcc-exp.html",release:"2026-11-01"},   /* in development: set the real date (or the Google Sheet row iv/hon/rcc-exp) when ready */
  {key:"rev",id:"iv/hon/unit3-review",group:"review",title:"Unit 3 Review: Practice Tests",desc:"Build a practice test from everything in Unit 3, check your answers, and track your scores over time.",url:"/iv/hon/unit3-review.html",release:"2099-01-01"}   /* hidden until released: set the real date (or the Google Sheet row iv/hon/unit3-review) */
 ]},
 {n:4,short:"Life's Molecular Code",title:"The Quest to Discover Life's Molecular Code",theme:"dna",release:"2027-01-11",activities:[
  {key:"gte",id:"iv/hon/gte-lab",group:"lab",title:"Griffith’s Transformation Experiment",desc:"Recreate Frederick Griffith’s 1928 experiment: heat-kill bacteria, inject mice, and use the microscope to solve the mystery of how harmless bacteria became deadly.",url:"/iv/hon/gte-lab.html",release:"2099-01-01"},   /* hidden until released: set the real date here or in the release sheet */
  {key:"amm",id:"iv/hon/amm-lab",group:"lab",title:"Avery, MacLeod and McCarty, 1944",desc:"Follow the 1944 experiment that identified the transforming principle: purify the extract, destroy one molecule at a time with enzymes, and rule out the suspects.",url:"/iv/hon/amm-lab.html",release:"2099-01-01"}   /* hidden until released: set the real date here or in the release sheet */
 ]},
 {n:5,short:"From Genes to Proteins",title:"From Genes to Proteins: How Molecules Shape Us",theme:"protein",release:"2027-02-08",activities:[
 ]},
 {n:6,short:"Inheritance\n& Variation",title:"Inheritance and Variation: Passing and Changing Genes Through Generations",theme:"chromo",release:"2027-03-01",activities:[
 ]},
 {n:7,short:"Patterns of Heredity",title:"Patterns of Heredity",theme:"punnett",release:"2027-03-22",activities:[
 ]},
 {n:8,short:"Natural Selection\n& Evolution",title:"Natural Selection & Evolution of Populations",theme:"tree",release:"2027-04-12",activities:[
 ]},
 {n:9,short:"Human Body Systems",title:"Human Body Systems",theme:"body",release:"2027-05-03",activities:[
 ]}
];

/* ===== DIVISIONS: the two buttons at the top of the home page =====
   "honors" uses BVL_UNITS above. "bio" (on-level Biology) uses BVL_UNITS_BIO below.
   Its unit pages are /rhs/bio/u1.html and so on; its activities live in /iv/bio/ and the other topic folders.
   In the old Google Sheet, on-level rows start with "bio/" (for example bio/u3/ch); the new IDs are rhs/bio/u3 and iv/bio/ch-exp.
   If a "bio/" row is missing from the sheet, the dates below are used. */
window.BVL_DIVS=[
 {id:"honors",title:"Honors Biology",sub:"Honors Biology units and activities"},
 {id:"bio",title:"Biology",sub:"Biology units and activities"}
];
window.BVL_UNITS_BIO=[
 {n:1,short:"Ecosystem Interactions\n& Dynamics",title:"Ecosystem Interactions & Dynamics",theme:"earth",release:"2026-08-17",activities:[
 ]},
 {n:2,short:"Matter & Energy",title:"Matter & Energy",theme:"atoms",release:"2026-09-21",activities:[
 ]},
 {n:3,short:"Cellular Dynamics",title:"Cellular Dynamics: The Life and Death of a Cell",theme:"cells",release:"2026-10-26",activities:[
  {key:"bio-life",group:"lab",id:"iv/bio/life-exp",title:"A Day in the Life of a Cell",desc:"Observe a living cell eat, react, clean up and divide.",url:"/iv/bio/life-exp.html",release:"2026-11-30"},
  {key:"bio-ch",group:"lab",id:"iv/bio/ch-exp",title:"Cellular Homeostasis",desc:"How does a cell control what goes in and out?",url:"/iv/bio/ch-exp.html",release:"2026-11-30"},
  {key:"bio-cc",group:"lab",id:"iv/bio/cc-exp",title:"The Cell Cycle",desc:"Follow one of Jamie's colon cells as it grows, divides and dies.",url:"/iv/bio/cc-exp.html",release:"2026-12-08"},   /* released Dec 8, 2026 (the Google Sheet row iv/bio/cc-exp can override this) */
  {key:"bio-egg",group:"sim",id:"iv/bio/egg-lab",title:"Egg Osmosis Lab",desc:"Soak a shell-less egg in corn syrup and in distilled water, predict, weigh, and watch what happens to water over 48 hours.",url:"/iv/bio/egg-lab.html",release:"2099-01-01"}   /* in development: set the real date (or the Google Sheet row iv/bio/egg-lab) when ready */
 ]},
 {n:4,short:"Life's Molecular Code",title:"The Quest to Discover Life's Molecular Code",theme:"dna",release:"2027-01-11",activities:[
 ]},
 {n:5,short:"From Genes to Proteins",title:"From Genes to Proteins: How Molecules Shape Us",theme:"protein",release:"2027-02-08",activities:[
 ]},
 {n:6,short:"Inheritance\n& Variation",title:"Inheritance and Variation: Passing and Changing Genes Through Generations",theme:"chromo",release:"2027-03-01",activities:[
 ]},
 {n:7,short:"Patterns of Heredity",title:"Patterns of Heredity",theme:"punnett",release:"2027-03-22",activities:[
 ]},
 {n:8,short:"Natural Selection\n& Evolution",title:"Natural Selection & Evolution of Populations",theme:"tree",release:"2027-04-12",activities:[
 ]},
 {n:9,short:"Human Body Systems",title:"Human Body Systems",theme:"body",release:"2027-05-03",activities:[
 ]}
];

/* Concepts has its OWN unit list. It starts as a copy of Biology's, and you can edit it on its own: add, remove or move activities
   between Concepts units without touching Biology. (Or move activities with the con_unit column in the sheet, no code.) */
window.BVL_UNITS_CON=JSON.parse(JSON.stringify(window.BVL_UNITS_BIO));
/* Concepts-only activities */
window.BVL_UNITS_CON.find(u=>u.n===3).activities.push(
 {key:"con-cce",group:"lab",id:"iv/bio/cce-exp",title:"Cancer Cell Exploration",desc:"Drive a cell around the cell cycle race track, then compare normal and cancer cells.",url:"/iv/bio/cce-exp.html",release:"2099-01-01"},
 {key:"con-day",group:"sim",id:"iv/bio/day-sim",title:"Build an Average Day",desc:"Build a day of food, drinks and habits, then see how it adds up for fiber, sugar and cancer risk.",url:"/iv/bio/day-sim.html",release:"2099-01-01"});   /* in development: set the real date (or the Google Sheet row iv/bio/day-sim) when ready */

/* ===== OLD → NEW IDs. The site now uses topic/level/name-type IDs (for example iv/hon/rcc-exp).
   While the Google Sheet still has rows under the old IDs (for example u3/rcc), the site also looks up the old ID,
   so nothing changes until you move to the new sheet. You can delete this list once the sheet uses only new IDs. ===== */
window.BVL_ALIAS={
 "me/hon/enz-lab": "u2/ervl",
 "me/hon/enz-sim": "u2/ers",
 "me/hon/enzeq-sim": "u2/ersbe",
 "iv/hon/ch-exp": "u3/ch",
 "iv/hon/cce-exp": "u3/cce",
 "iv/hon/crf-exp": "u3/crf",
 "iv/hon/rcc-exp": "u3/rcc",
 "iv/hon/mem-sim": "u3/memb",
 "iv/hon/trans-sim": "u3/trans",
 "iv/hon/csd-sim": "u3/csds",
 "iv/hon/ccs-sim": "u3/comm",
 "iv/hon/unit3-review": "u3/rev",
 "iv/bio/life-exp": "bio/u3/life",
 "iv/bio/ch-exp": "bio/u3/ch",
 "iv/bio/cc-exp": "bio/u3/cc",
 "iv/hon/cce-exp/p1": "u3/cce/p1",
 "iv/hon/cce-exp/p2": "u3/cce/p2",
 "iv/hon/cce-exp/p3": "u3/cce/p3",
 "iv/hon/cce-exp/p4": "u3/cce/p4",
 "iv/hon/cce-exp/p5": "u3/cce/p5",
 "iv/hon/cce-exp/p6": "u3/cce/p6",
 "rhs/hon/u1": "u1",
 "rhs/bio/u1": "bio/u1",
 "rhs/hon/u2": "u2",
 "rhs/bio/u2": "bio/u2",
 "rhs/hon/u3": "u3",
 "rhs/bio/u3": "bio/u3",
 "rhs/hon/u4": "u4",
 "rhs/bio/u4": "bio/u4",
 "rhs/hon/u5": "u5",
 "rhs/bio/u5": "bio/u5",
 "rhs/hon/u6": "u6",
 "rhs/bio/u6": "bio/u6",
 "rhs/hon/u7": "u7",
 "rhs/bio/u7": "bio/u7",
 "rhs/hon/u8": "u8",
 "rhs/bio/u8": "bio/u8",
 "rhs/hon/u9": "u9",
 "rhs/bio/u9": "bio/u9"
};

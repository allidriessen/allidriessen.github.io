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
  siteSub:"Explore, experiment, and investigate. New units appear as we discover them in class."
};
window.BVL_UNITS=[
 {n:1,title:"Ecosystem Interactions & Dynamics",theme:"earth",release:"2026-08-17",activities:[
 ]},
 {n:2,title:"Matter & Energy",theme:"atoms",release:"2026-09-21",activities:[
  {key:"ervl",group:"lab",title:"Enzymatic Reactions Virtual Lab",desc:"Guided lab: how do temperature, pH, and concentrations change enzyme activity?",url:"/u2/ervl.html",release:"2099-01-01"},   /* set the real release date (or the Google Sheet row u2/ervl) when ready */
  {key:"ers",group:"sim",title:"Enzymatic Reactions Simulator",desc:"",url:"/u2/ers.html",release:"2026-09-21"},
  {key:"ersbe",group:"sim",title:"Enzymatic Reactions Simulator: Build the Equation",desc:"",url:"/u2/ersbe.html",release:"2026-09-28"}
 ]},
 {n:3,title:"Cellular Dynamics: The Life and Death of a Cell",theme:"cells",release:"2026-10-26",activities:[
  {key:"cce",group:"lab",title:"Cancer Cell Exploration",desc:"How are cancer cells different from normal cells?",url:"/u3/cce.html",release:"2026-10-26"},
  {key:"ch",group:"lab",title:"Cellular Homeostasis",desc:"",url:"/u3/ch.html",release:"2099-01-01"},   /* in development: set the real date when ready */
  {key:"csds",group:"sim",title:"Cell Size Diffusion Simulator",desc:"Why are cells small? Compare how fast molecules fill cells of different sizes and shapes.",url:"/u3/csds.html",release:"2099-01-01"},   /* set the real release date (or the Google Sheet row u3/csds) when ready */
  {key:"memb",group:"sim",title:"Cell Membrane Structure & Function",desc:"Zoom from a whole cell into the phospholipid bilayer and its proteins, then practice matching terms to structures.",url:"/u3/memb.html",release:"2099-01-01"},   /* set u3/memb */
  {key:"sandbox",group:"sim",title:"Membrane Sandbox",desc:"Build your own membrane: drag in channels, carriers and pumps, add molecules and energy, and watch the concentration graphs change.",url:"/u3/sandbox.html",release:"2099-01-01"},   /* set u3/sandbox */
  {key:"trans",group:"sim",title:"Membrane Transport Simulator",desc:"Review and practice passive and active transport in one place: diffusion, facilitated diffusion, osmosis, pumps and vesicles.",url:"/u3/trans.html",release:"2099-01-01"},   /* set u3/trans */
  {key:"comm",group:"sim",title:"Cell Communication Simulator",desc:"Follow a signal from sending cell to target cell and compare autocrine, direct, paracrine, endocrine and synaptic signaling, then practice.",url:"/u3/comm.html",release:"2099-01-01"},   /* set u3/comm */
  {key:"rcc",group:"lab",title:"Regulation of the Cell Cycle",desc:"How does a cell decide when to divide? Explore the cell cycle, its checkpoints, and the proteins that control them.",url:"/u3/rcc.html",release:"2099-01-01"}   /* in development: set the real date (or the Google Sheet row u3/rcc) when ready */
 ]},
 {n:4,title:"The Quest to Discover Life's Molecular Code",theme:"dna",release:"2027-01-11",activities:[
 ]},
 {n:5,title:"From Genes to Proteins: How Molecules Shape Us",theme:"protein",release:"2027-02-08",activities:[
 ]},
 {n:6,title:"Inheritance and Variation: Passing and Changing Genes Through Generations",theme:"chromo",release:"2027-03-01",activities:[
 ]},
 {n:7,title:"Patterns of Heredity",theme:"punnett",release:"2027-03-22",activities:[
 ]},
 {n:8,title:"Natural Selection & Evolution of Populations",theme:"tree",release:"2027-04-12",activities:[
 ]},
 {n:9,title:"Human Body Systems",theme:"body",release:"2027-05-03",activities:[
 ]}
];

/* ===== DIVISIONS: the two buttons at the top of the home page =====
   "honors" uses BVL_UNITS above. "bio" (on-level Biology) uses BVL_UNITS_BIO below.
   Its pages live in the /bio/ folder, for example /bio/u3/home.html.
   In the Google Sheet, on-level rows start with "bio/", for example bio/u3 or bio/u3/ch.
   If a "bio/" row is missing from the sheet, the dates below are used. */
window.BVL_DIVS=[
 {id:"honors",title:"Honors Biology",sub:"Honors Biology units and activities"},
 {id:"bio",title:"Biology",sub:"Biology units and activities"}
];
window.BVL_UNITS_BIO=[
 {n:1,title:"Ecosystem Interactions & Dynamics",theme:"earth",release:"2026-08-17",activities:[
 ]},
 {n:2,title:"Matter & Energy",theme:"atoms",release:"2026-09-21",activities:[
 ]},
 {n:3,title:"Cellular Dynamics: The Life and Death of a Cell",theme:"cells",release:"2026-10-26",activities:[
  {key:"bio-life",title:"A Day in the Life of a Cell",desc:"Observe a living cell eat, react, clean up and divide.",url:"/bio/u3/life.html",release:"2026-11-30"},
  {key:"bio-ch",title:"Cellular Homeostasis",desc:"How does a cell control what goes in and out?",url:"/bio/u3/ch.html",release:"2026-11-30"},
  {key:"bio-cc",title:"The Cell Cycle",desc:"Follow one of Jamie's colon cells as it grows, divides and dies.",url:"/bio/u3/cc.html",release:"2099-01-01"}   /* in development: set the real date (or the Google Sheet row bio/u3/cc) when ready */
 ]},
 {n:4,title:"The Quest to Discover Life's Molecular Code",theme:"dna",release:"2027-01-11",activities:[
 ]},
 {n:5,title:"From Genes to Proteins: How Molecules Shape Us",theme:"protein",release:"2027-02-08",activities:[
 ]},
 {n:6,title:"Inheritance and Variation: Passing and Changing Genes Through Generations",theme:"chromo",release:"2027-03-01",activities:[
 ]},
 {n:7,title:"Patterns of Heredity",theme:"punnett",release:"2027-03-22",activities:[
 ]},
 {n:8,title:"Natural Selection & Evolution of Populations",theme:"tree",release:"2027-04-12",activities:[
 ]},
 {n:9,title:"Human Body Systems",theme:"body",release:"2027-05-03",activities:[
 ]}
];

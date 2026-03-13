"use strict";
/*
haphazard amateur coding ahoy
names are all over the place and with different formats
things that could have been made easy are unreasonably harder because i didn't know better
i follow no best practices, javascript is not my strength

this place is not a place of honor
no highly esteemed deed is commemorated here

amperbee dogshit circa feb 2026
*/

const unsavedtxt = document.querySelector("#unsavedindicator");

const ICON_BLACK = "&#9670;"
const ICON_WHITE = "&#9671;"
const rawLabels = [ // Barony\src\scrolls.hpp L 16
	"ZELGO MER",
	"JUYED AWK YACC",
	"NR 9",
	"NOBARY ROBYAN",
	"PRATYAVAYAH",
	"DAIYEN FOOELS",
	"LEP GEX VEN ZEA",
	"PRIRUTSENIE",
	"ELBIB YLOH",
	"VERR YED HORRE",
	"VENZAR BORGAVVE",
	"THARR",
	"YUM YUM",
	"KERNOD WEL",
	"ELAM EBOW",
	"DUAM XNAHT",
	"ANDOVA BEGARIN",
	"KIRJE",
	"VE FORBRYDERNE",
	"HACKEM MUCHE",
	"VELOX NEB",
	"FOOBIE BLETCH",
	"TEMOV",
	"GARVEN DEH",
	"READ ME"
]
const rawEffects = [ // Barony\src\items.hpp L 930
	"SCROLL_BLANK",
	"SCROLL_MAIL",
	"SCROLL_DESTROYARMOR",
	"SCROLL_DESTROYARMOR",
	"SCROLL_DESTROYARMOR",
	"SCROLL_FIRE",
	"SCROLL_FIRE",
	"SCROLL_FIRE",
	"SCROLL_LIGHT",
	"SCROLL_LIGHT",
	"SCROLL_SUMMON",
	"SCROLL_SUMMON",
	"SCROLL_IDENTIFY",
	"SCROLL_IDENTIFY",
	"SCROLL_REMOVECURSE",
	"SCROLL_CONJUREARROW",
	"SCROLL_FOOD",
	"SCROLL_FOOD",
	"SCROLL_TELEPORTATION",
	"SCROLL_TELEPORTATION",
	"SCROLL_CHARGING",
	"SCROLL_REPAIR",
	"SCROLL_MAGICMAPPING",
	"SCROLL_ENCHANTWEAPON",
	"SCROLL_ENCHANTARMOR"
]
const effectNames = {
	SCROLL_BLANK: "Blank",
	SCROLL_MAIL: "Mail",
	SCROLL_DESTROYARMOR: "Destroy Armor",
	SCROLL_FIRE: "Fire",
	SCROLL_LIGHT: "Light",
	SCROLL_SUMMON: "Summon",
	SCROLL_IDENTIFY: "Identify",
	SCROLL_REMOVECURSE: "Remove Curse",
	SCROLL_CONJUREARROW: "Conjure Arrow",
	SCROLL_FOOD: "Food",
	SCROLL_TELEPORTATION: "Teleportation",
	SCROLL_CHARGING: "Charging",
	SCROLL_REPAIR: "Repair",
	SCROLL_MAGICMAPPING: "Magic Mapping",
	SCROLL_ENCHANTWEAPON: "Enchant Weapon",
	SCROLL_ENCHANTARMOR: "Enchant Armor"
}

// begin by figuring out what effects are available as to condense the list
const effects = []
console.group("populating effects w/rawEffects")
rawEffects.forEach( (el) => {
	//console.log(el)
	
	// see if we haven't added this one already
	let res = effects.find( (ex)=>{return ex.name === el} )
	if (res) { res.max++ }
	else { effects.push( {
		name: el, max: 1, count: 0,
		nicename: effectNames[el]
	} ) }
} )
function getEffectDef(eff) {
	return effects.find( (def) => {return def.name === eff} )
}

// sort it for cute iteration later
function calcScore(eff) {
	const name = eff.name
	switch (name) {
		case "SCROLL_BLANK": return 1999;
		case "SCROLL_MAIL": return 1998;
		case "SCROLL_ENCHANTWEAPON": return 1997;
		case "SCROLL_ENCHANTARMOR": return 1996;
		default: return 0;
	}
}
effects.sort( (a,b) => {
	let diff
	// prioritize special scrolls
	diff = calcScore(b) - calcScore(a);
	if (diff != 0) return diff;
	
	// smaller counts place high
	diff = a.max - b.max;
	if (diff != 0) return diff;
	
	// alphabetically now :)
	return a.name.localeCompare(b.name);
} )

console.log("effects", effects)
console.groupEnd()

const labels = []
rawLabels.forEach( (el) => {
	labels.push( {name: el, effect: null} )
} )
labels.sort( (a,b)=>{return a.name.localeCompare(b.name)} )
console.log("labels", labels)
function getLabelDef(label) {
	return labels.find( (def) => {return def.name === label} )
}

// ##############
// SETUP COMPLETE, now we can actually have fun
// ##############


// save/load mechanism

function getSessionJSON() {
	let many = []
	labels.forEach(label => {
		many.push([
			label.name,
			label.effectdef && label.effectdef.name
		])
	})
	
	return JSON.stringify(many)
}
function setSessionJSON(thej) {
	let many = JSON.parse(thej)
	
	many.forEach(pair => {
		// pair[0] label name
		// pair[1] effect name
		let lb = getLabelDef(pair[0])
		let ef = getEffectDef(pair[1])
		//console.log(lb)
		//console.log(ef)
		
		giveLabelThisEffect(lb, ef)
	})
	
	//updateEffectDisplay()
	sanityCleanup()
}
let exportTA = document.querySelector("#export-data")
let importTA = document.querySelector("#import-data")
function updateExportTextarea() {
	exportTA.value = getSessionJSON()
}

importTA.addEventListener('keydown', (event) => {
	if (event.key === 'Enter') {
		event.preventDefault(); 
		
		console.log('eter ky!');
		try {
			let result = setSessionJSON( importTA.value )
			
			importTA.value = "ok (didn't error)"
		} catch {
			importTA.value = "error"
		}
	}
});

const scrsessIndex = "scr:index"
const scrsessPrefix = "scr:session:"

var Index = JSON.parse( localStorage.getItem(scrsessIndex) );
if (!Index) {
	Index = {
		sessions: [],
		lastid: 1,
	}
}

function saveScrollSession(id, name) {
	if (!Number.isInteger(id)) {console.error(`id ${id} is bogus`); return false}
	if (typeof name !== "string") {console.error(`name ${name} not a string`); return false}
	let nametrim = name.trim()
	if (nametrim.length === 0) {console.error(`name ${name} is just whitespace lol`); return false}
	let j = getSessionJSON()
	
	localStorage.setItem(scrsessPrefix + id, j)
	console.log("saved session")
	
	return true
}
function loadScrollSession(id) {
	let sss = localStorage.getItem(scrsessPrefix + id)
	if (!sss) {console.warn(`can't load session id ${id}: not in localStorage`); return false}
	
	setSessionJSON(sss)
	
	console.log(`loaded session ${id}`)
	return true
}
function destroyScrollSession(id) {
	id = parseInt(id)
	localStorage.removeItem(scrsessPrefix + id) // may not exist, that's irrelevant
	
	let gogo = Index.sessions.findIndex( ses=>{return ses.id === id} )
	if (gogo === -1) {console.warn(`bad id ${id}`); return false}
	
	Index.sessions.splice(gogo , 1)
	
	console.log(`destroyed session ${id}`)
	showAllSessions()
	return true
}
function NUKESTORAGE() {
	console.warn("nuke primed")
	localStorage.setItem("NUKE", ":)")
	document.querySelector("#nukebutton").innerHTML = "nuke is primed, reload page to feel guilt"
}

/*
localStorage

scr:index should be something like {
	sessions: [{name: "bruh", id: 19487}], ordered by last modified (splice and unshift lol)
	lastid: number, // helps with getting an unique number
}
scr:<id> should be a json sesh. id is more of a formality it's just a random ass number
*/

window.addEventListener('beforeunload', (event) => {
	// save session now before site explodes
	if (localStorage.getItem("NUKE")) {
		localStorage.clear() // bye
	} else localStorage.setItem(scrsessIndex, JSON.stringify(Index))
});


// find where the label-effect scroll table is located
const scrollbody = document.querySelector("#label-list tbody");

// this adds a new row there
function newScrollRow(wholelabel) {
	const tr = document.createElement("tr");
	tr.dataset.label = wholelabel.name;
	wholelabel.element = tr
	tr.classList.add("clickable-mini")
	
	tr.innerHTML = `
		<td class="label-name">
			${wholelabel.name}
		</td>
		<td class="label-effect">
			-
		</td>
	`;

	return tr;
}

// let's GO
scrollbody.innerHTML = ""; // clear
labels.forEach( (wholelabel)=>{
	scrollbody.appendChild( newScrollRow(wholelabel) );
} )

// find where the effect radio list is located
const effectbody = document.querySelector("#effect-list tbody");

// add a new radio item
function newEffectRow(wholeeffect) {
	const tr = document.createElement("tr");
	tr.dataset.effect = wholeeffect.name;
	wholeeffect.element = tr
	tr.classList.add("clickable-mini")
	
	/*
	for (let i = 1; i <= cnt; i++) {
		tr.innerHTML += `<input type="radio" id="${ eff }" name="effect" value="${ eff }" />`
	}
	
	tr.innerHTML += `
		${ friendlyEffectNames[ eff ] ?? "ERROR" }
	`;
	*/
	
	tr.innerHTML += `
		<td class="effect-count">
			sanity
		</td>
		<td class="effect-name">
			${ wholeeffect.nicename ?? "ERROR" }
		</td>
		<td class="effect-guessprob">
			++%
		</td>
	`;

	return tr;
}

// let's GO
effectbody.innerHTML = ""; // clear
effects.forEach( (wholeeffect)=>{
	effectbody.appendChild( newEffectRow(wholeeffect) );
} )

function truncate(v, places) {
	const mul = Math.pow(10, places);
	
	return Math.trunc(v * mul) / mul;
}

function updateGuessesForAll() {
	let unknownLabels = labels.filter(lb => lb.effectdef == null).length
	
	if (unknownLabels == 0) {
		effects.forEach(eff => {
			let guessprob = eff.element.querySelector(".effect-guessprob")
			guessprob.innerHTML = "0%"
		})
	} else {
		effects.forEach(eff => {
			let yetToFind = Math.max(eff.max - eff.count, 0)
			
			let prob = String(  truncate(yetToFind / unknownLabels * 100, 1)  )
			
			let guessprob = eff.element.querySelector(".effect-guessprob")
			guessprob.innerHTML = `${prob}%`
		})
	}
}

function updateEffectDisplay(eff) {
	// diamonds
	let eldiam = eff.element.querySelector(".effect-count")
	
	let white = Math.max(eff.max - eff.count, 0) // empty slots available
	let black = Math.max(Math.min(eff.count, eff.max), 0) // slots used
	let surplus = Math.max(eff.count - eff.max, 0) // slots too many
	
	let diamonds =
		(surplus > 0 ? `${surplus} + ` : "")
		+ ICON_WHITE.repeat( white )
		+ ICON_BLACK.repeat( black );
	eldiam.innerHTML = diamonds
	
	let elrow = eff.element
	
	elrow.classList.remove("effect-toomany","effect-fulfilled")
	
	if (eff.count == eff.max) {
		elrow.classList.add("effect-fulfilled")
	} else if (eff.count > eff.max) {
		elrow.classList.add("effect-toomany")
	}
	
	updateGuessesForAll()
}
function updateLabelDisplay(label) {
	let labeleff = label.element.querySelector(".label-effect")
	let gotEffect = !!label.effectdef
	
	labeleff.innerHTML = gotEffect && label.effectdef.nicename || "-"
}

function sanityCleanup() {
	// go through every effect and label and set things right
	console.log("sanityCleanup()")
	
	labels.forEach( (label)=>{
		updateLabelDisplay(label)
	} )
	
	// set diamonds to count
	effects.forEach( (eff)=>{
		updateEffectDisplay(eff)
	} )
	
	updateExportTextarea()
	showAllSessions()
}

// add some event listeners, we want to keep track of selected items

var selectedLabel = null;
var selectedEffect = null;

function newLabelChoice(label) {
	if (selectedLabel)
		selectedLabel.element.classList.remove("selected-shineblue")
	selectedLabel = null
	
	if (label !== null) {
		selectedLabel = getLabelDef(label);
		selectedLabel.element.classList.add("selected-shineblue")
	}
}
function newEffectChoice(effect) {
	if (selectedEffect)
		selectedEffect.element.classList.remove("selected-shineblue")
	selectedEffect = null
	
	if (effect !== null) {
		selectedEffect = getEffectDef(effect);
		selectedEffect.element.classList.add("selected-shineblue")
	}
}

function giveLabelThisEffect(label, eff) {
	if (!label) {console.error("label is not set"); return false}
	// if this label already has an effect, then substract from it
	if (label.effectdef) {
		let oldeff = label.effectdef
		label.effectdef = null
		
		oldeff.count--
		updateEffectDisplay(oldeff)
	}
	
	if (!eff) {
		// unassigning effect
		//label.effectdef = null
		label.effect = "-"
		updateLabelDisplay(label)
	} else {
		// assigning effect that exists
		label.effectdef = eff
		//label.effect = eff.name
		updateLabelDisplay(label)
		
		eff.count++
		updateEffectDisplay(eff)
	}
}

function doEffectAssignmentIfAble() {
	if (selectedLabel === null || selectedEffect === null) return;
	console.log("Pair selected")
	
	giveLabelThisEffect(selectedLabel, selectedEffect)
	
	unsavedtxt.hidden = false
	if (isAutosaveOn()) {saveThemScrolls()}
	
	// should do a cool flash here
	newLabelChoice(null)
	newEffectChoice(null)
	
	updateExportTextarea()
}

document.querySelector("body").addEventListener('click', (event) => {
	console.log("clicked anywhere else ig")
	newLabelChoice(null)
	newEffectChoice(null)
} )
document.querySelector("body").addEventListener('contextmenu', (event) => {
	event.preventDefault();
	console.log("rightclicked");
	newLabelChoice(null)
	newEffectChoice(null)
} )

scrollbody.addEventListener('click', (event) => {
	event.stopPropagation()
	console.log("label click")
	const row = event.target.closest('tr');
	if (!row || !scrollbody.contains(row)) return;
	
	newLabelChoice(row.dataset.label)
	console.log(row.dataset.label, selectedLabel)
	doEffectAssignmentIfAble()
} )
scrollbody.addEventListener('contextmenu', (event) => { // clear label effect
	event.stopPropagation()
	event.preventDefault();
	console.log("label rightclick")
	const row = event.target.closest('tr');
	if (!row || !scrollbody.contains(row)) return;
	
	newLabelChoice(null)
	giveLabelThisEffect( getLabelDef(row.dataset.label), null )
	doEffectAssignmentIfAble()
} )

effectbody.addEventListener('click', (event) => {
	event.stopPropagation()
	console.log("effect click")
	const row = event.target.closest('tr');
	if (!row || !effectbody.contains(row)) return;
	
	newEffectChoice(row.dataset.effect)
	console.log(row.dataset.effect, selectedEffect)
	doEffectAssignmentIfAble()
} )

const effectrows = document.querySelectorAll("#effect-list tbody tr");
const labelrows = document.querySelectorAll("#label-list tbody tr");

scrollbody.addEventListener('mouseover', (event) => {
	const row = event.target.closest('tr');
	if (!row || !scrollbody.contains(row)) return;
	
	row.classList.add("highlight")
} )
scrollbody.addEventListener('mouseout', (event) => {
	const row = event.target.closest('tr');
	if (!row || !scrollbody.contains(row)) return;
	
	row.classList.remove("highlight")
} )

effectbody.addEventListener('mouseover', (event) => {
	const row = event.target.closest('tr');
	if (!row || !effectbody.contains(row)) return;
	
	row.classList.add("highlight")
	let eff = getEffectDef(row.dataset.effect)
	
	labels.forEach( (label)=>{
		if (label.effectdef === eff) {
			label.element.classList.add("highlight-pair")
		}
	} )
} )
effectbody.addEventListener('mouseout', (event) => {
	const row = event.target.closest('tr');
	if (!row || !effectbody.contains(row)) return;
	
	row.classList.remove("highlight")
	labels.forEach( (label)=>{
		label.element.classList.remove("highlight-pair")
	})
} )

// session related stuff

const sessionpanel = document.querySelector(".session-panel");
const sessionname = document.querySelector("#savename");

const autosavebox = document.querySelector("#autosavebox");
function isAutosaveOn() {return autosavebox.checked}

function saveThemScrolls() {
	console.log("invoked session save")
	
	// get session json
	// get name
	// get id from name (index.sessions lookup)
	// if no id is found, make up one
	// if we had to make up one, save session as array object now
	// save json on localstorage using id
	
	let j = getSessionJSON()
	let name = sessionname.value.trim()
	if (name.length === 0) return false // no
	
	let ses = Index.sessions.find( (xses) => {return xses.name === name} )
	if (!ses) { // no session with this name, make up one
		ses = {name: name, id: Index.lastid}
		Index.lastid++
		Index.sessions.unshift(ses)
	} else {
		bubbleThisSessionUpTheListPlease(ses.id)
	}
	
	saveScrollSession(ses.id, ses.name)
	unsavedtxt.hidden = true
	showAllSessions()
	return true
}
function bubbleThisSessionUpTheListPlease(id) {
	let ix = Index.sessions.findIndex( (xses) => {return xses.id === id} )
	let ses = Index.sessions.splice(ix, 1)
	Index.sessions.unshift(ses[0])
}

sessionpanel.addEventListener('click', (event) => { // overkill
	event.stopPropagation()
	console.log("session panel click")
	const thing = event.target.closest('span');
	if (!thing || !sessionpanel.contains(thing)) return;
	
	switch (thing.id) {
		case "savebutton": {
			saveThemScrolls()
			break
		}
		case "clearbutton": {
			console.log("clea g")
			autosavebox.checked = false
			sessionname.value = ""
			
			labels.forEach( lb=>{
				giveLabelThisEffect(lb, null)
			})
			
			unsavedtxt.hidden = true
			break
		}
	}
} )

const sessionlist = document.querySelector("#all-sessions");
function newClickableSession(id, name) {
	const span = document.createElement("span");
	span.dataset.id = id;
	span.classList.add("clickable", "clickable-session")
	
	span.innerHTML = name

	return span;
}

function showAllSessions() {
	sessionlist.innerHTML = ""
	
	Index.sessions.forEach( (ses)=>{
		sessionlist.appendChild( newClickableSession(ses.id, ses.name) )
		sessionlist.appendChild(document.createTextNode(' '))
	} )
}

sessionlist.addEventListener('click', (event) => {
	event.stopPropagation()
	console.log("session list click")
	const thing = event.target.closest('span');
	if (!thing || !sessionlist.contains(thing)) return;
	
	if (thing.classList.contains("clickable-session")) {
		console.log("loading a session")
		loadScrollSession(thing.dataset.id)
		unsavedtxt.hidden = true
		sessionname.value = thing.innerText
	}
} )

sessionlist.addEventListener('contextmenu', (event) => { // destroy session
	event.stopPropagation()
	event.preventDefault()
	console.log("session list rightclick")
	const thing = event.target.closest('span');
	if (!thing || !sessionlist.contains(thing)) return;
	
	if (thing.classList.contains("clickable-session")) {
		console.log("goodbye!")
		
		destroyScrollSession(thing.dataset.id)
	}
} )




unsavedtxt.hidden = true
if (Index.sessions.length > 0) {
	loadScrollSession( Index.sessions[0].id )
	sessionname.value = Index.sessions[0].name
}
sanityCleanup()
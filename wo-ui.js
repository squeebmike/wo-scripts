(function(){
'use strict';
var WO_SCRIPT_SRC=(document.currentScript&&document.currentScript.src)||'';
var WO=window.WO={};window.__WO__=true;
var MP_INVENTORY_API='https://wo-checkout.swarnerauto.workers.dev/api/inventory?limit=48&offset=0';
var MP_STOREFRONT_API='https://wo-checkout.swarnerauto.workers.dev/api/inventory';
if((location.pathname.replace(/\/$/,'')||'/')==='/shop'&&!window.__MP_STOREFRONT_PREFETCH__){var prefetchParams=new URLSearchParams({limit:String(window.matchMedia&&window.matchMedia('(max-width: 767px)').matches?12:36),offset:'0'}),prefetchUrl=new URLSearchParams(location.search),prefetchCategory=prefetchUrl.get('cat'),prefetchType=prefetchUrl.get('type')||prefetchUrl.get('subcat'),prefetchQuery=prefetchUrl.get('q')||prefetchUrl.get('search');if(prefetchCategory&&prefetchCategory!=='all')prefetchParams.set('category',prefetchCategory);if(prefetchType&&prefetchType!=='all')prefetchParams.set('type',prefetchType);if(prefetchQuery)prefetchParams.set('q',prefetchQuery);var prefetchKey=prefetchParams.toString();window.__MP_STOREFRONT_PREFETCH__={key:prefetchKey,promise:fetch(MP_STOREFRONT_API+'?'+prefetchKey,{headers:{Accept:'application/json'}})};}
function getManaPocketInventory(){
  if(!window.__MP_INVENTORY_PROMISE__){
    window.__MP_INVENTORY_PROMISE__=fetch(MP_INVENTORY_API,{headers:{Accept:'application/json'}})
      .then(function(response){if(!response.ok)throw new Error('Inventory unavailable');return response.json();})
      .then(function(payload){return(payload&&Array.isArray(payload.items)?payload.items:[]).filter(function(item){return item&&item.id&&Number(item.quantity||0)>0;});})
      .catch(function(error){window.__MP_INVENTORY_PROMISE__=null;throw error;});
  }
  return window.__MP_INVENTORY_PROMISE__;
}
window.ManaPocketInventory={get:getManaPocketInventory};
var TEAMS={"nfl":[{"k":"ari","n":"Cardinals","hp":"#97233f","ap":"#000000"},{"k":"atl","n":"Falcons","hp":"#a71930","ap":"#000000"},{"k":"bal","n":"Ravens","hp":"#241773","ap":"#9e7c0c"},{"k":"buf","n":"Bills","hp":"#00338d","ap":"#c60c30"},{"k":"car","n":"Panthers","hp":"#0085ca","ap":"#000000"},{"k":"chi","n":"Bears","hp":"#0b162a","ap":"#c83803"},{"k":"cin","n":"Bengals","hp":"#fb4f14","ap":"#000000"},{"k":"cle","n":"Browns","hp":"#311d00","ap":"#ff3c00"},{"k":"dal","n":"Cowboys","hp":"#003594","ap":"#869397"},{"k":"den","n":"Broncos","hp":"#fb4f14","ap":"#002244"},{"k":"det","n":"Lions","hp":"#0076b6","ap":"#b0b7bc"},{"k":"gb","n":"Packers","hp":"#203731","ap":"#ffb612"},{"k":"hou","n":"Texans","hp":"#03202f","ap":"#a71930"},{"k":"ind","n":"Colts","hp":"#002c5f","ap":"#a2aaad"},{"k":"jax","n":"Jaguars","hp":"#006778","ap":"#d7a22a"},{"k":"kc","n":"Chiefs","hp":"#e31837","ap":"#ffb81c"},{"k":"lv","n":"Raiders","hp":"#000000","ap":"#a5acaf"},{"k":"lar","n":"Rams","hp":"#003594","ap":"#ffd100"},{"k":"lac","n":"Chargers","hp":"#0080c6","ap":"#ffc20e"},{"k":"mia","n":"Dolphins","hp":"#008e97","ap":"#fc4c02"},{"k":"min","n":"Vikings","hp":"#4f2683","ap":"#ffc62f"},{"k":"ne","n":"Patriots","hp":"#002244","ap":"#c60c30"},{"k":"no","n":"Saints","hp":"#101820","ap":"#d3bc8d"},{"k":"nyg","n":"Giants","hp":"#0b2265","ap":"#a71930"},{"k":"nyj","n":"Jets","hp":"#125740","ap":"#ffffff"},{"k":"phi","n":"Eagles","hp":"#004c54","ap":"#a5acaf"},{"k":"pit","n":"Steelers","hp":"#101820","ap":"#ffb612"},{"k":"sf","n":"49ers","hp":"#aa0000","ap":"#b3995d"},{"k":"sea","n":"Seahawks","hp":"#002244","ap":"#69be28"},{"k":"tb","n":"Buccaneers","hp":"#d50a0a","ap":"#ff7900"},{"k":"ten","n":"Titans","hp":"#0c2340","ap":"#4b92db"},{"k":"wsh","n":"Commanders","hp":"#5a1414","ap":"#ffb612"}],"mlb":[{"k":"ari","n":"D-backs","hp":"#a71930","ap":"#e3d4ad"},{"k":"atl","n":"Braves","hp":"#ce1141","ap":"#13274f"},{"k":"bal","n":"Orioles","hp":"#df4601","ap":"#000000"},{"k":"bos","n":"Red Sox","hp":"#bd3039","ap":"#0d2b56"},{"k":"chc","n":"Cubs","hp":"#0e3386","ap":"#cc3433"},{"k":"cws","n":"White Sox","hp":"#27251f","ap":"#c4ced4"},{"k":"cin","n":"Reds","hp":"#c6011f","ap":"#000000"},{"k":"cle","n":"Guardians","hp":"#00385d","ap":"#e31937"},{"k":"col","n":"Rockies","hp":"#33006f","ap":"#c4ced4"},{"k":"det","n":"Tigers","hp":"#0c2340","ap":"#fa4616"},{"k":"hou","n":"Astros","hp":"#002d62","ap":"#eb6e1f"},{"k":"kc","n":"Royals","hp":"#004687","ap":"#bd9b60"},{"k":"laa","n":"Angels","hp":"#ba0021","ap":"#003263"},{"k":"lad","n":"Dodgers","hp":"#005a9c","ap":"#ef3e42"},{"k":"mia","n":"Marlins","hp":"#00a3e0","ap":"#ef3340"},{"k":"mil","n":"Brewers","hp":"#12284b","ap":"#ffc52f"},{"k":"min","n":"Twins","hp":"#002b5c","ap":"#d31145"},{"k":"nym","n":"Mets","hp":"#002d72","ap":"#ff5910"},{"k":"nyy","n":"Yankees","hp":"#003087","ap":"#e4002c"},{"k":"oak","n":"Athletics","hp":"#003831","ap":"#efb21e"},{"k":"phi","n":"Phillies","hp":"#e81828","ap":"#002d72"},{"k":"pit","n":"Pirates","hp":"#27251f","ap":"#fdb827"},{"k":"sd","n":"Padres","hp":"#2f241d","ap":"#ffc425"},{"k":"sf","n":"Giants","hp":"#fd5a1e","ap":"#27251f"},{"k":"sea","n":"Mariners","hp":"#0c2c56","ap":"#005c5c"},{"k":"stl","n":"Cardinals","hp":"#c41e3a","ap":"#0c2340"},{"k":"tb","n":"Rays","hp":"#092c5c","ap":"#8fbce6"},{"k":"tex","n":"Rangers","hp":"#003278","ap":"#c0111f"},{"k":"tor","n":"Blue Jays","hp":"#134a8e","ap":"#1d2d5c"},{"k":"wsh","n":"Nationals","hp":"#ab0003","ap":"#14225a"}],"nba":[{"k":"hawks","n":"Hawks","hp":"#e03a3e","ap":"#c1d32f"},{"k":"celtics","n":"Celtics","hp":"#007a33","ap":"#ba9653"},{"k":"nets","n":"Nets","hp":"#000000","ap":"#ffffff"},{"k":"hornets","n":"Hornets","hp":"#1d1160","ap":"#00788c"},{"k":"bulls","n":"Bulls","hp":"#ce1141","ap":"#000000"},{"k":"cavaliers","n":"Cavaliers","hp":"#860038","ap":"#fdbb30"},{"k":"mavericks","n":"Mavericks","hp":"#00538c","ap":"#002b5e"},{"k":"nuggets","n":"Nuggets","hp":"#0e2240","ap":"#fec524"},{"k":"pistons","n":"Pistons","hp":"#c8102e","ap":"#006bb6"},{"k":"warriors","n":"Warriors","hp":"#1d428a","ap":"#ffc72c"},{"k":"rockets","n":"Rockets","hp":"#ce1141","ap":"#000000"},{"k":"pacers","n":"Pacers","hp":"#002d62","ap":"#fdbb30"},{"k":"clippers","n":"Clippers","hp":"#c8102e","ap":"#1d428a"},{"k":"lakers","n":"Lakers","hp":"#552583","ap":"#fdb927"},{"k":"grizzlies","n":"Grizzlies","hp":"#5d76a9","ap":"#12173f"},{"k":"heat","n":"Heat","hp":"#98002e","ap":"#f9a01b"},{"k":"bucks","n":"Bucks","hp":"#00471b","ap":"#eee1c6"},{"k":"timberwolves","n":"T-Wolves","hp":"#0c2340","ap":"#236192"},{"k":"pelicans","n":"Pelicans","hp":"#0c2340","ap":"#c8102e"},{"k":"knicks","n":"Knicks","hp":"#006bb6","ap":"#f58426"},{"k":"thunder","n":"Thunder","hp":"#007ac1","ap":"#ef3b24"},{"k":"magic","n":"Magic","hp":"#0077c0","ap":"#000000"},{"k":"sixers","n":"76ers","hp":"#006bb6","ap":"#ed174c"},{"k":"suns","n":"Suns","hp":"#1d1160","ap":"#e56020"},{"k":"blazers","n":"Blazers","hp":"#e03a3e","ap":"#000000"},{"k":"kings","n":"Kings","hp":"#5a2d81","ap":"#63727a"},{"k":"spurs","n":"Spurs","hp":"#c4ced4","ap":"#000000"},{"k":"raptors","n":"Raptors","hp":"#ce1141","ap":"#000000"},{"k":"jazz","n":"Jazz","hp":"#002b5c","ap":"#f9a01b"},{"k":"wizards","n":"Wizards","hp":"#002b5c","ap":"#e31837"}],"nhl":[{"k":"ana","n":"Ducks","hp":"#fc4c02","ap":"#85714d"},{"k":"bos","n":"Bruins","hp":"#fcb514","ap":"#000000"},{"k":"buf","n":"Sabres","hp":"#003087","ap":"#fcb514"},{"k":"cgy","n":"Flames","hp":"#c8102e","ap":"#f1be48"},{"k":"car","n":"Hurricanes","hp":"#cc0000","ap":"#000000"},{"k":"chi","n":"Blackhawks","hp":"#cf0a2c","ap":"#000000"},{"k":"col","n":"Avalanche","hp":"#6f263d","ap":"#236192"},{"k":"cbj","n":"Blue Jackets","hp":"#002654","ap":"#ce1126"},{"k":"dal","n":"Stars","hp":"#006847","ap":"#8f8f8c"},{"k":"det","n":"Red Wings","hp":"#ce1126","ap":"#ffffff"},{"k":"edm","n":"Oilers","hp":"#041e42","ap":"#fc4c02"},{"k":"fla","n":"Panthers","hp":"#041e42","ap":"#c8102e"},{"k":"la","n":"Kings","hp":"#111111","ap":"#a2aaad"},{"k":"min","n":"Wild","hp":"#154734","ap":"#ddcba4"},{"k":"mtl","n":"Canadiens","hp":"#af1e2d","ap":"#192168"},{"k":"nsh","n":"Predators","hp":"#041e42","ap":"#ffb81c"},{"k":"nj","n":"Devils","hp":"#ce1126","ap":"#000000"},{"k":"nyi","n":"Islanders","hp":"#00539b","ap":"#f47d30"},{"k":"nyr","n":"Rangers","hp":"#0038a8","ap":"#ce1126"},{"k":"ott","n":"Senators","hp":"#c2912c","ap":"#000000"},{"k":"phi","n":"Flyers","hp":"#f74902","ap":"#000000"},{"k":"pit","n":"Penguins","hp":"#fcb514","ap":"#000000"},{"k":"sjs","n":"Sharks","hp":"#006d75","ap":"#000000"},{"k":"sea","n":"Kraken","hp":"#001628","ap":"#99d9d9"},{"k":"stl","n":"Blues","hp":"#002f87","ap":"#fcb514"},{"k":"tb","n":"Lightning","hp":"#002868","ap":"#ffffff"},{"k":"tor","n":"Maple Leafs","hp":"#003e7e","ap":"#ffffff"},{"k":"van","n":"Canucks","hp":"#00205b","ap":"#00843d"},{"k":"vgk","n":"Golden Knights","hp":"#b4975a","ap":"#333f42"},{"k":"wsh","n":"Capitals","hp":"#041e42","ap":"#c8102e"},{"k":"wpg","n":"Jets","hp":"#041e42","ap":"#ac162c"},{"k":"uta","n":"Utah HC","hp":"#69b3e7","ap":"#000000"}],"mtg":[{"k":"C","n":"Colorless","hp":"#8A8F98","ap":"#D8D8D8","pal":{"p":"#8A8F98","s":"#D8D8D8","a":"#BFA76F","h":"#F0F0F0","b":"#0D0E10"},"alt":{"p":"#D8D8D8","s":"#F0F0F0","a":"#BFA76F","h":"#FFFFFF","b":"#101010"}},{"k":"W","n":"White","hp":"#F1E6C8","ap":"#BFA76F","pal":{"p":"#F1E6C8","s":"#BFA76F","a":"#FFFFFF","h":"#FFF7D8","b":"#11100A"},"alt":{"p":"#FFF4D8","s":"#D8C08A","a":"#7A6A48","h":"#FFFFFF","b":"#15130D"}},{"k":"U","n":"Blue","hp":"#1E6BAE","ap":"#8FD7F7","pal":{"p":"#1E6BAE","s":"#8FD7F7","a":"#C7EEFF","h":"#E0F8FF","b":"#06101E"},"alt":{"p":"#77BCE8","s":"#D8F2FF","a":"#1E6BAE","h":"#FFFFFF","b":"#07141E"}},{"k":"B","n":"Black","hp":"#15110F","ap":"#8A6E5A","pal":{"p":"#15110F","s":"#5A4A44","a":"#BFA76F","h":"#D8C1A3","b":"#030302"},"alt":{"p":"#2A2522","s":"#8A6E5A","a":"#E0C08A","h":"#F0D8B8","b":"#050404"}},{"k":"R","n":"Red","hp":"#C53028","ap":"#F97316","pal":{"p":"#C53028","s":"#F97316","a":"#FFC14A","h":"#FFD08A","b":"#160503"},"alt":{"p":"#E36A2E","s":"#F0B848","a":"#7A1F1F","h":"#FFE08A","b":"#170904"}},{"k":"G","n":"Green","hp":"#0B6B3A","ap":"#8BC36A","pal":{"p":"#0B6B3A","s":"#77A65A","a":"#B6D66A","h":"#D8F5A0","b":"#051108"},"alt":{"p":"#6FA95A","s":"#B8D87A","a":"#0B6B3A","h":"#E8FFB8","b":"#071407"}},{"k":"WU","n":"Azorius","hp":"#1E6BAE","ap":"#F1E6C8","pal":{"p":"#1E6BAE","s":"#F1E6C8","a":"#BFA76F","h":"#E0F8FF","b":"#06101E"},"alt":{"p":"#DDEBFF","s":"#6FAFE0","a":"#D8C08A","h":"#FFFFFF","b":"#0B1018"}},{"k":"WB","n":"Orzhov","hp":"#15110F","ap":"#F1E6C8","pal":{"p":"#15110F","s":"#F1E6C8","a":"#BFA76F","h":"#FFF0C8","b":"#030302"},"alt":{"p":"#F1E6C8","s":"#2A2522","a":"#BFA76F","h":"#FFFFFF","b":"#15130D"}},{"k":"UB","n":"Dimir","hp":"#111827","ap":"#1E6BAE","pal":{"p":"#111827","s":"#1E6BAE","a":"#7C3AED","h":"#B8D8FF","b":"#02040A"},"alt":{"p":"#1E2A3A","s":"#5FAFE8","a":"#BFA76F","h":"#D8F0FF","b":"#04070D"}},{"k":"UR","n":"Izzet","hp":"#1E6BAE","ap":"#C53028","pal":{"p":"#1E6BAE","s":"#C53028","a":"#FFC14A","h":"#9FE8FF","b":"#06101E"},"alt":{"p":"#C53028","s":"#1E6BAE","a":"#8FD7F7","h":"#FFD08A","b":"#160503"}},{"k":"BR","n":"Rakdos","hp":"#15110F","ap":"#C53028","pal":{"p":"#15110F","s":"#C53028","a":"#F97316","h":"#FF9A70","b":"#030302"},"alt":{"p":"#C53028","s":"#15110F","a":"#BFA76F","h":"#FFB08A","b":"#150303"}},{"k":"BG","n":"Golgari","hp":"#0B6B3A","ap":"#15110F","pal":{"p":"#0B6B3A","s":"#15110F","a":"#8A6E2F","h":"#B8D86A","b":"#030803"},"alt":{"p":"#2E4A2A","s":"#1A1714","a":"#BFA76F","h":"#D8E8A8","b":"#050704"}},{"k":"RG","n":"Gruul","hp":"#C53028","ap":"#0B6B3A","pal":{"p":"#C53028","s":"#0B6B3A","a":"#FFC14A","h":"#FFD08A","b":"#120503"},"alt":{"p":"#7A5A24","s":"#5FA05A","a":"#E0C05A","h":"#F0E08A","b":"#0D0A03"}},{"k":"RW","n":"Boros","hp":"#C53028","ap":"#F1E6C8","pal":{"p":"#C53028","s":"#F1E6C8","a":"#BFA76F","h":"#FFD8B8","b":"#160503"},"alt":{"p":"#F1E6C8","s":"#C53028","a":"#D8A948","h":"#FFFFFF","b":"#15130D"}},{"k":"GW","n":"Selesnya","hp":"#0B6B3A","ap":"#F1E6C8","pal":{"p":"#0B6B3A","s":"#F1E6C8","a":"#B6D66A","h":"#E8FFB8","b":"#051108"},"alt":{"p":"#E8F0D0","s":"#6FA95A","a":"#BFA76F","h":"#FFFFFF","b":"#10150A"}},{"k":"GU","n":"Simic","hp":"#0B8A7A","ap":"#1E6BAE","pal":{"p":"#0B8A7A","s":"#1E6BAE","a":"#8FD7F7","h":"#B8FFE8","b":"#03110F"},"alt":{"p":"#5FB8A8","s":"#77BCE8","a":"#D8C05A","h":"#D8FFF5","b":"#071614"}},{"k":"WUB","n":"Esper","hp":"#8A8F98","ap":"#1E6BAE","pal":{"p":"#8A8F98","s":"#1E6BAE","a":"#F1E6C8","h":"#E8F4FF","b":"#05070D"},"alt":{"p":"#D8DCE0","s":"#6FAFE0","a":"#BFA76F","h":"#FFFFFF","b":"#101014"}},{"k":"UBR","n":"Grixis","hp":"#111827","ap":"#C53028","pal":{"p":"#111827","s":"#C53028","a":"#1E6BAE","h":"#FF9A70","b":"#02040A"},"alt":{"p":"#2A2030","s":"#E36A2E","a":"#6FAFE0","h":"#D8C8FF","b":"#050408"}},{"k":"BRG","n":"Jund","hp":"#C53028","ap":"#0B6B3A","pal":{"p":"#C53028","s":"#0B6B3A","a":"#8A6E2F","h":"#FFD08A","b":"#120503"},"alt":{"p":"#6B3A24","s":"#5F8A4A","a":"#D8B64A","h":"#F0D08A","b":"#0B0703"}},{"k":"RGW","n":"Naya","hp":"#0B6B3A","ap":"#F1E6C8","pal":{"p":"#0B6B3A","s":"#C53028","a":"#F1E6C8","h":"#E8FFB8","b":"#051108"},"alt":{"p":"#E8D8A8","s":"#6FA95A","a":"#D84A32","h":"#FFF0C8","b":"#141105"}},{"k":"GWU","n":"Bant","hp":"#0B6B3A","ap":"#1E6BAE","pal":{"p":"#0B6B3A","s":"#1E6BAE","a":"#F1E6C8","h":"#D8F5FF","b":"#051108"},"alt":{"p":"#D8EBC8","s":"#77BCE8","a":"#BFA76F","h":"#FFFFFF","b":"#0F140A"}},{"k":"WBG","n":"Abzan","hp":"#7A5A24","ap":"#0B6B3A","pal":{"p":"#7A5A24","s":"#0B6B3A","a":"#F1E6C8","h":"#E8D8A8","b":"#0D0A03"},"alt":{"p":"#D8C8A0","s":"#6FA95A","a":"#15110F","h":"#FFF0C8","b":"#141105"}},{"k":"URW","n":"Jeskai","hp":"#1E6BAE","ap":"#C53028","pal":{"p":"#1E6BAE","s":"#C53028","a":"#F1E6C8","h":"#E0F8FF","b":"#06101E"},"alt":{"p":"#F1E6C8","s":"#77BCE8","a":"#C53028","h":"#FFFFFF","b":"#15130D"}},{"k":"BGR","n":"Sultai","hp":"#111827","ap":"#0B8A7A","pal":{"p":"#111827","s":"#0B8A7A","a":"#1E6BAE","h":"#B8FFE8","b":"#02040A"},"alt":{"p":"#1C2A24","s":"#5FB8A8","a":"#BFA76F","h":"#D8FFF0","b":"#040805"}},{"k":"RWB","n":"Mardu","hp":"#C53028","ap":"#15110F","pal":{"p":"#C53028","s":"#15110F","a":"#F1E6C8","h":"#FFD08A","b":"#120302"},"alt":{"p":"#2A2522","s":"#C53028","a":"#D8C08A","h":"#F0D8B8","b":"#050404"}},{"k":"GUR","n":"Temur","hp":"#0B6B3A","ap":"#1E6BAE","pal":{"p":"#0B6B3A","s":"#1E6BAE","a":"#F97316","h":"#B8F5FF","b":"#051108"},"alt":{"p":"#2E5A5A","s":"#77BCE8","a":"#D8B64A","h":"#D8FFF5","b":"#071210"}},{"k":"WUBR","n":"Artifice","hp":"#8A8F98","ap":"#1E6BAE","pal":{"p":"#8A8F98","s":"#1E6BAE","a":"#C53028","h":"#E8F4FF","b":"#05070D"},"alt":{"p":"#D8DCE0","s":"#6FAFE0","a":"#E36A2E","h":"#FFFFFF","b":"#101014"}},{"k":"UBRG","n":"Chaos","hp":"#111827","ap":"#0B6B3A","pal":{"p":"#111827","s":"#C53028","a":"#0B6B3A","h":"#FFD08A","b":"#02040A"},"alt":{"p":"#2A2030","s":"#5FA05A","a":"#D8B64A","h":"#D8C8FF","b":"#050408"}},{"k":"BRGW","n":"Aggression","hp":"#C53028","ap":"#0B6B3A","pal":{"p":"#C53028","s":"#0B6B3A","a":"#F1E6C8","h":"#FFD08A","b":"#120302"},"alt":{"p":"#6B3A24","s":"#D8C8A0","a":"#5FA05A","h":"#F0D08A","b":"#0B0703"}},{"k":"RGWU","n":"Altruism","hp":"#0B6B3A","ap":"#1E6BAE","pal":{"p":"#0B6B3A","s":"#1E6BAE","a":"#F1E6C8","h":"#D8F5FF","b":"#051108"},"alt":{"p":"#D8EBC8","s":"#77BCE8","a":"#E36A2E","h":"#FFFFFF","b":"#0F140A"}},{"k":"GWUB","n":"Growth","hp":"#0B8A7A","ap":"#15110F","pal":{"p":"#0B8A7A","s":"#15110F","a":"#F1E6C8","h":"#B8FFE8","b":"#03110F"},"alt":{"p":"#5FB8A8","s":"#2A2522","a":"#D8C08A","h":"#D8FFF5","b":"#071614"}},{"k":"WUBRG","n":"5-Color","hp":"#6B21A8","ap":"#FFD700","pal":{"p":"#6B21A8","s":"#1E6BAE","a":"#FFD700","h":"#FFED8A","b":"#08030F"},"alt":{"p":"#111827","s":"#C53028","a":"#FFD700","h":"#FFFFFF","b":"#02040A"}}]};
var PN='Bulbasaur|Ivysaur|Venusaur|Charmander|Charmeleon|Charizard|Squirtle|Wartortle|Blastoise|Caterpie|Metapod|Butterfree|Weedle|Kakuna|Beedrill|Pidgey|Pidgeotto|Pidgeot|Rattata|Raticate|Spearow|Fearow|Ekans|Arbok|Pikachu|Raichu|Sandshrew|Sandslash|Nidoran-f|Nidorina|Nidoqueen|Nidoran-m|Nidorino|Nidoking|Clefairy|Clefable|Vulpix|Ninetales|Jigglypuff|Wigglytuff|Zubat|Golbat|Oddish|Gloom|Vileplume|Paras|Parasect|Venonat|Venomoth|Diglett|Dugtrio|Meowth|Persian|Psyduck|Golduck|Mankey|Primeape|Growlithe|Arcanine|Poliwag|Poliwhirl|Poliwrath|Abra|Kadabra|Alakazam|Machop|Machoke|Machamp|Bellsprout|Weepinbell|Victreebel|Tentacool|Tentacruel|Geodude|Graveler|Golem|Ponyta|Rapidash|Slowpoke|Slowbro|Magnemite|Magneton|Farfetchd|Doduo|Dodrio|Seel|Dewgong|Grimer|Muk|Shellder|Cloyster|Gastly|Haunter|Gengar|Onix|Drowzee|Hypno|Krabby|Kingler|Voltorb|Electrode|Exeggcute|Exeggutor|Cubone|Marowak|Hitmonlee|Hitmonchan|Lickitung|Koffing|Weezing|Rhyhorn|Rhydon|Chansey|Tangela|Kangaskhan|Horsea|Seadra|Goldeen|Seaking|Staryu|Starmie|Mr-Mime|Scyther|Jynx|Electabuzz|Magmar|Pinsir|Tauros|Magikarp|Gyarados|Lapras|Ditto|Eevee|Vaporeon|Jolteon|Flareon|Porygon|Omanyte|Omastar|Kabuto|Kabutops|Aerodactyl|Snorlax|Articuno|Zapdos|Moltres|Dratini|Dragonair|Dragonite|Mewtwo|Mew|Chikorita|Bayleef|Meganium|Cyndaquil|Quilava|Typhlosion|Totodile|Croconaw|Feraligatr|Sentret|Furret|Hoothoot|Noctowl|Ledyba|Ledian|Spinarak|Ariados|Crobat|Chinchou|Lanturn|Pichu|Cleffa|Igglybuff|Togepi|Togetic|Natu|Xatu|Mareep|Flaaffy|Ampharos|Bellossom|Marill|Azumarill|Sudowoodo|Politoed|Hoppip|Skiploom|Jumpluff|Aipom|Sunkern|Sunflora|Yanma|Wooper|Quagsire|Espeon|Umbreon|Murkrow|Slowking|Misdreavus|Unown|Wobbuffet|Girafarig|Pineco|Forretress|Dunsparce|Gligar|Steelix|Snubbull|Granbull|Qwilfish|Scizor|Shuckle|Heracross|Sneasel|Teddiursa|Ursaring|Slugma|Magcargo|Swinub|Piloswine|Corsola|Remoraid|Octillery|Delibird|Mantine|Skarmory|Houndour|Houndoom|Kingdra|Phanpy|Donphan|Porygon2|Stantler|Smeargle|Tyrogue|Hitmontop|Smoochum|Elekid|Magby|Miltank|Blissey|Raikou|Entei|Suicune|Larvitar|Pupitar|Tyranitar|Lugia|Ho-Oh|Celebi|Treecko|Grovyle|Sceptile|Torchic|Combusken|Blaziken|Mudkip|Marshtomp|Swampert|Poochyena|Mightyena|Zigzagoon|Linoone|Wurmple|Silcoon|Beautifly|Cascoon|Dustox|Lotad|Lombre|Ludicolo|Seedot|Nuzleaf|Shiftry|Taillow|Swellow|Wingull|Pelipper|Ralts|Kirlia|Gardevoir|Surskit|Masquerain|Shroomish|Breloom|Slakoth|Vigoroth|Slaking|Nincada|Ninjask|Shedinja|Whismur|Loudred|Exploud|Makuhita|Hariyama|Azurill|Nosepass|Skitty|Delcatty|Sableye|Mawile|Aron|Lairon|Aggron|Meditite|Medicham|Electrike|Manectric|Plusle|Minun|Volbeat|Illumise|Roselia|Gulpin|Swalot|Carvanha|Sharpedo|Wailmer|Wailord|Numel|Camerupt|Torkoal|Spoink|Grumpig|Spinda|Trapinch|Vibrava|Flygon|Cacnea|Cacturne|Swablu|Altaria|Zangoose|Seviper|Lunatone|Solrock|Barboach|Whiscash|Corphish|Crawdaunt|Baltoy|Claydol|Lileep|Cradily|Anorith|Armaldo|Feebas|Milotic|Castform|Kecleon|Shuppet|Banette|Duskull|Dusclops|Tropius|Chimecho|Absol|Wynaut|Snorunt|Glalie|Spheal|Sealeo|Walrein|Clamperl|Huntail|Gorebyss|Relicanth|Luvdisc|Bagon|Shelgon|Salamence|Beldum|Metang|Metagross|Regirock|Regice|Registeel|Latias|Latios|Kyogre|Groudon|Rayquaza|Jirachi|Deoxys|Turtwig|Grotle|Torterra|Chimchar|Monferno|Infernape|Piplup|Prinplup|Empoleon|Starly|Staravia|Staraptor|Bidoof|Bibarel|Kricketot|Kricketune|Shinx|Luxio|Luxray|Budew|Roserade|Cranidos|Rampardos|Shieldon|Bastiodon|Burmy|Wormadam|Mothim|Combee|Vespiquen|Pachirisu|Buizel|Floatzel|Cherubi|Cherrim|Shellos|Gastrodon|Ambipom|Drifloon|Drifblim|Buneary|Lopunny|Mismagius|Honchkrow|Glameow|Purugly|Chingling|Stunky|Skuntank|Bronzor|Bronzong|Bonsly|Mime-Jr|Happiny|Chatot|Spiritomb|Gible|Gabite|Garchomp|Munchlax|Riolu|Lucario|Hippopotas|Hippowdon|Skorupi|Drapion|Croagunk|Toxicroak|Carnivine|Finneon|Lumineon|Mantyke|Snover|Abomasnow|Weavile|Magnezone|Lickilicky|Rhyperior|Tangrowth|Electivire|Magmortar|Togekiss|Yanmega|Leafeon|Glaceon|Gliscor|Mamoswine|Porygon-Z|Gallade|Probopass|Dusknoir|Froslass|Rotom|Uxie|Mesprit|Azelf|Dialga|Palkia|Heatran|Regigigas|Giratina|Cresselia|Phione|Manaphy|Darkrai|Shaymin|Arceus|Victini|Snivy|Servine|Serperior|Tepig|Pignite|Emboar|Oshawott|Dewott|Samurott|Patrat|Watchog|Lillipup|Herdier|Stoutland|Purrloin|Liepard|Pansage|Simisage|Pansear|Simisear|Panpour|Simipour|Munna|Musharna|Pidove|Tranquill|Unfezant|Blitzle|Zebstrika|Roggenrola|Boldore|Gigalith|Woobat|Swoobat|Drilbur|Excadrill|Audino|Timburr|Gurdurr|Conkeldurr|Tympole|Palpitoad|Seismitoad|Throh|Sawk|Sewaddle|Swadloon|Leavanny|Venipede|Whirlipede|Scolipede|Cottonee|Whimsicott|Petilil|Lilligant|Basculin|Sandile|Krokorok|Krookodile|Darumaka|Darmanitan|Maractus|Dwebble|Crustle|Scraggy|Scrafty|Sigilyph|Yamask|Cofagrigus|Tirtouga|Carracosta|Archen|Archeops|Trubbish|Garbodor|Zorua|Zoroark|Minccino|Cinccino|Gothita|Gothorita|Gothitelle|Solosis|Duosion|Reuniclus|Ducklett|Swanna|Vanillite|Vanillish|Vanilluxe|Deerling|Sawsbuck|Emolga|Karrablast|Escavalier|Foongus|Amoonguss|Frillish|Jellicent|Alomomola|Joltik|Galvantula|Ferroseed|Ferrothorn|Klink|Klang|Klinklang|Tynamo|Eelektrik|Eelektross|Elgyem|Beheeyem|Litwick|Lampent|Chandelure|Axew|Fraxure|Haxorus|Cubchoo|Beartic|Cryogonal|Shelmet|Accelgor|Stunfisk|Mienfoo|Mienshao|Druddigon|Golett|Golurk|Pawniard|Bisharp|Bouffalant|Rufflet|Braviary|Vullaby|Mandibuzz|Heatmor|Durant|Deino|Zweilous|Hydreigon|Larvesta|Volcarona|Cobalion|Terrakion|Virizion|Tornadus|Thundurus|Reshiram|Zekrom|Landorus|Kyurem|Keldeo|Meloetta|Genesect|Chespin|Quilladin|Chesnaught|Fennekin|Braixen|Delphox|Froakie|Frogadier|Greninja|Bunnelby|Diggersby|Fletchling|Fletchinder|Talonflame|Scatterbug|Spewpa|Vivillon|Litleo|Pyroar|Flabebe|Floette|Florges|Skiddo|Gogoat|Pancham|Pangoro|Furfrou|Espurr|Meowstic|Honedge|Doublade|Aegislash|Spritzee|Aromatisse|Swirlix|Slurpuff|Inkay|Malamar|Binacle|Barbaracle|Skrelp|Dragalge|Clauncher|Clawitzer|Helioptile|Heliolisk|Tyrunt|Tyrantrum|Amaura|Aurorus|Sylveon|Hawlucha|Dedenne|Carbink|Goomy|Sliggoo|Goodra|Klefki|Phantump|Trevenant|Pumpkaboo|Gourgeist|Bergmite|Avalugg|Noibat|Noivern|Xerneas|Yveltal|Zygarde|Diancie|Hoopa|Volcanion|Rowlet|Dartrix|Decidueye|Litten|Torracat|Incineroar|Popplio|Brionne|Primarina|Pikipek|Trumbeak|Toucannon|Yungoos|Gumshoos|Grubbin|Charjabug|Vikavolt|Crabrawler|Crabominable|Oricorio|Cutiefly|Ribombee|Rockruff|Lycanroc|Wishiwashi|Mareanie|Toxapex|Mudbray|Mudsdale|Dewpider|Araquanid|Fomantis|Lurantis|Morelull|Shiinotic|Salandit|Salazzle|Stufful|Bewear|Bounsweet|Steenee|Tsareena|Comfey|Oranguru|Passimian|Wimpod|Golisopod|Sandygast|Palossand|Pyukumuku|Type-Null|Silvally|Minior|Komala|Turtonator|Togedemaru|Mimikyu|Bruxish|Drampa|Dhelmise|Jangmo-o|Hakamo-o|Kommo-o|Tapu-Koko|Tapu-Lele|Tapu-Bulu|Tapu-Fini|Cosmog|Cosmoem|Solgaleo|Lunala|Nihilego|Buzzwole|Pheromosa|Xurkitree|Celesteela|Kartana|Guzzlord|Necrozma|Magearna|Marshadow|Poipole|Naganadel|Stakataka|Blacephalon|Zeraora|Meltan|Melmetal|Grookey|Thwackey|Rillaboom|Scorbunny|Raboot|Cinderace|Sobble|Drizzile|Inteleon|Skwovet|Greedent|Rookidee|Corvisquire|Corviknight|Blipbug|Dottler|Orbeetle|Nickit|Thievul|Gossifleur|Eldegoss|Wooloo|Dubwool|Chewtle|Drednaw|Yamper|Boltund|Rolycoly|Carkol|Coalossal|Applin|Flapple|Appletun|Silicobra|Sandaconda|Cramorant|Arrokuda|Barraskewda|Toxel|Toxtricity|Sizzlipede|Centiskorch|Clobbopus|Grapploct|Sinistea|Polteageist|Hatenna|Hattrem|Hatterene|Impidimp|Morgrem|Grimmsnarl|Obstagoon|Perrserker|Cursola|Sirfetchd|Mr-Rime|Runerigus|Milcery|Alcremie|Falinks|Pincurchin|Snom|Frosmoth|Stonjourner|Eiscue|Indeedee|Morpeko|Cufant|Copperajah|Dracozolt|Arctozolt|Dracovish|Arctovish|Duraludon|Dreepy|Drakloak|Dragapult|Zacian|Zamazenta|Eternatus|Kubfu|Urshifu|Zarude|Regieleki|Regidrago|Glastrier|Spectrier|Calyrex|Wyrdeer|Kleavor|Ursaluna|Basculegion|Sneasler|Overqwil|Enamorus|Sprigatito|Floragato|Meganium (Paldea)|Fuecoco|Crocalor|Skeledirge|Quaxly|Quaxwell|Quaquaval|Lechonk|Oinkologne|Tarountula|Spidops|Nymble|Lokix|Pawmi|Pawmo|Pawmot|Tandemaus|Maushold|Fidough|Dachsbun|Smoliv|Dolliv|Arboliva|Squawkabilly|Nacli|Naclstack|Garganacl|Charcadet|Armarouge|Ceruledge|Tadbulb|Bellibolt|Wattrel|Kilowattrel|Maschiff|Mabosstiff|Shroodle|Grafaiai|Bramblin|Brambleghast|Toedscool|Toedscruel|Klawf|Capsakid|Scovillain|Rellor|Rabsca|Flittle|Espathra|Tinkatink|Tinkatuff|Tinkaton|Wiglett|Wugtrio|Bombirdier|Finizen|Palafin|Varoom|Revavroom|Cyclizar|Orthworm|Glimmet|Glimmora|Greavard|Houndstone|Flamigo|Cetoddle|Cetitan|Veluza|Dondozo|Tatsugiri|Annihilape|Clodsire|Farigiraf|Dudunsparce|Kingambit|Great-Tusk|Scream-Tail|Brute-Bonnet|Flutter-Mane|Slither-Wing|Sandy-Shocks|Iron-Treads|Iron-Bundle|Iron-Hands|Iron-Jugulis|Iron-Moth|Iron-Thorns|Frigibax|Arctibax|Baxcalibur|Gimmighoul|Gholdengo|Wo-Chien|Chien-Pao|Ting-Lu|Chi-Yu|Roaring-Moon|Iron-Valiant|Koraidon|Miraidon|Walking-Wake|Iron-Leaves|Dipplin|Poltchageist|Sinistcha|Okidogi|Munkidori|Fezandipiti|Ogerpon|Archaludon|Hydrapple|Gouging-Fire|Raging-Bolt|Iron-Boulder|Iron-Crown|Terapagos|Pecharunt',PC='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';
(function(){var ns=PN.split('|'),bin=atob(PC);function hx(n){return(n<16?'0':'')+n.toString(16)}function col(i,j){var o=i*30+j*3;return '#'+hx(bin.charCodeAt(o))+hx(bin.charCodeAt(o+1))+hx(bin.charCodeAt(o+2))}TEAMS.pokemon=ns.map(function(n,i){var pal={p:col(i,0),s:col(i,1),a:col(i,2),h:col(i,3),b:col(i,4)},sh={p:col(i,5),s:col(i,6),a:col(i,7),h:col(i,8),b:col(i,9)};return{k:String(i+1),n:n,hp:pal.p,ap:pal.a,pal:pal,sh:sh}})})();
// COLOR MATH + SMART PALETTE ENGINE
// v15: brand colors are mapped into separate, contrast-tested UI roles for backgrounds, surfaces, text, links, buttons, navigation, and footer states.
// No canvas/image sampling: palettes are converted into contrast-safe UI roles for readable Webflow theming.
var LS='wo-v14-static-pokemon-contrast-palette'; // Keep the existing key so saved user selections carry forward into v15.
var state={league:'nfl',colorway:'home',team:null};
var MANA_LOGO='https://cdn.prod.website-files.com/65b15ee0228d06647ca7e4ce/6a7ce98ab3d4819b7565620e_the_mana_pocket_patch_1024x1024.png';
var MANA_DEFAULT={k:'mana-pocket',n:'The Mana Pocket',hp:'#542879',ap:'#8bd450',brand:true};

function clamp(v,min,max){return Math.min(max,Math.max(min,v));}
function hex2rgb(h){
  var c=(h||'').replace('#','');
  if(c.length===3)c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2];
  if(c.length!==6)return[0,0,20];
  return[parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)];
}
function rgb2hex(r,g,b){
  var a=[r,g,b].map(function(x){x=clamp(Math.round(x),0,255);return(x<16?'0':'')+x.toString(16);});
  return'#'+a.join('');
}
function lum(h){
  var r=hex2rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});
  return .2126*r[0]+.7152*r[1]+.0722*r[2];
}
function contrast(a,b){
  var A=lum(a),B=lum(b);
  return (Math.max(A,B)+.05)/(Math.min(A,B)+.05);
}
function onBg(h){return contrast('#000000',h)>=contrast('#ffffff',h)?'#000000':'#ffffff';}
function rgba(h,a){var r=hex2rgb(h);return'rgba('+r[0]+','+r[1]+','+r[2]+','+a+')';}
function mix(a,b,t){
  var x=hex2rgb(a),y=hex2rgb(b);
  return rgb2hex(x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t);
}
function adj(h,p){return mix(h,p>0?'#ffffff':'#000000',Math.abs(p));}
function rgbToHsl(h){
  var c=hex2rgb(h),r=c[0]/255,g=c[1]/255,b=c[2]/255;
  var max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,H=0,S=0,L=(max+min)/2;
  if(d){
    S=L>.5?d/(2-max-min):d/(max+min);
    if(max===r)H=((g-b)/d+(g<b?6:0))/6;
    else if(max===g)H=((b-r)/d+2)/6;
    else H=((r-g)/d+4)/6;
  }
  return[H,S,L];
}
function hslToHex(H,S,L){
  function hue2rgb(p,q,t){if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;}
  var r,g,b;
  if(S===0){r=g=b=L;}else{
    var q=L<.5?L*(1+S):L+S-L*S,p=2*L-q;
    r=hue2rgb(p,q,H+1/3);g=hue2rgb(p,q,H);b=hue2rgb(p,q,H-1/3);
  }
  return rgb2hex(r*255,g*255,b*255);
}
function withLightness(h,l){var x=rgbToHsl(h);return hslToHex(x[0],x[1],clamp(l,0,1));}
function minContrast(c,bgs){var m=99;for(var i=0;i<bgs.length;i++)m=Math.min(m,contrast(c,bgs[i]));return m;}
function allContrast(c,bgs,min){return minContrast(c,bgs)>=min;}
function accessibleVariant(c,bgs,min){
  c=c||'#ffffff';bgs=Array.isArray(bgs)?bgs:[bgs];min=min||4.5;
  if(allContrast(c,bgs,min))return c;
  var hsl=rgbToHsl(c),best=null,bestDelta=99;
  for(var i=1;i<=50;i++){
    var d=i/50,up=clamp(hsl[2]+d,0,1),dn=clamp(hsl[2]-d,0,1);
    var tries=[hslToHex(hsl[0],hsl[1],up),hslToHex(hsl[0],hsl[1],dn)];
    for(var j=0;j<tries.length;j++){
      if(allContrast(tries[j],bgs,min)&&d<bestDelta){best=tries[j];bestDelta=d;}
    }
    if(best)return best;
  }
  return minContrast('#ffffff',bgs)>=minContrast('#000000',bgs)?'#ffffff':'#000000';
}
function colorDist(a,b){var x=hex2rgb(a),y=hex2rgb(b);var dr=x[0]-y[0],dg=x[1]-y[1],db=x[2]-y[2];return Math.sqrt(dr*dr+dg*dg+db*db);}
function colorEnergy(c){var h=rgbToHsl(c);return h[1]*(.45+.55*(1-Math.abs(h[2]-.5)*2));}
function uniqueColors(arr){var out=[],seen={};for(var i=0;i<arr.length;i++){var c=(arr[i]||'').toLowerCase();if(c&&!seen[c]){seen[c]=1;out.push(arr[i]);}}return out;}
function pickAccessible(candidates,bgs,min,avoid){
  var list=uniqueColors(candidates),best=null,bestScore=-999;
  for(var i=0;i<list.length;i++){
    var raw=list[i],fit=accessibleVariant(raw,bgs,min),change=colorDist(raw,fit)/442;
    var score=colorEnergy(fit)*2.2-change*1.35+(allContrast(raw,bgs,min)?.55:0)+(list.length-i)*.035;
    if(avoid)score+=Math.min(colorDist(fit,avoid)/120,1)*.45;
    if(score>bestScore){bestScore=score;best=fit;}
  }
  return best||accessibleVariant('#ffffff',bgs,min);
}
function pickRole(preferred,fallbacks,bgs,min,avoid){
  var list=uniqueColors([preferred].concat(fallbacks||[])),best=null,bestScore=-999,maxRawEnergy=0;
  for(var e=0;e<list.length;e++)maxRawEnergy=Math.max(maxRawEnergy,colorEnergy(list[e]));
  var preferredFit=accessibleVariant(preferred,bgs,min),preferredChange=colorDist(preferred,preferredFit)/442;
  if((colorEnergy(preferred)>=.10||maxRawEnergy<.14)&&preferredChange<.48)return preferredFit;
  for(var i=0;i<list.length;i++){
    var raw=list[i],fit=accessibleVariant(raw,bgs,min),change=colorDist(raw,fit)/442,rawEnergy=colorEnergy(raw);
    var priority=i===0?.95:Math.max(.12,.48-i*.07);
    if(i===0&&rawEnergy<.08&&maxRawEnergy>.18)priority=.05;
    var score=priority+colorEnergy(fit)*.95-change*1.1+(allContrast(raw,bgs,min)?.22:0);
    if(avoid)score+=Math.min(colorDist(fit,avoid)/135,1)*.32;
    if(score>bestScore){bestScore=score;best=fit;}
  }
  return best||accessibleVariant(preferred||'#ffffff',bgs,min);
}
function surfaceFrom(bg,target){
  for(var i=5;i<=42;i++){var c=mix(bg,'#ffffff',i/100);if(contrast(c,bg)>=target)return c;}
  return mix(bg,'#ffffff',.42);
}
function capLuminance(c,maxLum){
  if(lum(c)<=maxLum)return c;
  var h=rgbToHsl(c);
  for(var i=1;i<=100;i++){var x=hslToHex(h[0],h[1],clamp(h[2]-i/100,0,1));if(lum(x)<=maxLum)return x;}
  return'#000000';
}
function floorLuminance(c,minLum,tint){
  if(lum(c)>=minLum)return c;
  var base=c,seed=tint||'#ffffff';
  for(var i=1;i<=50;i++){var x=mix(base,seed,i/100);if(lum(x)>=minLum)return x;}
  for(var j=1;j<=20;j++){var y=mix(base,'#ffffff',j/100);if(lum(y)>=minLum)return y;}
  return base;
}
function strongBorder(surface,target){
  for(var i=8;i<=65;i++){var c=mix(surface,'#ffffff',i/100);if(contrast(c,surface)>=target)return c;}
  return'#ffffff';
}
function readableGray(brightestBg,target){
  var c='#ffffff';
  for(var i=0;i<=55;i++){var x=mix('#ffffff',brightestBg,i/100);if(contrast(x,brightestBg)<target)return i?mix('#ffffff',brightestBg,(i-1)/100):'#ffffff';c=x;}
  return c;
}
function hoverColor(base,bgs,min){
  min=min||3;
  var h=rgbToHsl(base),darkText=onBg(base)==='#000000';
  var deltas=darkText?[-.08,.08,-.13,.13]:[.10,-.08,.15,-.13];
  for(var i=0;i<deltas.length;i++){
    var c=hslToHex(h[0],h[1],clamp(h[2]+deltas[i],0,1));
    if(allContrast(c,bgs,min)&&contrast(onBg(c),c)>=4.5&&colorDist(c,base)>=12)return c;
  }
  return base;
}
function safeAccent(acc,bg,min){return accessibleVariant(acc,[bg],min||4.5);}
function readableSurface(bg,amt){return surfaceFrom(bg,amt&&amt>.5?amt:1.35);}

function smartPalette(o){
  var rawPri=o.primary||'#0c2c56';
  var rawSec=o.secondary||o.accent||rawPri;
  var rawAcc=o.accent||rawSec;
  var rawHi=o.highlight||rawAcc;
  var isPokemon=o.kind==='pokemon';
  var seed=o.base||(isPokemon?mix('#05070f',rawPri,lum(rawPri)<.2?.34:.18):(lum(rawPri)<.16?mix('#05070f',rawPri,.34):mix('#060914',rawPri,.18)));
  var bg=capLuminance(seed,.045);
  bg=floorLuminance(bg,.003,rawPri);
  var surf=o.surface||surfaceFrom(bg,1.50);
  var surfAlt=o.surfaceAlt||surfaceFrom(bg,2.00);
  surf=capLuminance(surf,.13);surfAlt=capLuminance(surfAlt,.18);
  var txt=onBg(bg);
  var txtSub=readableGray(surfAlt,7);
  var txtMut=readableGray(surfAlt,4.5);
  var bdr=strongBorder(surf,1.75),bdrStr=strongBorder(surf,3.00);
  var acc=pickRole(rawAcc,[rawHi,rawSec,rawPri],[bg,surf,surfAlt],4.5);
  var btn=pickRole(rawAcc,[rawHi,rawSec,rawPri],[bg,surf,surfAlt],3);
  var pri=pickRole(rawPri,[rawSec,rawHi,rawAcc],[bg,surf],4.5,acc);
  var sec=pickRole(rawSec,[rawHi,rawAcc,rawPri],[bg,surf],4.5,pri);
  var hi=pickRole(rawHi,[rawSec,rawAcc,rawPri],[bg,surf,surfAlt],4.5,acc);
  var navBg=o.navBg||mix(bg,rawPri,.48);
  navBg=capLuminance(navBg,.075);
  if(contrast(navBg,bg)<1.28)navBg=mix(surfaceFrom(bg,1.38),rawPri,.16);
  navBg=capLuminance(navBg,.09);
  var onNav=onBg(navBg);
  var navHi=pickRole(rawHi,[rawAcc,rawSec,rawPri,hi,acc],[navBg],4.5,onNav);
  var heroBg=capLuminance(mix(bg,rawPri,.46),.075);
  if(contrast(heroBg,bg)<1.18)heroBg=capLuminance(mix(surfAlt,rawPri,.22),.085);
  var onHero=onBg(heroBg);
  var footBg=capLuminance(mix(bg,'#000000',.36),.032);
  var footTxt=onBg(footBg);
  var footHi=pickRole(rawHi,[rawAcc,rawSec,rawPri,hi,acc],[footBg],4.5,footTxt);
  var btnHov=hoverColor(btn,[bg,surf,surfAlt],3);
  var onAcc=onBg(acc),onBtn=onBg(btn),onBtnHov=onBg(btnHov);
  var chipBg=surfAlt,chipTxt=acc;
  var focus=pickAccessible([rawHi,rawAcc,rawSec,rawPri],[bg,surf,surfAlt,navBg],3);
  return{bg:bg,surf:surf,surfAlt:surfAlt,txt:txt,txtSub:txtSub,txtMut:txtMut,
    bdr:bdr,bdrStr:bdrStr,navBg:navBg,onNav:onNav,navHi:navHi,
    pri:pri,sec:sec,acc:acc,hi:hi,rawPri:rawPri,rawSec:rawSec,rawAcc:rawAcc,rawHi:rawHi,
    onAcc:onAcc,btn:btn,onBtn:onBtn,btnHov:btnHov,onBtnHov:onBtnHov,footBg:footBg,footTxt:footTxt,footHi:footHi,
    shadow:rgba(rawPri,.34),heroBg:heroBg,onHero:onHero,chipBg:chipBg,chipTxt:chipTxt,focus:focus};
}


// --- Pokémon palette normalization + optional extracted palette correction ---
// v15 direction:
// 1) Every Pokémon entry still has baked normal + shiny pal/sh data in this file.
// 2) When a Pokémon is selected, this can read pre-extracted normal/shiny palette JSON
//    from the public pokemonpalette project and cache it. This is NOT live canvas art sampling.
// 3) Whether the color comes from baked data or extracted JSON, it is mapped through
//    the same contrast-safe site roles so text/buttons/nav/footer stay readable.
var PKM_JSON_CACHE={};
var PKM_JSON_PENDING={};
var PKM_JSON_LS='wo-v14-pkm-json-cache:';
var PKM_JSON_BASE='https://raw.githubusercontent.com/yassenshopov/pokemonpalette/main/public/data/pokemon/';
var PKM_STATIC_FIXES={
  '6:normal':{p:'#D96A1F',s:'#2F91B8',a:'#F0B245',h:'#FFE08A',b:'#180B05'},
  '6:shiny':{p:'#171A21',s:'#8B2638',a:'#E57B34',h:'#FFD166',b:'#05060A'},
  '25:normal':{p:'#F5D21F',s:'#5A351A',a:'#D83A25',h:'#FFE981',b:'#1C1704'},
  '25:shiny':{p:'#E0A82E',s:'#6A3A1D',a:'#D43A2E',h:'#FFD77A',b:'#1D1404'},
  '94:normal':{p:'#403069',s:'#7D54B8',a:'#D06AD6',h:'#CDB7FF',b:'#07040E'},
  '94:shiny':{p:'#3B3748',s:'#827A9A',a:'#C8B4D8',h:'#E2D8FF',b:'#07070B'},
  '130:normal':{p:'#2F9ED8',s:'#0F6F96',a:'#D7BC77',h:'#BFEFFF',b:'#06131D'},
  '130:shiny':{p:'#B3262D',s:'#F2D6A2',a:'#7BD3FF',h:'#FFE2B8',b:'#140407'},
  '133:normal':{p:'#9A572E',s:'#E7C08F',a:'#6F4A35',h:'#FFD9A6',b:'#140B06'},
  '133:shiny':{p:'#CBB57A',s:'#F0D8B8',a:'#8A6B4A',h:'#FFF0C8',b:'#17140A'},
  '134:normal':{p:'#3F9AD1',s:'#83D5DC',a:'#E8DCA7',h:'#C7F4F4',b:'#07161E'},
  '134:shiny':{p:'#9E6ED8',s:'#D5B8E8',a:'#7DB4CF',h:'#F0D4FF',b:'#130A1B'},
  '135:normal':{p:'#E9BC2E',s:'#FFF0A8',a:'#5A4E35',h:'#FFF08A',b:'#1B1604'},
  '135:shiny':{p:'#A9D93A',s:'#E6F28B',a:'#587A32',h:'#F2FF9A',b:'#141B05'},
  '136:normal':{p:'#D96C2A',s:'#F1C979',a:'#B33A23',h:'#FFD08A',b:'#1A0B04'},
  '136:shiny':{p:'#D9A84A',s:'#F3D28D',a:'#9A6532',h:'#FFE39C',b:'#181204'},
  '150:normal':{p:'#B9A5D8',s:'#8067B8',a:'#7A45B8',h:'#E9D9FF',b:'#0F0918'},
  '150:shiny':{p:'#E4D7F2',s:'#67C878',a:'#8055CC',h:'#F4EEFF',b:'#100A18'},
  '151:normal':{p:'#F0AFC6',s:'#FFDDE9',a:'#6FA9E8',h:'#FFE8F2',b:'#1A0D13'},
  '151:shiny':{p:'#79CBEF',s:'#DCEFFF',a:'#6E91FF',h:'#EAF9FF',b:'#071722'},
  '196:normal':{p:'#C998E8',s:'#E8CCFF',a:'#D4417C',h:'#F3D8FF',b:'#13091B'},
  '196:shiny':{p:'#8ACF5A',s:'#C9EE9B',a:'#D33E74',h:'#E6FFC0',b:'#0D1807'},
  '197:normal':{p:'#101321',s:'#F1C94A',a:'#E8D982',h:'#FFE66D',b:'#05060A'},
  '197:shiny':{p:'#101321',s:'#2C9FDC',a:'#D7F7FF',h:'#66D9FF',b:'#05060A'},
  '248:normal':{p:'#4F7A28',s:'#9EB64B',a:'#6B4B2A',h:'#D5E878',b:'#0B1305'},
  '248:shiny':{p:'#9A9150',s:'#D0BF67',a:'#6E5B2C',h:'#F1E183',b:'#151307'},
  '249:normal':{p:'#D9E8F5',s:'#8CB9E8',a:'#3A62B8',h:'#FFFFFF',b:'#07111D'},
  '249:shiny':{p:'#F2C6D7',s:'#E08CAC',a:'#7D69B8',h:'#FFEAF2',b:'#190C12'},
  '250:normal':{p:'#C73027',s:'#F2C94C',a:'#3A9B59',h:'#FFE77A',b:'#160504'},
  '250:shiny':{p:'#D9B756',s:'#F4DC84',a:'#C65A45',h:'#FFF0A0',b:'#171205'},
  '384:normal':{p:'#0A6B3A',s:'#D6B447',a:'#C7252D',h:'#FFE06C',b:'#031008'},
  '384:shiny':{p:'#101816',s:'#D7B648',a:'#C9282D',h:'#FFE27A',b:'#030706'},
  '448:normal':{p:'#1F5AA8',s:'#D5B45A',a:'#C83A2F',h:'#96D7FF',b:'#07101B'},
  '448:shiny':{p:'#D5B85A',s:'#1F4D8A',a:'#B43A2F',h:'#FFE184',b:'#171307'},
  '658:normal':{p:'#1E5FAF',s:'#101827',a:'#D3434A',h:'#8EDBFF',b:'#050B15'},
  '658:shiny':{p:'#11141E',s:'#D73A4A',a:'#4BA3FF',h:'#C8EDFF',b:'#05060A'},
  '700:normal':{p:'#F4CFE2',s:'#7DB8E8',a:'#F08BB6',h:'#FFF1FA',b:'#17101A'},
  '700:shiny':{p:'#EED7F3',s:'#79B6E8',a:'#FF8FB8',h:'#FFF1FF',b:'#17101C'},
  '887:normal':{p:'#24335F',s:'#58A0D8',a:'#D64C64',h:'#A9E4FF',b:'#050913'},
  '887:shiny':{p:'#181B24',s:'#D95C78',a:'#7DFFB2',h:'#FFD1DE',b:'#05060A'}
};
function colorDist(a,b){var x=hex2rgb(a),y=hex2rgb(b);var dr=x[0]-y[0],dg=x[1]-y[1],db=x[2]-y[2];return Math.sqrt(dr*dr+dg*dg+db*db);}
function derivedBase(primary){
  var base=mix('#05070f',primary,lum(primary)<.22?.38:.20);
  return lum(base)>.18?mix(base,'#000000',.55):base;
}
function normalizePokemonPalette(p){
  if(!p)return null;
  var pri=p.p||p.primary||'#0c2c56';
  var sec=p.s||p.secondary||p.a||p.accent||pri;
  var acc=p.a||p.accent||sec;
  var hi=p.h||p.highlight||(p.highlights&&p.highlights[3])||mix(acc,'#ffffff',.38);
  var base=p.b||p.base||derivedBase(pri);
  if(colorDist(pri,sec)<28)sec=colorDist(pri,acc)>34?acc:adj(pri,lum(pri)<.45?.26:-.26);
  if(colorDist(acc,pri)<24&&colorDist(acc,sec)<24)acc=lum(pri)<.5?adj(pri,.45):adj(pri,-.42);
  if(colorDist(hi,acc)<18)hi=lum(acc)<.5?mix(acc,'#ffffff',.48):mix(acc,'#ffffff',.25);
  return{p:pri,s:sec,a:acc,h:hi,b:base};
}
function paletteFromExtractedJson(data,shiny){
  if(!data)return null;
  var src=shiny?data.shinyColorPalette:data.colorPalette;
  if(!src)return null;
  var h=Array.isArray(src.highlights)?src.highlights:[];
  return normalizePokemonPalette({
    p:src.primary||h[0],
    s:src.secondary||h[1]||h[0],
    a:src.accent||h[2]||h[1]||h[0],
    h:h[3]||h[4]||src.accent||src.secondary||src.primary,
    b:derivedBase(src.primary||h[0]||'#0c2c56')
  });
}
function pkmKey(team,colorway){return String(team.k)+':'+(((colorway||state.colorway)==='away')?'shiny':'normal');}
function getCachedPokemonPalette(team,colorway){
  if(state.league!=='pokemon'||!team)return null;
  var key=pkmKey(team,colorway);
  if(PKM_STATIC_FIXES[key])return normalizePokemonPalette(PKM_STATIC_FIXES[key]);
  if(PKM_JSON_CACHE[key])return PKM_JSON_CACHE[key];
  try{var raw=localStorage.getItem(PKM_JSON_LS+key);if(raw){var p=normalizePokemonPalette(JSON.parse(raw));if(p){PKM_JSON_CACHE[key]=p;return p;}}}catch(e){}
  return null;
}
function maybeLoadPokemonJsonPalette(team,colorway){
  if(state.league!=='pokemon'||!team||typeof fetch!=='function')return;
  var shiny=((colorway||state.colorway)==='away');
  var id=String(team.k),key=pkmKey(team,colorway);
  if(PKM_STATIC_FIXES[key]){PKM_JSON_CACHE[key]=normalizePokemonPalette(PKM_STATIC_FIXES[key]);return;}
  if(PKM_JSON_CACHE[key]||PKM_JSON_PENDING[key])return;
  PKM_JSON_PENDING[key]=true;
  fetch(PKM_JSON_BASE+encodeURIComponent(id)+'.json',{cache:'force-cache'})
    .then(function(r){return r&&r.ok?r.json():null;})
    .then(function(data){
      var pal=paletteFromExtractedJson(data,shiny);
      if(pal){
        PKM_JSON_CACHE[key]=pal;
        try{localStorage.setItem(PKM_JSON_LS+key,JSON.stringify(pal));}catch(e){}
        if(state.league==='pokemon'&&state.team&&String(state.team.k)===id&&pkmKey(state.team,state.colorway)===key){
          WO.applyTheme(state.team,state.colorway);
          refreshUI();
        }
      }
    })
    .catch(function(){})
    .finally(function(){PKM_JSON_PENDING[key]=false;});
}
function resolvePalette(team,colorway){
  var mode=colorway||state.colorway;
  var isPokemon=state.league==='pokemon';
  var isMtg=state.league==='mtg';
  if(isPokemon){
    var corrected=getCachedPokemonPalette(team,mode);
    if(corrected){return smartPalette({kind:'pokemon',primary:corrected.p,secondary:corrected.s,accent:corrected.a,highlight:corrected.h,base:corrected.b});}
    var shiny=mode==='away';
    var x=(shiny&&team.sh)?team.sh:(team.pal||null);
    var baked=normalizePokemonPalette(x);
    if(baked){return smartPalette({kind:'pokemon',primary:baked.p,secondary:baked.s,accent:baked.a,highlight:baked.h,base:baked.b});}
  }
  if(isMtg&&team.pal){
    var m=(mode==='away'&&team.alt)?team.alt:team.pal;
    return smartPalette({kind:'mtg',primary:m.p,secondary:m.s,accent:m.a,highlight:m.h,base:m.b});
  }
  var home=mode!=='away';
  var pri=team[home?'hp':'ap']||'#0c2c56';
  var acc=team[home?'ap':'hp']||'#69be28';
  return smartPalette({kind:state.league,primary:pri,secondary:acc,accent:acc,highlight:acc});
}

function findTeam(league,k){
  var list=TEAMS[league]||[];
  for(var i=0;i<list.length;i++){if(String(list[i].k)===String(k))return list[i];}
  return null;
}

WO.applyTheme=function(team,colorway){
  if(!team)return;
  var p=resolvePalette(team,colorway);
  var css=
  ':root{--wo-brand-primary:'+p.rawPri+';--wo-brand-secondary:'+p.rawSec+';--wo-primary:'+p.pri+';--wo-secondary:'+p.sec+';--wo-accent:'+p.acc+';--wo-on-accent:'+p.onAcc+';--wo-highlight:'+p.hi+';--wo-button:'+p.btn+';--wo-on-button:'+p.onBtn+';--wo-button-hover:'+p.btnHov+';--wo-on-button-hover:'+p.onBtnHov+';--wo-bg:'+p.bg+';--wo-surface:'+p.surf+';--wo-surface-alt:'+p.surfAlt+';--wo-text:'+p.txt+';--wo-text-sub:'+p.txtSub+';--wo-text-muted:'+p.txtMut+';--wo-border:'+p.bdr+';--wo-border-strong:'+p.bdrStr+';--wo-nav-bg:'+p.navBg+';--wo-on-nav:'+p.onNav+';--wo-nav-highlight:'+p.navHi+';--wo-hero-bg:'+p.heroBg+';--wo-on-hero:'+p.onHero+';--wo-footer-bg:'+p.footBg+';--wo-footer-text:'+p.footTxt+';--wo-footer-highlight:'+p.footHi+';--wo-shadow:'+p.shadow+';--wo-chip-bg:'+p.chipBg+';--wo-chip-text:'+p.chipTxt+';--wo-focus:'+p.focus+';}'+
  'html,body{background-color:'+p.bg+' !important;color:'+p.txt+' !important;}'+
  '.page-wrapper-2,.page-content{background-color:'+p.bg+' !important;}'+
  '[id="page-content"],[class*="Page content"]{background-color:'+p.bg+' !important;}'+
  '.navbar6_component,.navbar6_container,.w-nav{background:'+p.navBg+' !important;}'+
  '.navbar6_link,.w-nav-link{color:'+p.onNav+' !important;}'+
  '.navbar6_link:hover,.navbar6_link.w--current{color:'+p.navHi+' !important;}'+
  '.navbar6_dropdown-list,.w-dropdown-list{background:'+p.surf+' !important;border-color:'+p.bdr+' !important;}'+
  '.navbar6_dropdown-link{color:'+p.txt+' !important;}'+
  '.navbar6_dropdown-link:hover{color:'+p.acc+' !important;background:'+p.surfAlt+' !important;}'+
  '.menu-icon_line-top,.menu-icon_line-middle,.menu-icon_line-middle-inner,.menu-icon_line-bottom{background-color:'+p.onNav+' !important;}'+
  '.w-nav-overlay,.w-nav-overlay .w-nav-menu{background:'+p.navBg+' !important;}'+
  '.wo-my-team-btn{background:'+p.btn+' !important;color:'+p.onBtn+' !important;border:1px solid '+p.btn+' !important;box-shadow:0 0 0 1px '+rgba(p.hi,.28)+' !important;}'+
  '.wo-my-team-btn:hover{background:'+p.btnHov+' !important;color:'+p.onBtnHov+' !important;border-color:'+p.btnHov+' !important;}'+
  '.promo-strip,.Promo-strip{background:'+p.btn+' !important;}'+
  '.rotating-promo-text,.promo-strip *{color:'+p.onBtn+' !important;}'+
  '.trust-strip{background:'+p.surfAlt+' !important;border-top-color:'+p.bdrStr+' !important;border-bottom-color:'+p.bdrStr+' !important;}'+
  '.trust-strip__item{color:'+p.txtSub+' !important;}'+
  '.section-hero,.Section-hero{background:radial-gradient(circle at 15% 10%,'+rgba(p.hi,.28)+',transparent 26%),linear-gradient(135deg,'+p.heroBg+','+p.bg+') !important;}'+
  '.slider-3,.Slider-3{background-color:'+p.heroBg+' !important;}'+
  '.overlay{background-color:'+rgba(p.rawPri,.58)+' !important;}'+
  '.w-slider-dot{background:'+rgba(p.onHero,.30)+' !important;}'+
  '.w-slider-dot.w-active{background:'+p.btn+' !important;}'+
  '.w-slider-arrow-left,.w-slider-arrow-right{color:'+p.onHero+' !important;}'+
  '.slide-intro,.Slide-intro,.slide-heading,.Slide-heading,.slide-content,.basic-slide-content{color:'+p.onHero+' !important;text-shadow:0 2px 22px rgba(0,0,0,.65) !important;}'+
  '.text-white,.Text-White{color:'+p.onHero+' !important;}'+
  '.basic-slider,.Basic-slider{background-color:'+p.bg+' !important;}'+
  '.basic-slide-wrapper{background:linear-gradient(135deg,'+p.heroBg+','+p.bg+') !important;}'+
  '.dark-slide-arrow{background-color:'+p.navBg+' !important;border-color:'+p.bdrStr+' !important;color:'+p.onNav+' !important;}'+
  '.section-3,.Section-3{background-color:'+p.bg+' !important;}'+
  'h1,h2,h3,h4,h5,h6{color:'+p.txt+' !important;}'+
  '.heading,.Heading{color:'+p.txt+' !important;}'+
  'p{color:'+p.txtSub+' !important;}'+
  '.body-display,.body-display-2{color:'+p.txtSub+' !important;}'+
  '.text-block-5,.text-block{color:'+p.txtSub+' !important;}'+
  '.stacked-intro,.story-content,.story-content *{color:'+p.txt+' !important;}'+
  '.width-large,.width-medium{color:'+p.txt+' !important;}'+
  '.button-3,.Button-3{background:'+p.btn+' !important;color:'+p.onBtn+' !important;border-color:'+p.btn+' !important;}'+
  '.button-3:hover,.Button-3:hover{background:'+p.btnHov+' !important;color:'+p.onBtnHov+' !important;border-color:'+p.btnHov+' !important;}'+
  '.button-3.dark,.Button-3.Dark{background:'+p.navBg+' !important;color:'+p.onNav+' !important;}'+
  '.underline-link,.Underline-link{color:'+p.txtSub+' !important;border-bottom-color:'+p.bdr+' !important;}'+
  '.underline-link.light,.underline-link.Light{color:'+p.onHero+' !important;}'+
  '.underline-link:hover{color:'+p.acc+' !important;}'+
  '.collection-item-4{background:'+p.surf+' !important;border-color:'+p.bdr+' !important;}'+
  '.collection-item-4:hover{border-color:'+p.acc+' !important;box-shadow:0 10px 35px '+rgba(p.rawPri,.26)+' !important;}'+
  '.w-dyn-item{background:'+p.surf+' !important;}'+
  '.card,.break-card,.product-card{background:'+p.surf+' !important;border-color:'+p.bdr+' !important;}'+
  '.card:hover,.break-card:hover,.product-card:hover{border-color:'+p.acc+' !important;}'+
  '.card-title,.product-title{color:'+p.txt+' !important;}'+
  '.card-price,.price-tag{color:'+p.acc+' !important;}'+
  '.card-meta,.card-date{color:'+p.txtSub+' !important;}'+
  'input,textarea,select,.w-input,.w-select{background:'+p.surf+' !important;color:'+p.txt+' !important;border-color:'+p.bdrStr+' !important;}'+
  'input::placeholder,textarea::placeholder{color:'+p.txtMut+' !important;}'+
  '.w-form-label{color:'+p.txt+' !important;}'+
  '.w-tab-link{color:'+p.txtSub+' !important;border-color:'+p.bdr+' !important;}'+
  '.w-tab-link.w--current{color:'+p.acc+' !important;border-color:'+p.acc+' !important;background:'+p.surfAlt+' !important;}'+
  '.w-commerce-commerceaddtocartbutton,.w-commerce-commercecartcheckoutbutton,.w-commerce-commercebuynowbutton{background:'+p.btn+' !important;color:'+p.onBtn+' !important;border-color:'+p.btn+' !important;}'+
  '.w-commerce-commerceaddtocartbutton:hover,.w-commerce-commercecartcheckoutbutton:hover,.w-commerce-commercebuynowbutton:hover{background:'+p.btnHov+' !important;color:'+p.onBtnHov+' !important;border-color:'+p.btnHov+' !important;}'+
  '.w-commerce-commercecartcontainerwrapper{background:'+p.surf+' !important;}'+
  '.w-commerce-commercecartitem,.w-commerce-commercecartiteminfo{color:'+p.txt+' !important;}'+
  '.w-commerce-commercecartlineitem{border-color:'+p.bdr+' !important;}'+
  '.footer,.footer-section,.Footer,.SemiFooter{background:'+p.footBg+' !important;}'+
  '.footer *,.footer-section *,.Footer *,.SemiFooter *{color:'+p.footTxt+' !important;}'+
  '.section-3.no-padding{background:'+p.footBg+' !important;}'+
  '.section-3.no-padding .instagram-grid{background:'+p.footBg+' !important;border-color:'+rgba(p.footTxt,.12)+' !important;}'+
  '.section-3.no-padding .instagram-image.middle{background:'+p.surf+' !important;border-color:'+p.footHi+' !important;color:'+p.txt+' !important;}'+
  '.section-3.no-padding .instagram-image.middle .button-text-wrapper,.section-3.no-padding .instagram-image.middle .button-text-wrapper *{color:'+p.txt+' !important;}'+
  '.footer a,.footer-link,.Footer a{color:'+rgba(p.footTxt,.62)+' !important;}'+
  '.footer a:hover,.footer-link:hover{color:'+p.footHi+' !important;}'+
  'hr,.footer hr,.Footer hr{border-color:'+rgba(p.footTxt,.12)+' !important;}'+
  '.w-richtext a{color:'+p.acc+' !important;}'+
  '.w-richtext blockquote{border-left-color:'+p.acc+' !important;}'+
  '.badge,.tag,.pill{background:'+p.chipBg+' !important;color:'+p.chipTxt+' !important;border-color:'+p.acc+' !important;}'+
  'input:focus,textarea:focus,select:focus,.w-input:focus,.w-select:focus{border-color:'+p.focus+' !important;box-shadow:0 0 0 3px '+rgba(p.focus,.22)+' !important;outline:none !important;}'+
  'a:focus-visible,button:focus-visible,[role=button]:focus-visible{outline:3px solid '+p.focus+' !important;outline-offset:3px !important;}';

  var el=document.getElementById('wo-theme-css');
  if(!el){el=document.createElement('style');el.id='wo-theme-css';document.head.appendChild(el);}
  el.textContent=css;
  updateNavBtn(team,colorway);
  maybeLoadPokemonJsonPalette(team,colorway);
};

// MODAL
var overlay,sheet,grid,cwRow,themeReturnFocus;
var LABELS={nfl:'NFL',mlb:'MLB',nba:'NBA',nhl:'NHL',pokemon:'Pokémon',mtg:'MTG'};
function isPokemon(){return state.league==='pokemon';}
function logoUrl(league,k,colorway){
  if(k==='mana-pocket')return MANA_LOGO;
  if(league==='pokemon'){
    var shiny=(colorway||state.colorway)==='away';
    return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/'+(shiny?'shiny/':'')+k+'.png';
  }
  if(league==='mtg'){
    var kk=String(k).toUpperCase();
    return 'https://svgs.scryfall.io/card-symbols/'+(kk.length<=2?kk:kk.charAt(0))+'.svg';
  }
  if(league==='nba')k=({hawks:'atl',celtics:'bos',nets:'bkn',hornets:'cha',bulls:'chi',cavaliers:'cle',mavericks:'dal',nuggets:'den',pistons:'det',warriors:'gs',rockets:'hou',pacers:'ind',clippers:'lac',lakers:'lal',grizzlies:'mem',heat:'mia',bucks:'mil',timberwolves:'min',pelicans:'no',knicks:'ny',thunder:'okc',magic:'orl',sixers:'phi',suns:'phx',blazers:'por',kings:'sac',spurs:'sa',raptors:'tor',jazz:'utah',wizards:'wsh'})[k]||k;
  return'https://a.espncdn.com/i/teamlogos/'+league+'/500/'+k+'.png';
}
function currentModeLabels(){
  if(isPokemon())return[{k:'home',l:'Pokémon'},{k:'away',l:'✨ Shiny'}];
  if(state.league==='mtg')return[{k:'home',l:'Mana Theme'},{k:'away',l:'Foil Alt'}];
  return[{k:'home',l:'🏠 Home Colors'},{k:'away',l:'✈️ Away Colors'}];
}
function updateModeButtons(){
  if(!cwRow)return;
  cwRow.innerHTML='';
  currentModeLabels().forEach(function(o){
    var b=document.createElement('button');b.dataset.cw=o.k;
    b.style.cssText='all:unset;box-sizing:border-box;padding:10px;text-align:center;border:2px solid rgba(255,255,255,.1);border-radius:10px;font-size:13px;font-weight:800;cursor:pointer;color:rgba(255,255,255,.55);transition:all .2s;';
    b.textContent=o.l;
    b.addEventListener('click',function(){
      state.colorway=o.k;
      if(state.team){WO.applyTheme(state.team,state.colorway);}renderGrid();refreshUI();
    });
    cwRow.appendChild(b);
  });
}
function updateNavBtn(team,colorway){
  if(!team)return;
  var p=resolvePalette(team,colorway);
  var src=logoUrl(state.league,team.k,colorway);
  // This control is the visitor's account/theme identity, not a team-name
  // label. Keep the chosen theme image and colors, but use one predictable
  // destination name before and after they make a selection.
  var name='My Pocket';
  document.querySelectorAll('[data-wo-theme],[data-theme-trigger],[data-wo-open]').forEach(function(btn){
    btn.style.cssText='all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:7px;padding:5px 13px 5px 6px;border-radius:100px;background:'+p.btn+';color:'+p.onBtn+';font-size:13px;font-weight:900;cursor:pointer;line-height:1;transition:opacity .2s,transform .2s;white-space:nowrap;box-shadow:0 0 0 1px '+rgba(p.hi,.28)+';';
    btn.innerHTML='';
    var img=document.createElement('img');img.className='wo-team-icon';
    img.style.cssText='width:26px;height:26px;object-fit:contain;border-radius:50%;background:rgba(255,255,255,.18);flex-shrink:0;display:block;';
    img.src=src;img.alt=team.n;
    img.onerror=function(){this.style.display='none';};
    var lbl=document.createElement('span');lbl.className='wo-team-label';lbl.textContent=name;
    btn.appendChild(img);btn.appendChild(lbl);
  });
}
function mc(){
  if(!state.team)return{bg:'#13161c',acc:'#8bd450',btn:'#69be28',onBtn:'#000000',txt:'#fff',sub:'#c8cbd0',bdr:'#454950',hi:'#9cff5a'};
  var p=resolvePalette(state.team,state.colorway);
  return{bg:p.bg,acc:p.acc,btn:p.btn,onBtn:p.onBtn,txt:p.txt,sub:p.txtSub,bdr:p.bdr,hi:p.hi};
}
function refreshUI(){
  var m=mc();
  if(sheet){sheet.style.background='linear-gradient(180deg,'+m.bg+','+mix(m.bg,'#000000',.18)+')';sheet.style.borderTop='3px solid '+m.acc;}
  var t=document.getElementById('wo-ttl');if(t)t.style.color=m.txt;
  var s=document.getElementById('wo-sub');if(s)s.style.color=m.sub;
  var d=document.getElementById('wo-done');if(d){d.style.background=m.btn;d.style.color=m.onBtn;}
  document.querySelectorAll('[data-cw]').forEach(function(b){
    var on=b.dataset.cw===state.colorway;
    b.style.borderColor=on?m.acc:m.bdr;b.style.color=on?m.acc:m.sub;
    b.style.background=on?rgba(m.acc,.16):'transparent';
    b.style.boxShadow=on?'0 0 22px '+rgba(m.acc,.22):'none';
  });
  document.querySelectorAll('[data-lg]').forEach(function(b){
    var on=b.dataset.lg===state.league;
    b.style.background=on?m.btn:'transparent';b.style.color=on?m.onBtn:m.sub;
  });
  document.querySelectorAll('.wo-tile').forEach(function(t){
    var sel=state.team&&t.dataset.k===String(state.team.k)&&t.dataset.lg===state.league;
    t.style.borderColor=sel?m.acc:m.bdr;
    t.style.background=sel?rgba(m.acc,.14):'rgba(255,255,255,.035)';
    t.style.boxShadow=sel?'0 0 0 1px '+m.acc+',0 4px 24px '+rgba(m.acc,.32):'none';
    var l=t.querySelector('.wo-lbl');if(l)l.style.color=sel?m.acc:m.sub;
  });
}
function renderGrid(){
  if(!grid)return;
  updateModeButtons();
  grid.innerHTML='';
  var m=mc();
  var teams=TEAMS[state.league]||[];
  teams.forEach(function(team){
    var t=document.createElement('button');t.type='button';t.setAttribute('aria-label',team.n);
    t.className='wo-tile';t.dataset.k=String(team.k);t.dataset.lg=state.league;
    t.style.cssText='display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px 8px;border-radius:12px;cursor:pointer;border:1px solid '+m.bdr+';background:rgba(255,255,255,.035);transition:all .18s;';
    var img=document.createElement('img');
    img.src=logoUrl(state.league,team.k,state.colorway);
    img.style.cssText='width:44px;height:44px;object-fit:contain;filter:drop-shadow(0 5px 9px rgba(0,0,0,.35));';
    img.onerror=function(){this.style.display='none';};
    var lbl=document.createElement('div');
    lbl.className='wo-lbl';lbl.textContent=(isPokemon()&&state.colorway==='away'?'✨ ':'')+team.n;
    lbl.style.cssText='font-size:9px;text-align:center;line-height:1.3;font-weight:800;max-width:68px;word-break:break-word;color:'+m.sub+';';
    t.appendChild(img);t.appendChild(lbl);
    t.addEventListener('click',function(){
      state.team=team;WO.applyTheme(team,state.colorway);
      try{localStorage.setItem(LS,JSON.stringify({k:team.k,n:team.n,hp:team.hp,ap:team.ap,league:state.league,colorway:state.colorway}));}catch(e){}
      refreshUI();
    });
    grid.appendChild(t);
  });
  refreshUI();
}
function buildModal(){
  if(overlay)return;
  overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0);pointer-events:none;transition:background .3s;font-family:system-ui,-apple-system,sans-serif;';
  overlay.addEventListener('click',function(e){if(e.target===overlay)closeModal();});
  sheet=document.createElement('div');
  sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Choose your theme');sheet.setAttribute('aria-modal','true');sheet.inert=true;
  sheet.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();closeModal();return;}if(e.key!=='Tab')return;var focusable=Array.from(sheet.querySelectorAll('button,a[href]'));var first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
  sheet.style.cssText='width:100%;max-width:720px;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;border-radius:20px 20px 0 0;background:#13161c;box-shadow:0 -20px 80px rgba(0,0,0,.9);transform:translateY(105%);transition:transform .38s cubic-bezier(.32,.72,0,1);';
  var hdl=document.createElement('div');
  hdl.style.cssText='padding:12px 0 4px;display:flex;justify-content:center;cursor:pointer;flex-shrink:0;';
  var pip=document.createElement('div');pip.style.cssText='width:40px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);';
  hdl.appendChild(pip);hdl.addEventListener('click',closeModal);
  var hdr=document.createElement('div');hdr.style.cssText='flex-shrink:0;padding:8px 20px 0;';
  var row1=document.createElement('div');row1.style.cssText='display:flex;justify-content:space-between;align-items:flex-start;gap:12px;';
  var tb=document.createElement('div');
  var ttl=document.createElement('div');ttl.id='wo-ttl';ttl.textContent='Choose Your Theme';
  ttl.style.cssText='font-size:20px;font-weight:950;color:#fff;letter-spacing:-.02em;';
  var sub=document.createElement('div');sub.id='wo-sub';sub.textContent='Pick your team, Pokémon, or Magic colors. Switch between home and away to make the Pocket yours.';
  sub.style.cssText='font-size:12px;color:rgba(255,255,255,.65);margin-top:2px;';
  var signIn=document.createElement('a');signIn.href='/login?next='+encodeURIComponent(location.pathname+location.search);signIn.textContent='Have an account? Sign in →';
  signIn.style.cssText='display:inline-block;margin-top:8px;font-size:12px;font-weight:800;color:#69be28;text-decoration:none;';
  tb.appendChild(ttl);tb.appendChild(sub);tb.appendChild(signIn);
  var done=document.createElement('button');done.id='wo-done';done.textContent='Done';
  done.style.cssText='all:unset;cursor:pointer;padding:9px 22px;border-radius:100px;font-size:13px;font-weight:900;background:#69be28;color:#fff;';
  done.addEventListener('click',closeModal);
  row1.appendChild(tb);row1.appendChild(done);
  cwRow=document.createElement('div');cwRow.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px;';
  var tabs=document.createElement('div');tabs.style.cssText='display:flex;gap:6px;overflow-x:auto;padding:12px 0 2px;scrollbar-width:none;';
  Object.keys(TEAMS).forEach(function(lg){
    var b=document.createElement('button');b.dataset.lg=lg;b.textContent=LABELS[lg]||lg;
    b.style.cssText='all:unset;padding:7px 16px;border-radius:100px;font-size:12px;font-weight:900;cursor:pointer;white-space:nowrap;color:rgba(255,255,255,.55);transition:all .2s;';
    b.addEventListener('click',function(){state.league=lg;renderGrid();});
    tabs.appendChild(b);
  });
  hdr.appendChild(row1);hdr.appendChild(cwRow);hdr.appendChild(tabs);
  grid=document.createElement('div');
  grid.style.cssText='flex:1;overflow-y:auto;padding:12px 20px 32px;display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:8px;';
  sheet.appendChild(hdl);sheet.appendChild(hdr);sheet.appendChild(grid);
  overlay.appendChild(sheet);document.body.appendChild(overlay);
  updateModeButtons();
}
function openModal(){buildModal();themeReturnFocus=document.activeElement;sheet.inert=false;overlay.style.background='rgba(0,0,0,.76)';overlay.style.pointerEvents='auto';sheet.style.transform='translateY(0)';renderGrid();refreshUI();document.getElementById('wo-done').focus();}
function closeModal(){if(!overlay)return;overlay.style.background='rgba(0,0,0,0)';overlay.style.pointerEvents='none';sheet.style.transform='translateY(105%)';sheet.inert=true;if(themeReturnFocus&&themeReturnFocus.isConnected)themeReturnFocus.focus();}
WO.openTheme=openModal;WO.closeTheme=closeModal;

// The nav's theme button doubles as the account entry point (one button
// instead of two): signed-in visitors land on Account Settings, where the
// theme picker also lives; everyone else just gets the picker, with a
// sign-in link inside it since there's no separate account button anymore.
function isSignedIn(){
  try{return !!(JSON.parse(localStorage.getItem('mp-foc-session-v1')||'null')||{}).access_token;}catch(e){return false;}
}
function onThemeTrigger(event){
  if(event)event.preventDefault();
  if(isSignedIn())location.href='/account-profile';
  else openModal();
}

function init(){
  var applied=false;
  try{
    var d=localStorage.getItem(LS);
    if(d){
      var s=JSON.parse(d);
      state.league=s.league||'nfl';
      state.colorway=s.colorway||'home';
      state.team=findTeam(state.league,s.k)||{k:s.k,n:s.n,hp:s.hp,ap:s.ap};
      WO.applyTheme(state.team,state.colorway);
      applied=true;
    }
  }catch(e){}
  if(!applied){
    state.league='nfl';state.colorway='home';state.team=MANA_DEFAULT;
    WO.applyTheme(state.team,state.colorway);
  }
  document.querySelectorAll('[data-wo-theme],[data-theme-trigger],[data-wo-open]').forEach(function(el){
    el.addEventListener('click',onThemeTrigger);
  });
  // Theme is opened deliberately from My Pocket.
}

function showThemeNudge(){
  // Keep the invitation on the homepage, where it does not compete with the
  // shop filters, preorder dialogs, authentication, or checkout controls.
  if((location.pathname.replace(/\/$/,'')||'/')!=='/')return;
  try{if(localStorage.getItem('wo-theme-nudge-dismissed'))return;}catch(e){}
  window.setTimeout(function(){
    if(document.getElementById('mp-theme-nudge')||document.querySelector('[aria-modal="true"]')||document.querySelector('#mp-floating-cart.is-visible'))return;
    var nudge=document.createElement('aside');nudge.id='mp-theme-nudge';nudge.setAttribute('aria-label','Choose your site theme');
    nudge.innerHTML='<strong>Make The Pocket yours.</strong><span>Pick a team, Pokémon, or MTG theme.</span><div><button type="button" data-mp-pick-theme>Pick a theme</button><button type="button" data-mp-dismiss-theme aria-label="Dismiss theme suggestion">Not now</button></div>';
    document.body.appendChild(nudge);
    function dismiss(){nudge.remove();try{localStorage.setItem('wo-theme-nudge-dismissed','1');}catch(e){}}
    nudge.querySelector('[data-mp-pick-theme]').addEventListener('click',function(){dismiss();openModal();});
    nudge.querySelector('[data-mp-dismiss-theme]').addEventListener('click',dismiss);
  },1600);
}

function enhanceCart(){
  function mount(){
    if(!document.body||document.getElementById('mp-floating-cart'))return;
    var button=document.createElement('button');button.id='mp-floating-cart';button.type='button';button.setAttribute('aria-label','Open cart');
    button.innerHTML='<span aria-hidden="true">🛒</span><strong>Cart</strong><b data-mp-floating-count>0</b>';
    button.addEventListener('click',function(){if(window.WO&&typeof WO.openCart==='function')WO.openCart();});
    document.body.appendChild(button);
    function sync(){
      var count=0;
      try{if(window.WO&&typeof WO.getCart==='function')count=WO.getCart().reduce(function(total,item){return total+Math.max(1,parseInt(item.qty,10)||1);},0);}catch(e){}
      if(!count){var badge=document.getElementById('wo-cart-badge');count=Math.max(0,parseInt(badge&&badge.textContent,10)||0);}
      button.querySelector('[data-mp-floating-count]').textContent=count;
      button.classList.toggle('is-visible',count>0);
      button.tabIndex=count>0?0:-1;
    }
    sync();
    var badge=document.getElementById('wo-cart-badge');if(badge)new MutationObserver(sync).observe(badge,{childList:true,subtree:true,characterData:true});
    document.addEventListener('click',function(){window.setTimeout(sync,60);});
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
}

function setupTawkChat(){
  var api=window.Tawk_API=window.Tawk_API||{};
  var TAWK_SRC='https://embed.tawk.to/6a7e3d74561ef61d48515ecd/1jvui03im';
  var pendingOpen=false;
  var tawkLoading=false;
  var button;
  var status;
  function loadTawk(){
    if(tawkLoading||document.querySelector('script[src^="https://embed.tawk.to/"]'))return;
    tawkLoading=true;
    var script=document.createElement('script');script.async=true;script.src=TAWK_SRC;script.charset='UTF-8';script.crossOrigin='anonymous';
    script.addEventListener('error',function(){tawkLoading=false;if(status)status.textContent='CHAT UNAVAILABLE';},{once:true});
    document.head.appendChild(script);
  }
  function updateStatus(value){
    value=String(value||'').toLowerCase();
    if(!status)return;
    status.textContent=value==='online'?'WE’RE ONLINE':value==='away'?'WE’LL REPLY SOON':'LEAVE A MESSAGE';
    button.classList.toggle('is-online',value==='online');
  }
  function hideNativeBubble(){
    if(typeof api.hideWidget==='function')api.hideWidget();
  }
  function openChat(){
    loadTawk();
    if(typeof api.maximize==='function'){
      if(typeof api.showWidget==='function')api.showWidget();
      api.maximize();
      button.classList.add('is-open');
      pendingOpen=false;
    }else{
      pendingOpen=true;
      status.textContent='CONNECTING…';
    }
  }
  function chain(name,handler){
    var previous=api[name];
    api[name]=function(){
      if(typeof previous==='function')previous.apply(api,arguments);
      handler.apply(api,arguments);
    };
  }
  function mount(){
    if(!document.body||document.getElementById('mp-chat-launcher'))return;
    document.body.classList.add('mp-chat-enabled');
    button=document.createElement('button');
    button.id='mp-chat-launcher';button.type='button';button.setAttribute('aria-label','Chat with The Mana Pocket');button.setAttribute('aria-haspopup','dialog');
    button.innerHTML='<span class="mp-chat-signal" aria-hidden="true"><i></i></span><span class="mp-chat-copy"><strong>CHAT WITH THE POCKET</strong><small data-mp-chat-status>LEAVE A MESSAGE</small></span>';
    status=button.querySelector('[data-mp-chat-status]');
    button.addEventListener('click',openChat);
    document.body.appendChild(button);
  }
  chain('onLoad',function(){
    hideNativeBubble();
    updateStatus(typeof api.getStatus==='function'?api.getStatus():'offline');
    if(pendingOpen)window.setTimeout(openChat,40);
  });
  chain('onStatusChange',updateStatus);
  chain('onChatMaximized',function(){button&&button.classList.add('is-open');});
  chain('onChatMinimized',function(){button&&button.classList.remove('is-open');window.setTimeout(hideNativeBubble,40);});
  chain('onChatEnded',function(){button&&button.classList.remove('is-open');window.setTimeout(hideNativeBubble,40);});
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
}

function polishNavigationLegacy(){
  var BRAND_LOGO='https://cdn.prod.website-files.com/65b15ee0228d06647ca7e4ce/6a7ce98ab3d4819b7565620e_the_mana_pocket_patch_1024x1024.png';
  var NAV_ART={pokemon:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2e9b0b61d05b57a6a18c_528101.png',mtg:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2f59be5af6c64cb995fa_kUGrOfO52dHzh1dVagvNC_g5oxgbj54hRC1yXYglWEqJqFUOkY27B1TwR8BNlwA2eXgrS5w6DceZLxF0vRxkmA.webp',publishing:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2ec0304edc5e3eeb23fc_17901866.png',comics:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2e890d0df61202404a9c_4683513.png',sports:'https://still-resonance-4f87.swarnerauto.workers.dev/pocket-scout/photo/pocket-scout/0f9dd4bc-42a7-487e-a972-2905d24513e9/3b0d65b0-4ed9-4cb2-9b0d-e389f01381a5/1787953880877-919a03f2-1279-4ce8-b117-4868667a13a9.jpeg'};
  var SHOP_LINKS=[
    {label:'All',href:'/shop',image:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/6a7ce98ab3d4819b7565620e_the_mana_pocket_patch_1024x1024.png'},
    {label:'Pokémon',href:'/shop?cat=pokemon',image:NAV_ART.pokemon},
    {label:'MTG',href:'/shop?cat=mtg',image:NAV_ART.mtg},
    {label:'Comics',href:'/shop?cat=comics',image:NAV_ART.comics},
    {label:'Sports',href:'/shop?cat=sports-cards',image:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/660ba51ad445f22b83625c86_Walk-off-sportscards-toploader.webp'}
  ];
  function decorate(link,label,imageSrc){
    if(!link)return;
    link.innerHTML='';
    var text=document.createElement('span');text.className='mp-nav-label';text.textContent=label;
    if(imageSrc){var image=document.createElement('img');image.className='mp-nav-icon';image.alt='';image.src=imageSrc;link.appendChild(image);}
    link.appendChild(text);
  }
  function mount(){
    var nav=document.getElementById('navbarID');if(!nav)return;
    var brand=nav.querySelector('.w-nav-brand');
    if(brand){brand.innerHTML='';brand.setAttribute('aria-label','The Mana Pocket home');var brandImage=document.createElement('img');brandImage.className='mp-nav-brand-image';brandImage.src=BRAND_LOGO;brandImage.alt='The Mana Pocket';brand.appendChild(brandImage);}
    var toggles=nav.querySelectorAll('.navbar6_dropdown-toggle,.w-dropdown-toggle');
    var shopDropdown=null;
    Array.prototype.some.call(toggles,function(toggle){if(/shop/i.test(toggle.textContent)){shopDropdown=toggle.closest('.w-dropdown');return true;}return false;});
    var list=shopDropdown&&shopDropdown.querySelector('.navbar6_dropdown-list,.w-dropdown-list');
    if(list&&!list.dataset.mpRetooled){
      var template=list.querySelector('a');
      list.innerHTML='';
      SHOP_LINKS.forEach(function(item){
        var link=template?template.cloneNode(false):document.createElement('a');
        if(!link.className)link.className='navbar6_dropdown-link w-dropdown-link';
        link.href=item.href;decorate(link,item.label,item.image);list.appendChild(link);
      });
      list.dataset.mpRetooled='true';
    }
    var home=Array.prototype.find.call(nav.querySelectorAll('a:not(.w-nav-brand)'),function(link){return link.getAttribute('href')==='/';});decorate(home,'Home');
    Array.prototype.forEach.call(nav.querySelectorAll('.navbar6_dropdown-link,.w-dropdown-link'),function(link){
      if(link.querySelector('.mp-nav-icon'))return;
      var label=link.textContent.trim();var image=/pokemon/i.test(label)?NAV_ART.pokemon:/mtg|magic/i.test(label)?NAV_ART.mtg:/publish/i.test(label)?NAV_ART.publishing:/comic/i.test(label)?NAV_ART.comics:BRAND_LOGO;decorate(link,label,image);
    });
    if(!nav.dataset.mpScrollClose){
      nav.dataset.mpScrollClose='true';
      var lastScrollY=window.scrollY;
      window.addEventListener('scroll',function(){
        var nextScrollY=window.scrollY;
        var menuButton=nav.querySelector('.w-nav-button.w--open');
        if(window.innerWidth<=991&&menuButton&&Math.abs(nextScrollY-lastScrollY)>8){
          menuButton.click();
          if(nextScrollY>lastScrollY)requestAnimationFrame(function(){nav.classList.add('is-hidden');});
        }
        lastScrollY=nextScrollY;
      },{passive:true});
    }
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
}

function polishNavigation(){
  var BRAND_LOGO='https://cdn.prod.website-files.com/65b15ee0228d06647ca7e4ce/6a7ce98ab3d4819b7565620e_the_mana_pocket_patch_1024x1024.png';
  var NAV_ART={pokemon:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2e9b0b61d05b57a6a18c_528101.png',mtg:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2f59be5af6c64cb995fa_kUGrOfO52dHzh1dVagvNC_g5oxgbj54hRC1yXYglWEqJqFUOkY27B1TwR8BNlwA2eXgrS5w6DceZLxF0vRxkmA.webp',publishing:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2ec0304edc5e3eeb23fc_17901866.png',comics:'https://s3.amazonaws.com/webflow-prod-assets/65b15ee0228d06647ca7e4ce/689e2e890d0df61202404a9c_4683513.png'};
  var SHOP_LINKS=[
    {slug:'all',label:'All',href:'/shop',image:BRAND_LOGO,meta:'Everything in the case'},
    {slug:'pokemon',label:'Pok\u00e9mon',href:'/shop?cat=pokemon',image:NAV_ART.pokemon,meta:'Singles, slabs & sealed'},
    {slug:'mtg',label:'MTG',href:'/shop?cat=mtg',image:NAV_ART.mtg,meta:'Cards, decks & sealed'},
    {slug:'comics',label:'Comics',href:'/shop?cat=comics',image:NAV_ART.comics,meta:'Keys, variants & new books'},
    {slug:'sports-cards',label:'Sports',href:'/shop?cat=sports-cards',image:NAV_ART.sports,meta:'Baseball, basketball, football & hockey'}
  ];
  var COOL_LINKS=[
    {slug:'comic-new-releases',label:'Comic New Releases',href:'/comic-new-releases-the-mana-pocket',image:NAV_ART.comics,meta:'Every cover out this week'},
    {slug:'preorders',label:'Comic Preorders',href:'/preorders',image:NAV_ART.comics,meta:'Pick exact covers before FOC'},
    {slug:'pull-list',label:'Comic Pull List',href:'/preorders/pull-list',image:NAV_ART.comics,meta:'Regular cover · pay at pickup'},
    {slug:'books',label:'Books & Backorders',href:'/books',image:BRAND_LOGO,meta:'Order any book in print'},
    {slug:'articles',label:'Pocket Guides',href:'/pocket-guides',image:NAV_ART.comics,meta:'MTG, Pokémon, sports & comics'},
    {slug:'mtg-lessons',label:'Learn to Play Magic',href:'/mtg-rules#play-table',meta:'Interactive battlefield lessons'},
    {slug:'mtg-judge',label:'MTG Judge',href:'/mtg-judge',meta:'Card text and rules answers'},
    {slug:'mtg-guides',label:'MTG Articles & Checklists',href:'/pocket-guides/mtg',meta:'Set guides and releases'},
    {slug:'pokemon-guides',label:'Pokémon Articles & Checklists',href:'/pocket-guides/pokemon',meta:'Sets, cards and collecting'},
    {slug:'baseball-guides',label:'Baseball Guides & Checklists',href:'/pocket-guides/baseball',meta:'Topps and Bowman'},
    {slug:'football-guides',label:'Football Guides & Checklists',href:'/pocket-guides/football',meta:'Licensed Topps releases'},
    {slug:'secret-lair-guides',label:'Secret Lair Drop Guides',href:'/pocket-guides/secret-lair',meta:'Illustrated cards and shopping'},
    {slug:'pokemon-viewer',label:'Pok\u00e9mon Card Viewer',href:'/pokemon-new-releases',image:NAV_ART.pokemon,meta:'Scan the latest sets'},
    {slug:'mtg-viewer',label:'MTG Card Viewer',href:'/mtg-new-releases',image:NAV_ART.mtg,meta:'Browse cards by release'},
    {slug:'publishing',label:'Walk-Off Publishing',href:'/publishing',image:NAV_ART.publishing,meta:'Comics from behind the counter'},
    {slug:'fan-club',label:'Fan Club',href:'/fan-club',image:BRAND_LOGO,meta:'Your membership card'}
  ];
  function categorySlug(item){
    var value=String(item&&item.category||'').toLowerCase();
    if(/pokemon|pok\u00e9mon/.test(value))return'pokemon';
    if(/magic|mtg/.test(value))return'mtg';
    if(/comic/.test(value))return'comics';
    if(/sport|baseball|basketball|football|hockey|soccer|topps|panini|bowman/.test(value))return'sports-cards';
    if(/supply|sleeve|binder|toploader|playmat|storage/.test(value))return'supplies';
    return'all';
  }
  function inventoryScore(item){
    var words=[item.name,item.category,item.set,item.variant,item.condition].join(' ').toLowerCase();
    var updated=new Date(item.addedAt||item.updatedAt||0).getTime()||0;
    var freshness=Math.max(0,30-Math.floor((Date.now()-updated)/86400000));
    var score=freshness*4+Math.min(120,Number(item.price)||0);
    if(/graded|slab|signed|variant|rare|sealed|booster|bundle|collector|key/.test(words))score+=80;
    return score;
  }
  function selectInventory(items,slug,limit){
    var filtered=items.filter(function(item){return item&&/^https?:\/\//i.test(item.image||'')&&(slug==='all'||categorySlug(item)===slug);});
    filtered.sort(function(a,b){return inventoryScore(b)-inventoryScore(a);});
    var seen={};return filtered.filter(function(item){if(seen[item.image])return false;seen[item.image]=true;return true;}).slice(0,limit||3);
  }
  function merchandise(items,fallback){
    var wrap=document.createElement('span');wrap.className='mp-counter-merch';wrap.setAttribute('aria-hidden','true');
    var sources=items&&items.length?items.map(function(item){return item.image;}):[fallback];
    sources.slice(0,3).forEach(function(src,index){
      var frame=document.createElement('span');frame.className='mp-counter-item mp-counter-item--'+(index+1);
      var image=document.createElement('img');image.alt='';image.loading='lazy';image.decoding='async';image.src=src;
      image.addEventListener('error',function(){frame.hidden=true;});frame.appendChild(image);wrap.appendChild(frame);
    });
    return wrap;
  }
  function buildShopZone(item,items,compact){
    var link=document.createElement('a');link.className=compact?'mp-mobile-case-card':'mp-counter-zone';link.href=item.href;link.dataset.mpCategory=item.slug;
    link.appendChild(merchandise(selectInventory(items||[],item.slug,compact?1:3),item.image));
    var copy=document.createElement('span');copy.className='mp-counter-copy';var label=document.createElement('strong');label.textContent=item.label;copy.appendChild(label);var meta=document.createElement('span');meta.textContent=item.meta;copy.appendChild(meta);link.appendChild(copy);
    if(item.slug==='pokemon'){var sticker=document.createElement('span');sticker.className='mp-counter-sticker';sticker.textContent='NEW';sticker.setAttribute('aria-hidden','true');link.appendChild(sticker);}
    return link;
  }
  function preserveRoutes(dropdown,items){
    var existing=dropdown?Array.prototype.map.call(dropdown.querySelectorAll('a'),function(link){return{label:link.textContent.trim(),href:link.getAttribute('href')};}):[];
    return items.map(function(item){var match=existing.find(function(link){return link.label.toLowerCase()===item.label.toLowerCase();});var copy={};Object.keys(item).forEach(function(key){copy[key]=item[key];});if(match&&match.href)copy.href=match.href;return copy;});
  }
  function buildDesktopShop(list,items){
    if(!list)return;list.innerHTML='';list.classList.add('mp-counter-menu','mp-counter-menu--shop');list.id='mp-shop-counter-menu';
    var header=document.createElement('div');header.className='mp-counter-head';header.innerHTML='<strong>What are you hunting?</strong>';list.appendChild(header);
    var grid=document.createElement('div');grid.className='mp-counter-grid';SHOP_LINKS.forEach(function(item){grid.appendChild(buildShopZone(item,items,false));});list.appendChild(grid);
  }
  function buildDesktopCool(list,items){
    if(!list)return;list.innerHTML='';list.classList.add('mp-counter-menu','mp-counter-menu--cool');list.id='mp-cool-counter-menu';
    var header=document.createElement('div');header.className='mp-counter-head';header.innerHTML='<strong>Read, collect & explore</strong>';list.appendChild(header);
    var grid=document.createElement('div');grid.className='mp-cool-grid';var comics=document.createElement('section');comics.className='mp-nav-group';comics.innerHTML='<h3>Comics &amp; Books</h3><a href="/comics/search">Search all comics →</a>';var explore=document.createElement('section');explore.className='mp-nav-group';explore.innerHTML='<h3>Explore</h3>';var guides=document.createElement('section');guides.className='mp-nav-group';guides.innerHTML='<h3>Pocket Guides</h3>';grid.appendChild(comics);grid.appendChild(guides);grid.appendChild(explore);items.forEach(function(item){
      var link=document.createElement('a');link.className='mp-cool-object mp-cool-object--'+item.slug;link.href=item.href;
      
      var copy=document.createElement('span');copy.className='mp-counter-copy';var strong=document.createElement('strong');strong.textContent=item.label;copy.appendChild(strong);var meta=document.createElement('span');meta.textContent=item.meta;copy.appendChild(meta);link.appendChild(copy);(/comic-new-releases|preorders|books/.test(item.slug)?comics:/guides|articles|mtg-lessons|mtg-judge/.test(item.slug)?guides:explore).appendChild(link);
    });list.appendChild(grid);
  }
  function buildMobileDrawer(nav,menu,coolItems,items){
    var old=menu.querySelector('[data-mp-mobile-drawer]');if(old)old.remove();
    var drawer=document.createElement('div');drawer.className='mp-mobile-drawer';drawer.setAttribute('data-mp-mobile-drawer','');drawer.setAttribute('aria-label','The Counter navigation');
    var head=document.createElement('div');head.className='mp-mobile-drawer-head';var logo=document.createElement('img');logo.src=BRAND_LOGO;logo.alt='The Mana Pocket';head.appendChild(logo);var headCopy=document.createElement('div');headCopy.innerHTML='<span>THE COUNTER</span><strong>What are you hunting?</strong>';head.appendChild(headCopy);var close=document.createElement('button');close.type='button';close.className='mp-mobile-drawer-close';close.setAttribute('aria-label','Close navigation');close.textContent='\u00d7';head.appendChild(close);drawer.appendChild(head);
    var cart=document.createElement('button');cart.type='button';cart.className='mp-mobile-cart-cta';cart.setAttribute('aria-label','View cart');cart.innerHTML='<span aria-hidden="true">\ud83d\uded2</span><strong>View cart</strong><b data-mp-mobile-cart-count>0</b>';drawer.appendChild(cart);
    var caseGrid=document.createElement('div');caseGrid.className='mp-mobile-case-grid';SHOP_LINKS.filter(function(item){return item.slug!=='all';}).forEach(function(item){caseGrid.appendChild(buildShopZone(item,items,true));});drawer.appendChild(caseGrid);
    var all=document.createElement('a');all.className='mp-mobile-view-all';all.href=SHOP_LINKS[0].href;all.textContent='View everything in the shop \u2192';drawer.appendChild(all);
    var coolTitle=document.createElement('h2');coolTitle.textContent='Pocket Guides & more';drawer.appendChild(coolTitle);
    var coolGrid=document.createElement('div');coolGrid.className='mp-mobile-cool-grid';coolItems.forEach(function(item){var link=document.createElement('a');link.href=item.href;var text=document.createElement('span');text.textContent=item.label;link.appendChild(text);coolGrid.appendChild(link);});drawer.appendChild(coolGrid);
    menu.appendChild(drawer);
    var menuButton=nav.querySelector('.w-nav-button');
    function setDrawer(open){menu.toggleAttribute('data-mp-menu-open',open);if(menuButton){menuButton.classList.toggle('w--open',open);menuButton.setAttribute('aria-expanded',String(open));}document.body.classList.toggle('mp-mobile-nav-open',open);if(open)nav.classList.remove('is-hidden');}
    function closeDrawer(){setDrawer(false);}
    close.addEventListener('click',closeDrawer);cart.addEventListener('click',function(){closeDrawer();if(WO&&typeof WO.openCart==='function')WO.openCart();});drawer.addEventListener('click',function(event){if(event.target.closest('a'))closeDrawer();});
    if(menuButton&&!menuButton.dataset.mpDrawerBound){menuButton.dataset.mpDrawerBound='true';menuButton.addEventListener('click',function(event){if(innerWidth>991)return;event.preventDefault();event.stopImmediatePropagation();setDrawer(!menu.hasAttribute('data-mp-menu-open'));},true);window.addEventListener('resize',function(){if(innerWidth>991)closeDrawer();},{passive:true});}
    function syncCount(){var badge=document.getElementById('wo-cart-badge');var target=drawer.querySelector('[data-mp-mobile-cart-count]');if(target)target.textContent=Math.max(0,parseInt(badge&&badge.textContent,10)||0);}syncCount();var badge=document.getElementById('wo-cart-badge');if(badge)new MutationObserver(syncCount).observe(badge,{childList:true,subtree:true,characterData:true});
  }
  function wireDropdown(dropdown,index){
    if(!dropdown)return;var toggle=dropdown.querySelector('.w-dropdown-toggle');var list=dropdown.querySelector('.w-dropdown-list');if(!toggle||!list)return;if(!list.id)list.id='mp-counter-menu-'+index;toggle.setAttribute('aria-controls',list.id);toggle.setAttribute('aria-haspopup','true');
    function sync(){toggle.setAttribute('aria-expanded',String(list.classList.contains('w--open')));}sync();new MutationObserver(function(){if(dropdown.dataset.mpClickOpen==='true'&&!list.classList.contains('w--open')){toggle.classList.add('w--open');list.classList.add('w--open');}sync();}).observe(list,{attributes:true,attributeFilter:['class']});var timer;
    toggle.addEventListener('click',function(event){if(innerWidth<=991)return;event.preventDefault();event.stopImmediatePropagation();var willOpen=dropdown.dataset.mpClickOpen!=='true';dropdown.parentElement&&Array.prototype.forEach.call(dropdown.parentElement.querySelectorAll('.w-dropdown'),function(other){if(other===dropdown)return;var otherToggle=other.querySelector('.w-dropdown-toggle');var otherList=other.querySelector('.w-dropdown-list');if(otherToggle&&otherList){other.dataset.mpClickOpen='false';otherToggle.classList.remove('w--open');otherList.classList.remove('w--open');otherToggle.setAttribute('aria-expanded','false');}});dropdown.dataset.mpClickOpen=willOpen?'true':'false';toggle.classList.toggle('w--open',willOpen);list.classList.toggle('w--open',willOpen);sync();},true);
    function keepHoverOpen(){if(innerWidth>991)clearTimeout(timer);}
    function scheduleHoverClose(){if(innerWidth>991)timer=setTimeout(function(){if(dropdown.dataset.mpClickOpen==='true'||dropdown.contains(document.activeElement)||toggle.matches(':hover')||list.matches(':hover'))return;toggle.classList.remove('w--open');list.classList.remove('w--open');sync();},320);}
    dropdown.addEventListener('mouseenter',function(){if(innerWidth>991){keepHoverOpen();toggle.classList.add('w--open');list.classList.add('w--open');sync();}});dropdown.addEventListener('mouseleave',scheduleHoverClose);toggle.addEventListener('mouseenter',keepHoverOpen);list.addEventListener('mouseenter',keepHoverOpen);list.addEventListener('mouseleave',scheduleHoverClose);
    dropdown.addEventListener('focusin',function(event){if(innerWidth>991&&event.target!==toggle){toggle.classList.add('w--open');list.classList.add('w--open');sync();}});dropdown.addEventListener('focusout',function(){if(innerWidth>991)setTimeout(function(){if(!dropdown.contains(document.activeElement)){toggle.classList.remove('w--open');list.classList.remove('w--open');sync();}},0);});
  }
  function mount(){
    var nav=document.getElementById('navbarID');if(!nav||nav.dataset.mpCounterReady)return;nav.dataset.mpCounterReady='true';
    function setNavHeight(height){height=Math.ceil(Number(height)||0);if(height)document.documentElement.style.setProperty('--nav-height',height+'px');}
    if(window.ResizeObserver)new ResizeObserver(function(entries){var entry=entries[0];var box=entry&&entry.borderBoxSize;var size=Array.isArray(box)?box[0]:box;setNavHeight(size&&size.blockSize||entry&&entry.contentRect&&entry.contentRect.height);}).observe(nav);
    else window.addEventListener('load',function(){setNavHeight(nav.offsetHeight);},{once:true});
    var brand=nav.querySelector('.w-nav-brand');if(brand){brand.innerHTML='';brand.setAttribute('aria-label','The Mana Pocket home');var brandImage=document.createElement('img');brandImage.className='mp-nav-brand-image';brandImage.src=BRAND_LOGO;brandImage.alt='The Mana Pocket';brand.appendChild(brandImage);}
    var dropdowns=Array.prototype.slice.call(nav.querySelectorAll('.navbar6_menu-dropdown,.w-dropdown'));var shopDropdown=dropdowns.find(function(dropdown){var toggle=dropdown.querySelector('.w-dropdown-toggle');return/shop/i.test(toggle&&toggle.textContent||'');});var coolDropdown=dropdowns.find(function(dropdown){var toggle=dropdown.querySelector('.w-dropdown-toggle');return/cool stuff/i.test(toggle&&toggle.textContent||'');});
    if(coolDropdown){var toggle=coolDropdown.querySelector('.w-dropdown-toggle');if(toggle)Array.from(toggle.childNodes).forEach(function(n){if(n.nodeType===3&&/cool stuff/i.test(n.textContent))n.textContent='Explore';else if(n.nodeType===1&&/cool stuff/i.test(n.textContent)&&!n.classList.contains('w-icon-dropdown-toggle'))n.textContent='Explore';});}
    var coolItems=preserveRoutes(coolDropdown,COOL_LINKS);var shopItems=preserveRoutes(shopDropdown,SHOP_LINKS);SHOP_LINKS=shopItems;var shopList=shopDropdown&&shopDropdown.querySelector('.w-dropdown-list');var coolList=coolDropdown&&coolDropdown.querySelector('.w-dropdown-list');buildDesktopShop(shopList,[]);buildDesktopCool(coolList,coolItems);
    var menu=nav.querySelector('.w-nav-menu');if(menu)buildMobileDrawer(nav,menu,coolItems,[]);
    wireDropdown(shopDropdown,'shop');wireDropdown(coolDropdown,'cool');
    var counterHydrated=false;function hydrateCounterInventory(){if(counterHydrated)return;counterHydrated=true;getManaPocketInventory().then(function(items){buildDesktopShop(shopList,items);buildDesktopCool(coolList,coolItems);if(menu)buildMobileDrawer(nav,menu,coolItems,items);}).catch(function(){});}nav.addEventListener('pointerenter',hydrateCounterInventory,{once:true,passive:true});nav.addEventListener('focusin',hydrateCounterInventory,{once:true});
    document.addEventListener('keydown',function(event){if(event.key!=='Escape')return;dropdowns.forEach(function(dropdown){var toggle=dropdown.querySelector('.w-dropdown-toggle');var list=dropdown.querySelector('.w-dropdown-list');dropdown.dataset.mpClickOpen='false';if(toggle&&list&&list.classList.contains('w--open')){list.classList.remove('w--open');toggle.classList.remove('w--open');toggle.setAttribute('aria-expanded','false');toggle.focus();}});var menuButton=nav.querySelector('.w-nav-button.w--open');if(menuButton)menuButton.click();document.body.classList.remove('mp-mobile-nav-open');});
    document.addEventListener('click',function(event){if(innerWidth<=991||nav.contains(event.target))return;dropdowns.forEach(function(dropdown){var toggle=dropdown.querySelector('.w-dropdown-toggle');var list=dropdown.querySelector('.w-dropdown-list');dropdown.dataset.mpClickOpen='false';if(toggle&&list){toggle.classList.remove('w--open');list.classList.remove('w--open');toggle.setAttribute('aria-expanded','false');}});});
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
}

function buildReceiptFooter(){
  var BRAND_LOGO='https://cdn.prod.website-files.com/65b15ee0228d06647ca7e4ce/6a7ce98ab3d4819b7565620e_the_mana_pocket_patch_1024x1024.png';
  function mount(){
    var footer=document.querySelector('.footer-section,.Footer,.footer');if(!footer||footer.dataset.mpReceiptReady)return;footer.dataset.mpReceiptReady='true';
    var links=Array.prototype.map.call(footer.querySelectorAll('a'),function(link){return{href:link.getAttribute('href')||'#',text:link.textContent.trim(),className:link.className};});var navLinks=links.filter(function(item){return!/social-icon/.test(item.className)&&item.text;});var socials=links.filter(function(item){return/social-icon/.test(item.className);}).map(function(item){return{href:item.href,label:/facebook/.test(item.className)?'Facebook':/instagram/.test(item.className)?'Instagram':'Whatnot'};});
    footer.innerHTML='';footer.classList.add('mp-receipt-footer');footer.setAttribute('role','contentinfo');var surface=document.createElement('div');surface.className='mp-receipt-surface';var receipt=document.createElement('div');receipt.className='mp-receipt';
    var head=document.createElement('div');head.className='mp-receipt-head';var logo=document.createElement('img');logo.src=BRAND_LOGO;logo.alt='';head.appendChild(logo);var title=document.createElement('div');title.innerHTML='<strong>THE MANA POCKET</strong><span>CARDS \u2022 COMICS \u2022 COLLECTIBLES</span>';head.appendChild(title);receipt.appendChild(head);
    var meta=document.createElement('div');meta.className='mp-receipt-meta';meta.setAttribute('aria-hidden','true');meta.innerHTML='<span>COLLECTOR COPY</span><span>COLLECTOR: YOU</span>';receipt.appendChild(meta);
    var rows=document.createElement('nav');rows.className='mp-receipt-rows';rows.setAttribute('aria-label','Footer');navLinks.forEach(function(item){var link=document.createElement('a');link.href=item.href;var label=document.createElement('span');label.textContent=item.text.toUpperCase();var arrow=document.createElement('b');arrow.textContent='\u2192';link.appendChild(label);link.appendChild(arrow);rows.appendChild(link);});receipt.appendChild(rows);
    if(socials.length){var social=document.createElement('div');social.className='mp-receipt-social';var label=document.createElement('strong');label.textContent='FOLLOW THE POCKET';social.appendChild(label);var list=document.createElement('div');socials.forEach(function(item){var link=document.createElement('a');link.href=item.href;link.textContent=item.label;link.target='_blank';link.rel='noopener';list.appendChild(link);});social.appendChild(list);receipt.appendChild(social);}
    var thanks=document.createElement('div');thanks.className='mp-receipt-thanks';thanks.innerHTML='<strong>THANKS FOR STOPPING IN.</strong><span>Fast shipping \u2022 Expert packing \u2022 Collector-grade care</span>';receipt.appendChild(thanks);var barcode=document.createElement('div');barcode.className='mp-receipt-barcode';barcode.setAttribute('aria-hidden','true');receipt.appendChild(barcode);var legal=document.createElement('small');legal.textContent='\u00a9 '+new Date().getFullYear()+' The Mana Pocket';receipt.appendChild(legal);surface.appendChild(receipt);footer.appendChild(surface);
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
}

function polishCommerceDialogs(){
  function fixDrawer(drawer){
    if(!drawer||drawer.dataset.mpDrawerFixed)return;
    drawer.dataset.mpDrawerFixed='true';
    function correctClosedPosition(){
      var right=parseFloat(drawer.style.right||'0');
      var target=-(drawer.getBoundingClientRect().width+24);
      if(right<0&&Math.abs(right-target)>1)drawer.style.right=target+'px';
    }
    var scheduled=false;function scheduleCorrection(){if(scheduled)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;correctClosedPosition();});}
    scheduleCorrection();
    new MutationObserver(scheduleCorrection).observe(drawer,{attributes:true,attributeFilter:['style']});
    var checkout=drawer.querySelector('#wo-cart-checkout');if(checkout)checkout.textContent='Secure checkout →';
  }
  function scan(){
    fixDrawer(document.getElementById('wo-cart-drawer'));
    var detail=document.getElementById('wo-live-detail-overlay');
    if(detail&&!detail.dataset.mpCloseReady){
      detail.dataset.mpCloseReady='true';
      var close=detail.querySelector('[data-wo-close-detail]');if(close){close.title='Close product details';close.textContent='×';}
    }
  }
  if(document.body){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});}
  else document.addEventListener('DOMContentLoaded',function(){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});},{once:true});
  document.addEventListener('keydown',function(event){
    if(event.key!=='Escape')return;
    var detail=document.getElementById('wo-live-detail-overlay');if(detail){detail.remove();return;}
    var close=document.getElementById('wo-cart-close');var drawer=document.getElementById('wo-cart-drawer');if(close&&drawer&&parseFloat(drawer.style.right||'0')===0)close.click();
  });
}

function disableLegacyFlatRateShipping(){
  // The legacy drawer guesses shipping before it has an address. Keep the
  // drawer honest; the replacement checkout gets a live carrier rate.
  function dollars(value){var match=String(value||'').match(/\$[\d,]+(?:\.\d{2})?/);return match?match[0]:'';}
  function fixDrawerTotals(){
    var totals=document.getElementById('wo-cart-totals');if(!totals)return;
    var rows=totals.children;if(rows.length<3)return;
    var subtotal=dollars(rows[0].textContent);if(!subtotal)return;
    if(rows[1].textContent!=='Shipping available after address setup')rows[1].textContent='Shipping available after address setup';
    var totalSpans=rows[2].querySelectorAll('span');
    if(totalSpans.length>1&&totalSpans[0].textContent!=='Items subtotal')totalSpans[0].textContent='Items subtotal';
    if(totalSpans.length>1&&totalSpans[1].textContent!==subtotal)totalSpans[1].textContent=subtotal;
  }
  function scan(){fixDrawerTotals();}
  if(document.body){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});}
  else document.addEventListener('DOMContentLoaded',function(){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});},{once:true});
}

function polishShopInventory(){
  var path=location.pathname.replace(/\/$/,'')||'/';if(path!=='/shop')return;
  function canonical(value){
    value=String(value||'').toLowerCase();
    if(value==='tcg')return'tcg';
    if(/pokemon|pokémon/.test(value))return'pokemon';
    if(/magic|mtg/.test(value))return'mtg';
    if(/sport/.test(value))return'sports-cards';
    if(/comic/.test(value))return'comics';
    if(/collectible|figure|toy|apparel/.test(value))return'collectibles';
    if(/suppl|sleeve|binder|toploader|playmat/.test(value))return'supplies';
    return'all';
  }
  function subtype(card,kind){
    var explicit=card.getAttribute('data-mp-subcategory');if(explicit)return explicit;
    var words=String(card.textContent||'').toLowerCase();
    if(kind==='comics')return /preorder/.test(words)?'preorders':/manga|graphic novel|trade paperback|omnibus|hardcover|\bvol\.?\b/.test(words)?'graphic-novels':'in-stock';
    if(kind==='collectibles')return /plush|squishmallow/.test(words)?'plush':/shirt|hoodie|hat|cap|apparel/.test(words)?'apparel':'figures';
    if(kind==='supplies')return /sleeve/.test(words)?'sleeves':/binder/.test(words)?'binders':/top.?loader/.test(words)?'toploaders':/playmat/.test(words)?'playmats':'other-supplies';
    if(kind==='pokemon'||kind==='mtg'||kind==='sports-cards')return /psa|bgs|cgc|sgc|graded|slab/.test(words)?'graded':/booster|sealed|box|pack|bundle|elite trainer|\betb\b|tin|deck/.test(words)?'sealed':'singles';
    return'all';
  }
  function subtypeOptions(kind){
    var sets={
      'sports-cards':[['all','All sports cards'],['singles','Singles'],['sealed','Sealed product'],['graded','Graded cards']],
      pokemon:[['all','All Pokémon'],['singles','Singles'],['sealed','Sealed product'],['graded','Graded cards']],
      mtg:[['all','All MTG'],['singles','Singles'],['sealed','Sealed product'],['graded','Graded cards']],
      comics:[['all','All comics'],['in-stock','In-stock comics'],['preorders','Comic preorders'],['graphic-novels','Graphic novels & manga']],
      collectibles:[['all','All collectibles'],['plush','Plush'],['figures','Figures & toys'],['apparel','Apparel']],
      supplies:[['all','All supplies'],['sleeves','Sleeves'],['binders','Binders'],['toploaders','Top loaders'],['playmats','Playmats']]
    };return sets[kind]||[['all','All item types']];
  }
  function mount(){
    var host=document.getElementById('wo-live-shop');if(host&&host.getAttribute('data-wo-server-paged')==='true')return true;var select=host&&host.querySelector('.wo-store-control-field');var cards=host&&host.querySelectorAll('.wo-live-card');
    if(!select||!cards||!cards.length)return false;if(select.dataset.mpExactCategories)return true;
    select.dataset.mpExactCategories='true';
    select.innerHTML='<option value="all">All departments</option><option value="sports-cards">Sports cards</option><option value="pokemon">Pokémon</option><option value="mtg">MTG</option><option value="comics">Comics</option><option value="collectibles">Collectibles</option><option value="supplies">Supplies</option>';
    var sub=document.createElement('select');sub.className='mp-shop-subcategory';sub.setAttribute('aria-label','Product type');select.insertAdjacentElement('afterend',sub);select.closest('.wo-store-controls').classList.add('mp-shop-controls-expanded');
    var params=new URLSearchParams(location.search);var requested=canonical(params.get('cat'));var requestedSubtype=String(params.get('type')||params.get('subcat')||'all');var search=host.querySelector('.wo-store-search-field');var requestedSearch=String(params.get('q')||params.get('search')||'').trim();
    if(requested!=='all')select.value=requested;
    if(search&&requestedSearch)search.value=requestedSearch;
    function populateSubtype(){var options=subtypeOptions(select.value);sub.innerHTML=options.map(function(option){return'<option value="'+option[0]+'">'+option[1]+'</option>';}).join('');sub.hidden=select.value==='all';if(options.some(function(option){return option[0]===requestedSubtype;}))sub.value=requestedSubtype;else sub.value='all';requestedSubtype='all';}
    function apply(){
      var chosen=select.value,chosenSubtype=sub.value||'all';var query=String(search&&search.value||'').trim().toLowerCase();
      Array.prototype.forEach.call(host.querySelectorAll('.wo-live-card'),function(card){
        var kind=canonical(card.getAttribute('data-category'));var name=String(card.textContent||'').toLowerCase();
        var categoryMatch=chosen==='all'||(chosen==='tcg'&&(kind==='pokemon'||kind==='mtg'))||kind===chosen;
        var subtypeMatch=chosenSubtype==='all'||subtype(card,kind)===chosenSubtype;
        card.style.display=categoryMatch&&subtypeMatch&&(!query||name.indexOf(query)!==-1)?'':'none';
      });
    }
    populateSubtype();select.addEventListener('change',function(){populateSubtype();window.setTimeout(apply,0);});sub.addEventListener('change',function(){window.setTimeout(apply,0);});if(search)search.addEventListener('input',function(){window.setTimeout(apply,0);});apply();
    var itemId=params.get('item');
    if(itemId){
      var carrier=Array.prototype.find.call(host.querySelectorAll('.wo-d-slug'),function(el){return el.textContent.trim()===itemId;});
      var card=carrier&&carrier.closest('.wo-live-card');
      if(card){select.value='all';apply();window.setTimeout(function(){card.scrollIntoView({block:'center'});card.click();},180);}
    }
    return true;
  }
  if(mount())return;var observer=new MutationObserver(function(){if(mount())observer.disconnect();});observer.observe(document.documentElement,{childList:true,subtree:true});
}

// The four comics destinations each answer a different question (what's out
// this week / what can I lock in before FOC / what's on the shelf / what can
// still be ordered), and none of them can show the others' items -- so every
// one of them carries the same strip linking to the other three. Injected
// here rather than in each page's own script so the list lives in one place.
var COMICS_HUB_LINKS=[
  {key:'new-releases',href:'/comic-new-releases-the-mana-pocket',label:'New this week',meta:'Covers, artists & ratios'},
  {key:'preorders',href:'/preorders',label:'Preorders',meta:'Lock it in before FOC'},
  {key:'pull-list',href:'/preorders/pull-list',label:'Pull list',meta:'Reserve each new issue'},
  {key:'shop',href:'/shop?cat=comics',label:'In stock',meta:'On the shelf now'},
  {key:'backlist',href:'/books',label:'Backlist',meta:'Order anything in print'},
  {key:'articles',href:'https://www.themanapocket.com/articles',label:'Articles',meta:'What to read next'}
];
var COMICS_HUB_PAGES={
  '/comic-new-releases-the-mana-pocket':{key:'new-releases',header:'#mp-cnr-app header'},
  '/preorders':{key:'preorders',header:'#mp-foc-app header'},
  '/books':{key:'backlist',header:'#mp-backlist-app header'},
  '/shop':{key:'shop'}
};
// Styles ship with the markup rather than in site-polish.css: the site head
// pins its own older site-polish.css link, and loadSitePolish() skips loading
// a newer one whenever that link exists -- which left this strip unstyled.
var COMICS_HUB_CSS=[
  '.mp-comics-hub{align-items:center;display:flex;gap:10px;margin:0 0 14px}',
  '.mp-comics-hub[hidden],.mp-bcw-link[hidden]{display:none!important}',
  '.mp-comics-hub-label{color:var(--wo-highlight,var(--wo-accent,#8f55bd));flex:0 0 auto;font:800 11px/1 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase}',
  '.mp-comics-hub-links{display:flex;flex:1;gap:8px;min-width:0}',
  '.mp-comics-hub-link{background:color-mix(in srgb,var(--wo-surface,#151824) 90%,transparent);border:1px solid color-mix(in srgb,var(--wo-text,#f5f5f2) 16%,transparent);border-radius:999px;color:var(--wo-text,#f5f5f2)!important;display:flex;flex-direction:column;gap:1px;padding:7px 14px;text-decoration:none!important;transition:border-color .15s ease}',
  '.mp-comics-hub-link:hover,.mp-comics-hub-link:focus-visible{border-color:var(--wo-highlight,var(--wo-accent,#8f55bd))}',
  '.mp-comics-hub-link strong{font:800 13px/1.2 system-ui,sans-serif;white-space:nowrap}',
  '.mp-comics-hub-link span{font:500 11px/1.2 system-ui,sans-serif;opacity:.65;white-space:nowrap}',
  '.mp-comics-hub-link.is-current{background:var(--wo-highlight,var(--wo-accent,#8f55bd));border-color:var(--wo-highlight,var(--wo-accent,#8f55bd));color:#fff!important}',
  '#wo-live-shop .mp-comics-hub{margin:0 0 10px}',
  '.mp-bcw-link{color:var(--wo-text,#f5f5f2)!important;display:inline-flex;font:600 13px/1.3 system-ui,sans-serif;gap:6px;margin:0 0 10px;opacity:.8;text-decoration:underline!important;text-underline-offset:3px}',
  '.mp-bcw-link:hover{opacity:1}',
  // Phones: one compact row that scrolls sideways, labels only -- the top of
  // the shop page was all chrome before a single comic showed.
  '@media(max-width:767px){.mp-comics-hub{margin:0 0 10px}.mp-comics-hub-label{display:none}.mp-comics-hub-links{-webkit-overflow-scrolling:touch;overflow-x:auto;scrollbar-width:none}.mp-comics-hub-links::-webkit-scrollbar{display:none}.mp-comics-hub-link{flex:0 0 auto;padding:7px 12px}.mp-comics-hub-link span{display:none}}'
].join('');
function comicsHubHtml(active){
  return '<span class="mp-comics-hub-label">Comics</span><div class="mp-comics-hub-links">'+COMICS_HUB_LINKS.map(function(link){
    var current=link.key===active;
    return '<a class="mp-comics-hub-link'+(current?' is-current':'')+'" href="'+link.href+'"'+(current?' aria-current="page"':'')+'><strong>'+link.label+'</strong><span>'+link.meta+'</span></a>';
  }).join('')+'</div>';
}
function mountComicsHub(){
  var page=COMICS_HUB_PAGES[location.pathname.replace(/\/$/,'')||'/'];
  if(!page)return;
  if(!document.querySelector('style[data-mp-comics-hub-css]')){
    var style=document.createElement('style');style.setAttribute('data-mp-comics-hub-css','');style.textContent=COMICS_HUB_CSS;document.head.appendChild(style);
  }
  function currentCategory(){var select=document.querySelector('#wo-live-shop .wo-store-control-field');return String(select&&select.value||'all').trim().toLowerCase();}
  function place(){
    if(document.querySelector('[data-mp-comics-hub]'))return true;
    var nav=document.createElement('nav');
    nav.className='mp-comics-hub';nav.setAttribute('data-mp-comics-hub',page.key);nav.setAttribute('aria-label','Comics sections');
    nav.innerHTML=comicsHubHtml(page.key);
    if(page.header){
      var header=document.querySelector(page.header);
      if(!header)return false;
      header.insertBefore(nav,header.firstChild);
      return true;
    }
    // /shop: only while the Comics category is selected, just above the
    // search/filter bar, since the in-stock grid can't show preorders-by-week,
    // this week's releases, or backlist titles on its own. Never directly
    // after the bar: the shop renderers treat the bar's next sibling as the
    // in-stock grid.
    var controls=document.querySelector('#wo-live-shop .wo-store-controls');
    if(!controls||!controls.querySelector('.wo-store-control-field'))return false;
    controls.insertAdjacentElement('beforebegin',nav);
    // The site footer's BCW script adds a big outlined "Shop BCW supplies"
    // button above the whole shop on every category, and skips that when an
    // element with this id already exists. A quiet text link instead, shown
    // only on All / Supplies where it's relevant.
    var bcw=document.getElementById('bcw-supplies-link');
    if(!bcw){bcw=document.createElement('a');bcw.id='bcw-supplies-link';bcw.href='/bcw';}
    bcw.className='mp-bcw-link';bcw.removeAttribute('style');bcw.textContent='Need supplies? Shop sleeves, toploaders & storage from BCW →';
    nav.insertAdjacentElement('beforebegin',bcw);
    // Both shop renderers set the category programmatically (from ?cat=)
    // right after filling the options, which fires no change event -- so
    // re-read on any controls mutation as well as on real changes.
    function sync(){var category=currentCategory();nav.hidden=!/^comics?$/.test(category);bcw.hidden=!(category==='all'||category==='supplies');}
    document.addEventListener('change',function(event){if(event.target&&event.target.matches&&event.target.matches('.wo-store-control-field'))window.setTimeout(sync,0);},true);
    new MutationObserver(sync).observe(controls,{childList:true,subtree:true});
    sync();
    return true;
  }
  if(place())return;
  var observer=new MutationObserver(function(){if(place())observer.disconnect();});
  observer.observe(document.documentElement,{childList:true,subtree:true});
}

// Fan-club page decoration and signup wiring now live in fan-club.js,
// loaded only on /fan-club via that page's own freeform code -- this used
// to target a two-tier paid-pledge layout that no longer exists.

function loadHomepageRedesign(){
  if((location.pathname!=='/'&&location.pathname!=='/index.html')||!WO_SCRIPT_SRC||document.querySelector('script[data-mp-home-redesign]'))return;
  var script=document.createElement('script');
  script.async=true;script.setAttribute('data-mp-home-redesign','');
  script.src=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'homepage-redesign.js');
  document.head.appendChild(script);
}
// Some older Webflow account pages still carry page-level loader pins. The
// site-wide bundle runs first, so load the account bundle from this exact
// commit and let those older loaders safely no-op when they reach their
// data-mp-account guard. This keeps login/signup/profile/preorders on one
// version even when Webflow temporarily rejects page custom-code writes.
function loadAccountPages(){
  var path=location.pathname.replace(/\/$/,'')||'/';
  var paths=['/account','/account-orders','/account-preorders','/account-consignments','/account-wishlist','/account-profile','/login','/signup'];
  if(paths.indexOf(path)===-1||!WO_SCRIPT_SRC||document.querySelector('script[data-mp-account]'))return;
  if(!document.querySelector('link[data-mp-account-css]')){var css=document.createElement('link');css.rel='stylesheet';css.setAttribute('data-mp-account-css','');css.href=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'account.css');document.head.appendChild(css);}
  // Insert the guarded account.js element immediately. Loading another
  // account-loader here leaves a download race in which Webflow's older
  // parser-blocking page loader can execute first and pin its stale account
  // script. The element itself is the lock, even while this current script
  // is still downloading.
  var script=document.createElement('script');script.setAttribute('data-mp-account','');
  script.src=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'account.js');document.head.appendChild(script);
}
// /preorders has its own page-level footer script (preorders-loader.js)
// pinned independently to wo-scripts' actual current preorders.js -- this
// used to ALSO auto-inject a preorders.js from wo-ui.js's own (unrelated,
// much older) commit lineage, racing the two against each other by load
// timing. The stale copy kept winning: no multi-week sort, no week-jump
// nav, just whatever cycle the old single-catalog endpoint happened to
// return. Removed -- the page's own loader is the only source of truth now.
function loadShopPreorders(){
  if((location.pathname.replace(/\/$/,'')||'/')!=='/shop'||!WO_SCRIPT_SRC||document.querySelector('script[data-mp-shop-preorders]'))return;
  var css=document.createElement('link');css.rel='stylesheet';css.setAttribute('data-mp-shop-preorders-css','');css.href=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'shop-preorders.css');document.head.appendChild(css);
  var script=document.createElement('script');script.async=true;script.setAttribute('data-mp-shop-preorders','');script.src=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'shop-preorders.js');document.head.appendChild(script);
}
function loadStorefrontCheckout(){
  if(!WO_SCRIPT_SRC||document.querySelector('script[data-mp-storefront-checkout]'))return;
  var script=document.createElement('script');script.async=true;script.setAttribute('data-mp-storefront-checkout','');
  script.src=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'storefront-checkout.js');
  document.head.appendChild(script);
}
// /preorders loads preorders.js itself (via preorders-loader.js) for the
// full FOC Wall page, guarded by data-mp-preorders so this never double-
// injects there. Loaded here too, site-wide, purely so its cart/checkout
// functions (exposed on window.WO by preorders.js) are reachable from the
// shared cart drawer on every page -- a customer can add a comic preorder
// on /preorders, then finish checkout from the cart icon on /shop or the
// homepage, without the "Comic pulls" flow only working on one page.
// preorders.js itself no-ops its actual page rendering off /preorders, so
// this costs one extra script fetch elsewhere, nothing more.
function loadPreorderCartHelpers(){
  if(!WO_SCRIPT_SRC||document.querySelector('script[data-mp-preorders]'))return;
  var path=location.pathname.replace(/\/$/,'')||'/',cart=typeof WO.getCart==='function'?WO.getCart():[];
  var needsHelpers=path==='/shop'||path==='/preorders'||path==='/account-preorders'||cart.some(function(line){return line&&line.kind==='preorder';});
  if(!needsHelpers)return;
  var css=document.createElement('link');css.rel='stylesheet';css.setAttribute('data-mp-preorders-css','');
  css.href=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'preorders.css');document.head.appendChild(css);
  var script=document.createElement('script');script.async=true;script.setAttribute('data-mp-preorders','');
  script.src=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'preorders.js');document.head.appendChild(script);
}
function loadSitePolish(){
  if(!WO_SCRIPT_SRC)return;
  var path=location.pathname.replace(/\/$/,'')||'/';
  var classes=['mp-site-polish'];
  if(path==='/fan-club')classes.push('mp-page-fan-club');
  if(path==='/pokemon-new-releases')classes.push('mp-page-card-viewer','mp-page-pokemon-viewer');
  if(path==='/mtg-new-releases')classes.push('mp-page-card-viewer','mp-page-mtg-viewer');
  if(path==='/checklists'||path.indexOf('/card-checklists/')===0)classes.push('mp-page-checklists');
  function mount(){
    if(!document.body)return;
    classes.forEach(function(className){document.body.classList.add(className);});
    if(document.querySelector('link[data-mp-site-polish]'))return;
    var link=document.createElement('link');
    link.rel='stylesheet';link.setAttribute('data-mp-site-polish','');
    link.href=WO_SCRIPT_SRC.replace(/wo-ui\.js(?:\?.*)?$/,'site-polish.css');
    document.head.appendChild(link);
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
}
// LIVE ON WHATNOT (store, 2026-11-27): while a Whatnot show is live, a pill in
// the bottom-left corner of every page says so, with the show's title and a
// WATCH NOW link to it. The Worker answers /public/live-now from KV (edge-
// cached 30 s); checked on load and every 2 minutes while the tab is open.
// Closing it hides it for that show only. Bottom-left keeps it off the chat.
var MP_LIVE_NOW_API='https://still-resonance-4f87.swarnerauto.workers.dev/public/live-now';
function mountLiveBanner(){
  if(window.__MP_LIVE_BANNER__)return;window.__MP_LIVE_BANNER__=true;
  var el=null,shown='';
  function closedFor(url){try{return sessionStorage.getItem('mp-live-closed')===url;}catch(e){return false;}}
  function hide(){if(el&&el.parentNode)el.parentNode.removeChild(el);el=null;shown='';}
  function render(d){
    if(!d||!d.live||!/^https:\/\/www\.whatnot\.com\//.test(String(d.url||''))||closedFor(d.url)){hide();return;}
    if(shown===d.url+'|'+d.title)return;
    hide();shown=d.url+'|'+d.title;
    if(!document.getElementById('mp-live-banner-css')){
      var st=document.createElement('style');st.id='mp-live-banner-css';
      st.textContent='.mp-live{position:fixed;left:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:10px;max-width:min(420px,calc(100vw - 110px));padding:10px 12px 10px 14px;border-radius:999px;background:#140626;border:2px solid #9ee814;box-shadow:0 8px 28px rgba(0,0,0,.45);font-family:inherit;color:#fff;text-decoration:none;animation:mp-live-in .4s ease-out}'+
        '.mp-live:hover{border-color:#b6ff3a}.mp-live__dot{flex:none;width:10px;height:10px;border-radius:50%;background:#ff2d55;box-shadow:0 0 0 0 rgba(255,45,85,.7);animation:mp-live-pulse 1.6s infinite}'+
        '.mp-live__txt{min-width:0;display:flex;flex-direction:column;line-height:1.15}.mp-live__tag{font-size:11px;font-weight:900;letter-spacing:.08em;color:#9ee814;white-space:nowrap}'+
        '.mp-live__title{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
        '.mp-live__go{flex:none;padding:7px 12px;border-radius:999px;background:#9ee814;color:#140626;font-size:12px;font-weight:900;letter-spacing:.04em}'+
        '.mp-live__x{flex:none;width:22px;height:22px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:14px;line-height:22px;padding:0;cursor:pointer}'+
        '@keyframes mp-live-pulse{70%{box-shadow:0 0 0 9px rgba(255,45,85,0)}100%{box-shadow:0 0 0 0 rgba(255,45,85,0)}}@keyframes mp-live-in{from{transform:translateY(20px);opacity:0}}'+
        '@media (prefers-reduced-motion:reduce){.mp-live,.mp-live__dot{animation:none}}';
      document.head.appendChild(st);
    }
    el=document.createElement('a');el.className='mp-live';el.href=d.url;el.target='_blank';el.rel='noopener';
    el.setAttribute('aria-label','We are live on Whatnot now: '+(d.title||'')+'. Watch now');
    var dot=document.createElement('span');dot.className='mp-live__dot';
    var txt=document.createElement('span');txt.className='mp-live__txt';
    var tag=document.createElement('span');tag.className='mp-live__tag';tag.textContent='LIVE NOW ON WHATNOT';
    var ti=document.createElement('span');ti.className='mp-live__title';ti.textContent=String(d.title||'Join the show');
    txt.appendChild(tag);txt.appendChild(ti);
    var go=document.createElement('span');go.className='mp-live__go';go.textContent='WATCH';
    var x=document.createElement('button');x.type='button';x.className='mp-live__x';x.setAttribute('aria-label','Hide');x.textContent='×';
    x.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();try{sessionStorage.setItem('mp-live-closed',d.url);}catch(_){}hide();});
    el.appendChild(dot);el.appendChild(txt);el.appendChild(go);el.appendChild(x);
    document.body.appendChild(el);
  }
  function check(){
    if(document.hidden)return;
    fetch(MP_LIVE_NOW_API,{headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null;}).then(render).catch(function(){});
  }
  check();window.setInterval(check,120000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init);}
else{init();}
loadSitePolish();
if(document.body)mountLiveBanner();else document.addEventListener('DOMContentLoaded',mountLiveBanner,{once:true});
loadAccountPages();
loadHomepageRedesign();
loadShopPreorders();
loadStorefrontCheckout();
if(location.pathname==='/'||location.pathname==='/index.html'){
  var loadHomepagePreorders=function(){loadPreorderCartHelpers();};
  if('requestIdleCallback' in window)window.requestIdleCallback(loadHomepagePreorders,{timeout:10000});
  else window.setTimeout(loadHomepagePreorders,6000);
}else loadPreorderCartHelpers();
enhanceCart();
setupTawkChat();
polishNavigation();
mountComicsHub();
buildReceiptFooter();
polishCommerceDialogs();
disableLegacyFlatRateShipping();
polishShopInventory();

})();

(function(){var style=document.createElement('style');style.textContent=`#mp-cool-counter-menu .mp-cool-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:24px!important}.mp-nav-group h3{font:800 16px/1.4 system-ui;margin:0 0 12px;color:var(--wo-text)}.mp-nav-group>a{display:block!important;min-height:0!important;padding:10px 14px!important;margin:6px 0!important;color:var(--wo-text)!important;text-decoration:none}.mp-nav-group .mp-counter-copy strong{font-size:16px!important}.mp-nav-group .mp-counter-copy span{font-size:12px!important}.mp-cool-object:before,.mp-cool-object:after{display:none!important}.mp-mobile-cool-grid{grid-template-columns:1fr!important}.mp-mobile-cool-grid a{min-height:44px}.mp-mobile-cool-grid img{display:none}#mp-category-nav{font:600 14px/1.4 system-ui!important;gap:8px!important;padding:12px 16px!important}#mp-category-nav a{color:var(--wo-text,#fff)!important;background:var(--wo-surface,#242630);border:1px solid var(--wo-border,#565660);border-radius:24px;padding:9px 14px;text-decoration:none}#mp-category-nav a:hover{border-color:var(--wo-accent)}@media(max-width:767px){#mp-category-nav{flex-wrap:nowrap!important;overflow-x:auto;white-space:nowrap;margin:0!important}#mp-category-nav a{flex:none;font-size:12px;padding:8px 12px}}`;document.head.appendChild(style);})();

// Keep category destinations accessible without filling the phone's first screen.
(function(){
  function mount(){
    var nav=document.getElementById('mp-category-nav');if(!nav||document.getElementById('mp-category-toggle'))return;
    var toggle=document.createElement('button');toggle.id='mp-category-toggle';toggle.type='button';toggle.textContent='Browse departments';toggle.setAttribute('aria-controls','mp-category-nav');toggle.setAttribute('aria-expanded','false');
    toggle.addEventListener('click',function(){var open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('mp-categories-open',open);});nav.before(toggle);
    var css=document.createElement('style');css.textContent='#mp-category-toggle{display:none}@media(max-width:767px){#mp-category-toggle{display:block;width:calc(100% - 24px);margin:12px;padding:12px 16px;text-align:left;font:700 14px system-ui;color:var(--wo-text);background:var(--wo-surface);border:1px solid var(--wo-border);border-radius:10px}#mp-category-toggle:after{content:" +";float:right}#mp-category-toggle[aria-expanded=true]:after{content:" −"}#mp-category-nav{display:none!important}#mp-category-nav.mp-categories-open{display:flex!important;flex-wrap:wrap!important;white-space:normal;overflow:visible}#mp-category-nav a{white-space:normal}}';document.head.appendChild(css);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();

// Social marks: Simple Icons (Facebook/Instagram), Whatnot's published icon.svg.
// Keep the brand and social links together as the left header group.
(function(){var icons={"facebook":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z\"/></svg>","instagram":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077\"/></svg>","whatnot":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"15 28 86 64\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M44.79,84.07c5.85,0,9.33-6.07,7-15.53l-.66-2.68c-.35-1.5,1.06-2.07,1.85-.75l3.78,6.12c6.47,10.47,9.11,12.85,13.95,12.85,4.58,0,8.36-3.08,15.31-13.95l3.34-5.24c4.88-7.66,6.86-11.57,6.86-16.67,0-6.42-4.71-11.66-11.88-11.66-5.5,0-8.93,2.42-11.97,8.49l-.79,1.58c-.53,1.1-1.67,1.01-2.07,0l-.57-1.54c-2.16-5.76-5.9-8.54-11.48-8.54s-9.15,2.77-11.35,8.54l-.57,1.5c-.4,1.06-1.45,1.14-2.07,0l-.79-1.54c-3.08-6.03-6.6-8.49-12.1-8.49-7.17,0-11.83,5.24-11.83,11.66,0,5.1,1.85,9.02,6.82,16.54l3.26,4.93c7.83,11.88,11.44,14.39,15.97,14.39Z\"/></svg>"};function mount(){var nav=document.getElementById('navbarID'),brand=nav&&nav.querySelector('.w-nav-brand');if(!brand||nav.querySelector('.mp-nav-social'))return;var links=Array.from(document.querySelectorAll('.footer-section a[href]')).filter(function(a){try{return /(^|\.)(facebook\.com|instagram\.com|whatnot\.com)$/.test(new URL(a.href).hostname);}catch(_){return false;}});var seen=new Set(),group=document.createElement('div');group.className='mp-nav-social';group.setAttribute('aria-label','Follow The Mana Pocket');links.forEach(function(a){var host=new URL(a.href).hostname;if(seen.has(host))return;seen.add(host);var name=/facebook/.test(host)?'Facebook':/instagram/.test(host)?'Instagram':'Whatnot',link=document.createElement('a');link.href=a.href;link.target='_blank';link.rel='noopener';link.setAttribute('aria-label',name);link.title=name;link.innerHTML=icons[name.toLowerCase()];group.appendChild(link);});if(group.children.length){var identity=document.createElement('div');identity.className='mp-nav-identity';brand.parentNode.insertBefore(identity,brand);identity.appendChild(brand);identity.appendChild(group);}
var style=document.createElement('style');style.textContent='#navbarID .mp-nav-identity{display:flex;align-items:center;gap:8px;flex:0 0 auto;min-width:0}#navbarID .mp-nav-identity>.w-nav-brand{flex:0 0 auto!important;margin:0!important;min-width:0!important;width:auto!important}.mp-nav-social{display:flex;align-items:center;gap:2px;margin:0;flex:0 0 auto}.mp-nav-social a{display:inline-flex;align-items:center;justify-content:center;width:36px;height:44px;color:var(--wo-on-nav,white);text-decoration:none;border-radius:6px}.mp-nav-social svg{display:block;width:21px;height:21px;fill:currentColor}.mp-nav-social a:hover{background:color-mix(in srgb,currentColor 12%,transparent)}.mp-nav-social a:focus-visible{outline:2px solid var(--wo-focus,#8bd450);outline-offset:1px}@media(max-width:767px){#navbarID .mp-nav-brand-image{width:74px!important;height:60px!important}#navbarID .w-nav-brand{padding:0!important;flex-shrink:0}#navbarID .mp-nav-identity{gap:4px}.mp-nav-social{margin:0;gap:0}.mp-nav-social a{width:30px}.mp-nav-social svg{width:19px;height:19px}}.mp-mana-wait{display:inline-flex;align-items:center;gap:10px}.mp-mana-vial{display:inline-block;position:relative;width:22px;height:30px;border:2px solid #b48be0;border-radius:5px 5px 10px 10px;background:linear-gradient(to top,#8bd450 0 56%,#542879 57%);box-shadow:0 0 9px #8bd45055;vertical-align:middle;flex-shrink:0;overflow:hidden}.mp-mana-vial:before,.mp-mana-vial:after{content:"";position:absolute;bottom:0;width:5px;height:5px;border:1px solid #e5ffc9;border-radius:50%;left:4px;animation:mp-mana-bubble 1.5s ease-in infinite}.mp-mana-vial:after{left:12px;animation-delay:.65s;width:3px;height:3px}@keyframes mp-mana-bubble{0%{transform:translateY(4px);opacity:0}30%{opacity:1}100%{transform:translateY(-27px);opacity:0}}@media(prefers-reduced-motion:reduce){.mp-mana-vial:before,.mp-mana-vial:after{animation:none;bottom:12px}}';document.head.appendChild(style);
function decorate(){document.querySelectorAll('.mp-foc-loading,button[data-load-cycle]:disabled').forEach(function(el){if(el.querySelector('.mp-mana-vial'))return;var vial=document.createElement('span');vial.className='mp-mana-vial';vial.setAttribute('aria-hidden','true');el.prepend(vial);});}decorate();var app=document.getElementById('mp-foc-app');if(app)new MutationObserver(decorate).observe(app,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();})();

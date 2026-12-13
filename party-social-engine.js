(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PartySocial=factory();})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const sync=[
['Best Christmas movie snack?','Popcorn','Cookies','Chocolate','Pretzels'],
['Pick a Christmas morning drink.','Coffee','Hot chocolate','Eggnog','Orange juice'],
['Which decade had the best music?','1970s','1980s','1990s','2000s'],
['Best thing to find under the tree?','A surprise trip','Something useful','A new gadget','A gift card'],
['Ideal family vacation?','Beach house','Mountain cabin','Theme park','Big city'],
['Which pet would run the house?','Dog','Cat','Parrot','Rabbit'],
['Best pizza topping?','Pepperoni','Mushrooms','Sausage','Extra cheese'],
['What would you buy with a spare $100?','Dinner out','Games','Clothes','Something for the house'],
['Best seat at a movie theater?','Middle center','Back row','Aisle','Front row'],
['Which retro game-room machine wins?','Pinball','Pac-Man style arcade','Air hockey','Darts'],
['Pick a holiday cookie.','Sugar cookie','Gingerbread','Chocolate chip','Peanut butter'],
['Best winter comfort food?','Chili','Mac and cheese','Soup','Pot roast'],
['Which superpower?','Flying','Invisibility','Teleportation','Time travel'],
['Pick a road-trip soundtrack.','Classic rock','Pop','Country','1980s hits'],
['What is the best kind of party?','Game night','Cookout','Dance party','Movie night'],
['Best day of the week?','Friday','Saturday','Sunday','Monday'],
['Choose a side dish.','Mashed potatoes','Stuffing','Mac and cheese','Green beans'],
['Which holiday decoration?','Tree lights','Wreath','Snowman','Village'],
['Best ice cream flavor?','Vanilla','Chocolate','Mint chip','Cookies and cream'],
['Which would you rather win?','Free gas','Free groceries','Free vacations','Free concerts'],
['Pick a breakfast.','Pancakes','Bacon and eggs','Waffles','Breakfast sandwich'],
['What should everyone do at midnight on New Year’s?','Toast','Dance','Watch fireworks','Go to bed'],
['Choose a classic board game.','Checkers','Chess','Monopoly','Scrabble'],
['Best Christmas song vibe?','Classic crooners','Rock Christmas','Instrumental jazz','Pop Christmas']
];
const bluff=[
['Which planet has the shortest day?','Jupiter'],
['What is the main ingredient of traditional hummus?','Chickpeas'],
['Which country is home to the city of Kyoto?','Japan'],
['What is the largest organ of the human body?','Skin'],
['Which animal is famous for building dams?','Beaver'],
['What is the chemical symbol for gold?','Au'],
['What is the capital of New Zealand?','Wellington'],
['Which instrument typically has 88 keys?','Piano'],
['Which ocean is the largest?','Pacific Ocean'],
['What is the smallest prime number?','2'],
['Which planet is known for its prominent rings?','Saturn'],
['Which fruit is traditionally used in guacamole?','Avocado'],
['What is the tallest living animal?','Giraffe'],
['Which country gave the Statue of Liberty to the United States?','France'],
['What kind of animal is a Komodo dragon?','Lizard'],
['What is the largest moon of Saturn?','Titan'],
['What is the name of the red gemstone variety of corundum?','Ruby'],
['What is the main gas in Earth’s atmosphere?','Nitrogen'],
['What is the currency of Switzerland?','Swiss franc'],
['Which continent has the South Pole?','Antarctica'],
['What is the name for a group of lions?','Pride'],
['What is the hardest natural mineral on the Mohs scale?','Diamond'],
['Which musical instrument has a slide rather than valves in its standard form?','Trombone'],
['Which element has the symbol W?','Tungsten']
];
const laugh=[["The worst thing to hear from Santa on Christmas Eve is…"],["A terrible name for a family restaurant."],["The real reason the elves are on strike."],["A slogan for a gym that nobody wants to join."],["What your dog would write in a letter to Santa."],["The least useful feature on a smart refrigerator."],["A terrible Christmas stocking surprise."],["The title of a movie about your family road trip."],["The first rule of a very weird country club."],["A warning label for Christmas dinner."],["What a snowman says during a heat wave."],["A new holiday invented by a teenager."],["The worst thing to say when opening a gift."],["A ridiculous excuse for being late to a party."],["The secret ingredient in Grandma’s mystery casserole."],["A terrible name for an 80s rock band."],["A text message from a confused reindeer."],["The least intimidating superhero catchphrase."],["An unusual job for a retired elf."],["Something you should never hear from your GPS."],["A slogan for an airline run by cats."],["The worst possible name for a scented candle."],["What an alien would think a Christmas tree is for."],["A totally unnecessary button on a TV remote."],["The name of a new dance that nobody can do."],["The next big invention for lazy people."],["The world’s least impressive magic trick."],["A surprising thing to find in a snow globe."],["A ridiculous new Olympic event."],["A new flavor of candy cane that should never exist."]];
function shuffle(a,rng=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const norm=s=>String(s).trim().toLowerCase().replace(/[^a-z0-9]/g,'');
function make(mode,ids,rng=Math.random){if(!['sync','bluff','laugh'].includes(mode)||ids.length<3||ids.length>8||new Set(ids).size!==ids.length)throw Error('Choose 3–8 distinct players');return {mode,ids:ids.slice(),deck:shuffle(mode==='sync'?sync:mode==='laugh'?laugh:bluff,rng),round:0,phase:'lobby',rev:0,scores:Object.fromEntries(ids.map(id=>[id,0])),answers:{},votes:{},options:[],result:[]};}
function next(g){if(!['lobby','results'].includes(g.phase))return false;if(g.round>=Math.min(6,g.deck.length)){g.phase='final';g.rev++;return true;}g.prompt=g.deck[g.round++];g.phase='answer';g.answers={};g.votes={};g.options=[];g.result=[];g.rev++;return true;}
function submit(g,id,value,rev){if(g.phase!=='answer'||rev!==g.rev||!g.ids.includes(id)||Object.hasOwn(g.answers,id))return false;if(g.mode==='sync'){if(!Number.isInteger(value)||value<0||value>3)return false;}else{if(typeof value!=='string')return false;value=value.trim().replace(/\s+/g,' ');if(!value||value.length>65||!norm(value)||(g.mode==='bluff'&&norm(value)===norm(g.prompt[1]))||Object.values(g.answers).some(v=>norm(v)===norm(value)))return false;}g.answers[id]=value;return true;}
function vote(g,id,index,rev){if(g.phase!=='vote'||rev!==g.rev||!g.ids.includes(id)||Object.hasOwn(g.votes,id)||!Number.isInteger(index)||!g.options[index]||g.options[index].author===id)return false;g.votes[id]=index;return true;}
function advance(g,rng=Math.random){if(g.phase==='answer'){if(!g.ids.every(id=>Object.hasOwn(g.answers,id)))return false;if(g.mode==='sync'){g.result=g.prompt.slice(1).map((label,i)=>({label,ids:g.ids.filter(id=>g.answers[id]===i)}));g.result.forEach(o=>o.ids.forEach(id=>g.scores[id]+=Math.max(0,o.ids.length-1)*100));g.phase='results';}else{g.options=shuffle([...(g.mode==='bluff'?[{label:g.prompt[1],author:null}]:[]),...g.ids.map(id=>({label:g.answers[id],author:id}))],rng);g.phase='vote';}g.rev++;return true;}if(g.phase==='vote'){if(!g.ids.every(id=>Object.hasOwn(g.votes,id)))return false;g.result=g.options.map((o,i)=>({...o,ids:g.ids.filter(id=>g.votes[id]===i)}));for(const o of g.result){if(o.author===null)o.ids.forEach(id=>g.scores[id]+=1000);else g.scores[o.author]+=o.ids.length*(g.mode==='laugh'?1000:500);}g.phase='results';g.rev++;return true;}return false;}
function view(g,id){let v={mode:g.mode,phase:g.phase,rev:g.rev,round:g.round,question:g.prompt?.[0]||'',submitted:g.phase==='answer'?Object.hasOwn(g.answers,id):Object.hasOwn(g.votes,id),choices:[]};if(g.phase==='answer'&&g.mode==='sync')v.choices=g.prompt.slice(1).map((label,index)=>({label,index}));if(g.phase==='vote')v.choices=g.options.map((o,index)=>({label:o.label,index,disabled:o.author===id}));return v;}
return {sync,bluff,laugh,shuffle,norm,make,next,submit,vote,advance,view};
});
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PartyNight=factory();})(typeof window==='undefined'?globalThis:window,function(){
function board(){return Array.from({length:6},()=>Array(7).fill(0));}
function drop(b,c,p){if(!Number.isInteger(c)||c<0||c>6||![1,2].includes(p))return -1;for(let r=5;r>=0;r--)if(!b[r][c]){b[r][c]=p;return r;}return -1;}
function win(b,r,c){const p=b[r]?.[c];if(!p)return false;return [[0,1],[1,0],[1,1],[1,-1]].some(([dr,dc])=>{let n=1;for(const d of [-1,1]){let i=r+dr*d,j=c+dc*d;while(b[i]?.[j]===p){n++;i+=dr*d;j+=dc*d;}}return n>=4;});}
function draw(hand,n){return hand.includes(n)?{bust:true,points:0}:{bust:false,points:[...hand,n].reduce((a,b)=>a+b,0)};}
return {board,drop,win,draw};
});
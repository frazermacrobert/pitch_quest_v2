
/* scarlettabbott • Pitch Quest v2
   7 rounds, harsher penalties, hidden option impacts, click-to-continue feedback.
*/

const ROUNDS_TO_PLAY = 7;
const START_HEALTH = 100;

// Helper to re-map impacts from v1 to harsher v2 values
function harsh(n){
  if(n === 0) return 0;
  if(n === -5) return -15;
  if(n === -10) return -20;
  if(n === -20) return -30;
  if(n === -30) return -40;
  return n; // for any future custom values
}

// Scenario bank from v1 with updated harsher impacts
const SCENARIO_BANK = [
  {
    id: "discovery-call",
    kicker: "Discovery",
    prompt: "The client asks for a written response 'ASAP'. How do you handle the discovery phase?",
    options: [
      { title: "Push for a quick chemistry call to align on goals and constraints.",
        impact: harsh(0), why: "Hearing nuance early helps us tailor the response and avoid waste." },
      { title: "Skip the call and send a long list of generic questions by email.",
        impact: harsh(-10), why: "Low-friction, but you'll miss tone, priorities, and hidden constraints." },
      { title: "Dive straight into writing the deck without clarification.",
        impact: harsh(-20), why: "High risk of building the wrong thing and burning hours." },
      { title: "Schedule a workshop with 10 client stakeholders before we've qualified the budget.",
        impact: harsh(-30), why: "Over-investment before fit is known; high cost and slows momentum." },
    ],
  },
  {
    id: "experts",
    kicker: "Team Shape",
    prompt: "Who do you involve from our side?",
    options: [
      { title: "Right-sized squad: lead consultant, strategist, creative, and a delivery lead on standby.",
        impact: harsh(0), why: "Balanced perspectives without over-staffing." },
      { title: "Just one person to 'keep it lean'.",
        impact: harsh(-10), why: "Single-threaded thinking risks blind spots and weak narrative." },
      { title: "Bring everyone including senior directors into every meeting.",
        impact: harsh(-20), why: "Costly signal; can overwhelm clients and slow decision-making." },
      { title: "Skip creative involvement until after we win.",
        impact: harsh(-20), why: "You’ll struggle to show, not tell, and ideas land flat." },
    ],
  },
  {
    id: "re-use",
    kicker: "Smart Reuse",
    prompt: "We’ve done similar work before. How do we leverage it?",
    options: [
      { title: "Reuse proven thinking + templates openly and with pride, tailored to context.",
        impact: harsh(0), why: "Signals maturity and speeds delivery while staying relevant." },
      { title: "Start from a blank deck to look 'fresh'.",
        impact: harsh(-10), why: "Wastes time and risks missing known pitfalls." },
      { title: "Copy-paste case study slides without tailoring.",
        impact: harsh(-20), why: "Feels generic; clients want to see themselves in the story." },
      { title: "Over-index on frameworks; no examples of outcomes.",
        impact: harsh(-10), why: "Conceptual but not convincing without proof." },
    ],
  },
  {
    id: "show-dont-tell",
    kicker: "Creative Proof",
    prompt: "How do you balance 'smart thinking' with proof?",
    options: [
      { title: "Include a tiny prototype/mockup to make the idea tangible.",
        impact: harsh(0), why: "Even scrappy prototypes punch above their weight." },
      { title: "Lean on theory and process; no creative outputs yet.",
        impact: harsh(-10), why: "Harder to wow; reduces believability." },
      { title: "Promise a full-blown working app before contract.",
        impact: harsh(-30), why: "Massive pre-sale cost; sets unrealistic expectations." },
      { title: "Use case studies with metrics but no visuals.",
        impact: harsh(-5), why: "Better than nothing, but visual proof builds confidence faster." },
    ],
  },
  {
    id: "budget",
    kicker: "Commercials",
    prompt: "Budget is unclear. What next?",
    options: [
      { title: "Offer tiered options with ranges and trade-offs.",
        impact: harsh(0), why: "Keeps doors open and shows flexibility." },
      { title: "Ignore budget talk and hope for the best.",
        impact: harsh(-10), why: "Leads to misaligned scope and heartbreak." },
      { title: "Anchor on a premium single option with no rationale.",
        impact: harsh(-20), why: "Feels pushy; increases no-bid risk." },
      { title: "Pre-commit to heavy discounts up-front.",
        impact: harsh(-20), why: "Undercuts value and sets bad precedent." },
    ],
  },
  {
    id: "timeline",
    kicker: "Delivery",
    prompt: "Timelines are tight. What promise do you make?",
    options: [
      { title: "Offer a phased path: quick-win pilot then scale.",
        impact: harsh(0), why: "De-risks quality while meeting urgency." },
      { title: "Promise everything by the impossible date anyway.",
        impact: harsh(-20), why: "Sets the team up to fail; trust erodes." },
      { title: "Refuse the work outright.",
        impact: harsh(-10), why: "Sometimes right, but explore options first." },
      { title: "Hide the risk in the small print.",
        impact: harsh(-20), why: "Surprises later are worse than hard news now." },
    ],
  },
  {
    id: "measurement",
    kicker: "Impact",
    prompt: "How do you frame success?",
    options: [
      { title: "Tie outcomes to business metrics and employee behaviours.",
        impact: harsh(0), why: "Clear value story that leaders back." },
      { title: "Prioritise vanity metrics (impressions, likes).",
        impact: harsh(-10), why: "Doesn’t prove impact on the business." },
      { title: "Skip measurement until the end.",
        impact: harsh(-10), why: "Too late to course-correct." },
      { title: "Define 20+ KPIs to cover all bases.",
        impact: harsh(-5), why: "Complexity hides insight; pick the vital few." },
    ],
  },
  {
    id: "accessibility",
    kicker: "Inclusion",
    prompt: "How do you address accessibility and inclusion in the proposal?",
    options: [
      { title: "Bake accessibility standards and inclusive testing into scope.",
        impact: harsh(0), why: "Raises quality and reach; reduces rework." },
      { title: "Add ‘we’ll consider accessibility’ on a slide at the end.",
        impact: harsh(-5), why: "Signals afterthought; weakens credibility." },
      { title: "Assume the client will sort it later.",
        impact: harsh(-10), why: "Risk of non-compliance and reputational damage." },
      { title: "Charge extra for basic compliance without value add.",
        impact: harsh(-10), why: "Feels exploitative; value isn’t clear." },
    ],
  },
  {
    id: "procurement",
    kicker: "Process",
    prompt: "Procurement steps look complex.",
    options: [
      { title: "Map key gates and align our timeline + responsibilities.",
        impact: harsh(0), why: "Removes friction and surprises." },
      { title: "Ignore it; the sponsor will ‘sort it’.",
        impact: harsh(-20), why: "Delays and compliance risks later." },
      { title: "Ask for a full supplier audit before the first call.",
        impact: harsh(-10), why: "Premature; slows momentum." },
      { title: "Assume NDAs aren’t needed for early data.",
        impact: harsh(-30), why: "High risk; trust breaker." },
    ],
  },
  {
    id: "scope-creep",
    kicker: "Boundaries",
    prompt: "The brief is fuzzy. Scope keeps expanding.",
    options: [
      { title: "Define a tight MVP with clearly stated ‘outs’.",
        impact: harsh(0), why: "Protects quality and timeline." },
      { title: "Absorb extra requests to ‘be helpful’.",
        impact: harsh(-10), why: "Erodes margin; quality drops." },
      { title: "Say yes to everything and figure it out later.",
        impact: harsh(-20), why: "Project peril and team burnout." },
      { title: "Pretend not to notice and hope it settles.",
        impact: harsh(-10), why: "Leaves elephants in the room." },
    ],
  },
  {
    id: "stakeholders",
    kicker: "Relationships",
    prompt: "Multiple stakeholders with different priorities.",
    options: [
      { title: "Map decision-makers and tailor messages per audience.",
        impact: harsh(0), why: "Improves resonance and consensus." },
      { title: "Write a single generic deck for everyone.",
        impact: harsh(-10), why: "No one feels fully addressed." },
      { title: "Defer to the loudest voice in the room.",
        impact: harsh(-20), why: "Skews decisions; risks success." },
      { title: "Over-schedule workshops for every minor point.",
        impact: harsh(-5), why: "Creates fatigue and slows progress." },
    ],
  },
  {
    id: "security",
    kicker: "Security",
    prompt: "Client asks to share draft concepts over WhatsApp.",
    options: [
      { title: "Move to an approved channel and explain why.",
        impact: harsh(0), why: "Protects IP and data; builds trust." },
      { title: "Share anyway; it’s ‘just quicker’.",
        impact: harsh(-20), why: "Creates compliance and confidentiality risks." },
      { title: "Send a blurred screenshot without context.",
        impact: harsh(-10), why: "Still risky and confusing for feedback." },
      { title: "Refuse bluntly without alternatives.",
        impact: harsh(-5), why: "Right instinct; wrong tone." },
    ],
  }
];

const stage = document.getElementById('stage');
const hpText = document.getElementById('hpText');
const healthFill = document.getElementById('healthFill');
const progressText = document.getElementById('progressText');
const themeToggle = document.getElementById('themeToggle');

let state = {
  health: START_HEALTH,
  round: 0,
  deck: []
};

function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

function pickDeck(){
  const bank = shuffle([...SCENARIO_BANK]);
  return bank.slice(0, ROUNDS_TO_PLAY);
}

function setHealth(h){
  state.health = Math.max(0, Math.min(START_HEALTH, h));
  hpText.textContent = state.health;
  healthFill.style.width = (state.health) + '%';
}

function setProgress(){
  progressText.textContent = `Round ${Math.min(state.round+1, ROUNDS_TO_PLAY)} / ${ROUNDS_TO_PLAY}`;
}

function start(){
  state = { health: START_HEALTH, round: 0, deck: pickDeck() };
  setHealth(START_HEALTH);
  setProgress();
  renderIntro();
}

function renderIntro(){
  stage.innerHTML = `
    <div class="hero">
      <h1>Win the Pitch</h1>
      <p>Make sharp choices through ${ROUNDS_TO_PLAY} scenarios. Keep your health at &gt; 0 to succeed.
      Poor choices now bite harder. Ready?</p>
      <div class="cta">
        <button class="btn" id="startBtn">Start game</button>
        <button class="btn secondary" id="howBtn">How it works</button>
      </div>
    </div>
  `;
  document.getElementById('startBtn').onclick = () => nextRound();
  document.getElementById('howBtn').onclick = () => renderHow();
}

function renderHow(){
  stage.innerHTML = `
    <div class="q">
      <div class="kicker">Rules</div>
      <h2>Stay healthy. Win the work.</h2>
      <div class="feedback">
        <ul>
          <li>Start with <b>${START_HEALTH}</b> health.</li>
          <li>7 scenarios per run. Best choices cost 0. Poor choices cost between <b>15</b> and <b>40</b> health.</li>
          <li>Options don’t reveal their impact — learn by doing.</li>
          <li>Finish all ${ROUNDS_TO_PLAY} rounds with health &gt; 0 to win.</li>
          <li>Keyboard: 1-4 to choose; <b>Enter</b> to Continue after feedback; D toggles dark mode.</li>
        </ul>
      </div>
      <div class="row">
        <button class="btn" id="backBtn">Back</button>
        <button class="btn" id="playBtn">Play now</button>
      </div>
    </div>
  `;
  document.getElementById('backBtn').onclick = () => renderIntro();
  document.getElementById('playBtn').onclick = () => nextRound();
}

function nextRound(){
  if(state.round >= ROUNDS_TO_PLAY){
    return renderWin();
  }
  if(state.health <= 0){
    return renderLose();
  }
  const scenario = state.deck[state.round];
  setProgress();
  renderScenario(scenario);
}

function renderScenario(s){
  const letters = ['1','2','3','4'];
  const opts = s.options.map((o, idx)=>{
    return `
      <button class="option" data-impact="${o.impact}" data-why="${o.why.replace(/"/g,'&quot;')}">
        <div class="title">${letters[idx]}. ${o.title}</div>
      </button>
    `;
  }).join('');

  stage.innerHTML = `
    <div class="q">
      <div class="kicker">${s.kicker}</div>
      <h2>${s.prompt}</h2>
      <div class="options">
        ${opts}
      </div>
      <div class="feedback" id="feedback" hidden></div>
      <div class="row" id="continueRow" hidden>
        <button class="btn" id="continueBtn">Continue</button>
      </div>
    </div>
  `;

  const optionButtons = Array.from(stage.querySelectorAll('button.option'));
  optionButtons.forEach((btn)=>{
    btn.addEventListener('click',()=>choose(btn, s));
  });

  // Keyboard shortcuts 1-4 to pick
  window.onkeydown = (e)=>{
    const n = parseInt(e.key,10);
    if(n>=1 && n<=4){
      const btn = optionButtons[n-1];
      if(btn && !btn.disabled) btn.click();
    }
  };
}

function choose(btn, scenario){
  const impact = parseInt(btn.dataset.impact,10);
  const why = btn.dataset.why;

  // Lock options
  Array.from(stage.querySelectorAll('button.option')).forEach(b=>b.disabled=true);

  setHealth(state.health + impact); // impact negative or zero
  const feedback = document.getElementById('feedback');
  const continueRow = document.getElementById('continueRow');
  feedback.hidden = false;
  feedback.innerHTML = impact===0
    ? "Great choice. You kept your health."
    : `That cost you <b>${Math.abs(impact)}</b> health. ${why}`;

  continueRow.hidden = false;
  const cont = document.getElementById('continueBtn');

  function proceed(){
    // remove this handler to prevent double advance
    window.onkeydown = null;
    state.round++;
    if(state.health<=0){ renderLose(); }
    else if(state.round>=ROUNDS_TO_PLAY){ renderWin(); }
    else { nextRound(); }
  }

  cont.onclick = proceed;

  // ENTER key to continue
  window.onkeydown = (e)=>{
    if(e.key === 'Enter'){ proceed(); }
  };
}

function renderWin(){
  stage.innerHTML = `
    <div class="result">
      <h2>Victory — you won the pitch!</h2>
      <p>You navigated ${ROUNDS_TO_PLAY} tricky moments and finished with <b>${state.health}</b> health.</p>
      <div class="row">
        <button class="btn" id="playAgain">Play again</button>
        <button class="btn secondary" id="seeTips">What helped?</button>
      </div>
    </div>
  `;
  document.getElementById('playAgain').onclick = start;
  document.getElementById('seeTips').onclick = () => renderTips();
  window.onkeydown = (e)=>{ if(e.key.toLowerCase()==='r') start(); };
}

function renderLose(){
  stage.innerHTML = `
    <div class="result">
      <h2>Pitch lost — out of health</h2>
      <p>Reflection fuels mastery. Try a different path next time.</p>
      <div class="row">
        <button class="btn" id="retry">Try again</button>
        <button class="btn secondary" id="seeTips">See tips</button>
      </div>
    </div>
  `;
  document.getElementById('retry').onclick = start;
  document.getElementById('seeTips').onclick = () => renderTips();
  window.onkeydown = (e)=>{ if(e.key.toLowerCase()==='r') start(); };
}

function renderTips(){
  stage.innerHTML = `
    <div class="q">
      <div class="kicker">Principles</div>
      <h2>What tends to win?</h2>
      <ul class="feedback">
        <li>Show, don’t just tell — even tiny prototypes change the conversation.</li>
        <li>Right-sized teams beat heroics or crowds. Cover strategy, creative, and delivery.</li>
        <li>Qualify early (goals, budget, timeline, procurement) to avoid waste.</li>
        <li>Reuse proven thinking with pride — tailored to context.</li>
        <li>Define success with behaviours and business metrics, not vanity stats.</li>
        <li>Accessibility and security aren’t “later” — bake them into the plan.</li>
      </ul>
      <div class="row">
        <button class="btn" id="back">Back</button>
        <button class="btn" id="play">Play again</button>
      </div>
    </div>
  `;
  document.getElementById('back').onclick = ()=> renderWin();
  document.getElementById('play').onclick = start;
}

// Theme toggle
function loadTheme(){
  const saved = localStorage.getItem('sa-theme') || 'light';
  if(saved==='dark'){ document.documentElement.classList.add('dark'); themeToggle.textContent='Light'; }
}
function toggleTheme(){
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('sa-theme', isDark?'dark':'light');
  themeToggle.textContent = isDark ? 'Light' : 'Dark';
}
themeToggle.addEventListener('click', toggleTheme);
loadTheme();

start();

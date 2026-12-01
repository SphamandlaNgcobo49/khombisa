(function(e,t){typeof exports==`object`&&typeof module<`u`?t(exports):typeof define==`function`&&define.amd?define([`exports`],t):(e=typeof globalThis<`u`?globalThis:e||self,t(e.Khombisa={}))})(this,function(e){Object.defineProperty(e,Symbol.toStringTag,{value:`Module`});function t(e){let t=e.getAttribute(`data-testid`);if(t)return`[data-testid="${CSS.escape(t)}"]`;if(e.id&&document.querySelectorAll(`#${CSS.escape(e.id)}`).length===1)return`#${CSS.escape(e.id)}`;let n=e.getAttribute(`aria-label`);if(n){let t=`${e.tagName.toLowerCase()}[aria-label="${CSS.escape(n)}"]`;if(document.querySelectorAll(t).length===1)return t}let r=[],i=e;for(;i&&i.nodeType===Node.ELEMENT_NODE&&i!==document.body;){let e=i.tagName.toLowerCase(),t=i.parentElement;if(t){let n=Array.from(t.children).filter(e=>e.tagName===i.tagName);if(n.length>1){let t=n.indexOf(i)+1;e+=`:nth-of-type(${t})`}}r.unshift(e);let n=r.join(` > `);if(document.querySelectorAll(n).length===1)return n;i=t}return r.join(` > `)}var n=class{config;host=null;shadow=null;highlightBox=null;isPicking=!0;pendingSelector=null;steps=[];constructor(e){this.config=e}start(){this.host||(this.host=document.createElement(`div`),this.host.id=`khombisa-recorder-root`,this.host.style.cssText=`position:fixed;bottom:20px;right:20px;z-index:2147483647;`,this.shadow=this.host.attachShadow({mode:`open`}),document.body.appendChild(this.host),this.highlightBox=document.createElement(`div`),this.highlightBox.id=`khombisa-recorder-highlight`,this.highlightBox.style.cssText=`position:fixed;pointer-events:none;z-index:2147483646;border:2px solid #2563eb;background:rgba(37,99,235,0.12);border-radius:4px;transition:all 0.08s ease;display:none;`,document.body.appendChild(this.highlightBox),document.addEventListener(`mousemove`,this.handleMouseMove,!0),document.addEventListener(`click`,this.handleClick,!0),this.render())}stop(){document.removeEventListener(`mousemove`,this.handleMouseMove,!0),document.removeEventListener(`click`,this.handleClick,!0),this.host?.remove(),this.highlightBox?.remove(),this.host=null,this.shadow=null,this.highlightBox=null}isRecorderElement(e){return e instanceof Node?e===this.host||!!this.host?.contains(e):!1}handleMouseMove=e=>{if(!this.isPicking||!this.highlightBox)return;let t=e.target;if(!t||this.isRecorderElement(t)){this.highlightBox.style.display=`none`;return}let n=t.getBoundingClientRect();this.highlightBox.style.display=`block`,this.highlightBox.style.top=`${n.top}px`,this.highlightBox.style.left=`${n.left}px`,this.highlightBox.style.width=`${n.width}px`,this.highlightBox.style.height=`${n.height}px`};handleClick=e=>{if(!this.isPicking)return;let n=e.target;n&&!this.isRecorderElement(n)&&(e.preventDefault(),e.stopPropagation(),this.pendingSelector=t(n),this.isPicking=!1,this.highlightBox&&(this.highlightBox.style.display=`none`),this.render())};async publishGuide(e,t,n,r){(await fetch(`${this.config.apiBaseUrl}/api/guides`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({projectKey:this.config.projectKey,title:e,description:t,targetRoles:n||`all`,autoStartNewUsers:r,steps:this.steps})})).ok?(alert(`Guide "${e}" published with ${this.steps.length} steps!`),this.steps=[],this.pendingSelector=null,this.config.onSaved?.(),this.stop()):alert(`Failed to save guide. Check that your Dashboard server is running.`)}render(){this.shadow&&(this.shadow.innerHTML=`
      <style>
        * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
        .dock {
          width: 340px;
          background: #0f172a;
          color: #f8fafc;
          border-radius: 12px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.35);
          border: 1px solid #334155;
          overflow: hidden;
          font-size: 13px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 14px;
          background: #1e293b;
          border-bottom: 1px solid #334155;
        }
        .badge {
          background: #2563eb;
          color: white;
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 999px;
          font-weight: 600;
        }
        .body { padding: 14px; max-height: 70vh; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
        input, textarea {
          width: 100%;
          padding: 7px 9px;
          border-radius: 6px;
          border: 1px solid #475569;
          background: #1e293b;
          color: #f8fafc;
          font-size: 12px;
          outline: none;
        }
        input:focus, textarea:focus { border-color: #3b82f6; }
        .btn {
          padding: 7px 10px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }
        .btn-primary { background: #2563eb; color: white; }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-secondary { background: #334155; color: #e2e8f0; }
        .btn-success { background: #059669; color: white; width: 100%; padding: 9px; }
        .btn-danger { background: transparent; color: #f87171; padding: 2px 6px; }
        .row { display: flex; gap: 8px; align-items: center; }
        .selector-pill {
          font-family: monospace;
          font-size: 11px;
          background: #020617;
          color: #93c5fd;
          padding: 6px 8px;
          border-radius: 6px;
          word-break: break-all;
        }
        .step-item {
          background: #1e293b;
          padding: 8px 10px;
          border-radius: 6px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border: 1px solid #334155;
        }
        .hint { font-size: 11px; color: #94a3b8; margin: 0; }
      </style>

      <div class="dock">
        <div class="header">
          <div class="row">
            <strong>Khombisa Recorder</strong>
            <span class="badge">${this.isPicking?`PICKING`:`PAUSED`}</span>
          </div>
          <button class="btn btn-danger" id="close-btn">✕</button>
        </div>

        <div class="body">
          <div class="row">
            <button class="btn ${this.isPicking?`btn-primary`:`btn-secondary`}" id="toggle-pick" style="flex:1">
              ${this.isPicking?`🎯 Click Any Element on Page`:`Resume Element Picker`}
            </button>
          </div>

          ${this.pendingSelector?`
              <div style="background:#1e293b;padding:10px;border-radius:8px;border:1px solid #3b82f6;display:flex;flex-direction:column;gap:8px;">
                <div class="hint">Captured Selector:</div>
                <div class="selector-pill">${this.pendingSelector}</div>
                <input id="step-title" placeholder="Step Title (e.g. Create a Project)" />
                <textarea id="step-content" rows="2" placeholder="Instructions for the user..."></textarea>
                <div class="row">
                  <button class="btn btn-primary" id="add-step-btn" style="flex:1">Add Step</button>
                  <button class="btn btn-secondary" id="cancel-step-btn">Cancel</button>
                </div>
              </div>
            `:`<p class="hint">Hover over any button, menu, or input on the page and click it to add a walkthrough step.</p>`}

          <div>
            <div class="hint" style="margin-bottom:6px;font-weight:600;">Captured Steps (${this.steps.length})</div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${this.steps.map((e,t)=>`
                  <div class="step-item">
                    <div>
                      <div style="font-weight:600;">${t+1}. ${e.title}</div>
                      <div class="hint" style="font-family:monospace;">${e.selector}</div>
                    </div>
                    <button class="btn btn-danger" data-del="${t}">✕</button>
                  </div>
                `).join(``)}
            </div>
          </div>

          ${this.steps.length>0?`
              <div style="border-top:1px solid #334155;padding-top:10px;display:flex;flex-direction:column;gap:8px;">
                <input id="guide-title" placeholder="Guide Title (e.g. New User Tour)" />
                <input id="guide-desc" placeholder="Short description (optional)" />
                <input id="guide-roles" value="all" placeholder="Target roles (e.g. all or admin,sales)" />
                <label class="row" style="font-size:12px;color:#cbd5e1;">
                  <input type="checkbox" id="guide-autostart" style="width:auto;" />
                  Auto-start for new users
                </label>
                <button class="btn btn-success" id="publish-btn">Publish Guide to Dashboard</button>
              </div>
            `:``}
        </div>
      </div>
    `,this.shadow.getElementById(`close-btn`)?.addEventListener(`click`,()=>this.stop()),this.shadow.getElementById(`toggle-pick`)?.addEventListener(`click`,()=>{this.isPicking=!this.isPicking,!this.isPicking&&this.highlightBox&&(this.highlightBox.style.display=`none`),this.render()}),this.shadow.getElementById(`add-step-btn`)?.addEventListener(`click`,()=>{let e=this.shadow?.getElementById(`step-title`),t=this.shadow?.getElementById(`step-content`);e.value.trim()&&this.pendingSelector&&(this.steps.push({selector:this.pendingSelector,title:e.value.trim(),content:t.value.trim()||e.value.trim()}),this.pendingSelector=null,this.isPicking=!0,this.render())}),this.shadow.getElementById(`cancel-step-btn`)?.addEventListener(`click`,()=>{this.pendingSelector=null,this.isPicking=!0,this.render()}),this.shadow.querySelectorAll(`[data-del]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Number(e.getAttribute(`data-del`));this.steps.splice(t,1),this.render()})}),this.shadow.getElementById(`publish-btn`)?.addEventListener(`click`,()=>{let e=(this.shadow?.getElementById(`guide-title`))?.value.trim(),t=(this.shadow?.getElementById(`guide-desc`))?.value.trim(),n=(this.shadow?.getElementById(`guide-roles`))?.value.trim(),r=this.shadow?.getElementById(`guide-autostart`)?.checked;e?this.publishGuide(e,t,n,r):alert(`Please enter a Guide Title before publishing.`)}))}},r={en:{step:`Step`,of:`of`,next:`Next`,back:`Back`,complete:`Complete`,clickHint:`Click the highlighted item to continue`,typeHint:`Type in field to advance`,walkthroughComplete:`Walkthrough Complete`,wasHelpful:e=>`Was &ldquo;${e}&rdquo; helpful to you?`,helpful:`Helpful`,needsWork:`Needs Work`,feedbackReceived:`Feedback Received`,thankYou:`Thank you for your feedback.`,optionalComment:`Optional: what could be improved?`,submitFeedback:`Submit Feedback`,fabLabel:`Guides & Support`,close:`Close`,checklist:`Checklist`,guides:`Guides`,resources:`Resources`,onboardingProgress:`Onboarding Progress`,allComplete:`All onboarding steps completed.`,replay:`Replay`,start:`Start`,launch:`Launch`,searchGuides:`Search guides...`,searchResources:`Search resources...`,noGuides:`No matching guides found.`,noTasks:`No onboarding tasks configured.`,noResources:`No resources added yet.`,tip:`Tip`,gotIt:`Got it`,panelSubtitle:`In-App Guidance & Learning`},zu:{step:`Isinyathelo`,of:`kwesi-`,next:`Qhubeka`,back:`Emuva`,complete:`Qeda`,clickHint:`Chofoza lapha ukuze uqhubeke`,typeHint:`Bhala lapha ukuze uqhubeke`,walkthroughComplete:`Ukuhamba Kuqediwe`,wasHelpful:e=>`Ingabe &ldquo;${e}&rdquo; ikusizile?`,helpful:`Kusizile`,needsWork:`Kudinga Ukulungiswa`,feedbackReceived:`Siyabonga Ngombono`,thankYou:`Siyabonga kakhulu ngempendulo yakho.`,optionalComment:`Ngabe yini engathuthukiswa?`,submitFeedback:`Thumela Umbono`,fabLabel:`Khombisa (Usizo)`,close:`Vala`,checklist:`Uhlu Lwemisebenzi`,guides:`Izinkomba`,resources:`Izinsiza`,onboardingProgress:`Intuthuko Yokungena`,allComplete:`Zonke izinyathelo zokuqala seziphelile.`,replay:`Dlala Futhi`,start:`Qala`,launch:`Qala`,searchGuides:`Funa izinkomba...`,searchResources:`Funa izinsiza...`,noGuides:`Ayikho inkomba etholakele.`,noTasks:`Ayikho imisebenzi efakiwe.`,noResources:`Azikho izinsiza ezifakiwe.`,tip:`Ithiphu`,gotIt:`Ngiyezwa`,panelSubtitle:`Umhlahlandlela Nokufunda Kwangaphakathi`}},i=class{config=null;guides=[];resources=[];activeGuide=null;currentStepIndex=0;feedbackPrompt=null;guideStartTime=0;stepStartTime=0;activeTab=`checklist`;completedChecklistGuideIds=new Set;activeBeaconTooltip=null;dismissedBeaconIds=new Set;beaconCleanupFns=[];stepTriggerCleanup=null;host=null;shadow=null;spotlight=null;helpOpen=!1;searchQuery=``;scrollResizeHandler=null;async init(e){if(this.config=e,this.loadPersistedState(),new URLSearchParams(window.location.search).get(`khombisa_recorder`)===`true`)this.startRecorder();else if(this.mountUI(),this.attachGlobalListeners(),await this.trackEvent(`sdk_initialized`,{url:window.location.pathname}),await Promise.all([this.loadGuides(),this.loadResources()]),this.refreshBeacons(),e.user.isNewUser){let e=this.guides.find(e=>e.autoStartNewUsers&&e.steps.length>0);e&&!this.completedChecklistGuideIds.has(e.id)&&this.startGuide(e)}}startRecorder(){this.config?new n({projectKey:this.config.projectKey,apiBaseUrl:this.config.apiBaseUrl,onSaved:()=>{this.loadGuides(),this.refreshBeacons()}}).start():console.error(`[Khombisa] Call Khombisa.init() before startRecorder().`)}setLanguage(e){this.config&&(this.config.language=e,this.render())}getT(){return r[(this.config?.language||`zu`)===`en`?`en`:`zu`]}getStorageKey(e){let t=this.config?.user.id||`guest`;return`khombisa_${this.config?.projectKey||`default`}_${t}_${e}`}loadPersistedState(){try{let e=localStorage.getItem(this.getStorageKey(`completed_guides`));e&&(this.completedChecklistGuideIds=new Set(JSON.parse(e)));let t=localStorage.getItem(this.getStorageKey(`dismissed_beacons`));t&&(this.dismissedBeaconIds=new Set(JSON.parse(t)))}catch{}}persistState(){try{localStorage.setItem(this.getStorageKey(`completed_guides`),JSON.stringify(Array.from(this.completedChecklistGuideIds))),localStorage.setItem(this.getStorageKey(`dismissed_beacons`),JSON.stringify(Array.from(this.dismissedBeaconIds)))}catch{}}async loadGuides(){if(this.config)try{let e=window.location.pathname,t=`${this.config.apiBaseUrl}/api/guides?projectKey=${encodeURIComponent(this.config.projectKey)}&role=${encodeURIComponent(this.config.user.role)}&urlPath=${encodeURIComponent(e)}`,n=await fetch(t);if(!n.ok)return;let r=await n.json();this.guides=r.guides||[],this.render(),this.refreshBeacons()}catch(e){console.error(`[Khombisa] Failed to load guides:`,e)}}async loadResources(){if(this.config)try{let e=`${this.config.apiBaseUrl}/api/resources?projectKey=${encodeURIComponent(this.config.projectKey)}`,t=await fetch(e);if(!t.ok)return;let n=await t.json();this.resources=n.resources||[],this.render()}catch(e){console.error(`[Khombisa] Failed to load resources:`,e)}}async trackEvent(e,t={},n){if(this.config)try{await fetch(`${this.config.apiBaseUrl}/api/events`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({projectKey:this.config.projectKey,externalUserId:this.config.user.id,userRole:this.config.user.role,eventName:e,guideId:n??null,metadata:JSON.stringify(t)})})}catch{}}mountUI(){this.host||(this.host=document.createElement(`div`),this.host.id=`khombisa-sdk-root`,this.host.style.cssText=`position:fixed;z-index:2147483647;top:0;left:0;`,this.shadow=this.host.attachShadow({mode:`open`}),document.body.appendChild(this.host),this.spotlight=document.createElement(`div`),this.spotlight.id=`khombisa-spotlight`,this.spotlight.style.cssText=`position:fixed;pointer-events:none;z-index:2147483645;border:3px solid #FC563C;border-radius:10px;box-shadow:0 0 0 9999px rgba(23,42,57,0.65), 0 0 25px rgba(252,86,60,0.4);transition:all 0.28s cubic-bezier(0.16, 1, 0.3, 1);display:none;`,document.body.appendChild(this.spotlight),this.render())}attachGlobalListeners(){let e=!1;this.scrollResizeHandler=()=>{e||=(requestAnimationFrame(()=>{if(this.activeGuide){let e=this.activeGuide.steps[this.currentStepIndex];e&&(this.positionSpotlight(e.selector),this.renderTooltipPosition())}this.repositionBeacons(),e=!1}),!0)},window.addEventListener(`scroll`,this.scrollResizeHandler,{passive:!0,capture:!0}),window.addEventListener(`resize`,this.scrollResizeHandler,{passive:!0}),window.addEventListener(`popstate`,()=>{this.loadGuides()}),window.addEventListener(`keydown`,e=>{e.key===`Escape`?this.feedbackPrompt?(this.feedbackPrompt=null,this.render()):this.activeBeaconTooltip?(this.activeBeaconTooltip=null,this.render()):this.activeGuide?this.finishGuide(!1):this.helpOpen&&(this.helpOpen=!1,this.render()):this.activeGuide&&(e.key===`ArrowRight`?this.advanceStep():e.key===`ArrowLeft`&&this.currentStepIndex>0&&(this.currentStepIndex--,this.stepStartTime=Date.now(),this.bindStepTriggers(),this.render()))})}startGuide(e){this.activeGuide=e,this.currentStepIndex=0,this.helpOpen=!1,this.activeBeaconTooltip=null,this.feedbackPrompt=null,this.guideStartTime=Date.now(),this.stepStartTime=Date.now(),this.trackEvent(`guide_started`,{title:e.title},e.id),this.trackEvent(`step_reached`,{stepIndex:0,stepTitle:e.steps[0]?.title||`Step 1`},e.id),this.bindStepTriggers(),this.render()}advanceStep(){if(!this.activeGuide)return;let e=Math.round(Date.now()-this.stepStartTime);if(this.trackEvent(`step_completed`,{stepIndex:this.currentStepIndex,durationMs:e},this.activeGuide.id),this.currentStepIndex===this.activeGuide.steps.length-1)this.finishGuide(!0);else{this.currentStepIndex++,this.stepStartTime=Date.now();let e=this.activeGuide.steps[this.currentStepIndex];this.trackEvent(`step_reached`,{stepIndex:this.currentStepIndex,stepTitle:e?.title||`Step ${this.currentStepIndex+1}`},this.activeGuide.id),this.bindStepTriggers(),this.render()}}bindStepTriggers(){if(this.stepTriggerCleanup&&=(this.stepTriggerCleanup(),null),!this.activeGuide)return;let e=this.activeGuide.steps[this.currentStepIndex];if(!e)return;let t=document.querySelector(e.selector);if(t){if(e.advanceOn===`click`){let n=()=>{this.trackEvent(`step_action_triggered`,{selector:e.selector,type:`click`},this.activeGuide?.id),this.advanceStep()};t.addEventListener(`click`,n,{once:!0}),this.stepTriggerCleanup=()=>t.removeEventListener(`click`,n)}else if(e.advanceOn===`input`){let n=t=>{let n=t.target?.value;n&&n.trim().length>0&&(this.trackEvent(`step_action_triggered`,{selector:e.selector,type:`input`},this.activeGuide?.id),this.advanceStep())};t.addEventListener(`change`,n,{once:!0}),this.stepTriggerCleanup=()=>t.removeEventListener(`change`,n)}}}finishGuide(e){if(!this.activeGuide)return;let t=this.activeGuide.id,n=this.activeGuide.title,r=Math.round(Date.now()-this.guideStartTime),i=Math.round(Date.now()-this.stepStartTime);e&&(this.completedChecklistGuideIds.add(t),this.persistState(),this.feedbackPrompt={guideId:t,guideTitle:n}),this.stepTriggerCleanup&&=(this.stepTriggerCleanup(),null),this.trackEvent(e?`guide_completed`:`guide_dismissed`,{title:n,stepIndex:this.currentStepIndex,totalDurationMs:r,stepDurationMs:i},t),this.activeGuide=null,this.currentStepIndex=0,this.spotlight&&(this.spotlight.style.display=`none`),this.render()}async submitFeedback(e,t=``){if(!this.feedbackPrompt||!this.config)return;let n=this.feedbackPrompt.guideId;try{await fetch(`${this.config.apiBaseUrl}/api/feedback`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({projectKey:this.config.projectKey,guideId:n,externalUserId:this.config.user.id,userRole:this.config.user.role,rating:e,comment:t})})}catch{}this.feedbackPrompt.submitted=!0,this.render(),setTimeout(()=>{this.feedbackPrompt=null,this.render()},1800)}calculateFloatingPosition(e,t=330,n=180,r=`bottom`){let i=window.innerWidth,a=window.innerHeight,o=r,s=a-e.bottom,c=e.top;r===`bottom`&&s<n+12&&c>n+12?o=`top`:r===`top`&&c<n+12&&s>n+12&&(o=`bottom`);let l=0,u=0,d=24;o===`bottom`?(l=e.bottom+12,u=e.left+e.width/2-t/2):o===`top`?(l=e.top-n-12,u=e.left+e.width/2-t/2):o===`right`?(l=e.top+e.height/2-n/2,u=e.right+12):o===`left`&&(l=e.top+e.height/2-n/2,u=e.left-t-12);let f=i-t-16,p=Math.max(16,Math.min(u,f)),m=e.left+e.width/2;return d=Math.max(16,Math.min(m-p,t-24)),{top:Math.max(16,Math.min(l,a-n-16)),left:p,placement:o,arrowOffset:d}}positionSpotlight(e){let t=document.querySelector(e);if(!t||!this.spotlight)return this.spotlight&&(this.spotlight.style.display=`none`),null;let n=t.getBoundingClientRect();return this.spotlight.style.display=`block`,this.spotlight.style.top=`${n.top-6}px`,this.spotlight.style.left=`${n.left-6}px`,this.spotlight.style.width=`${n.width+12}px`,this.spotlight.style.height=`${n.height+12}px`,n}renderTooltipPosition(){if(!this.activeGuide||!this.shadow)return;let e=this.activeGuide.steps[this.currentStepIndex];if(!e)return;let t=document.querySelector(e.selector),n=this.shadow.querySelector(`.kh-tooltip`),r=this.shadow.querySelector(`.kh-arrow`);if(n){if(t){let e=t.getBoundingClientRect(),i=this.calculateFloatingPosition(e,330,200,`bottom`);n.style.top=`${i.top}px`,n.style.left=`${i.left}px`,n.dataset.placement=i.placement,r&&(r.style.left=`${i.arrowOffset}px`)}else n.style.top=`80px`,n.style.left=`calc(50% - 165px)`}}refreshBeacons(){this.beaconCleanupFns.forEach(e=>e()),this.beaconCleanupFns=[],document.querySelectorAll(`.khombisa-beacon-wrapper`).forEach(e=>e.remove());let e=[];document.querySelectorAll(`[data-khombisa-beacon]`).forEach((t,n)=>{let r=t.getAttribute(`data-khombisa-beacon`)||``,i=t.getAttribute(`data-khombisa-title`)||`Contextual Tip`,a=t.getAttribute(`id`)||`dom_beacon_${n}`;e.push({selector:`[data-khombisa-beacon]:nth-of-type(${n+1})`,title:i,content:r,id:a})}),this.config?.beacons&&this.config.beacons.forEach((t,n)=>{e.push({selector:t.selector,title:t.title||`Pro Tip`,content:t.content,id:t.id||`cfg_beacon_${n}`})}),e.forEach(e=>{if(this.dismissedBeaconIds.has(e.id))return;let t=document.querySelector(e.selector);if(!t)return;let n=document.createElement(`div`);n.className=`khombisa-beacon-wrapper`,n.setAttribute(`data-beacon-id`,e.id),n.innerHTML=`
        <div class="kh-beacon-dot">
          <span class="kh-beacon-ping"></span>
          <span class="kh-beacon-core"></span>
        </div>
      `,n.style.cssText=`
        position: absolute;
        z-index: 2147483640;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s;
      `;let r=t=>{t.stopPropagation();let r=n.getBoundingClientRect();this.activeBeaconTooltip={id:e.id,title:e.title,content:e.content,rect:r},this.render()};n.addEventListener(`click`,r),this.beaconCleanupFns.push(()=>n.removeEventListener(`click`,r)),document.body.appendChild(n),this.positionBeaconElement(n,t)})}positionBeaconElement(e,t){let n=t.getBoundingClientRect();e.style.top=`${n.top+window.scrollY-8}px`,e.style.left=`${n.right+window.scrollX-12}px`}repositionBeacons(){document.querySelectorAll(`.khombisa-beacon-wrapper`).forEach(e=>{let t=e.getAttribute(`data-beacon-id`);if(!t)return;let n=document.querySelector(`[id="${t}"]`)||document.querySelector(`[data-khombisa-beacon]`);n&&this.positionBeaconElement(e,n)})}render(){if(!this.shadow)return;let e=this.getT(),t=``;if(this.activeGuide){let n=this.activeGuide.steps[this.currentStepIndex],r=this.currentStepIndex===this.activeGuide.steps.length-1,i=n?.advanceOn===`click`||n?.advanceOn===`input`;t=`
        <div class="kh-tooltip" id="kh-step-tooltip" data-placement="bottom">
          <div class="kh-arrow"></div>
          <div class="kh-tooltip-header">
            <span class="kh-step-count">${e.step} ${this.currentStepIndex+1} ${e.of} ${this.activeGuide.steps.length}</span>
            <button class="kh-icon-btn" id="kh-dismiss" title="Exit Tour">x</button>
          </div>
          <div class="kh-tooltip-title">${n?n.title:``}</div>
          <p class="kh-tooltip-body">${n?n.content:``}</p>
          
          ${i?`<div class="kh-action-hint"><span>${n?.advanceOn===`click`?e.clickHint:e.typeHint}</span></div>`:``}

          <div class="kh-tooltip-actions">
            ${this.currentStepIndex>0?`<button class="kh-btn-sec" id="kh-prev">${e.back}</button>`:`<span></span>`}
            <button class="kh-btn-pri" id="kh-next">${r?e.complete:e.next}</button>
          </div>
        </div>
      `}let n=``;this.feedbackPrompt&&(n=`
        <div class="kh-feedback-overlay">
          <div class="kh-feedback-card">
            ${this.feedbackPrompt.submitted?`
                <div style="text-align:center;padding:12px 0;">
                  <div style="font-weight:700;font-size:15px;color:#172A39;">${e.feedbackReceived}</div>
                  <p style="font-size:12px;color:#6E7575;margin-top:4px;">${e.thankYou}</p>
                </div>
              `:`
                <div class="kh-feedback-header">
                  <div style="font-weight:700;font-size:14px;color:#172A39;">${e.walkthroughComplete}</div>
                  <button class="kh-icon-btn" id="kh-close-feedback">x</button>
                </div>
                <p style="font-size:13px;color:#6E7575;margin:6px 0 14px 0;">
                  ${e.wasHelpful(this.feedbackPrompt.guideTitle)}
                </p>

                <div style="display:flex;gap:10px;margin-bottom:12px;">
                  <button class="kh-sentiment-btn" id="kh-rate-pos">
                    <span>${e.helpful}</span>
                  </button>
                  <button class="kh-sentiment-btn" id="kh-rate-neg">
                    <span>${e.needsWork}</span>
                  </button>
                </div>

                <div id="kh-feedback-extra" style="display:none;margin-top:10px;">
                  <input
                    type="text"
                    id="kh-feedback-comment"
                    placeholder="${e.optionalComment}"
                    class="kh-search"
                    style="margin-bottom:10px;"
                  />
                  <button class="kh-btn-pri" id="kh-submit-feedback-btn" style="width:100%;">
                    ${e.submitFeedback}
                  </button>
                </div>
              `}
          </div>
        </div>
      `);let r=``;if(this.activeBeaconTooltip){let t=this.calculateFloatingPosition(this.activeBeaconTooltip.rect,290,140,`bottom`);r=`
        <div class="kh-beacon-popover" style="top:${t.top}px;left:${t.left}px;">
          <div class="kh-beacon-popover-header">
            <span class="kh-beacon-badge">${e.tip}</span>
            <span class="kh-beacon-title">${this.activeBeaconTooltip.title}</span>
            <button class="kh-icon-btn" id="kh-beacon-dismiss">x</button>
          </div>
          <p class="kh-beacon-body">${this.activeBeaconTooltip.content}</p>
          <div class="kh-beacon-footer">
            <button class="kh-btn-pri-sm" id="kh-beacon-ack">${e.gotIt}</button>
          </div>
        </div>
      `}let i=this.guides.filter(e=>e.autoStartNewUsers||e.steps.length>0),a=i.filter(e=>this.completedChecklistGuideIds.has(e.id)).length,o=i.length>0?Math.round(a/i.length*100):0,s=this.searchQuery.toLowerCase().trim(),c=this.guides.filter(e=>e.title.toLowerCase().includes(s)||(e.description||``).toLowerCase().includes(s)),l=this.resources.filter(e=>e.title.toLowerCase().includes(s)||(e.description||``).toLowerCase().includes(s)||e.category.toLowerCase().includes(s));this.shadow.innerHTML=`
      <style>
        * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        
        /* Floating Action Button (Anti-Gravity Floating + Brand Colors) */
        @keyframes kh-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .kh-fab {
          position: fixed; bottom: 20px; right: 20px;
          background: #172A39; color: #E9E4E0; border: 1.5px solid rgba(233, 228, 224, 0.2);
          border-radius: 9999px; padding: 12px 22px; font-weight: 700; font-size: 13px; cursor: pointer;
          box-shadow: 0 12px 28px -6px rgba(23, 42, 57, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.08);
          display: flex; align-items: center; gap: 8px; transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          z-index: 2147483647; animation: kh-float 3.5s ease-in-out infinite;
        }
        .kh-fab:hover {
          background: #20384C; transform: translateY(-3px) scale(1.02);
          box-shadow: 0 16px 36px -6px rgba(23, 42, 57, 0.55), 0 0 16px rgba(252, 86, 60, 0.35);
        }
        .kh-fab-badge {
          background: #FC563C; color: #fff; font-size: 10px; font-weight: 800;
          padding: 2px 7px; border-radius: 999px; margin-left: 2px;
          box-shadow: 0 2px 8px rgba(252, 86, 60, 0.4);
        }

        /* Launcher Dock / Panel */
        @keyframes kh-spring-panel {
          0% { opacity: 0; transform: translateY(20px) scale(0.95); }
          60% { opacity: 1; transform: translateY(-4px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .kh-panel {
          position: fixed; bottom: 76px; right: 20px; width: 360px;
          background: #FFFFFF; color: #172A39; border-radius: 16px;
          box-shadow: 0 24px 50px -10px rgba(23, 42, 57, 0.35), 0 0 0 1px rgba(110, 117, 117, 0.2);
          overflow: hidden; z-index: 2147483647; animation: kh-spring-panel 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .kh-panel-header {
          background: #172A39; color: #E9E4E0; padding: 16px 18px;
          display: flex; justify-content: space-between; align-items: center;
          border-bottom: 2px solid #FC563C;
        }
        .kh-panel-title { font-weight: 800; font-size: 14px; letter-spacing: -0.01em; color: #E9E4E0; }
        .kh-panel-subtitle { font-size: 11px; color: #A8B4BA; margin-top: 1px; }

        /* Tabs */
        .kh-tabs {
          display: flex; border-bottom: 1.5px solid #E9E4E0; background: #FAF9F8;
        }
        .kh-tab {
          flex: 1; text-align: center; padding: 11px 4px; font-size: 11px; font-weight: 700;
          color: #3E4D59; background: transparent; border: none; cursor: pointer;
          border-bottom: 2px solid transparent; transition: all 0.18s ease;
        }
        .kh-tab.active {
          color: #FC563C; border-bottom-color: #FC563C; background: #FFFFFF;
        }

        .kh-panel-body { padding: 16px; max-height: 380px; overflow-y: auto; background: #FFFFFF; }

        /* Checklist UI */
        .kh-progress-box {
          background: #FAF9F8; padding: 12px; border-radius: 12px; margin-bottom: 14px;
          border: 1px solid rgba(110, 117, 117, 0.2);
        }
        .kh-progress-header {
          display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #172A39; margin-bottom: 6px;
        }
        .kh-progress-bar-bg {
          width: 100%; height: 7px; background: #E9E4E0; border-radius: 999px; overflow: hidden;
        }
        .kh-progress-bar-fill {
          height: 100%; background: #FC563C; border-radius: 999px; transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .kh-complete-banner {
          background: rgba(4, 120, 87, 0.08); border: 1.5px solid #047857; color: #047857;
          padding: 9px 12px; border-radius: 10px; font-size: 11px; font-weight: 700;
          margin-bottom: 12px; text-align: center;
        }

        .kh-checklist-item {
          display: flex; align-items: center; justify-content: space-between;
          padding: 11px 12px; border: 1px solid rgba(110, 117, 117, 0.2); border-radius: 10px; margin-bottom: 8px;
          background: #FFFFFF; transition: all 0.15s ease;
        }
        .kh-checklist-item:hover { border-color: #FC563C; transform: translateX(2px); }
        .kh-checklist-left { display: flex; align-items: center; gap: 10px; flex: 1; }
        .kh-check-btn {
          width: 19px; height: 19px; border-radius: 5px; border: 1.5px solid #6E7575;
          display: flex; align-items: center; justify-content: center; font-size: 11px;
          cursor: pointer; background: #FFFFFF; transition: all 0.15s ease;
        }
        .kh-check-btn.checked { background: #047857; border-color: #047857; color: #FFFFFF; font-weight: 900; }
        .kh-task-title { font-size: 12px; font-weight: 700; color: #172A39; }
        .kh-task-title.done { text-decoration: line-through; color: #8C9696; }
        .kh-task-meta { font-size: 10px; color: #3E4D59; font-weight: 600; }

        /* Guide list UI */
        .kh-search {
          width: 100%; padding: 9px 12px; border: 1px solid rgba(110, 117, 117, 0.3); border-radius: 9px;
          font-size: 12px; margin-bottom: 12px; outline: none; background: #FAF9F8; transition: border-color 0.15s;
          color: #172A39;
        }
        .kh-search:focus { border-color: #FC563C; background: #FFFFFF; }
        .kh-guide-card {
          padding: 11px 13px; border: 1px solid rgba(110, 117, 117, 0.2); border-radius: 10px; margin-bottom: 8px;
          cursor: pointer; transition: all 0.18s; display: flex; justify-content: space-between; align-items: center;
          background: #FFFFFF;
        }
        .kh-guide-card:hover { border-color: #FC563C; transform: translateX(2px); background: #FAF9F8; }
        .kh-guide-name { font-weight: 700; font-size: 12px; color: #172A39; }
        .kh-guide-desc { font-size: 11px; color: #3E4D59; margin-top: 2px; }

        /* Resources UI */
        .kh-resource-card {
          padding: 11px 13px; border: 1px solid rgba(110, 117, 117, 0.2); border-radius: 10px; margin-bottom: 8px;
          text-decoration: none; display: block; color: inherit; transition: all 0.18s; background: #FFFFFF;
        }
        .kh-resource-card:hover { border-color: #FC563C; transform: translateX(2px); background: #FAF9F8; }
        .kh-res-badge {
          display: inline-block; font-size: 9px; font-weight: 800; text-transform: uppercase;
          padding: 2px 7px; border-radius: 4px; margin-bottom: 4px;
        }
        .kh-res-doc { background: rgba(23, 42, 57, 0.08); color: #172A39; }
        .kh-res-video { background: rgba(252, 86, 60, 0.12); color: #FC563C; }
        .kh-res-support { background: rgba(110, 117, 117, 0.15); color: #172A39; }

        /* Smart Floating Tooltip (Figma Spring Motion + Brand Colors) */
        @keyframes kh-tooltip-spring {
          0% { opacity: 0; transform: scale(0.92) translateY(12px); filter: blur(4px); }
          60% { opacity: 1; transform: scale(1.02) translateY(-2px); filter: blur(0); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .kh-tooltip {
          position: fixed; width: 330px; background: #172A39; color: #E9E4E0;
          border-radius: 14px; padding: 18px; box-shadow: 0 24px 50px -10px rgba(23, 42, 57, 0.5), 0 0 0 1px rgba(233, 228, 224, 0.12);
          z-index: 2147483647; animation: kh-tooltip-spring 0.38s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .kh-arrow {
          position: absolute; width: 12px; height: 12px; background: #172A39;
          transform: rotate(45deg); box-shadow: -1px -1px 2px rgba(0,0,0,0.15);
        }
        .kh-tooltip[data-placement="bottom"] .kh-arrow { top: -6px; }
        .kh-tooltip[data-placement="top"] .kh-arrow { bottom: -6px; box-shadow: 1px 1px 2px rgba(0,0,0,0.15); }

        .kh-tooltip-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .kh-step-count { font-size: 10px; font-weight: 800; color: #FC563C; letter-spacing: 0.08em; text-transform: uppercase; }
        .kh-tooltip-title { font-weight: 800; font-size: 15px; margin-bottom: 6px; color: #E9E4E0; }
        .kh-tooltip-body { font-size: 12.5px; color: #A8B4BA; margin: 0 0 14px 0; line-height: 1.55; }
        .kh-action-hint {
          background: rgba(252, 86, 60, 0.14); border-left: 3px solid #FC563C; padding: 7px 11px;
          border-radius: 0 8px 8px 0; font-size: 11px; color: #FC563C; margin-bottom: 14px; font-weight: 700;
        }
        .kh-tooltip-actions { display: flex; justify-content: space-between; align-items: center; }

        /* Feedback CSAT Modal (Gravity Spring Drop) */
        .kh-feedback-overlay {
          position: fixed; inset: 0; background: rgba(23, 42, 57, 0.65);
          backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center;
          z-index: 2147483647; animation: kh-fade 0.2s ease;
        }
        @keyframes kh-fade { from { opacity: 0; } to { opacity: 1; } }
        .kh-feedback-card {
          width: 360px; background: #FFFFFF; border-radius: 16px; padding: 22px;
          box-shadow: 0 30px 60px -12px rgba(23, 42, 57, 0.5);
          animation: kh-tooltip-spring 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .kh-feedback-header { display: flex; justify-content: space-between; align-items: center; }
        .kh-sentiment-btn {
          flex: 1; padding: 12px 10px; border-radius: 12px; border: 1.5px solid rgba(110, 117, 117, 0.25);
          background: #FAF9F8; cursor: pointer; display: flex; flex-direction: column;
          align-items: center; gap: 4px; font-size: 12px; font-weight: 700; color: #172A39;
          transition: all 0.18s ease;
        }
        .kh-sentiment-btn:hover { border-color: #FC563C; background: rgba(252, 86, 60, 0.08); color: #FC563C; transform: translateY(-2px); }

        /* Beacon Popover */
        .kh-beacon-popover {
          position: fixed; width: 290px; background: #172A39; color: #E9E4E0; border-radius: 12px; padding: 16px;
          box-shadow: 0 20px 40px rgba(23, 42, 57, 0.4), 0 0 0 1px rgba(252, 86, 60, 0.3);
          z-index: 2147483647; animation: kh-tooltip-spring 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .kh-beacon-popover-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
        .kh-beacon-badge { background: #FC563C; color: #FFFFFF; font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 4px; }
        .kh-beacon-title { font-size: 12px; font-weight: 800; color: #E9E4E0; flex: 1; }
        .kh-beacon-body { font-size: 12px; color: #A8B4BA; margin: 0 0 12px 0; line-height: 1.45; }
        .kh-beacon-footer { display: flex; justify-content: flex-end; }

        /* Shared Buttons */
        .kh-btn-pri {
          background: #FC563C; color: #FFFFFF; border: none; padding: 8px 16px; border-radius: 8px;
          font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.18s;
          box-shadow: 0 4px 12px rgba(252, 86, 60, 0.35);
        }
        .kh-btn-pri:hover { background: #E0462D; transform: translateY(-1px); }
        .kh-btn-pri-sm {
          background: #FC563C; color: #FFFFFF; border: none; padding: 6px 13px; border-radius: 7px;
          font-size: 11px; font-weight: 800; cursor: pointer; transition: all 0.15s;
        }
        .kh-btn-pri-sm:hover { background: #E0462D; }
        .kh-btn-sec {
          background: rgba(233, 228, 224, 0.15); color: #E9E4E0; border: 1px solid rgba(233, 228, 224, 0.25);
          padding: 8px 14px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer;
        }
        .kh-btn-sec:hover { background: rgba(233, 228, 224, 0.25); }
        .kh-icon-btn { background: transparent; border: none; color: #6E7575; cursor: pointer; font-size: 14px; padding: 2px 4px; border-radius: 4px; }
        .kh-icon-btn:hover { color: #FC563C; }
      </style>

      ${t}
      ${r}
      ${n}

      ${this.helpOpen?`
          <div class="kh-panel">
            <div class="kh-panel-header">
              <div>
                <div class="kh-panel-title">Project Khombisa</div>
                <div class="kh-panel-subtitle">${e.panelSubtitle}</div>
              </div>
              <button class="kh-icon-btn" id="kh-close-panel" style="color:#94a3b8;">x</button>
            </div>

            <div class="kh-tabs">
              <button class="kh-tab ${this.activeTab===`checklist`?`active`:``}" id="kh-tab-checklist">
                ${e.checklist} (${a}/${i.length})
              </button>
              <button class="kh-tab ${this.activeTab===`guides`?`active`:``}" id="kh-tab-guides">
                ${e.guides} (${this.guides.length})
              </button>
              <button class="kh-tab ${this.activeTab===`resources`?`active`:``}" id="kh-tab-resources">
                ${e.resources} (${this.resources.length})
              </button>
            </div>

            <div class="kh-panel-body">
              ${this.activeTab===`checklist`?`
                  <div class="kh-progress-box">
                    <div class="kh-progress-header">
                      <span>${e.onboardingProgress}</span>
                      <span>${o}%</span>
                    </div>
                    <div class="kh-progress-bar-bg">
                      <div class="kh-progress-bar-fill" style="width: ${o}%;"></div>
                    </div>
                  </div>

                  ${o===100?`<div class="kh-complete-banner">${e.allComplete}</div>`:``}

                  ${i.length>0?i.map(t=>{let n=this.completedChecklistGuideIds.has(t.id);return`
                        <div class="kh-checklist-item">
                          <div class="kh-checklist-left">
                            <div class="kh-check-btn ${n?`checked`:``}" data-toggle-guide="${t.id}">
                              ${n?`✓`:``}
                            </div>
                            <div>
                              <div class="kh-task-title ${n?`done`:``}">${t.title}</div>
                              <div class="kh-task-meta">${t.steps.length} steps</div>
                            </div>
                          </div>
                          <button class="kh-btn-pri-sm" data-start-guide="${t.id}">
                            ${n?e.replay:e.start}
                          </button>
                        </div>
                      `}).join(``):`<p style="font-size:12px;color:#64748b;text-align:center;">${e.noTasks}</p>`}
                `:this.activeTab===`guides`?`
                  <input class="kh-search" id="kh-search" placeholder="${e.searchGuides}" value="${this.searchQuery}" />
                  ${c.length>0?c.map(t=>`
                        <div class="kh-guide-card" data-start-guide="${t.id}">
                          <div>
                            <div class="kh-guide-name">${t.title}</div>
                            <div class="kh-guide-desc">${t.description||`${t.steps.length} steps`}</div>
                          </div>
                          <span style="font-size:11px;color:#FC563C;font-weight:600;">${e.launch}</span>
                        </div>
                      `).join(``):`<p style="font-size:12px;color:#64748b;text-align:center;">${e.noGuides}</p>`}
                `:`
                  <input class="kh-search" id="kh-search-res" placeholder="${e.searchResources}" value="${this.searchQuery}" />
                  ${l.length>0?l.map(e=>`
                        <a href="${e.url}" target="_blank" rel="noopener noreferrer" class="kh-resource-card" data-resource-id="${e.id}">
                          <span class="kh-res-badge ${e.category===`video`?`kh-res-video`:e.category===`support`?`kh-res-support`:`kh-res-doc`}">
                            ${e.category}
                          </span>
                          <div style="font-weight:600;font-size:12px;color:#172A39;">${e.title}</div>
                          <div style="font-size:11px;color:#64748b;margin-top:2px;">${e.description||e.url}</div>
                        </a>
                      `).join(``):`<p style="font-size:12px;color:#64748b;text-align:center;">${e.noResources}</p>`}
                `}
            </div>
          </div>
        `:``}

      <button class="kh-fab" id="kh-fab">
        <span>${this.helpOpen?e.close:e.fabLabel}</span>
        ${!this.helpOpen&&i.length>a?`<span class="kh-fab-badge">${i.length-a}</span>`:``}
      </button>
    `,this.renderTooltipPosition(),this.wireShadowEvents()}wireShadowEvents(){if(!this.shadow)return;this.shadow.getElementById(`kh-fab`)?.addEventListener(`click`,()=>{this.helpOpen=!this.helpOpen,this.render()}),this.shadow.getElementById(`kh-close-panel`)?.addEventListener(`click`,()=>{this.helpOpen=!1,this.render()}),this.shadow.getElementById(`kh-tab-checklist`)?.addEventListener(`click`,()=>{this.activeTab=`checklist`,this.render()}),this.shadow.getElementById(`kh-tab-guides`)?.addEventListener(`click`,()=>{this.activeTab=`guides`,this.render()}),this.shadow.getElementById(`kh-tab-resources`)?.addEventListener(`click`,()=>{this.activeTab=`resources`,this.render()}),this.shadow.querySelectorAll(`[data-toggle-guide]`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.getAttribute(`data-toggle-guide`);n&&(this.completedChecklistGuideIds.has(n)?this.completedChecklistGuideIds.delete(n):this.completedChecklistGuideIds.add(n),this.persistState(),this.render())})}),this.shadow.querySelectorAll(`[data-start-guide]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-start-guide`),n=this.guides.find(e=>e.id===t);n&&this.startGuide(n)})}),this.shadow.querySelectorAll(`[data-resource-id]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-resource-id`),n=this.resources.find(e=>e.id===t);n&&this.trackEvent(`resource_clicked`,{title:n.title,url:n.url,category:n.category})})});let e=e=>{e.focus(),e.setSelectionRange(this.searchQuery.length,this.searchQuery.length),e.addEventListener(`input`,e=>{this.searchQuery=e.target.value;let t=this.searchQuery.trim().toLowerCase(),n=this.guides.filter(e=>e.title.toLowerCase().includes(t)||(e.description||``).toLowerCase().includes(t)),r=this.resources.filter(e=>e.title.toLowerCase().includes(t)||(e.description||``).toLowerCase().includes(t));t.length>2&&n.length===0&&r.length===0&&this.trackEvent(`help_search_no_results`,{query:this.searchQuery.trim()}),this.render()})},t=this.shadow.getElementById(`kh-search`);t&&e(t);let n=this.shadow.getElementById(`kh-search-res`);n&&e(n),this.shadow.getElementById(`kh-dismiss`)?.addEventListener(`click`,()=>this.finishGuide(!1)),this.shadow.getElementById(`kh-prev`)?.addEventListener(`click`,()=>{this.currentStepIndex>0&&(this.currentStepIndex--,this.stepStartTime=Date.now(),this.bindStepTriggers(),this.render())}),this.shadow.getElementById(`kh-next`)?.addEventListener(`click`,()=>this.advanceStep()),this.shadow.getElementById(`kh-close-feedback`)?.addEventListener(`click`,()=>{this.feedbackPrompt=null,this.render()});let r=`positive`;this.shadow.getElementById(`kh-rate-pos`)?.addEventListener(`click`,()=>{r=`positive`;let e=this.shadow?.getElementById(`kh-feedback-extra`);e&&(e.style.display=`block`),this.submitFeedback(`positive`)}),this.shadow.getElementById(`kh-rate-neg`)?.addEventListener(`click`,()=>{r=`negative`;let e=this.shadow?.getElementById(`kh-feedback-extra`);if(e){e.style.display=`block`;let t=this.shadow?.getElementById(`kh-feedback-comment`);t&&t.focus()}}),this.shadow.getElementById(`kh-submit-feedback-btn`)?.addEventListener(`click`,()=>{let e=this.shadow?.getElementById(`kh-feedback-comment`);this.submitFeedback(r,e?.value||``)});let i=()=>{this.activeBeaconTooltip&&(this.dismissedBeaconIds.add(this.activeBeaconTooltip.id),this.persistState(),this.activeBeaconTooltip=null,this.refreshBeacons(),this.render())};this.shadow.getElementById(`kh-beacon-dismiss`)?.addEventListener(`click`,i),this.shadow.getElementById(`kh-beacon-ack`)?.addEventListener(`click`,i)}},a=document.createElement(`style`);a.innerHTML=`
  @keyframes kh-beacon-ping {
    0% { transform: scale(0.95); opacity: 0.8; }
    70% { transform: scale(2.2); opacity: 0; }
    100% { transform: scale(2.2); opacity: 0; }
  }
  .khombisa-beacon-wrapper .kh-beacon-dot {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .khombisa-beacon-wrapper .kh-beacon-ping {
    position: absolute;
    width: 22px;
    height: 22px;
    border-radius: 9999px;
    background-color: #FC563C;
    animation: kh-beacon-ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite;
  }
  .khombisa-beacon-wrapper .kh-beacon-core {
    position: relative;
    width: 22px;
    height: 22px;
    border-radius: 9999px;
    background: #FC563C;
    border: 2px solid #FFFFFF;
    color: #fff;
    font-size: 11px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 14px rgba(252, 86, 60, 0.45);
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .khombisa-beacon-wrapper:hover .kh-beacon-core {
    transform: scale(1.15);
  }
`,document.head.appendChild(a);var o=new i;window.Khombisa=o,window.dispatchEvent(new Event(`khombisa:ready`)),e.KhombisaSDK=i});
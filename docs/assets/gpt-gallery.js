/* One player per gallery, with named task clips and environment fallback labels. */
(()=>{
 const galleries=[];
 const label=(el,zh,en)=>{el.dataset.gptZh=zh;el.dataset.gptEn=en;return el};
 const create=(tag,cls)=>{const el=document.createElement(tag);el.className=cls;return el};
 const language=()=>document.documentElement.lang.startsWith('en')?'en':'zh';
 document.querySelectorAll('.gpt-gallery').forEach((root,index)=>{
  const figure=create('figure','gpt-film'),video=create('video','gpt-video'),caption=create('figcaption','gpt-caption');
  const launch=create('button','gpt-launch'),icon=create('span','gpt-launch-icon'),launchCopy=create('span','gpt-launch-copy'),durationLabel=create('span','gpt-duration');
  launch.type='button';icon.setAttribute('aria-hidden','true');launch.append(icon,launchCopy,durationLabel);
  const durationText=clip=>(clip.speed?clip.speed+'× · ':'')+(clip.duration?String(Math.floor(clip.duration/60)).padStart(2,'0')+':'+String(Math.floor(clip.duration%60)).padStart(2,'0'):'');
  video.id='gpt-video-'+index;video.controls=false;video.defaultMuted=true;video.muted=true;video.volume=0;video.playsInline=true;video.preload='none';
  const story=create('aside','gpt-story'),eyebrow=create('span','gpt-story-eyebrow'),storyTitle=create('h3','gpt-story-title'),questionLead=create('p','gpt-story-lead'),question=create('p','gpt-story-question'),summary=create('p','gpt-story-summary'),context=create('span','gpt-story-context');story.append(eyebrow,storyTitle,questionLead,question,summary,context);story.hidden=true;figure.append(story,context,video,launch,caption);root.append(figure);
  const groups=create('div','gpt-task-groups');root.append(groups);
  const buttons=[];let selected=null;
  function select(task,clip,play){
   if(selected?.clip!==clip){video.pause();video.src=clip.src;video.poster=clip.poster||'';video.controls=false;root.classList.remove('is-started','is-loading');caption.classList.remove('has-error')}
   selected={task,clip};root.dataset.task=task.id;root.dataset.presentation=clip.presentation||'story';story.hidden=!clip.promptZh;video.style.aspectRatio='16 / 9';video.muted=true;root.dataset.videoTone=clip.bakedTone?'baked':clip.kind;
   buttons.forEach(({button,item})=>button.setAttribute('aria-pressed',String(item===clip)));
   update();if(play)startPlayback()
  }
  function startPlayback(){root.classList.add('is-loading');launch.setAttribute('aria-busy','true');video.controls=true;video.play().then(()=>{root.classList.add('is-started');video.focus({preventScroll:true})}).catch(()=>{root.classList.add('is-started')}).finally(()=>{root.classList.remove('is-loading');launch.removeAttribute('aria-busy')})}
  launch.addEventListener('click',startPlayback);
  function update(){
   const en=language()==='en';
   root.querySelectorAll('[data-gpt-zh]').forEach(el=>el.textContent=el.dataset[en?'gptEn':'gptZh']);
   if(selected){const {task,clip}=selected;eyebrow.textContent=en?'TASK IN THIS DEMONSTRATION':'视频中的任务';storyTitle.textContent=clip[en?'en':'zh']||task[en?'en':'zh'];questionLead.textContent=clip[en?'promptLeadEn':'promptLeadZh']||'';question.textContent=clip[en?'promptEn':'promptZh']||'';summary.textContent=clip[en?'summaryEn':'summaryZh']||'';context.hidden=!clip.promptZh;context.textContent=(clip.kind==='real'?(en?'REAL ROBOT':'真机实验'):(en?'SIMULATION':'仿真'))+(clip.recordedSpeed?' · '+clip.recordedSpeed:'');const title=task[en?'en':'zh']+' · '+(clip[en?'en':'zh']||(clip.kind==='sim'?(en?'Simulation':'仿真'):(en?'Real robot':'真机')));caption.textContent=title;launchCopy.textContent=title;durationLabel.textContent=durationText(clip);launch.setAttribute('aria-label',(en?'Play ':'播放')+title);video.setAttribute('aria-label',title)}
  }
  GPT_DEMOS.forEach(task=>{
   const group=create('section','gpt-task'),heading=label(create('h3','gpt-task-title'),task.zh,task.en),options=create('div','gpt-options');group.append(heading,options);groups.append(group);
   [...task.clips].sort((a,b)=>(a.kind==='real'?0:1)-(b.kind==='real'?0:1)).forEach(clip=>{
    const button=create('button','gpt-option'+(clip.src?' is-available':' is-empty'));button.type='button';button.dataset.kind=clip.kind;button.setAttribute('aria-controls',video.id);button.setAttribute('aria-pressed','false');
    const text=create('span','gpt-option-text');text.append(label(create('span','gpt-kind'),clip.zh||(clip.kind==='sim'?'仿真':'真机'),clip.en||(clip.kind==='sim'?'Simulation':'Real robot')));
    if(!clip.src)text.append(label(create('span','gpt-slot-status'),'待发布','Soon'));
    if(clip.poster){const thumb=create('img','gpt-option-thumb');thumb.src=clip.poster;thumb.alt='';thumb.loading='lazy';button.append(thumb)}if(clip.zh)text.append(label(create('span','gpt-option-environment'),clip.kind==='real'?'真机实验':'仿真演示',clip.kind==='real'?'REAL ROBOT':'SIMULATION'));button.append(text);options.append(button);buttons.push({button,item:clip});
    if(clip.src)button.addEventListener('click',()=>select(task,clip,true));else button.disabled=true;
   });
  });
  const defaultTask=GPT_DEMOS.find(t=>t.id==='whole-body');const defaultClip=defaultTask?.clips.find(c=>c.id===root.dataset.defaultClip&&c.src)||defaultTask?.clips.find(c=>c.kind==='real'&&c.src)||defaultTask?.clips.find(c=>c.src);
  const choices=GPT_DEMOS.flatMap(task=>task.clips.map(clip=>({task,clip})));const first=choices.find(x=>x.clip.id===root.dataset.defaultClip&&x.clip.src)||(defaultClip?{task:defaultTask,clip:defaultClip}:choices.find(x=>x.clip.src));
  if(first)select(first.task,first.clip,false);else{figure.hidden=true;update()}
  video.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause()}));
  video.addEventListener('error',()=>{root.classList.remove('is-loading');launch.removeAttribute('aria-busy');caption.classList.add('has-error');caption.textContent=language()==='en'?'Video unavailable. Please try again.':'视频暂不可用，请重试。'});
  new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)video.pause()}),{threshold:0}).observe(video);
  galleries.push({update,video});
 });
 new MutationObserver(()=>galleries.forEach(g=>g.update())).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)galleries.forEach(g=>g.video.pause())});
})();

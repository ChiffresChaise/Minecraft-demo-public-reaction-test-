/* Pilot V3. Keine Serverübertragung. Nur manuell ausgelöster CSV-Download. */
const consentForm = document.getElementById('consent-form');
const surveyForm = document.getElementById('survey-form');
let consentGiven = false;
consentForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!document.getElementById('consent').checked) return;
  consentGiven = true;
  document.getElementById('info-section').hidden = true;
  document.getElementById('survey-section').hidden = false;
  window.scrollTo(0, 0);
});
surveyForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!consentGiven || !surveyForm.reportValidity()) return;
  const alias = document.getElementById('alias').value.trim().replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 24);
  const participant = {
    participant_id: 'P-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
    alias,
    age: Number(document.getElementById('age').value),
    gender: document.getElementById('gender').value,
    education: document.getElementById('education').value,
    gaming_hours: document.getElementById('hours').value,
    genres: Array.from(document.querySelectorAll('input[name="genres"]:checked')).map(e=>e.value).join('|'),
    minecraft_experience: document.getElementById('minecraft').value,
    consent: true,
    experiment_version: 'prototype_3'
  };
  document.getElementById('onboarding').remove();
  document.getElementById('jspsych-target').hidden = false;
  startExperiment(participant);
});
function startExperiment(participant) {
  const jsPsych = initJsPsych({display_element:'jspsych-target',show_progress_bar:true,auto_update_progress_bar:true});
  jsPsych.data.addProperties(participant);
  const timeline=[];
  const scenes=[
    {id:'scene01',file:'stimuli/scene01.png',target:true},
    {id:'scene02',file:'stimuli/scene02.png',target:false},
    {id:'scene03',file:'stimuli/scene03.png',target:true},
    {id:'scene04',file:'stimuli/scene04.png',target:false},
    {id:'scene05',file:'stimuli/scene05.png',target:true},
    {id:'scene06',file:'stimuli/scene06.png',target:false}
  ];
  const imageHtml=(scene,condition)=>`<div class="scene"><img src="${scene.file}" alt="Pixelartige Beispielsituation">${condition==='overlay'?`<div class="overlay" aria-hidden="true"><div class="badge">● LIVE &nbsp; 1.248 ZUSCHAUER</div><div class="alert">✦ NEUER FOLLOWER! ✦</div><div class="chat"><p><strong>CraftFan:</strong> Wo ist das Ziel?</p><p><strong>PixelChris:</strong> haha nice</p><p><strong>Luna:</strong> Schau nach links!</p><p><strong>OreHunter:</strong> ✨✨✨</p></div><div class="webcam"><span>🎮</span></div></div>`:''}</div>`;
  timeline.push({type:jsPsychPreload,images:scenes.map(s=>s.file)});
  timeline.push({type:jsPsychHtmlButtonResponse,stimulus:`<div class="intro"><h1>Die Aufgabe</h1><p>Du siehst gleich sechs kurze Spielszenen. Manchmal erscheint darin eine <b>grüne, pixelige Figur</b>.</p><p>Drücke <kbd>F</kbd>, wenn eine grüne Figur zu sehen ist, und <kbd>J</kbd>, wenn <b>keine</b> grüne Figur sichtbar ist.</p><p>Antworte möglichst schnell und korrekt. Zusätzliche Stream-Einblendungen sind für die Aufgabe irrelevant.</p><p class="hint">Zwei Übungstrials, danach sechs Testtrials. Nutze eine Tastatur.</p></div>`,choices:['Übungsphase starten']});
  for(const scene of [scenes[0],scenes[1]]) {
    timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<div class="fixation">+</div>',choices:'NO_KEYS',trial_duration:450});
    timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:imageHtml(scene,'clean'),choices:['f','j'],trial_duration:3500,data:{phase:'practice',scene_id:scene.id,condition:'clean',target_present:scene.target,correct_key:scene.target?'f':'j'},on_finish(data){data.correct=data.response===data.correct_key;}});
    timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:()=>{const d=jsPsych.data.get().last(1).values()[0];return `<p style="font-size:1.5rem">${d.correct?'Richtig ✓':'Nicht richtig – beim nächsten Mal!'}</p>`;},choices:'NO_KEYS',trial_duration:750});
  }
  timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<h2>Jetzt beginnt die kurze Testphase.</h2><p>F = Figur vorhanden · J = keine Figur</p><p>Drücke die Leertaste.</p>',choices:[' ']});
  const shuffled=jsPsych.randomization.shuffle(scenes.slice());
  const trials=jsPsych.randomization.shuffle(shuffled.map((scene,index)=>({scene,condition:index<3?'clean':'overlay'})));
  for(const {scene,condition} of trials) {
    timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<div class="fixation">+</div>',choices:'NO_KEYS',trial_duration:500});
    timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:imageHtml(scene,condition),choices:['f','j'],trial_duration:2500,data:{phase:'test',scene_id:scene.id,condition,target_present:scene.target,correct_key:scene.target?'f':'j'},on_finish(data){data.correct=data.response===data.correct_key;data.omission=data.response===null;data.false_alarm=!data.target_present&&data.response==='f';data.miss=data.target_present&&data.response!=='f';}});
  }
  // Freiwillige, nachgelagerte Qualitätskontrolle der Remote-Durchführung.
  // Die Antwort wird mit allen Testtrials exportiert, bleibt aber eine Selbstauskunft.
  const disruption = {type:'',details:''};
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="intro quality-check">
      <h1>Abschließende Frage zur Durchführung</h1>
      <p>Gab es während der Durchführung Schwierigkeiten oder äußere Störungen, die Ihre Leistung beeinflusst haben könnten und nicht Teil der Aufgabe waren?</p>
      <p class="hint">Diese Angabe ist freiwillig. Bitte keine Namen, Diagnosen oder anderen personenbezogenen Details eingeben.</p>
      <div class="quality-options" role="group" aria-label="Schwierigkeiten während der Durchführung">
        <label><input type="radio" name="disruption_type" value="none"> Nein, keine Schwierigkeiten</label>
        <label><input type="radio" name="disruption_type" value="technical"> Ja, technische Schwierigkeiten (z. B. Ruckeln oder Verzögerungen)</label>
        <label><input type="radio" name="disruption_type" value="external"> Ja, äußere Störungen (z. B. Lärm oder Unterbrechungen)</label>
        <label><input type="radio" name="disruption_type" value="multiple"> Ja, technische und äußere Störungen</label>
        <label><input type="radio" name="disruption_type" value="other"> Ja, andere Schwierigkeiten</label>
        <label><input type="radio" name="disruption_type" value="no_answer"> Keine Angabe</label>
      </div>
      <div class="field" id="disruption-details-wrap" hidden>
        <label for="disruption-details">Was genau ist aufgetreten? (freiwillig)</label>
        <textarea id="disruption-details" rows="3" maxlength="350" placeholder="Kurze Beschreibung, z. B. ein kurzes Ruckeln beim dritten Bild"></textarea>
      </div>
    </div>`,
    choices: ['Weiter zum Abschluss'],
    on_load: () => {
      const container=document.getElementById('jspsych-target');
      const options=container.querySelectorAll('input[name="disruption_type"]');
      const extra=container.querySelector('#disruption-details-wrap');
      const input=container.querySelector('#disruption-details');
      for(const option of options){
        option.addEventListener('change',()=>{
          disruption.type=option.value;
          extra.hidden=!['technical','external','multiple','other'].includes(option.value);
          if(extra.hidden){input.value='';disruption.details='';}
        });
      }
      input.addEventListener('input',()=>{disruption.details=input.value.trim();});
    },
    data: {phase:'quality_check'},
    on_finish: data => {
      data.disruption_type=disruption.type || 'no_answer';
      data.disruption_details=disruption.details;
    }
  });
  timeline.push({
    type:jsPsychHtmlButtonResponse,
    stimulus:`<div class="intro"><h1>Geschafft!</h1><p>Die Testdurchgänge sind beendet. In dieser <b>Demo</b> werden deine Angaben und Ergebnisse nicht automatisch übertragen.</p><p>Du kannst eine CSV-Datei lokal speichern. Sie enthält Angaben aus dem Fragebogen, die Ergebnisse sowie deine freiwillige Angabe zu möglichen Störungen.</p><p class="hint">Bitte nur zum Testen verwenden und nicht als echte Studie ausgeben.</p></div>`,
    choices:['CSV-Datei herunterladen'],
    on_finish(){
      const columns=['participant_id','alias','age','gender','education','gaming_hours','genres','minecraft_experience','consent','experiment_version','phase','scene_id','condition','target_present','correct_key','response','rt','correct','omission','false_alarm','miss','disruption_type','disruption_details'];
      const csv=jsPsych.data.get().filter({phase:'test'}).values().map(row=>Object.fromEntries(columns.map(col=>[col, col==='disruption_type' ? (disruption.type||'no_answer') : col==='disruption_details' ? disruption.details : (row[col]??'')])));
      const escapeCSV=value=>{let s=String(value);if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
      const content=[columns.join(','),...csv.map(row=>columns.map(c=>escapeCSV(row[c])).join(','))].join('\r\n');
      const blob=new Blob(['\ufeff'+content],{type:'text/csv;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=url;a.download='overlay_'+participant.participant_id+'.csv';
      document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }
  });
  timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<h2>Vielen Dank!</h2><p>Du kannst die Seite schließen.</p>',choices:'NO_KEYS'});
  jsPsych.run(timeline);
}

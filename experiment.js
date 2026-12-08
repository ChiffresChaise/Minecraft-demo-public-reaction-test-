/* Experiment V4 – reine Browserdemo, KEIN Serverupload. */
const CONFIG = Object.freeze({ maxTrialMs: 60000, dataTransmissionEnabled: false });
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
  const participant = {
    participant_id: 'P-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
    age: Number(document.getElementById('age').value),
    gender: document.getElementById('gender').value,
    education: document.getElementById('education').value,
    gaming_hours: document.getElementById('hours').value,
    genres: Array.from(document.querySelectorAll('input[name="genres"]:checked')).map(e=>e.value).join('|'),
    minecraft_experience: document.getElementById('minecraft').value,
    consent: true,
    experiment_version: 'prototype_4'
  };
  document.getElementById('onboarding').remove();
  document.getElementById('jspsych-target').hidden = false;
  startExperiment(participant);
});
function startExperiment(participant) {
  const attemptLogs = [];
  const disruption = {type:'no_answer',details:''};
  const scenes = [
    {id:'scene01',file:'stimuli/scene01.png',target:true},
    {id:'scene02',file:'stimuli/scene02.png',target:false},
    {id:'scene03',file:'stimuli/scene03.png',target:true},
    {id:'scene04',file:'stimuli/scene04.png',target:false},
    {id:'scene05',file:'stimuli/scene05.png',target:true},
    {id:'scene06',file:'stimuli/scene06.png',target:false}
  ];
  const imageHtml = (scene,condition)=>`<div class="scene"><img src="${scene.file}" alt="Pixelartige Beispielsituation">${condition==='overlay'?`<div class="overlay" aria-hidden="true"><div class="badge">● LIVE &nbsp; 1.248 ZUSCHAUER</div><div class="alert">✦ NEUER FOLLOWER! ✦</div><div class="chat"><p><strong>CraftFan:</strong> Wo ist das Ziel?</p><p><strong>PixelChris:</strong> haha nice</p><p><strong>Luna:</strong> Schau nach links!</p><p><strong>OreHunter:</strong> ✨✨✨</p></div><div class="webcam"><span>🎮</span></div></div>`:''}</div>`;
  const jsPsych = initJsPsych({display_element:'jspsych-target', show_progress_bar:true,
    on_finish: ()=>showDownloadScreen()});
  const timeline = [];
  timeline.push({type:jsPsychPreload, images:scenes.map(s=>s.file)});
  timeline.push({type:jsPsychHtmlButtonResponse,stimulus:`<div class="intro"><h1>Die Aufgabe</h1><p>Drücke <kbd>F</kbd>, wenn die <b>grüne, pixelige Figur</b> sichtbar ist, sonst <kbd>J</kbd>.</p><p>Antworte möglichst schnell und korrekt. Nach 60 Sekunden wird ein Hinweis angezeigt.</p><p class="hint">Zwei Übungstrials und sechs Testbilder.</p></div>`, choices:['Übungsphase starten']});
  // Jeder Versuch (auch Wiederholungen und Timeouts) erhält einen eigenen Logeintrag.
  
function addSceneTrial(scene, condition, phase, trialNumber) {
  let attempt = 0;
  let lastStatus = 'valid';

  const singleAttempt = {
    timeline: [
      {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: '<div class="fixation">+</div>',
        choices: 'NO_KEYS',
        trial_duration: 500
      },
      {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: imageHtml(scene, condition),
        choices: ['f', 'j'],
        trial_duration: CONFIG.maxTrialMs,
        data: {
          phase,
          scene_id: scene.id,
          condition,
          target_present: scene.target,
          correct_key: scene.target ? 'f' : 'j',
          trial_number: trialNumber
        },
        on_finish(data) {
          attempt += 1;

          const timedOut = data.response === null;
          lastStatus = timedOut ? 'timeout' : 'valid';

          data.status = lastStatus;
          data.attempt = attempt;
          data.is_repeat = attempt > 1;
          data.correct = !timedOut && data.response === data.correct_key;
          data.omission = timedOut;
          data.false_alarm = !data.target_present && data.response === 'f';
          data.miss = data.target_present && data.response !== 'f';

          if (phase === 'test') {
            attemptLogs.push({
              ...participant,
              phase,
              trial_number: trialNumber,
              attempt,
              is_repeat: attempt > 1,
              scene_id: scene.id,
              condition,
              target_present: scene.target,
              correct_key: data.correct_key,
              response: data.response ?? '',
              rt: data.rt ?? '',
              correct: data.correct,
              status: lastStatus,
              omission: data.omission,
              false_alarm: data.false_alarm,
              miss: data.miss
            });
          }
        }
      },

      // Timeout-Hinweis nur nach 60 Sekunden
      {
        timeline: [
          {
            type: jsPsychHtmlButtonResponse,
            stimulus: `
              <div class="intro">
                <h2>Die Bearbeitungszeit ist abgelaufen.</h2>
                <p>Nach 60 Sekunden wurde dieser Versuch unterbrochen.</p>
                <p><b>F</b> = Figur vorhanden</p>
                <p><b>J</b> = Figur nicht vorhanden</p>
                <p>Du kannst dasselbe Bild erneut bearbeiten.</p>
              </div>
            `,
            choices: ['Bild erneut versuchen']
          }
        ],
        conditional_function: () => lastStatus === 'timeout'
      },

      // Rückmeldung während der Übungsphase
      {
        timeline: [
          {
            type: jsPsychHtmlKeyboardResponse,
            stimulus: () => {
              const d = jsPsych.data.get()
                .filter({ phase: 'practice' })
                .last(1).values()[0];

              return `<p style="font-size:1.5rem">
                ${d.correct ? 'Richtig ✓' : 'Nicht richtig – beim nächsten Mal!'}
              </p>`;
            },
            choices: 'NO_KEYS',
            trial_duration: 750
          }
        ],
        conditional_function: () =>
          phase === 'practice' && lastStatus === 'valid'
      }
    ],

    // Nur bei Timeout dasselbe Bild wiederholen
    loop_function: () => lastStatus === 'timeout'
  };

  timeline.push(singleAttempt);
}
  addSceneTrial(scenes[0],'clean','practice',0);
  addSceneTrial(scenes[1],'clean','practice',0);
  timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<h2>Jetzt beginnt die Testphase.</h2><p>F = Figur vorhanden · J = keine Figur</p><p>Leertaste drücken, um zu starten.</p>',choices:[' ']});
  // Demo: drei Bilder pro Bedingung; für die endgültige Studie noch ausbalancieren.
  const shuffled=jsPsych.randomization.shuffle(scenes.slice());
  const trials=jsPsych.randomization.shuffle(shuffled.map((scene,index)=>({scene,condition:index<3?'clean':'overlay'})));
  trials.forEach(({scene,condition}, index)=>addSceneTrial(scene,condition,'test',index+1));
  timeline.push({type:jsPsychHtmlButtonResponse,
    stimulus:`<div class="intro quality-check"><h1>Abschließende Frage zur Durchführung</h1><p>Gab es während der Durchführung Schwierigkeiten oder äußere Störungen, die Ihre Leistung beeinflusst haben könnten und nicht Teil der Aufgabe waren?</p><p class="hint">Freiwillig. Bitte keine Namen oder Diagnosen eingeben.</p><div class="quality-options" role="group">
      <label><input type="radio" name="disruption_type" value="none"> Nein, keine Schwierigkeiten</label>
      <label><input type="radio" name="disruption_type" value="technical"> Ja, technische Schwierigkeiten (z. B. Ruckeln oder Verzögerungen)</label>
      <label><input type="radio" name="disruption_type" value="external"> Ja, äußere Störungen (z. B. Lärm oder Unterbrechungen)</label>
      <label><input type="radio" name="disruption_type" value="multiple"> Ja, technische und äußere Störungen</label>
      <label><input type="radio" name="disruption_type" value="other"> Ja, andere Schwierigkeiten</label>
      <label><input type="radio" name="disruption_type" value="no_answer"> Keine Angabe</label>
      </div><div class="field" id="disruption-details-wrap" hidden><label for="disruption-details">Was genau ist aufgetreten? (freiwillig)</label><textarea id="disruption-details" rows="3" maxlength="350" placeholder="Kurze Beschreibung, z. B. Bild ruckelte"></textarea></div></div>`,
    choices:['Zum Ergebnisexport'],
    on_load:()=>{
      const container=document.getElementById('jspsych-target');
      const extra=container.querySelector('#disruption-details-wrap');
      const detail=container.querySelector('#disruption-details');
      container.querySelectorAll('input[name="disruption_type"]').forEach(option=>option.addEventListener('change',()=>{
        disruption.type=option.value;
        extra.hidden=!['technical','external','multiple','other'].includes(option.value);
        if(extra.hidden){detail.value='';disruption.details='';}
      }));
      detail.addEventListener('input',()=>{disruption.details=detail.value.trim()});
    }
  });
  function escapeCSV(value) {
    let s=String(value===undefined||value===null?'':value);
    // Escape spreadsheet formula injection in manually entered text.
    if (/^[=+@\-\t\r]/.test(s)) s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  function downloadCSV(filename, rows, columns) {
    const csv=[columns.map(escapeCSV).join(','),...rows.map(row=>columns.map(c=>escapeCSV(row[c])).join(','))].join('\r\n');
    const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
    const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;
    document.body.appendChild(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function rowsLong() {return attemptLogs.map(row=>({...row,disruption_type:disruption.type,disruption_details:disruption.details}));}
  function rowsWide() {
    const one={...participant,disruption_type:disruption.type,disruption_details:disruption.details};
    // First valid answer for each presented test image, plus number of attempts/quality markers.
    trials.forEach(({scene,condition},i)=>{
      const prefix='bild_'+String(i+1).padStart(2,'0');
      const rows=attemptLogs.filter(r=>r.trial_number===i+1);
      const valid=rows.find(r=>r.status==='valid');
      one[prefix+'_scene']=scene.id;
      one[prefix+'_bedingung']=condition;
      one[prefix+'_target']=scene.target;
      one[prefix+'_reaktion']=valid?.response??'';
      one[prefix+'_rt_ms']=valid?.rt??'';
      one[prefix+'_korrekt']=valid?.correct??'';
      one[prefix+'_versuche']=rows.length;
      one[prefix+'_timeouts']=rows.filter(r=>r.status==='timeout').length;
    });
    return [one];
  }
  function showDownloadScreen() {
    const root=document.getElementById('jspsych-target');
    root.innerHTML=`<div class="panel" style="margin-top:42px"><h1>Test abgeschlossen!</h1><p>Es wurden <b>${trials.length}</b> Testbilder bearbeitet; Wiederholungsversuche wurden separat protokolliert.</p><p>Du kannst zwei CSV-Dateien herunterladen:</p><p><b>Wide:</b> Eine Zeile pro Person, eigene Spalten für jedes Bild.<br><b>Long:</b> Eine Zeile pro Versuch (auch Wiederholungen und Timeouts).</p><div class="download-actions"><button id="download-wide" type="button">Wide-CSV herunterladen</button><button id="download-long" type="button">Long-CSV herunterladen</button></div><p class="hint">Kein automatischer Upload: Die Daten bleiben lokal, bis du eine der Dateien selbst weitergibst. Dies ist ausschließlich eine technische Demo.</p></div>`;
    const wide=rowsWide(),long=rowsLong();
    root.querySelector('#download-wide').addEventListener('click',()=>downloadCSV('overlay_wide_'+participant.participant_id+'.csv',wide,Object.keys(wide[0])));
    root.querySelector('#download-long').addEventListener('click',()=>downloadCSV('overlay_long_'+participant.participant_id+'.csv',long,Object.keys(long[0]??participant)));
  }
  jsPsych.run(timeline);
}

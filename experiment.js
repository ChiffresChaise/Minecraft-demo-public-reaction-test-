/* Kostenloser jsPsych-Prototyp; Dateien bitte mit lokalem Webserver oder GitHub Pages öffnen. */
const jsPsych = initJsPsych({show_progress_bar:true, auto_update_progress_bar:true});
const participantId = jsPsych.randomization.randomID(10);
const timeline = [];
const scenes = [
  {id:'scene01', file:'stimuli/scene01.png', target:true},
  {id:'scene02', file:'stimuli/scene02.png', target:false},
  {id:'scene03', file:'stimuli/scene03.png', target:true},
  {id:'scene04', file:'stimuli/scene04.png', target:false},
  {id:'scene05', file:'stimuli/scene05.png', target:true},
  {id:'scene06', file:'stimuli/scene06.png', target:false}
];
const imageHtml = (scene, condition) => `
  <div class="scene">
   <img src="${scene.file}" alt="Pixelartige Beispielsituation">
   ${condition==='overlay' ? `<div class="overlay" aria-hidden="true">
      <div class="badge">● LIVE &nbsp; 1.248 ZUSCHAUER</div>
      <div class="alert">✦ NEUER FOLLOWER! ✦</div>
      <div class="chat"><p><strong>CraftFan:</strong> Wo ist das Ziel?</p><p><strong>PixelChris:</strong> haha nice</p><p><strong>Luna:</strong> Schau nach links!</p><p><strong>OreHunter:</strong> ✨✨✨</p></div>
      <div class="webcam"><span>🎮</span></div>
    </div>` : ''}
  </div>`;

jsPsych.data.addProperties({participant_id:participantId,experiment_version:'prototype_1'});

timeline.push({type:jsPsychPreload, images: scenes.map(s=>s.file)});
timeline.push({
  type:jsPsychHtmlButtonResponse,
  stimulus:`<div class="intro"><h1>Aufmerksamkeits-Experiment (Prototyp)</h1>
  <p>Du siehst gleich sechs kurze, blockartige Spielszenen. Manchmal erscheint darin eine <b>grüne, pixelige Figur</b>.</p>
  <p>Drücke <kbd>F</kbd>, wenn eine grüne Figur zu sehen ist. Drücke <kbd>J</kbd>, wenn <b>keine</b> grüne Figur zu sehen ist.</p>
  <p>Antworte möglichst schnell und korrekt. Zusätzliche Stream-Einblendungen sind für die Aufgabe irrelevant.</p>
  <p class="hint">Nur Desktop/Laptop empfohlen. Testdauer etwa eine Minute. Keine Daten werden automatisch an einen Server gesendet.</p></div>`,
  choices:['Experiment starten']
});

// Zwei kurze Übungsdurchgänge ohne Auswertung, mit verständlichem Feedback.
for (const scene of [scenes[0],scenes[1]]) {
  timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<div class="fixation">+</div>',choices:'NO_KEYS',trial_duration:450});
  timeline.push({
    type:jsPsychHtmlKeyboardResponse,stimulus:imageHtml(scene,'clean'),choices:['f','j'],trial_duration:3500,
    data:{phase:'practice',scene_id:scene.id,condition:'clean',target_present:scene.target,correct_key:scene.target?'f':'j'},
    on_finish(data){data.correct=data.response===data.correct_key;}
  });
  timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:()=> {
    const d=jsPsych.data.get().last(1).values()[0];
    return `<p style="font-size:1.5rem">${d.correct?'Richtig ✓':'Nicht richtig – beim nächsten Mal!'}<\/p>`;
  },choices:'NO_KEYS',trial_duration:750});
}

timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<h2>Jetzt beginnt die kurze Testphase.</h2><p>F = Figur vorhanden · J = keine Figur</p><p>Drücke die Leertaste.</p>',choices:[' ' ]});

// Für sechs Demo-Trials drei Overlay- und drei Clean-Szenen; über Personen zufällig zugewiesen.
// Die geringe Trialzahl ist nur zum Testen des Ablaufs geeignet, nicht für wissenschaftliche Schlüsse.
const shuffledScenes=jsPsych.randomization.shuffle(scenes.slice());
const testTrials=jsPsych.randomization.shuffle(shuffledScenes.map((scene,index)=>({scene,condition:index<3?'clean':'overlay'})));
for (const {scene,condition} of testTrials) {
  timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<div class="fixation">+</div>',choices:'NO_KEYS',trial_duration:500});
  timeline.push({
    type:jsPsychHtmlKeyboardResponse,
    stimulus:imageHtml(scene,condition),choices:['f','j'],trial_duration:2500,
    data:{phase:'test',scene_id:scene.id,condition,target_present:scene.target,correct_key:scene.target?'f':'j'},
    on_finish(data){
      data.correct=data.response===data.correct_key;
      data.omission=data.response===null;
      data.false_alarm=!data.target_present && data.response==='f';
      data.miss=data.target_present && data.response!=='f';
    }
  });
}

timeline.push({
 type:jsPsychHtmlButtonResponse,
 stimulus:`<div class="intro"><h1>Geschafft!</h1><p>Die Testphase ist beendet. Lade jetzt deine CSV-Datei herunter. Sie enthält eine Zeile pro Testdurchgang und lässt sich in Jamovi öffnen.</p><p>Die Datei bleibt auf deinem Gerät, bis du sie selbst weitergibst.</p></div>`,
 choices:['CSV herunterladen'],
 on_finish(){
   const rows=jsPsych.data.get().filter({phase:'test'});
   rows.localSave('csv',`overlay_${participantId}.csv`);
 }
});
timeline.push({type:jsPsychHtmlKeyboardResponse,stimulus:'<h2>Vielen Dank!</h2><p>Die CSV-Datei sollte im Download-Ordner liegen. Du kannst diese Seite schließen.</p>',choices:'NO_KEYS'});
jsPsych.run(timeline);

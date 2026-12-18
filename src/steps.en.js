// Each scene illustrates three actions. It does not report measured results.
export const steps = [
  {
    id:'room', short:'Room setup', title:'Prepare the test room', pages:'7–8, 17–18', ref:'safety',
    intro:'Make the room safe and ready before testing with participants.',
    beats:[
      ['Check the floor and lighting','Choose a well-lit room with a level floor. Clear away anything that could block the way.','floor'],
      ['Set out the test objects','Place a water bottle, book or box in its designated spot. Check that it cannot easily tip or slide.','target'],
      ['Check equipment and support','Check the phone’s volume, vibration and temperature. A researcher or supervisor must stay close throughout.','researcher']
    ],
    note:'Stop immediately if the phone overheats, the system malfunctions or the participant feels unwell.'
  },
  {
    id:'people', short:'Eligibility', title:'Explain who can take part', pages:'4–5, 14', ref:'people',
    intro:'Let volunteers check their own eligibility. The study seeks 3–5 people aged 15 or older. Collect personal data only after they sign.',
    beats:[
      ['Explain the vision criteria','Volunteers regularly need glasses or contacts because short-sightedness, long-sightedness or astigmatism makes daily tasks difficult without them.','participant'],
      ['Describe the skills needed','Volunteers must communicate in Thai, follow instructions and know how to use iOS or be willing to learn.','researcher'],
      ['Allow a free choice','Explain the purpose, procedures, risks and benefits. Give volunteers time to ask questions and decide without pressure.','participant']
    ],
    note:'The survey options do not broaden eligibility. The study documents do not require anyone to remove their glasses during testing.'
  },
  {
    id:'consent', short:'Consent', title:'Obtain informed consent', pages:'5–8, 10–13', ref:'people',
    intro:'Let participants read or hear an explanation of their rights. Check understanding before signing or collecting data.',
    beats:[
      ['Choose the form by age','Participants aged 18 and over sign page 10 with the lead researcher. Those aged 15–17 sign page 11 with a guardian and the lead researcher.','paper'],
      ['Ask about photos and video','Get written permission for each type of recording using pages 12–13 before you start. Both the minor and their guardian must agree.','camera'],
      ['Explain the right to decline','People can take part without being recorded. Get separate permission for images in academic reports or presentations and protect identities.','participant']
    ],
    note:'Participants may withdraw at any time without losing rights. There is no fee or payment for time. This site does not collect signatures.'
  },
  {
    id:'phone', short:'App tour', title:'Introduce the app', pages:'6–7, 17–18', ref:'tools',
    intro:'After consent, help the participant get familiar with the phone and explain how to stop the test.',
    beats:[
      ['Ask only what is necessary','Ask about age, vision and smartphone experience. Avoid unrelated questions.','researcher'],
      ['Demonstrate on an iPhone','Show how to open the camera, give voice commands and listen to replies. The study lists iPhone 14 and 14 Pro with iOS 27 or later.','phone'],
      ['Let the participant try','Observe whether they can get started and follow instructions on their own. Allow questions or a break at any time.','participant']
    ],
    note:'Check volume, vibration and temperature before and during use.'
  },
  {
    id:'voice', short:'Voice', title:'Test voice commands', pages:'6, 12–15, 17–18', ref:'tools',
    intro:'With the researcher nearby, have the participant give a voice command and listen to the reply.',
    beats:[
      ['Pick a supported command','For example, ask the app to describe what is ahead. Explain what should happen.','participant'],
      ['Speak and listen','Check whether the app understands and follows the command. Can the participant hear the reply comfortably?','phone'],
      ['Record what happened','Log correctly understood commands, response times and any extra guidance needed. Keep these separate from user opinions.','researcher']
    ],
    note:'Giving voice commands does not authorise saving separate audio files. The consent form has no specific option for this.'
  },
  {
    id:'object', short:'Objects', title:'Detect and name objects', pages:'6–7, 14–15, 17–18', ref:'tools',
    intro:'In this example, a water bottle on the table provides a known object to check against the app’s answer.',
    beats:[
      ['Check the object first','The researcher checks the bottle’s type and location. Keep it stable and out of the way.','target'],
      ['Aim the camera','Ask the participant to detect the object ahead and listen to the name the app gives it.','phone'],
      ['Compare with the object','Note whether the app found and named it correctly, how long it took and what confused the participant.','researcher']
    ],
    note:'The blue markers show the target’s position. No live detection is taking place.'
  },
  {
    id:'distance', short:'Distance', title:'Check distance estimates', pages:'5, 7, 15, 17–18', ref:'tools',
    intro:'Ask the participant to stay still. Compare the spoken distance with the object’s actual position.',
    beats:[
      ['Set up a stable target','In this example, the researcher places a box on the table and uses a tape measure for reference.','target'],
      ['Listen to the estimate','Aim the camera at the box and listen to the distance without walking toward it.','phone'],
      ['Separate readings from feedback','Log the reading and device used. Separately, note how easy the spoken distance was to understand.','researcher']
    ],
    note:'These documents specify no fixed distance, number of trials or acceptable margin of error.'
  },
  {
    id:'alert', short:'Alerts', title:'Test sound and vibration', pages:'7–8, 15–18', ref:'safety',
    intro:'Simulate a nearby object in a controlled space with a supervisor beside the participant.',
    beats:[
      ['Keep the participant still','Place a stable everyday object in view of the camera. Recheck the surrounding area.','target'],
      ['Check sound and vibration','Note whether the app gives an alert and whether the participant notices and understands it.','phone'],
      ['Ask how it feels right away','Watch for confusion, anxiety or discomfort from sound or vibration. Stop if any occur.','participant']
    ],
    note:'Never claim the app can prevent all accidents. Never let participants walk alone in a hazardous area.'
  },
  {
    id:'reading', short:'Read text', title:'Read text from an image', pages:'6, 12–15, 17–18', ref:'tools',
    intro:'Choose a sign, label or book with known text so you can check what the app reads aloud.',
    beats:[
      ['Set up a sample sign','The sample sign says “Library”. Keep it stable and well lit.','target'],
      ['Frame the text','Point the camera at the text, try the reading feature and listen to the app read aloud.','phone'],
      ['Compare with the original','The researcher notes correct, missed or added words, time taken and any difficulty aiming the camera.','researcher']
    ],
    note:'Record reading accuracy separately from how well the listener understood the words.'
  },
  {
    id:'describe', short:'Ask AI', title:'Ask AI about the scene', pages:'6, 12–15, 17–18', ref:'tools',
    intro:'Arrange objects you can verify. Listen to the scene description and ask a follow-up question.',
    beats:[
      ['Check the actual scene','The researcher checks the positions of the water bottle, book and box on the table.','target'],
      ['Ask a follow-up question','Try asking “What’s on the table?” Listen to the reply without suggesting an answer.','participant'],
      ['Check each detail','Compare the description with the objects. Note missing or extra details and the response time.','researcher']
    ],
    note:'Use descriptions only to assess the prototype. Never rely on AI answers to decide where to walk or how to avoid obstacles.'
  },
  {
    id:'offline', short:'Conditions', title:'Vary the test conditions', pages:'4, 7, 15, 17', ref:'tools',
    intro:'Compare how the app works under different safe conditions and observe on-device processing.',
    beats:[
      ['Change the scene safely','For example, change the background behind the object on the table. Keep the room well lit and paths clear.','target'],
      ['Try the same feature offline','In this example, repeat the task without an internet connection. Observe which functions still work.','phone'],
      ['Record the conditions','Note what changed, the feature used, any problems and the response time. Check the phone’s temperature during use.','researcher']
    ],
    note:'The study requires on-device processing without sending data to external servers. This site cannot verify the app’s actual behavior.'
  },
  {
    id:'survey', short:'Survey', title:'Ask for feedback', pages:'6, 14–16, 18', ref:'survey',
    intro:'The survey takes about 10–15 minutes, included in the total participation time of 20–45 minutes.',
    beats:[
      ['Use a code in place of a name','Start with 5 background questions. Participants may skip any question or stop answering at any time.','paper'],
      ['Explain the two rating scales','Higher scores mean stronger agreement on the 17 opinion items and more intense symptoms on the 5 symptom items.','participant'],
      ['Invite optional comments','Participants may explain symptom ratings of 4–5 if they wish. There are also 4 open-ended questions.','researcher']
    ],
    note:'Participants may select “Unable to assess / Not applicable”. View all 31 questions in the guide without entering any data.'
  },
  {
    id:'close', short:'Wrap-up', title:'Store and report results', pages:'1–3, 7–8, 10–12, 19', ref:'ethics',
    intro:'Thank the participant, review observation notes and handle data within the permissions granted.',
    beats:[
      ['Limit access','Use codes instead of names. Store data on a password-protected MacBook Air M5 or an encrypted personal portable drive. Limit access to authorised people.','laptop'],
      ['Report group results','Protect identities. Permanently delete photos and videos, including all copies, 1 year after the project ends.','paper'],
      ['Report and close the study','Submit a summary and notify the committee when the study ends. If renewal is needed, apply at least 30 days before approval expires.','researcher']
    ],
    note:'Submit changes to approved documents for committee review before implementing them. Viewing every scene does not confirm that the study took place.'
  }
]

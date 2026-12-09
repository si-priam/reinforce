/**
 * Static IELTS Academic curriculum crosswalk. These are curriculum references,
 * not runtime-generated tasks or a second scheduler.
 */
export const IELTS_PILLARS = [
  { id: "listening", title: "Listening", description: "Prepare, predict, follow connected speech, and review transcripts without recreating the IELTS audio test engine." },
  { id: "academic-reading", title: "Academic Reading", description: "Skim structure, locate evidence, reason about question wording, and practise externally under time limits." },
  { id: "writing-task-1", title: "Writing Task 1", description: "Select and group key data, write a clear overview, and report comparisons accurately." },
  { id: "writing-task-2", title: "Writing Task 2", description: "Interpret the prompt, establish a position, develop paragraphs, and revise after feedback." },
  { id: "speaking", title: "Speaking", description: "Practise Parts 1–3, cue-card delivery, pronunciation, fluency, and unscripted follow-ups." },
  { id: "vocabulary-collocations", title: "Vocabulary and Collocations", description: "Extend the shared Rainforce vocabulary bank through collocations, word families, paraphrase, and active use." },
  { id: "grammar-sentence-control", title: "Grammar and Sentence Control", description: "Strengthen recurring grammar patterns through immediate correction, focused instruction, and editing checklists." },
  { id: "feedback-exam-strategy", title: "Feedback and Exam Strategy", description: "Record factual results and external feedback while keeping the curriculum and mission order fixed." },
] as const;

const action = (id:string,pillarId:string,title:string,decision:"reuse"|"extend"|"new"|"adapt",learningIntent:string,integrationTarget:string,missionDay:number) => ({id,pillarId,title,decision,learningIntent,integrationTarget,missionDay});

export const IELTS_ACTIONS = [
  // Listening (A1–A8)
  action("listening-a1","listening","Preview questions","new","Predict the likely answer type and mark key words before the recording begins.","A compact lesson and pre-listening checklist for external practice.",2),
  action("listening-a2","listening","Rotate question types","new","Recognise multiple choice, matching, map, form, note, table, and sentence-completion formats.","Question-format guide and curated external test links; no in-app answer engine.",2),
  action("listening-a3","listening","Timed tests","new","Complete an authentic Listening section under the stated time conditions.","Fixed external-practice mission with timer guidance and manual result entry.",2),
  action("listening-a4","listening","Analyse transcripts","extend","Compare the transcript with the missed or uncertain answer and identify why the cue was missed.","External transcript-review checklist linked to shared vocabulary and revision concepts.",3),
  action("listening-a5","listening","Correct spelling","extend","Notice spelling, singular/plural endings, names, numbers, and word-form errors.","Shared vocabulary and spelling practice.",3),
  action("listening-a6","listening","Connected speech","new","Understand linking, reductions, weak forms, and how words change in natural speech.","Short visual/text lesson; optional model audio remains on external resources.",3),
  action("listening-a7","listening","Dictation","new","Write short phrases accurately while listening, then compare with a transcript.","External or paper dictation activity with a checklist; store only results and notes.",3),
  action("listening-a8","listening","Retest missed answers","extend","Retry missed items after reviewing the reason, without repeatedly guessing.","Use scheduled revision or a fixed follow-up inside the current activity; no future drill generation.",3),

  // Academic Reading (A1–A8)
  action("reading-a1","academic-reading","Skim structure","reuse","Identify paragraph roles, topic shifts, argument structure, and the passage's overall purpose.","Reuse SAT Central Ideas and Text Structure & Purpose.",3),
  action("reading-a2","academic-reading","Scan details","reuse","Locate names, dates, quantities, and precise details without rereading every line.","Reuse existing evidence retrieval and detail-location skills.",4),
  action("reading-a3","academic-reading","Rotate question types","extend","Recognise matching headings, information matching, completion, multiple choice, and sentence endings.","Add an IELTS question-type guide and external practice references.",4),
  action("reading-a4","academic-reading","True / False / Not Given","new","Separate contradiction from information that the passage simply does not provide.","Explicit lesson and external practice; no in-app IELTS answer engine.",4),
  action("reading-a5","academic-reading","Trace paraphrases","reuse","Connect a question's wording to synonymous or grammatically changed evidence in the passage.","Reuse Words in Context and Inference & Evidence.",4),
  action("reading-a6","academic-reading","Find evidence","reuse","Record the exact paragraph or sentence that supports an answer.","Reuse evidence explanations and add a passage-location note to the learner checklist.",5),
  action("reading-a7","academic-reading","Extract vocabulary","extend","Collect useful words and phrases from authentic passages with meaning in context.","Extend the shared vocabulary bank rather than creating another subsystem.",5),
  action("reading-a8","academic-reading","Timed reading","new","Complete all three Academic Reading passages within the section time limit.","External timed-practice mission with manually entered raw result and band.",5),

  // Writing Task 1 (A1–A8)
  action("task1-a1","writing-task-1","Rotate visual tasks","extend","Read charts, tables, line graphs, bar charts, pie charts, maps, and processes.","Reuse SAT statistics, scatterplots, ratios, and percentages with IELTS report-writing guidance.",5),
  action("task1-a2","writing-task-1","Write an overview","new","Select the main trends or differences and summarise them without listing every number.","Teach overview selection and synthesis with worked examples.",6),
  action("task1-a3","writing-task-1","Select key features","extend","Choose the most meaningful highs, lows, changes, and comparisons.","Reuse quantitative interpretation and add report-specific feature selection.",6),
  action("task1-a4","writing-task-1","Group information","new","Group related categories and trends into coherent detail paragraphs.","Teach grouping and paragraph organisation for visual prompts.",6),
  action("task1-a5","writing-task-1","Compare figures","extend","Use accurate comparative language for amounts, rates, proportions, and changes.","Reuse Math comparisons/rates and shared comparative language.",6),
  action("task1-a6","writing-task-1","Use report structure","new","Write an introduction, a clear overview, and logically grouped detail paragraphs.","Teach the standard Task 1 report structure with examples.",7),
  action("task1-a7","writing-task-1","Use data language","extend","Choose precise verbs, nouns, adverbs, and prepositions for describing data.","Extend shared vocabulary and grammar with chart-specific language.",7),
  action("task1-a8","writing-task-1","Write timed reports","new","Produce a complete Task 1 response within the suggested 20-minute allocation.","External writing response with in-app checklist and manual score entry.",7),

  // Writing Task 2 (A1–A8)
  action("task2-a1","writing-task-2","Interpret the prompt","new","Identify the topic, instruction verb, and every part of the essay question.","Teach common prompt types and instruction decoding.",7),
  action("task2-a2","writing-task-2","Cover every requirement","extend","Answer all parts of the prompt rather than writing a generic essay about its topic.","Reuse task-instruction analysis and Rhetorical Synthesis.",9),
  action("task2-a3","writing-task-2","Establish a position","extend","Choose a clear, defensible position and maintain it consistently.","Reuse argument analysis and evidence reasoning.",9),
  action("task2-a4","writing-task-2","Plan the essay","extend","Build a brief thesis and paragraph plan before drafting.","Reuse structured reasoning and rhetorical synthesis with an IELTS essay-plan template.",9),
  action("task2-a5","writing-task-2","Develop body paragraphs","new","Build paragraphs through claim, explanation, support or example, and logical progression.","Teach paragraph development with model outlines.",9),
  action("task2-a6","writing-task-2","Use logical links","reuse","Connect claims, examples, contrast, cause, and consequence without mechanical linking words.","Reuse transitions and logical relationships.",10),
  action("task2-a7","writing-task-2","Write timed essays","new","Plan and complete a full Task 2 response within the suggested 40-minute allocation.","External writing activity with timer guidance, checklist, and manual result entry.",10),
  action("task2-a8","writing-task-2","Rewrite after feedback","extend","Revise the argument and language using specific external feedback.","External rewrite after manual feedback; do not store essay bodies.",10),

  // Speaking (A1–A8)
  action("speaking-a1","speaking","Speaking Part 1","new","Give direct answers and extend them naturally with a reason or example.","Short-answer prompts and answer-expansion strategies.",10),
  action("speaking-a2","speaking","Speaking Part 2 cue card","new","Use one minute to plan a coherent response and speak for up to two minutes.","Cue cards with preparation and delivery guidance.",11),
  action("speaking-a3","speaking","Speaking Part 3","extend","Develop abstract answers with explanations, comparisons, and examples.","Reuse argument and reasoning skills in spoken discussion prompts.",11),
  action("speaking-a4","speaking","Practise recorded responses externally","adapt","Review delivery using a tutor, partner, or an external recording tool without storing audio in Rainforce.","External/live practice only; no in-app microphone or audio storage.",11),
  action("speaking-a5","speaking","Pronunciation","new","Improve intelligibility, word stress, sentence stress, and sound clarity.","Focused pronunciation lessons and external model audio/resources.",11),
  action("speaking-a6","speaking","Speak without scripts","new","Build fluent, spontaneous responses rather than memorising prepared paragraphs.","Guided fluency practice and timed speaking sessions.",12),
  action("speaking-a7","speaking","Handle unexpected follow-ups","new","Respond to unfamiliar follow-up questions while keeping a clear train of thought.","Unprepared follow-up prompts for live or external practice.",12),
  action("speaking-a8","speaking","Complete a speaking mock","new","Complete Parts 1–3 as one coherent external/live speaking session.","External speaking mock and manual band/criteria entry.",12),

  // Vocabulary and Collocations (A1–A8)
  action("vocabulary-a1","vocabulary-collocations","Collect useful expressions","extend","Save useful academic expressions with meaning and a contextual example.","Extend the existing vocabulary bank.",2),
  action("vocabulary-a2","vocabulary-collocations","Learn collocations","extend","Learn which words naturally occur together and use them accurately.","Add collocation data and usage examples to the shared bank.",13),
  action("vocabulary-a3","vocabulary-collocations","Use spaced review","reuse","Retrieve previously learned words at scheduled intervals.","Reuse the existing vocabulary spaced-review engine.",13),
  action("vocabulary-a4","vocabulary-collocations","Write original examples","extend","Create original sentences that show meaning, grammar, and natural usage.","Add active sentence-use prompts to existing vocabulary content.",13),
  action("vocabulary-a5","vocabulary-collocations","Learn word families","extend","Connect nouns, verbs, adjectives, and adverbs while checking which forms fit a sentence.","Add related forms to existing vocabulary content.",14),
  action("vocabulary-a6","vocabulary-collocations","Paraphrase accurately","reuse","Express the same idea with accurate synonyms or grammatical changes.","Reuse Words in Context, paraphrase, and evidence lessons.",14),
  action("vocabulary-a7","vocabulary-collocations","Correct word choice","extend","Replace inaccurate or unnatural choices with context-appropriate language.","Use immediate practice correction plus external writing feedback.",14),
  action("vocabulary-a8","vocabulary-collocations","Activate vocabulary","extend","Use target expressions in original writing and speaking, then record external feedback.","Activate vocabulary in external responses; store feedback, not essay text or audio.",14),

  // Grammar and Sentence Control (A1–A8)
  action("grammar-a1","grammar-sentence-control","Notice recurring errors","adapt","Use immediate correction to understand a recurring pattern without ranking global weaknesses.","Immediate correction only; no global weakness or error-report engine.",14),
  action("grammar-a2","grammar-sentence-control","Control verb forms","extend","Improve tense choice, subject–verb agreement, and verb patterns.","Explicit tense, agreement, and verb-pattern material.",16),
  action("grammar-a3","grammar-sentence-control","Use articles accurately","new","Choose a, an, the, or no article according to meaning and countability.","Focused article lessons and exercises.",16),
  action("grammar-a4","grammar-sentence-control","Build accurate sentences","reuse","Check sentence completeness, clause structure, and grammatical relationships.","Reuse SAT Form, Structure, and Sense.",16),
  action("grammar-a5","grammar-sentence-control","Control punctuation","reuse","Use punctuation to mark clauses, boundaries, and sentence relationships clearly.","Reuse SAT Boundaries.",16),
  action("grammar-a6","grammar-sentence-control","Use prepositions accurately","new","Learn common preposition patterns and natural word-preposition combinations.","Focused preposition and phrase-pattern lessons.",17),
  action("grammar-a7","grammar-sentence-control","Control word forms","extend","Choose the correct noun, verb, adjective, or adverb form in context.","Link grammar instruction to vocabulary word families.",17),
  action("grammar-a8","grammar-sentence-control","Edit with a checklist","new","Review sentence boundaries, agreement, articles, prepositions, word forms, and punctuation.","Task 1/Task 2 editing checklists inside guided writing activities.",17),

  // Feedback and Exam Strategy (A1–A8)
  action("feedback-a1","feedback-exam-strategy","Use the fresh diagnostic","adapt","Use the existing December 6 baseline as the starting reference rather than repeating a new diagnostic campaign.","Reuse the existing baseline; do not add a new diagnostic campaign.",2),
  action("feedback-a2","feedback-exam-strategy","Track performance factually","extend","Record completed practice, manually entered bands, and feedback without predicting future results.","Extend existing Analytics with typed IELTS assessment records.",2),
  action("feedback-a3","feedback-exam-strategy","Record writing feedback","new","Record a manually assessed band and optional Task Achievement or Task Response, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy scores.","Manual criteria, band, evaluator label, and feedback fields.",16),
  action("feedback-a4","feedback-exam-strategy","Record speaking feedback","new","Record a manually assessed band and optional Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, and Pronunciation scores.","Manual criteria, band, evaluator label, and feedback fields.",16),
  action("feedback-a5","feedback-exam-strategy","Keep one bounded correction loop","adapt","Use immediate correction and scheduled revision rather than maintaining a separate global error diary.","No standalone error-log engine; retain immediate correction and scheduled revision.",17),
  action("feedback-a6","feedback-exam-strategy","Verify corrections","reuse","Check whether a corrected method works on a new, fixed-curriculum example.","Reuse existing revision and fixed follow-up practice.",17),
  action("feedback-a7","feedback-exam-strategy","Complete full mocks","extend","Complete the authentic external IELTS mock and record the four modules plus the overall band manually.","The IELTS mock is a fixed external activity with distinct typed records.",12),
  action("feedback-a8","feedback-exam-strategy","Review the preparation cycle","adapt","Review the recorded evidence and decide what to carry into the next study cycle without imposing a four-week schedule on this sprint.","Use existing spaced revision; do not create a four-week review engine.",18),
] as const;

export const IELTS_MISSIONS = [
  {day:2,id:"d02-ielts-listening",title:"IELTS · Listening strategy and baseline review",description:"Work through question prediction and format recognition, then complete a short official sample externally. Use the December 6 baseline as context; do not repeat a full diagnostic.",minutes:40,actionIds:["listening-a1","listening-a2","listening-a3","vocabulary-a1","feedback-a1","feedback-a2"]},
  {day:3,id:"d03-ielts-transcripts",title:"IELTS · Transcript analysis and Reading setup",description:"Review a Listening transcript, spelling, connected speech, and dictation. Then practise skimming an Academic Reading passage externally.",minutes:40,actionIds:["listening-a4","listening-a5","listening-a6","listening-a7","listening-a8","reading-a1"]},
  {day:4,id:"d04-ielts-reading-logic",title:"IELTS · Academic Reading question logic",description:"Study detail scanning, question formats, True / False / Not Given, and paraphrase tracing. Apply the methods to an external passage.",minutes:40,actionIds:["reading-a2","reading-a3","reading-a4","reading-a5"]},
  {day:5,id:"d05-ielts-reading-timed",title:"IELTS · Reading evidence and Task 1 data language",description:"Locate evidence, collect contextual vocabulary, complete a timed external reading section, and inspect common chart types.",minutes:40,actionIds:["reading-a6","reading-a7","reading-a8","task1-a1"]},
  {day:6,id:"d06-ielts-task1-overview",title:"IELTS · Task 1 overview and feature selection",description:"Practise selecting an overview, choosing key features, grouping related data, and comparing figures. Draft externally or on paper.",minutes:40,actionIds:["task1-a2","task1-a3","task1-a4","task1-a5"]},
  {day:7,id:"d07-ielts-task1-report",title:"IELTS · Task 1 report structure and Task 2 launch",description:"Use the introduction–overview–details structure, practise data language, and decode one Task 2 prompt before planning.",minutes:40,actionIds:["task1-a6","task1-a7","task1-a8","task2-a1"]},
  {day:9,id:"d09-ielts-task2-plan",title:"IELTS · Task 2 prompt analysis and planning",description:"Analyse all prompt requirements, set a clear position, build a concise plan, and develop complete body paragraphs.",minutes:40,actionIds:["task2-a2","task2-a3","task2-a4","task2-a5"]},
  {day:10,id:"d10-ielts-task2-speaking",title:"IELTS · Task 2 development and Speaking Part 1",description:"Practise logical links, complete a timed Task 2 response externally, and rehearse direct, naturally extended Part 1 answers.",minutes:40,actionIds:["task2-a6","task2-a7","task2-a8","speaking-a1"]},
  {day:11,id:"d11-ielts-speaking",title:"IELTS · Speaking Parts 1–3 foundations",description:"Use cue-card preparation, develop Part 3 answers, practise an external response, and work on pronunciation. Do not store audio in Rainforce.",minutes:40,actionIds:["speaking-a2","speaking-a3","speaking-a4","speaking-a5"]},
  {day:12,id:"d12-ielts-full-mock",title:"IELTS · Full Academic mock (external)",description:"Complete one authentic full IELTS Academic mock on an approved external resource or Cambridge material. The app does not play, host, or score the test.",minutes:150,actionIds:["speaking-a6","speaking-a7","speaking-a8","feedback-a7"],kind:"ielts-mock"},
  {day:12,id:"d12-ielts-review-entry",title:"IELTS · Review mock and enter results",description:"Review the external feedback, enter Listening, Academic Reading, Writing, Speaking, and the manually reported overall band. Record only scores, source references, and notes.",minutes:30,actionIds:["feedback-a7"],kind:"ielts-review"},
  {day:13,id:"d13-ielts-collocations",title:"IELTS · Collocations and active vocabulary",description:"Extend the existing vocabulary bank with collocations, spaced retrieval, and original example sentences. Do not create a second vocabulary list.",minutes:40,actionIds:["vocabulary-a2","vocabulary-a3","vocabulary-a4"]},
  {day:14,id:"d14-ielts-word-forms",title:"IELTS · Word families and grammar foundations",description:"Practise word families, paraphrasing, accurate word choice, active vocabulary, and immediate correction of recurring grammar patterns.",minutes:40,actionIds:["vocabulary-a5","vocabulary-a6","vocabulary-a7","vocabulary-a8","grammar-a1"]},
  {day:16,id:"d16-ielts-sentence-control",title:"IELTS · Sentence control and feedback",description:"Work on verb forms, articles, sentence construction, punctuation, and recording specific external writing and speaking feedback.",minutes:40,actionIds:["grammar-a2","grammar-a3","grammar-a4","grammar-a5","feedback-a3","feedback-a4"]},
  {day:17,id:"d17-ielts-editing",title:"IELTS · Editing checklist and correction verification",description:"Practise prepositions and word forms, apply the editing checklist, then verify corrections with a fixed follow-up activity.",minutes:40,actionIds:["grammar-a6","grammar-a7","grammar-a8","feedback-a5","feedback-a6"]},
  {day:18,id:"d18-ielts-review-cycle",title:"IELTS · Review evidence and next-cycle strategy",description:"Review manually recorded practice, bands, and feedback. Keep this as a short review, not a new four-week schedule or a score-driven curriculum change.",minutes:30,actionIds:["feedback-a8"]},
  {day:19,id:"d19-ielts-taper-review",title:"IELTS · Light language recall",description:"Spend a short, low-pressure session recalling existing collocations, writing checklists, speaking prompts, and feedback notes. No new lesson or mock.",minutes:20,actionIds:[],kind:"ielts-taper"},
] as const;

export const IELTS_RESOURCES = [
  {id:"ielts-official-samples",name:"IELTS.org Academic sample test questions",kind:"Official IELTS",access:"Free",supports:"Official Academic sample questions and test-format reference for Listening, Reading, Writing, and Speaking.",url:"https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test",recommended:"Start here for official sample tasks and the authoritative format reference."},
  {id:"idp-bangladesh-practice",name:"IDP IELTS Bangladesh Academic practice tests",kind:"Official IELTS partner",access:"Free",supports:"Practice examples and answers for all four skills.",url:"https://ielts.idp.com/bangladesh/prepare/ielts-academic-practice-test",recommended:"Use for external skill practice. Enter the displayed result manually; do not infer a band from a generic raw-score table."},
  {id:"idp-familiarisation",name:"IDP computer familiarisation tests",kind:"Official IELTS partner",access:"Free",supports:"Computer-delivered Listening, Academic Reading, and Writing familiarisation.",url:"https://ielts.idp.com/bangladesh/prepare/ielts-familiarisation-tests",recommended:"Use to rehearse the computer-delivered interface before the test."},
  {id:"bc-academic-practice",name:"British Council Academic practice tests",kind:"Official IELTS partner",access:"Free",supports:"Practice activities across all four IELTS skills.",url:"https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic",recommended:"A free-first source for external Academic practice."},
  {id:"bc-listening",name:"British Council Listening practice",kind:"Official IELTS partner",access:"Free",supports:"Listening tasks with answers and transcripts.",url:"https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/listening",recommended:"Use the transcript only after attempting the listening task."},
  {id:"bc-reading",name:"British Council Academic Reading practice",kind:"Official IELTS partner",access:"Free",supports:"Academic Reading passages and answer keys.",url:"https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/reading",recommended:"Use timed practice, then locate the passage evidence for each answer."},
  {id:"bc-writing",name:"British Council Academic Writing practice",kind:"Official IELTS partner",access:"Free",supports:"Task 1 and Task 2 practice with sample feedback.",url:"https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/writing",recommended:"Write externally or on paper, then compare with sample feedback. Rainforce stores only scores and notes."},
  {id:"bc-speaking",name:"British Council Speaking practice",kind:"Official IELTS partner",access:"Free",supports:"Part 1–3 prompts and speaking-practice guidance.",url:"https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/speaking",recommended:"Practise live with a partner or tutor and record only manually assessed feedback."},
  {id:"write-improve",name:"Cambridge Write & Improve",kind:"Supplementary writing tool",access:"Free",supports:"Additional language practice and automated language feedback; it does not provide an IELTS band or examiner assessment.",url:"https://writeandimprove.com/free?lang=en-EN",recommended:"Optional supplementary language feedback only. Never treat its feedback as an IELTS score."},
  {id:"cambridge-ielts-prep",name:"Cambridge English IELTS preparation",kind:"Cambridge preparation",access:"Free preparation page; IELTS Academic books are paid",supports:"Cambridge IELTS preparation guidance and commercial Cambridge IELTS Academic books.",url:"https://www.cambridgeenglish.org/exams-and-tests/ielts/preparation/",recommended:"Cambridge IELTS books are commercial products. Do not use pirated PDFs, test dumps, or unauthorised answer-key mirrors."},
] as const;

export const IELTS_CRITERIA = {
  "writing-task-1": ["task-achievement","coherence-cohesion","lexical-resource","grammatical-range-accuracy"],
  "writing-task-2": ["task-response","coherence-cohesion","lexical-resource","grammatical-range-accuracy"],
  speaking: ["fluency-coherence","lexical-resource","grammatical-range-accuracy","pronunciation"],
} as const;

/**
 * Paraphrased band guidance (2.1). Original one-line notes on what each
 * official criterion measures, plus the official overall-band rounding rule
 * (ielts.org, "IELTS scoring in detail", verified 2026-12-09). The published
 * descriptor tables are copyrighted and are NOT reproduced; these are study
 * glosses only. Rainforce never auto-scores essays or speech.
 */
export const IELTS_BAND_NOTES = {
  criteria: {
    "task-achievement": "Task Achievement (Task 1): does the report select and summarize the main features accurately, with a clear overview, without inventing causes the data does not show? Higher bands cover all requirements precisely; lower bands misread data or list figures without a synthesis.",
    "task-response": "Task Response (Task 2): does the essay answer every part of the prompt with a clear, developed position? Higher bands address all requirements and extend ideas with support; lower bands are partial, vague, or off-topic.",
    "coherence-cohesion": "Coherence and Cohesion: is the response logically organized with clear progression, and are cohesive devices used naturally rather than mechanically? Higher band paragraphs each carry one clear purpose.",
    "lexical-resource": "Lexical Resource: is vocabulary used with precision, flexibility, and natural collocation, with rare errors? Higher bands paraphrase accurately and choose exact words; lower bands repeat, over-rely on one phrase set, or make word-choice errors.",
    "grammatical-range-accuracy": "Grammatical Range and Accuracy: does the writing use a variety of structures accurately — complex sentences, correct boundaries and agreement? Higher bands show frequent error-free sentences; errors rarely block meaning.",
    "fluency-coherence": "Fluency and Coherence (Speaking): does speech flow with natural pauses, connected ideas, and long turns developed without memorized scripts? Higher bands extend answers and self-correct smoothly.",
    "pronunciation": "Pronunciation: are sounds, word stress, and intonation clear enough to be easily understood? Higher bands show sustained control of stress and rhythm, not an accent-free imitation.",
  },
  overallRule: "Official rule (ielts.org, verified 2026-12-09): the overall band is the average of the four component band scores, rounded to the nearest half band; an average ending in .25 rounds up to the next half band, and an average ending in .75 rounds up to the next whole band. Rainforce shows this as a suggestion only — always record the band your assessor reported.",
  bandScale: "Bands run from 0 to 9 in half-band steps. The four criteria within each Writing task and within Speaking are weighted equally; the task band is their average. In the full Writing test, Task 2 carries roughly twice the weight of Task 1.",
  rawConversion: "There is no fixed official raw-to-band table: the number of marks needed for a band varies slightly between test versions (ielts.org). Record manually assessed bands; never convert raw counts yourself.",
} as const;

/** Compact teaching material shown inside the existing IELTS module views. */
export const IELTS_LESSONS = [
  {
    module: "listening", title: "Preview questions before the audio", principle: "Use the question to predict the kind of answer, not to guess the answer itself. Mark the content words and note limits such as ONE WORD AND/OR A NUMBER.",
    example: "Question: The workshop begins at _____. Prediction: a time, probably written as a number. Listen for the start time, not the registration time or break time.",
    checklist: ["Read the instruction and answer limit first.","Underline the words that identify the information needed.","Predict the answer type: name, date, number, place, noun, or phrase.","Follow the question order and check spelling, singular/plural, and word limits after listening."],
    timeGuidance: "Before the recording: use the preview time to read ahead. After the recording: review errors with the transcript only after attempting the task."
  },
  {
    module: "listening", title: "Recognise question formats and connected speech", principle: "Matching, map, multiple-choice, form, note, table, and sentence-completion tasks demand different attention. Natural speech links words, weakens unstressed sounds, and reduces common phrases.",
    example: "In natural speech, 'next day' may sound linked as one continuous phrase. Do not wait for each written word to sound separate; listen for meaning and the phrase boundary.",
    checklist: ["Identify the format before listening.","For maps, learn the starting point and direction language.","For matching, keep options distinct and watch for changed answers.","During transcript review, mark the exact phrase that supplied the answer and any reduced or linked speech."],
    timeGuidance: "Use one external section under its published test conditions; keep transcript analysis as a separate review activity."
  },
  {
    module: "listening", title: "Transcript analysis, spelling, and dictation", principle: "A missed answer is useful only when you identify its cause: missed signal, paraphrase, spelling, grammar, attention, or answer-limit error. Re-listen externally and write short phrases accurately.",
    example: "If the recording says 'fifteen' but the answer field requires a plural noun, check both the number and the noun ending. Content accuracy and spelling both matter.",
    checklist: ["Attempt the item before opening the transcript.","Mark the exact cue and the paraphrase in the question.","Write the corrected answer and explain the original error in one sentence.","Dictate a short phrase, then compare spelling and word forms."],
    timeGuidance: "Do not replay the whole section repeatedly. Review the relevant segment and move on after the cause is clear."
  },
  {
    module: "reading", title: "Skim the passage, then scan for evidence", principle: "First understand the passage structure and paragraph roles. Then use names, dates, quantities, and question keywords to locate likely evidence. Every answer must be supported by the passage.",
    example: "A question asks when a project began. Scan for dates and nearby paraphrases such as 'launched', 'started', or 'came into operation', then read the surrounding sentence carefully.",
    checklist: ["Read the title and opening sentences to establish topic and purpose.","Identify paragraph roles rather than reading every sentence at equal depth.","Use question keywords and synonyms to locate evidence.","Record the paragraph or sentence that proves the answer."],
    timeGuidance: "Academic Reading has three passages in one 60-minute section. Practise time awareness externally and avoid treating a fixed per-passage split as a rule."
  },
  {
    module: "reading", title: "True, False, and Not Given are different", principle: "TRUE means the passage supports the statement. FALSE means the passage contradicts it. NOT GIVEN means the passage does not provide enough information to decide. Missing evidence is not automatically false.",
    example: "Passage: 'The centre opened in 2018.' Statement: 'The centre opened in 2019.' = FALSE. Statement: 'The centre was designed by a local architect.' = NOT GIVEN, unless the passage says who designed it.",
    checklist: ["Reduce the statement to one claim at a time.","Find the matching passage evidence, including paraphrases.","Choose FALSE only when the passage gives conflicting information.","Choose NOT GIVEN when the required detail is absent; do not use outside knowledge."],
    timeGuidance: "Practise this distinction on external Academic Reading questions, then justify each answer with a passage location."
  },
  {
    module: "reading", title: "Paraphrases, matching, and timed reading", principle: "IELTS questions often express the same idea with different vocabulary or grammar. Match meaning, not identical words. Use the exact task instruction to decide what evidence is required.",
    example: "Question phrase: 'a decline in demand'. Passage phrase: 'fewer people wanted the product'. The vocabulary differs, but the meaning is equivalent.",
    checklist: ["Identify the claim or relationship in the question.","Look for synonyms, word-family changes, and grammatical rephrasing.","Reject options that are only topically related but do not match the claim.","Review the evidence after the timed attempt, not during the first pass."],
    timeGuidance: "Complete all three Academic Reading passages within the official 60-minute section when doing a full timed practice."
  },
  {
    module: "writing", title: "Task 1: choose an overview and key features", principle: "The overview states the main pattern or most important changes. Detail paragraphs support it with selected figures. Do not list every number or invent a reason the visual does not provide.",
    example: "Illustrative data: A rises from 20 to 50 while B falls from 45 to 30. Overview: 'A increased substantially, whereas B declined.' Details can then compare the start and end values.",
    checklist: ["Identify the visual type, units, dates, and categories.","Write an overview with the largest trend, contrast, or stable feature.","Select two or three key comparisons and group related data.","Check that every figure is accurate and units are included."],
    timeGuidance: "Plan briefly, then write within the usual 20-minute Task 1 allocation during a full Writing test."
  },
  {
    module: "writing", title: "Task 1: organise a clear report", principle: "A clear report normally uses an introduction, an overview, and detail paragraphs. The introduction paraphrases the task; the overview synthesises the main features; the detail paragraphs compare selected data.",
    example: "Introduction: 'The chart compares monthly passenger numbers in three cities.' Overview: 'City A remained highest, while City C showed the sharpest growth.' The details then support those statements with exact figures.",
    checklist: ["Paraphrase what the visual presents without changing its meaning.","Keep the overview separate and easy to locate.","Group related features rather than describing each series in isolation.","Use accurate comparative language: higher than, roughly twice, remained stable, rose by."],
    timeGuidance: "Task 1 is usually planned and written within about 20 minutes. Keep the response outside Rainforce."
  },
  {
    module: "writing", title: "Task 2: decode the prompt and establish a position", principle: "Identify the topic, instruction verb, and every required part. Decide whether the prompt asks for an opinion, discussion, advantages/disadvantages, a problem/solution, or a two-part response. Your position must answer the actual question.",
    example: "Prompt pattern: 'Some people think X, while others believe Y. Discuss both views and give your opinion.' Your plan needs both views and a clear personal position, not only one side.",
    checklist: ["Underline the instruction words and count the required parts.","Paraphrase the task in plain language before planning.","Write a one-sentence position that directly answers it.","Assign one main idea to each body paragraph and keep examples relevant."],
    timeGuidance: "Use the larger share of the 60-minute Writing test for Task 2; the usual planning target is about 40 minutes for the response."
  },
  {
    module: "writing", title: "Task 2: develop body paragraphs and logical links", principle: "Each body paragraph should have one controlling claim, explanation, relevant support or example, and a clear link to the prompt. Connect ideas logically; do not add linking words mechanically.",
    example: "Claim: 'Reliable public transport can reduce commuting costs.' Explanation: 'One pass replaces several separate journeys.' Example: 'A worker using a monthly pass can budget more predictably.'",
    checklist: ["Start each paragraph with a clear topic sentence.","Explain why the claim is true rather than repeating it.","Use a relevant example or consequence to support it.","Check that transitions show the actual relationship between ideas."],
    timeGuidance: "Leave a short final review for task coverage, paragraph logic, sentence boundaries, agreement, and word forms."
  },
  {
    module: "speaking", title: "Speaking Parts 1, 2, and 3", principle: "Part 1 uses direct answers with a natural extension. Part 2 is an individual long turn based on a cue card. Part 3 develops more abstract discussion with reasons, contrasts, and examples.",
    example: "Part 1: 'Do you enjoy reading?' Answer directly, then add a reason or example. Avoid memorised speeches that do not fit the question.",
    checklist: ["Answer the question before adding detail.","Extend with a reason, example, comparison, or consequence.","In Part 2, organise the cue-card points into a simple beginning, development, and ending.","In Part 3, explain and support ideas rather than giving only short opinions."],
    timeGuidance: "For Part 2, use one minute to prepare and aim to speak for up to two minutes. Practise with a partner, tutor, or external prompt."
  },
  {
    module: "speaking", title: "Fluency, pronunciation, and unscripted follow-ups", principle: "Fluency is clear, connected communication, not maximum speed. Pronunciation depends on intelligibility, word stress, sentence stress, and sound clarity. A follow-up should be answered directly, even when it is unexpected.",
    example: "Follow-up: 'Would that be different in the future?' Give a direct prediction, explain why, then add a specific possibility. Do not force a prepared story into an unrelated question.",
    checklist: ["Speak in complete thought groups and pause at meaning boundaries.","Stress important words and finish word endings clearly.","Use natural vocabulary you can control accurately.","Answer the exact follow-up before adding an example or qualification."],
    timeGuidance: "Practise live or with an external partner. Rainforce records only manual scores and feedback; it never records speech."
  }
] as const;

// 380 original study entries: 20 new terms for each of the 19 campaign days.
// Definitions are concise study glosses; context sentences are generated consistently by the client.
const RAW = `
Day 1|abate|become less intense
Day 1|aberration|a departure from what is typical
Day 1|acclaim|enthusiastic public praise
Day 1|accommodate|adapt to or provide for
Day 1|accumulate|gather or build up over time
Day 1|adjacent|next to or adjoining
Day 1|advocate|publicly support a position
Day 1|ambiguous|open to more than one interpretation
Day 1|amend|make a change to improve or correct
Day 1|analogy|a comparison used to explain an idea
Day 1|analyze|examine methodically
Day 1|anomaly|something that differs from the expected pattern
Day 1|anticipate|expect or prepare for
Day 1|apparent|clear or easy to perceive
Day 1|arbitrary|based on no consistent rule or reason
Day 1|articulate|express an idea clearly
Day 1|assert|state a claim confidently
Day 1|assess|evaluate the nature or quality of
Day 1|attain|achieve or reach
Day 1|attribute|regard something as caused by
Day 2|augment|increase or add to
Day 2|authentic|genuine rather than copied or false
Day 2|bias|a tendency that unfairly favours one view
Day 2|bolster|support or strengthen
Day 2|clarify|make easier to understand
Day 2|coherent|logical and well organized
Day 2|coincide|occur at the same time or correspond
Day 2|collapse|fall apart or fail suddenly
Day 2|commence|begin
Day 2|commodity|a good that can be bought or sold
Day 2|compensate|make up for a loss or disadvantage
Day 2|compile|collect information into one source
Day 2|complement|add to something in a helpful way
Day 2|comprehensive|complete and covering many aspects
Day 2|concede|admit that something is true
Day 2|conceive|form an idea or plan
Day 2|concurrent|happening at the same time
Day 2|conduct|organize or carry out
Day 2|confine|keep within limits
Day 2|confirm|establish that something is true
Day 3|conform|follow a rule or standard
Day 3|consecutive|following one after another
Day 3|consensus|general agreement
Day 3|consequence|a result or effect
Day 3|conserve|protect from loss or waste
Day 3|considerable|large enough to matter
Day 3|consistent|remaining the same in relevant ways
Day 3|constitute|make up or form
Day 3|constrain|restrict or limit
Day 3|construct|build or create
Day 3|consult|seek information or advice from
Day 3|contemporary|belonging to the present time
Day 3|contradict|state the opposite of
Day 3|controversial|causing public disagreement
Day 3|conventional|based on commonly accepted practice
Day 3|convey|communicate or make known
Day 3|correlate|vary together in a related pattern
Day 3|credible|believable and worthy of trust
Day 3|criterion|a standard used for judgment
Day 3|crucial|extremely important
Day 4|cumulative|increasing through successive additions
Day 4|deduce|reach a conclusion from evidence
Day 4|deficient|lacking something necessary
Day 4|demonstrate|show clearly through evidence
Day 4|denote|indicate or stand for
Day 4|derive|obtain from a source
Day 4|detect|discover or notice
Day 4|diminish|make or become smaller
Day 4|discrete|separate and distinct
Day 4|discrepancy|a difference that is difficult to explain
Day 4|displace|move from an original position
Day 4|distort|change the shape or meaning inaccurately
Day 4|diverse|made up of different kinds
Day 4|dominant|most influential or prominent
Day 4|duration|the length of time something lasts
Day 4|dynamic|characterized by change or activity
Day 4|elaborate|explain or develop in greater detail
Day 4|eliminate|remove or get rid of
Day 4|emerge|become visible or known
Day 4|empirical|based on observation or experiment
Day 5|enable|make possible
Day 5|encounter|meet or experience
Day 5|enhance|improve or increase quality
Day 5|ensure|make certain
Day 5|entity|something that exists as a distinct unit
Day 5|equivalent|equal in value or meaning
Day 5|establish|set up or prove firmly
Day 5|estimate|make an approximate calculation
Day 5|evaluate|judge using evidence or criteria
Day 5|evident|clear from the available information
Day 5|evolve|develop gradually over time
Day 5|exceed|go beyond a limit or amount
Day 5|exclude|leave out or prevent entry
Day 5|explicit|stated clearly and directly
Day 5|exploit|make use of, sometimes unfairly
Day 5|expose|reveal or make visible
Day 5|extensive|large in area, range, or amount
Day 5|facilitate|make an action or process easier
Day 5|feasible|possible and practical
Day 5|fluctuate|rise and fall irregularly
Day 6|formulate|create or express systematically
Day 6|foster|encourage development
Day 6|framework|a basic structure supporting an idea
Day 6|function|the purpose or operation of something
Day 6|fundamental|forming a necessary basis
Day 6|generate|produce or create
Day 6|gradual|happening in small stages
Day 6|guarantee|provide a firm assurance
Day 6|hierarchy|an arrangement by rank or level
Day 6|hypothesis|a testable proposed explanation
Day 6|identify|recognize or establish what something is
Day 6|illustrate|explain using examples or images
Day 6|impact|a strong effect or influence
Day 6|implement|put a plan into effect
Day 6|imply|suggest without stating directly
Day 6|incentive|something that motivates action
Day 6|incidence|the rate or frequency of occurrence
Day 6|indicate|show or point out
Day 6|inevitable|certain to happen
Day 6|infer|draw a conclusion from evidence
Day 7|initial|occurring at the beginning
Day 7|innovation|a new idea or method
Day 7|integral|essential to make a whole complete
Day 7|integrate|combine into a functioning whole
Day 7|interpret|explain the meaning of
Day 7|interval|a period or space between events
Day 7|intervene|come between events to affect an outcome
Day 7|intrinsic|belonging naturally to something
Day 7|invoke|call on or refer to
Day 7|isolate|separate from other influences
Day 7|justify|show to be reasonable with evidence
Day 7|likewise|in a similar way
Day 7|maintain|continue or assert as true
Day 7|manipulate|control or influence skillfully
Day 7|mediate|bring about agreement or reduce conflict
Day 7|methodology|a system of methods used in study
Day 7|modify|change partly
Day 7|monitor|observe over time
Day 7|mutual|shared by two or more parties
Day 7|notion|an idea or belief
Day 8|objective|based on facts rather than personal feeling
Day 8|obtain|get or acquire
Day 8|occur|happen or take place
Day 8|offset|counterbalance or compensate for
Day 8|ongoing|continuing to happen
Day 8|orientation|a person's direction or approach
Day 8|outcome|a result
Day 8|overall|considering everything
Day 8|parameter|a limit or measurable factor
Day 8|participate|take part in an activity
Day 8|perceive|become aware of or interpret
Day 8|periodic|occurring at regular intervals
Day 8|persist|continue despite difficulty
Day 8|perspective|a particular way of viewing something
Day 8|phenomenon|an observable event or fact
Day 8|potential|possible capacity for development
Day 8|precise|exact and accurate
Day 8|precede|come before in time or order
Day 8|predominant|greater or more common than others
Day 8|preliminary|coming before the main part
Day 9|presume|accept as likely without proof
Day 9|prevail|prove stronger or more common
Day 9|primary|first in importance or order
Day 9|principle|a basic rule or belief
Day 9|prior|earlier in time or order
Day 9|proceed|continue or move forward
Day 9|process|a series of actions or changes
Day 9|prohibit|formally forbid
Day 9|project|estimate or plan for the future
Day 9|promote|support or encourage progress
Day 9|proportion|a part considered in relation to a whole
Day 9|prospect|the possibility of a future event
Day 9|protocol|an established procedure
Day 9|qualify|limit or modify a statement
Day 9|quantify|express as a number or amount
Day 9|random|chosen without a predictable pattern
Day 9|rational|based on reason or logic
Day 9|reconcile|make consistent or resolve differences
Day 9|recover|return to a normal or previous state
Day 9|refine|improve by making small changes
Day 10|regime|a system or organized way of doing something
Day 10|register|record or show a measurable value
Day 10|regulate|control according to rules
Day 10|reinforce|strengthen with added support
Day 10|reluctant|unwilling or hesitant
Day 10|rely|depend on
Day 10|remove|take away or eliminate
Day 10|require|need as necessary
Day 10|resolve|settle a problem or make a firm decision
Day 10|resource|a useful supply or source
Day 10|respond|react to an event or question
Day 10|restore|return to an earlier or better condition
Day 10|restrict|limit the range or amount of
Day 10|retain|keep or continue to have
Day 10|reveal|make previously hidden information known
Day 10|revenue|income from a business or activity
Day 10|revise|change to improve accuracy or quality
Day 10|rigid|not flexible or easily changed
Day 10|robust|strong and able to withstand difficulty
Day 10|route|a path or method for reaching a goal
Day 11|scenario|a possible sequence of events
Day 11|scope|the range or extent of something
Day 11|section|one distinct part of a whole
Day 11|sequence|an order in which events occur
Day 11|significant|important or large enough to matter
Day 11|simulate|imitate conditions or behavior
Day 11|source|the origin of information or material
Day 11|specific|clearly defined or particular
Day 11|stable|not likely to change suddenly
Day 11|statistic|a numerical fact about data
Day 11|strategy|a plan for reaching an objective
Day 11|subsequent|occurring later
Day 11|substantial|large in amount or importance
Day 11|substitute|use in place of another
Day 11|sufficient|enough for a purpose
Day 11|summary|a brief statement of main points
Day 11|sustain|maintain over time
Day 11|symbolic|representing something beyond itself
Day 11|theory|a systematic explanation supported by evidence
Day 11|transfer|move from one place or situation to another
Day 12|transform|change form or appearance
Day 12|transition|a change or connection between stages
Day 12|transmit|send or pass along
Day 12|trend|a general direction of change
Day 12|undergo|experience or be subjected to
Day 12|underlie|form the basis of
Day 12|undertake|begin or commit to a task
Day 12|uniform|the same in all relevant parts
Day 12|unique|unlike anything else
Day 12|utilize|make practical use of
Day 12|valid|well-founded or logically acceptable
Day 12|variable|a factor that can change
Day 12|verify|check the accuracy of
Day 12|version|a particular form of something
Day 12|viable|capable of working successfully
Day 12|virtual|existing or occurring digitally
Day 12|visible|able to be seen
Day 12|volume|the amount of space occupied
Day 12|widespread|found across a large area or group
Day 12|withstand|resist or remain undamaged by
Day 13|abundant|present in large quantities
Day 13|accessible|easy to reach or use
Day 13|accurate|correct and free from error
Day 13|adapt|change to suit new conditions
Day 13|adequate|sufficient for a particular need
Day 13|advantage|a condition that improves success
Day 13|aggregate|a whole formed from separate parts
Day 13|allocate|distribute for a specific purpose
Day 13|alter|change or make different
Day 13|alternative|another available choice
Day 13|approximate|close to the exact value
Day 13|architecture|the design or structure of a system
Day 13|attainable|possible to achieve
Day 13|capacity|the ability or maximum amount something can hold
Day 13|category|a class or group of similar items
Day 13|challenge|a demanding task or problem
Day 13|channel|a means of communication or distribution
Day 13|characteristic|a distinguishing feature
Day 13|chronological|arranged by time order
Day 13|circulate|move continuously through a system
Day 14|civil|relating to citizens or public life
Day 14|classic|widely recognized as a standard example
Day 14|clause|a grammatical unit containing a subject and verb
Day 14|cluster|a group of nearby or related items
Day 14|coincidence|an occurrence of events without an apparent causal link
Day 14|collective|shared by or involving a group
Day 14|combine|join together
Day 14|commission|a group assigned a task or an act of authorization
Day 14|commonplace|ordinary or frequently encountered
Day 14|complex|made of interconnected parts
Day 14|component|one part of a larger whole
Day 14|compound|made up of two or more parts
Day 14|concentrate|gather into a smaller area or focus
Day 14|concept|an abstract idea
Day 14|conclude|reach a final judgment
Day 14|concrete|specific and based on real details
Day 14|consent|permission or agreement
Day 14|conservation|protection from loss or damage
Day 14|context|the circumstances surrounding information
Day 14|contrast|a difference between things
Day 15|contribute|give or add to a shared result
Day 15|correspond|match or be similar
Day 15|decline|decrease or become weaker
Day 15|define|state the meaning or limits of
Day 15|deliberate|careful and intentional
Day 15|demographic|relating to population characteristics
Day 15|denial|a statement that something is not true
Day 15|dependent|relying on something else
Day 15|designate|identify or assign for a purpose
Day 15|detectable|able to be noticed or measured
Day 15|deviate|move away from a standard or path
Day 15|dimension|a measurable aspect or feature
Day 15|diminutive|very small
Day 15|disclose|make information known
Day 15|distinct|clearly different
Day 15|distribute|spread or give out among a group
Day 15|document|record information as evidence
Day 15|domain|an area of knowledge or activity
Day 15|dramatic|striking or sudden in effect
Day 15|efficient|achieving a result with little waste
Day 16|element|a basic part of a larger whole
Day 16|elevate|raise or improve
Day 16|emphasis|special importance placed on something
Day 16|encourage|give support or confidence
Day 16|engage|participate or become involved
Day 16|equation|a mathematical statement that two expressions are equal
Day 16|examine|inspect carefully
Day 16|evidence|information that supports a conclusion
Day 16|exaggerate|represent as greater than it is
Day 16|exception|a case that does not follow a general rule
Day 16|expand|increase in size or range
Day 16|expertise|specialized knowledge or skill
Day 16|factor|a circumstance that influences an outcome
Day 16|feature|a notable part or characteristic
Day 16|finite|having an end or limit
Day 16|focus|direct attention toward
Day 16|formula|a rule expressed symbolically
Day 16|frequency|how often something occurs
Day 16|gradient|the rate at which a quantity changes
Day 16|intercept|a value where a graph crosses an axis
Day 17|geometric|relating to shapes, size, and spatial relationships
Day 17|global|relating to the whole world or system
Day 17|impartial|fair and not favouring a side
Day 17|incentivize|motivate through a reward or benefit
Day 17|incorporate|include as part of a whole
Day 17|independent|not controlled by another factor
Day 17|marginalize|treat as less important or exclude
Day 17|inequality|a mathematical comparison that is not necessarily equal
Day 17|influence|the power to affect something
Day 17|inhibit|prevent or slow an action
Day 17|insight|a clear understanding of a complex issue
Day 17|instance|an example or occurrence
Day 17|intensity|the degree of strength
Day 17|interact|act on or communicate with one another
Day 17|intermediate|between a beginning and advanced level
Day 17|intricate|having many connected details
Day 17|investigate|examine systematically
Day 17|legitimate|lawful or reasonable
Day 17|magnitude|the size or extent of something
Day 17|marginal|small or relating to an edge
Day 18|maximum|the greatest possible amount or value
Day 18|minimum|the smallest possible amount or value
Day 18|negligible|too small to be important
Day 18|neutral|not supporting either side
Day 18|notable|worthy of attention
Day 18|nuance|a subtle difference in meaning
Day 18|observation|information obtained by watching or measuring
Day 18|optimistic|expecting a favourable result
Day 18|outlier|a value far from most others in a data set
Day 18|parallel|extending in the same direction without meeting
Day 18|plausible|reasonable and believable
Day 18|precursor|something that comes before and signals what follows
Day 18|prevalent|common or widespread
Day 18|qualitative|describing qualities rather than quantities
Day 18|quantitative|expressed in numbers or amounts
Day 18|reciprocal|a multiplicative inverse or mutual relationship
Day 18|redundant|unnecessary because it repeats information
Day 18|skeptical|doubtful and requiring evidence
Day 18|subtle|not obvious but important
Day 18|tentative|not final or fully certain
Day 19|transparent|easy to see through or understand
Day 19|underestimate|judge as smaller than the actual amount
Day 19|uniformity|the state of being consistent or alike
Day 19|unprecedented|never previously known or experienced
Day 19|utility|usefulness or practical value
Day 19|variation|a difference or change in form
Day 19|withhold|refuse to give or reveal
Day 19|versatile|useful in many different ways
Day 19|volatile|likely to change suddenly
Day 19|warrant|justify or provide grounds for
Day 19|whereas|in contrast or comparison
Day 19|yield|produce or provide a result
Day 19|zealous|showing intense enthusiasm
Day 19|ambivalence|having mixed or conflicting feelings
Day 19|concise|brief but complete
Day 19|conjecture|a conclusion based on incomplete information
Day 19|corroborate|support with additional evidence
Day 19|defer|delay or yield to another judgment
Day 19|elusive|difficult to find, define, or achieve
Day 19|exemplify|serve as a typical example of
`;

const EXAMPLES: Record<string, string> = Object.fromEntries(`abate|After the storm passed, the river's unusually high water level began to abate.
aberration|Researchers treated the warm winter as an aberration because nearby decades were consistently colder.
acclaim|The novel received acclaim for presenting a neglected historical perspective.
accommodate|The revised survey can accommodate responses from participants who use different devices.
accumulate|Over several years, tiny measurement errors can accumulate into a substantial discrepancy.
adjacent|The control group occupied the plot adjacent to the experimental field.
advocate|Several historians advocate a broader account that includes ordinary workers.
ambiguous|The pronoun is ambiguous because it could refer to either scientist.
amend|The committee voted to amend the proposal after reviewing the public comments.
analogy|The teacher used an analogy between electrical current and flowing water to explain resistance.
analyze|The researchers will analyze the samples before drawing a conclusion.
anomaly|One unusually high reading appeared as an anomaly in an otherwise stable dataset.
anticipate|Because demand usually rises in summer, the company anticipated a shortage.
apparent|The apparent decline disappeared after the researchers adjusted for seasonal changes.
arbitrary|The study used an arbitrary cutoff that had no connection to the measured outcome.
articulate|In the discussion, the author can articulate the central claim in one precise sentence.
assert|The passage asserts that public libraries improve access to scientific information.
assess|The researchers used a second experiment to assess the reliability of the first result.
attain|The seedlings need sufficient light and water to attain their maximum growth.
attribute|The report attributes the decline in pollution to stricter industrial standards.
augment|The team augmented its small survey with census records from the same region.
authentic|Researchers compared the letter with archival records to determine whether it was authentic.
bias|A survey that excludes rural households may introduce a geographic bias.
bolster|The additional measurements bolster the argument that the material is heat-resistant.
clarify|A labelled diagram can clarify how the two systems exchange energy.
coherent|Although the essay discusses several studies, its argument remains coherent throughout.
coincide|The peak in insect activity tends to coincide with the flowering season.
collapse|Without regular rainfall, the unstable riverbank may collapse into the channel.
commence|The second phase will commence after the initial measurements are verified.
commodity|In the region's early trade network, salt became an important commodity.
compensate|The investigators increased the sample size to compensate for the high rate of nonresponse.
compile|The research assistant will compile the results from all four laboratories.
complement|The map and the table complement each other by showing location and population size.
comprehensive|The report offers a comprehensive account of the river system, from its source to the coast.
concede|Although the author supports the policy, she concedes that it has serious limitations.
conceive|The engineer conceived a simpler design after observing how users handled the device.
concurrent|The researchers conducted two concurrent trials to compare the treatments.
conduct|The university will conduct interviews with residents near the proposed site.
confine|To isolate the variable, the experiment confined each plant to the same light conditions.
confirm|A second measurement helped confirm that the first reading was not accidental.
conform|The submitted paper must conform to the journal's formatting requirements.
consecutive|The sensor recorded higher temperatures on three consecutive afternoons.
consensus|After reviewing the evidence, the panel reached a consensus about the cause of the decline.
consequence|One consequence of removing the wetland was an increase in downstream flooding.
conserve|The redesigned irrigation system helps farmers conserve water during dry months.
considerable|The revised method requires considerable effort but reduces measurement error.
consistent|The results were consistent across all three trials, strengthening the conclusion.
constitute|Together, these four regions constitute most of the country's agricultural output.
constrain|A limited budget may constrain the number of locations researchers can visit.
construct|The team used locally available materials to construct a low-cost sensor.
consult|Before changing the model, the analyst consulted the original field notes.
contemporary|The exhibition places contemporary photographs beside nineteenth-century maps.
contradict|The newly discovered records contradict the account given in the earlier report.
controversial|The proposal remains controversial because experts disagree about its long-term effects.
conventional|Unlike conventional batteries, the prototype stores energy in a flexible material.
convey|The repeated image of a locked door helps convey the narrator's sense of isolation.
correlate|In this sample, higher income levels correlate with greater access to public transport.
credible|The claim is more credible because it is supported by independent measurements.
criterion|Accuracy was the main criterion used to compare the two forecasting methods.
crucial|Access to clean water is crucial to the survival of the local ecosystem.
cumulative|The cumulative effect of small annual losses was a major reduction in forest cover.
deduce|From the shadow's direction, the students deduced that the light source was west of the object.
deficient|The soil was deficient in nitrogen, which limited the plants' growth.
demonstrate|The experiment demonstrates that the reaction speeds up as temperature increases.
denote|In the equation, the symbol r denotes the radius of the circle.
derive|The researchers derived the estimate from measurements collected at six sites.
detect|The more sensitive instrument can detect traces of the chemical at lower concentrations.
diminish|As the distance from the source increased, the signal began to diminish.
discrete|The survey divided responses into five discrete categories rather than treating them as a continuous scale.
discrepancy|A discrepancy between the two records led the archivist to check the original documents.
displace|The construction project may displace several plant species from their habitat.
distort|A truncated vertical axis can distort the apparent size of a difference on a graph.
diverse|The coastal ecosystem supports a diverse community of fish, birds, and plants.
dominant|One species became dominant after its main competitor disappeared.
duration|The duration of each trial was kept constant to make the results comparable.
dynamic|The market is dynamic, so prices can change substantially within a week.
elaborate|In the next paragraph, the author elaborates on the reasons for the policy's failure.
eliminate|The revised procedure eliminates a step that had introduced contamination.
emerge|A clear pattern began to emerge after the researchers grouped the results by age.
empirical|The theory gained support when empirical observations matched its predictions.
enable|The new microscope enables researchers to observe structures that were previously difficult to see.
encounter|During the survey, the team encountered several farms that used an unfamiliar irrigation method.
enhance|Adding captions can enhance a graph by making its key comparisons easier to understand.
ensure|The laboratory repeats each measurement to ensure that the results are reliable.
entity|The legal agreement treats each participating organization as a separate entity.
equivalent|The two expressions are equivalent because they produce the same value for every allowed input.
establish|The author uses dated records to establish when the settlement was founded.
estimate|The team used the sample to estimate the average height of trees in the forest.
evaluate|The review panel will evaluate each proposal according to the same criteria.
evident|The effect of the treatment was evident in the first week of observations.
evolve|Language can evolve as speakers adopt new expressions and meanings.
exceed|During the heat wave, electricity demand began to exceed the grid's available capacity.
exclude|The final analysis excludes incomplete responses to avoid misleading comparisons.
explicit|The instructions are explicit about which measurements must be recorded.
exploit|Some firms exploit gaps in environmental rules to avoid costly safeguards.
expose|The excavation exposed a layer of soil that had been buried for centuries.
extensive|The archive contains extensive correspondence between the two scientists.
facilitate|A shared database can facilitate cooperation among research teams.
feasible|A smaller field study is feasible because the required equipment is inexpensive.
fluctuate|Wind speed can fluctuate sharply as a storm approaches.
formulate|The scientists formulated a hypothesis that could be tested in the next trial.
foster|The program pairs new researchers with mentors to foster collaboration.
framework|The framework separates the problem into measurable stages.
function|In this model, the variable y is a function of x.
fundamental|The conservation of energy is a fundamental principle of physics.
generate|The solar panels generate electricity when sunlight reaches their cells.
gradual|The gradual increase in salinity allowed the organisms time to adjust.
guarantee|A larger sample does not guarantee an unbiased result.
hierarchy|The diagram shows the hierarchy of classification, from broad groups to specific species.
hypothesis|The researchers tested the hypothesis that warmer water accelerates algae growth.
identify|The team used chemical markers to identify the source of the contamination.
illustrate|The author describes one village to illustrate how the policy affected rural communities.
impact|The drought had a lasting impact on crop production across the region.
implement|The city plans to implement the recycling policy in three stages.
imply|The author's cautious wording implies that the evidence is suggestive but not conclusive.
incentive|A tax incentive encouraged businesses to invest in energy-efficient equipment.
incidence|The incidence of the disease fell after clean-water access improved.
indicate|The pale colour of the sample may indicate a lower concentration of the compound.
inevitable|Given the limited supply, some delay was inevitable.
infer|Readers can infer the narrator's frustration from the repeated unanswered questions.
initial|The initial measurements provided a baseline for later comparisons.
innovation|The low-cost filter was an innovation that made clean water easier to obtain.
integral|Accurate recordkeeping is integral to a reproducible experiment.
integrate|The software can integrate results from several instruments into one report.
interpret|The same graph can be interpreted differently when its scale is changed.
interval|The instrument records temperature at a regular five-minute interval.
intervene|The biologists intervened when the endangered birds approached an unsafe nesting site.
intrinsic|The researchers distinguished intrinsic material properties from effects caused by the environment.
invoke|The author invokes an earlier study to support the central comparison.
isolate|The experiment isolated temperature as the only changing factor.
justify|The evidence does not justify the broad conclusion drawn in the final paragraph.
likewise|The first sample absorbed more heat; likewise, the second sample warmed quickly.
maintain|The author maintains that public investment is necessary for long-term research.
manipulate|The analyst manipulated the graph's scale, making a small change look dramatic.
mediate|The wetland can mediate the effects of flooding by absorbing excess water.
methodology|The paper explains its methodology so other researchers can repeat the study.
modify|The engineers modified the design after the first version overheated.
monitor|Researchers monitor the river each week for changes in water quality.
mutual|The agreement reflects a mutual interest in protecting the shared water source.
notion|The passage challenges the notion that technological progress always benefits everyone.
objective|The report uses objective measurements rather than personal impressions.
obtain|The laboratory must obtain permission before collecting samples on private land.
occur|Most earthquakes occur along boundaries between tectonic plates.
offset|New tree growth may offset some of the carbon released by the project.
ongoing|The ongoing investigation is examining how the chemical entered the groundwater.
orientation|The map's orientation places north at the top and the river to the east.
outcome|The outcome of the trial depended on both dosage and treatment duration.
overall|Overall, the results support the model, although two measurements remain uncertain.
parameter|The model has one adjustable parameter that controls the predicted growth rate.
participate|More than 300 households agreed to participate in the water-quality survey.
perceive|Some insects perceive ultraviolet patterns that humans cannot see.
periodic|Periodic inspections help identify structural damage before it becomes severe.
persist|The unusual pattern continued to persist even after the equipment was replaced.
perspective|The historian's perspective changes when the letters are read alongside official records.
phenomenon|The northern lights are a natural phenomenon caused by charged particles interacting with the atmosphere.
potential|The material has the potential to store more energy than current alternatives.
precise|The instrument provides a precise measurement to the nearest tenth of a millimetre.
precede|In the rock layers, the volcanic ash appears to precede the fossil-rich deposit.
predominant|Grasses were the predominant plants in the region before the forest expanded.
preliminary|The preliminary results are promising, but the larger trial is not complete.
presume|Without direct evidence, the researchers should not presume that the two events are connected.
prevail|Despite early setbacks, the argument supported by stronger evidence eventually prevailed.
primary|The primary purpose of the experiment was to measure the material's strength.
principle|The design relies on the principle that heated air expands.
prior|The team reviewed prior research before choosing its experimental method.
proceed|After checking the equipment, the researchers proceeded with the second trial.
process|Photosynthesis is the process by which plants convert light energy into chemical energy.
prohibit|The regulation prohibits factories from releasing untreated waste into the river.
project|The analyst projected future demand using the region's recent population growth.
promote|The policy is intended to promote public transport and reduce traffic congestion.
proportion|A large proportion of the sample consisted of participants under thirty.
prospect|The prospect of lower costs made the technology attractive to small farms.
protocol|Every laboratory follows a protocol for handling potentially hazardous samples.
qualify|The author qualifies the claim by noting that the study included only urban participants.
quantify|The researchers used a scale to quantify the amount of erosion.
random|The students selected a random sample so that each name had an equal chance of selection.
rational|The article presents a rational explanation based on measurable evidence.
reconcile|The team tried to reconcile the conflicting results by checking the calibration records.
recover|The wetland may recover if pollution levels continue to decline.
refine|The researchers refined the model after comparing its predictions with new data.
regime|The region's rainfall regime shifted after the mountain forest was cleared.
register|The instrument can register even a small change in pressure.
regulate|Certain hormones regulate how quickly the body uses energy.
reinforce|The second experiment reinforces the conclusion reached in the first.
reluctant|Several residents were reluctant to support the project until its risks were explained.
rely|The forecast relies on measurements collected over the previous decade.
remove|The filter removes suspended particles before the water enters the reservoir.
require|The procedure requires each sample to remain at room temperature.
resolve|The team repeated the test to resolve the disagreement between the two measurements.
resource|A reliable map is an essential resource for field researchers.
respond|The plants respond to changes in light by adjusting the direction of their leaves.
restore|The conservation project aims to restore the river's original floodplain.
restrict|The new rule will restrict access to the protected nesting area.
retain|The material can retain heat long after the external source is removed.
reveal|The fossil record may reveal when the species first appeared.
revenue|Ticket revenue helped the museum fund its conservation work.
revise|The author revised the conclusion after considering the newly published evidence.
rigid|A rigid frame prevents the structure from bending under pressure.
robust|The conclusion is robust because it holds across several independent tests.
route|The river follows a winding route through the mountain valley.
scenario|The model compares a scenario with heavy rainfall against one with drought.
scope|The scope of the investigation is limited to three coastal communities.
section|The final section of the report discusses the study's limitations.
sequence|The diagram shows the sequence of reactions that produces the final compound.
significant|The analysis found a statistically significant difference between the groups.
simulate|The computer model can simulate how a storm moves across the coastline.
source|The article identifies the original survey as its main source of data.
specific|The instructions identify the specific conditions under which the result applies.
stable|The chemical remains stable when stored away from heat and light.
statistic|The median is a useful statistic when a dataset contains extreme values.
strategy|The researchers adopted a new strategy for reaching participants in remote areas.
subsequent|Subsequent experiments confirmed the pattern observed in the first trial.
substantial|The project requires a substantial investment in equipment and training.
substitute|The laboratory used a safer substitute for the original solvent.
sufficient|The sample was not sufficient to support a reliable estimate for the whole population.
summary|The abstract provides a brief summary of the study's methods and findings.
sustain|The community developed a plan to sustain the forest without exhausting its resources.
symbolic|In the poem, the empty house is symbolic of the narrator's lost childhood.
theory|The theory explains several observations and makes predictions that can be tested.
transfer|The device can transfer heat from the warmer chamber to the cooler one.
transform|The reaction can transform the colourless solution into a bright blue compound.
transition|The passage marks a transition from describing the problem to proposing a solution.
transmit|Radio waves transmit information between the satellite and the ground station.
trend|The graph shows a downward trend in average temperatures over the measured period.
undergo|The metal will undergo a chemical change when exposed to salt water.
underlie|A small set of assumptions underlie the model's predictions.
undertake|The university agreed to undertake a long-term study of coastal erosion.
uniform|The researchers used a uniform procedure at every testing location.
unique|The species has a unique pattern of markings not found in related populations.
utilize|The system can utilize waste heat to warm nearby buildings.
valid|The comparison is valid only when both groups are measured under the same conditions.
variable|Temperature was the independent variable in the experiment.
verify|A second laboratory will verify the reported measurements.
version|The latest version of the model includes an adjustment for wind speed.
viable|The plan is viable because its cost and technical requirements are manageable.
virtual|The students explored a virtual reconstruction of the ancient settlement.
visible|A faint ring became visible when the solution was placed under ultraviolet light.
volume|The volume of the container determines how much liquid it can hold.
widespread|The researchers found widespread evidence of soil erosion across the region.
withstand|The bridge was designed to withstand strong winds and heavy traffic.
abundant|The wetland provides abundant food for migrating birds.
accessible|The online archive makes historical maps accessible to researchers worldwide.
accurate|An accurate reading depends on calibrating the instrument before each use.
adapt|Desert plants adapt to dry conditions by storing water in their tissues.
adequate|The seedlings did not receive adequate light to grow normally.
advantage|One advantage of the new method is that it requires less energy.
aggregate|The aggregate of the four survey groups provides a clearer picture of public opinion.
allocate|The council will allocate additional funds to repair the damaged bridge.
alter|Even a small change in acidity can alter the behaviour of the compound.
alternative|The researchers considered an alternative explanation for the unexpected result.
approximate|The map gives an approximate location because the original boundary is uncertain.
architecture|The building's architecture reflects the region's climate and available materials.
attainable|The target is attainable if the team completes each stage of the project.
capacity|The reservoir has the capacity to hold water for several dry months.
category|Each response was assigned to a category based on its main theme.
challenge|One challenge for the study was reaching participants in isolated villages.
channel|The river channel became narrower where sediment collected along its banks.
characteristic|A curved beak is a characteristic feature of this bird species.
chronological|The letters are arranged in chronological order, from earliest to latest.
circulate|Warm water can circulate through the pipes and heat the building.
civil|The debate concerns civil institutions and the rights of individual citizens.
classic|The experiment is a classic example of how a control group improves a study.
clause|The final clause of the sentence limits the claim made at its beginning.
cluster|The data points form a cluster near the lower end of the graph.
coincidence|The matching dates were a coincidence, not evidence that the events were connected.
collective|The restoration was a collective effort involving residents, scientists, and local officials.
combine|The researchers combine satellite images with field observations to map the forest.
commission|The city established a commission to review the safety of its bridges.
commonplace|Once rare, solar panels have become commonplace on new public buildings.
complex|The climate system is complex because many variables influence one another.
component|Each component of the device was tested before the parts were assembled.
compound|Water is a compound made from hydrogen and oxygen.
concentrate|The analyst concentrated on the years with the most reliable records.
concept|The concept of opportunity cost helps explain why every choice involves a trade-off.
conclude|The authors conclude that more evidence is needed before the policy is expanded.
concrete|The proposal includes concrete steps, such as planting trees along the road.
consent|Researchers obtained informed consent before interviewing the participants.
conservation|The conservation plan protects habitats while allowing limited public access.
context|The meaning of the quotation becomes clearer when read in its historical context.
contrast|The contrast between the two maps reveals how the coastline has changed.
contribute|Several factors contribute to the region's unusually high rainfall.
correspond|The symbols on the map correspond to different types of vegetation.
decline|The bird population began to decline after its nesting habitat was lost.
define|The first paragraph defines the term before applying it to the study.
deliberate|The researchers made a deliberate effort to include participants from several age groups.
demographic|The survey recorded demographic information such as age, education, and location.
denial|The agency issued a denial after the report accused it of ignoring the warning.
dependent|The outcome is dependent on the amount of sunlight available each day.
designate|The government designated the wetland as a protected conservation area.
detectable|The change was detectable only with a highly sensitive instrument.
deviate|The results deviate from the expected pattern when the temperature rises above the threshold.
dimension|The graph compares two dimensions of the problem: cost and reliability.
diminutive|The diminutive seed contains enough stored energy for the first stage of growth.
disclose|The authors disclose that the study received funding from the manufacturer.
distinct|The two species are distinct, although they share a similar habitat.
distribute|The organization will distribute water filters to households in the affected area.
document|The researchers document each stage so that the procedure can be repeated.
domain|The question belongs to the domain of geometry and trigonometry.
dramatic|The graph shows a dramatic increase after the new policy took effect.
efficient|The redesigned pump moves more water while using less electricity.
element|Carbon is an essential element in the molecules found in living organisms.
elevate|The platform was raised to elevate the equipment above flood level.
emphasis|The author's emphasis on first-hand accounts changes the passage's tone.
encourage|The grant is designed to encourage young scientists to conduct field research.
engage|The museum invites visitors to engage with the exhibits through interactive displays.
equation|The equation expresses the relationship between distance, speed, and time.
examine|The paper examines how urban growth affects nearby wetlands.
evidence|The fossil provides evidence that the species lived in the region millions of years ago.
exaggerate|The advertisement exaggerates the device's benefits by ignoring its energy use.
exception|The northern site was an exception because its soil had a different mineral composition.
expand|The researchers plan to expand the survey to include more rural communities.
expertise|The project required expertise in both ecology and computer modelling.
factor|Temperature was a major factor in determining how quickly the reaction occurred.
feature|A deep root system is a useful feature for plants growing in dry soil.
finite|The available water supply is finite, so it must be managed carefully.
focus|The final chapter shifts its focus from causes to possible solutions.
formula|The formula calculates the area of a circle from its radius.
frequency|The frequency of the recorded calls increased during the breeding season.
gradient|Water flows down a pressure gradient from higher pressure to lower pressure.
intercept|The graph's y-intercept represents the starting value when time is zero.
geometric|The artist used geometric shapes to create a repeating pattern.
global|The report examines the global effects of rising ocean temperatures.
impartial|An impartial reviewer considered both the supporting data and the study's limitations.
incentivize|The subsidy is intended to incentivize factories to reduce their emissions.
incorporate|The revised model incorporates data from the latest satellite survey.
independent|The two experiments were independent, so the outcome of one did not affect the other.
marginalize|The author argues that official histories often marginalize the contributions of rural workers.
inequality|The graph represents an inequality showing that the cost must remain below the budget limit.
influence|A change in ocean temperature can influence the migration patterns of fish.
inhibit|Low temperatures inhibit the growth of many tropical plants.
insight|The newly translated letters provide insight into the scientist's early ideas.
instance|The passage gives one instance in which the policy produced an unexpected result.
intensity|The intensity of the light decreases as the distance from the lamp increases.
interact|The two chemicals interact to produce a gas.
intermediate|The course introduces intermediate algebra after students master linear equations.
intricate|The intricate pattern on the fossil helped researchers identify the species.
investigate|The team will investigate whether the pollutant came from the nearby factory.
legitimate|The researchers raised a legitimate concern about the survey's small sample size.
magnitude|The magnitude of an earthquake describes the size of its seismic source.
marginal|The treatment produced only a marginal improvement over the control condition.
maximum|The graph reaches its maximum at the vertex of the parabola.
minimum|The function has a minimum value at the lowest point of its graph.
negligible|The difference was negligible compared with the uncertainty of the instrument.
neutral|The solution remained neutral, with a pH close to seven.
notable|One notable feature of the study is its unusually large sample.
nuance|The careful wording preserves a nuance that a simpler summary would lose.
observation|The researchers recorded each observation before comparing the samples.
optimistic|The authors are optimistic that the method can be applied to larger areas.
outlier|One extreme score was an outlier and was examined separately from the main group.
parallel|The two parallel lines never intersect, no matter how far they are extended.
plausible|The explanation is plausible because it accounts for all three observations.
precursor|The early warning signal may be a precursor to a larger change in the system.
prevalent|The disease was more prevalent in areas where clean water was scarce.
qualitative|The interviews provided qualitative information about how residents experienced the policy.
quantitative|The report includes quantitative data on rainfall, temperature, and crop yield.
reciprocal|The reciprocal of four is one quarter because their product equals one.
redundant|The second sentence repeats the first and is therefore redundant.
skeptical|The reviewer remained skeptical until the findings were reproduced independently.
subtle|A subtle shift in colour indicated that the chemical reaction had begun.
tentative|The researchers described the early conclusion as tentative until more data were collected.
transparent|The authors made their method transparent by publishing the data and calculation steps.
underestimate|A model that ignores seasonal demand may underestimate the amount of water required.
uniformity|The procedure improved uniformity by keeping the temperature constant in every trial.
unprecedented|The region experienced unprecedented rainfall, exceeding all recorded annual totals.
utility|The utility of the model depends on whether its assumptions match real conditions.
variation|Genetic variation helps explain why individuals respond differently to the same environment.
withhold|The agency decided to withhold the preliminary figures until they had been checked.
versatile|The versatile material can be shaped into films, fibres, or rigid panels.
volatile|The chemical is volatile, so it evaporates quickly at room temperature.
warrant|The limited evidence does not warrant such a broad conclusion.
whereas|The northern site receives heavy rainfall, whereas the southern site is much drier.
yield|The improved crop variety can yield more grain without requiring extra land.
zealous|The zealous campaigners collected thousands of signatures in support of the protected forest.
ambivalence|The character's ambivalence is clear because she both welcomes and fears the proposed change.
concise|The abstract is concise, presenting the purpose and result in only a few sentences.
conjecture|Without additional records, the explanation remains a conjecture rather than a confirmed fact.
corroborate|A second independent survey helped corroborate the original findings.
defer|The panel chose to defer its decision until the missing evidence arrived.
elusive|A single cause remained elusive because several factors changed at once.
exemplify|The case study exemplifies how local planning can reduce flood risk.
`.trim().split("\n").map((line) => {
  const [word, sentence] = line.split("|");
  return [word, sentence];
}));

export const VOCABULARY = RAW.trim().split("\n").map((line) => {
  const [day, word, definition] = line.split("|");
  return {
    day: Number(day.replace("Day ", "")),
    word,
    definition,
    example: EXAMPLES[word] || `The research report uses “${word}” in a discussion of ${definition}.`,
  };
});

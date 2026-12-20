// Prompt, correct answer, two distractors. Choices rotate for display.
const lessons = [
 ['Daily routines', 'Present simple', [
 ['She ___ to school every day.', 'walks','walk','walking'],
 ['I ___ breakfast at seven.', 'eat','eats','eating'],
 ['___ your brother play football?', 'Does','Do','Is'],
 ['We ___ watch TV before school.', "don't","doesn't","aren't"],
 ['He ___ his teeth after breakfast.', 'brushes','brush','brushing'],
 ['My parents ___ at a school.', 'work','works','working'],
 ['When ___ you get up?', 'do','does','are'],
 ['Sara ___ two English classes a week.', 'has','have','having'],
 ['My cat ___ like water.', "doesn't","don't","isn't"],
 ['Ali and I ___ the bus home.', 'take','takes','taking']
 ]],
 ['Right now', 'Present continuous', [
 ['Look! The dog ___ running.', 'is','are','am'],
 ['I am ___ a sandwich now.', 'making','make','makes'],
 ['The children ___ playing outside.', 'are','is','am'],
 ['___ she reading a book?', 'Is','Does','Are'],
 ['We are ___ to music.', 'listening','listen','listens'],
 ['What ___ you doing now?', 'are','is','do'],
 ['My dad is ___ dinner.', 'cooking','cook','cooks'],
 ['I ___ not sleeping!', 'am','is','are'],
 ['Look! Two birds ___ flying over us.', 'are','is','am'],
 ['Sam is ___ in the pool.', 'swimming','swim','swims']
 ]],
 ['Yesterday', 'Past simple', [
 ['We ___ a movie last night.', 'watched','watch','watches'],
 ['She ___ to the park yesterday.', 'went','go','goes'],
 ['___ you see Ali yesterday?', 'Did','Do','Does'],
 ['I did not ___ my keys.', 'find','found','finding'],
 ['They ___ at home last night.', 'were','was','are'],
 ['He ___ a letter last week.', 'wrote','write','writes'],
 ['I ___ late for school yesterday.', 'was','were','am'],
 ['Mina ___ an apple an hour ago.', 'ate','eats','eat'],
 ['Where did you ___ last summer?', 'stay','stayed','staying'],
 ['My friends ___ me yesterday.', 'called','calls','call']
 ]]
]


// Short bilingual grammar notes, aligned to each question.
const explanations = [
 [
  ['با she در حال ساده، فعل walk به walks تبدیل می‌شود.','With she in the present simple, add -s to walk.'],
  ['با I در حال ساده، شکل سادهٔ فعل را به کار می‌بریم.','Use the base form of the verb with I in the present simple.'],
  ['برای سؤال حال ساده با he یا she یا اسم مفرد، از does استفاده می‌کنیم.','Use does in present simple questions with he, she, or a singular noun.'],
  ['با we برای منفی کردن فعل حال ساده از don’t استفاده می‌کنیم.','With we, use don’t to make a present simple verb negative.'],
  ['پس از he، به فعل brush پسوند -es اضافه می‌شود.','With he, add -es to verbs ending in -sh.'],
  ['با فاعل جمع my parents، شکل سادهٔ فعل work را به کار می‌بریم.','With the plural subject my parents, use the base verb work.'],
  ['برای پرسیدن سؤال حال ساده با you، از do استفاده می‌کنیم.','Use do to ask a present simple question with you.'],
  ['در حال ساده، شکل فعل have با فاعل سوم‌شخص مفرد، has است.','The third-person singular form of have is has.'],
  ['برای منفی کردن فعل با فاعل مفرد my cat از doesn’t استفاده می‌کنیم.','Use doesn’t with a third-person singular subject like my cat.'],
  ['Ali and I یک فاعل جمع است؛ پس شکل سادهٔ take درست است.','Ali and I is a plural subject, so use the base form take.']
 ],
 [
  ['در حال استمراری، با فاعل مفرد the dog از is و فعل -ing استفاده می‌کنیم.','Use is + verb-ing with a singular subject like the dog.'],
  ['در حال استمراری پس از am، فعل به شکل -ing می‌آید.','In the present continuous, use verb-ing after am.'],
  ['با فاعل جمع the children از are استفاده می‌کنیم.','Use are with the plural subject the children.'],
  ['برای سؤال حال استمراری، is را پیش از she می‌آوریم.','In a present continuous question, move is before she.'],
  ['پس از are در حال استمراری، شکل -ing فعل listen می‌آید.','In the present continuous, use listening after are.'],
  ['در سؤال حال استمراری با you از are استفاده می‌کنیم.','Use are with you in present continuous questions.'],
  ['پس از is شکل -ing فعل cook را می‌آوریم.','Use cooking after is in the present continuous.'],
  ['با I همیشه از am برای حال استمراری استفاده می‌کنیم.','Use am with I in the present continuous.'],
  ['با فاعل جمع two birds از are استفاده می‌کنیم.','Use are with the plural subject two birds.'],
  ['در حال استمراری پس از is از swimming استفاده می‌کنیم؛ m دو بار نوشته می‌شود.','Use swimming after is; double the final m before adding -ing.']
 ],
 [
  ['last night به زمان گذشته اشاره دارد. شکل گذشتهٔ watch، watched است.','Last night refers to the past. The past form of watch is watched.'],
  ['فعل go بی‌قاعده است؛ شکل گذشتهٔ آن went است.','Go is irregular; its past form is went.'],
  ['برای سؤال گذشتهٔ ساده از did و شکل سادهٔ فعل استفاده می‌کنیم.','Use did + base verb in past simple questions.'],
  ['پس از did not، شکل سادهٔ فعل find را به کار می‌بریم.','After did not, use the base form find.'],
  ['در زمان گذشته، با they از were استفاده می‌کنیم.','In the past, use were with they.'],
  ['فعل write بی‌قاعده است؛ شکل گذشتهٔ آن wrote است.','Write is irregular; its past form is wrote.'],
  ['در زمان گذشته، با I از was استفاده می‌کنیم.','In the past, use was with I.'],
  ['فعل eat بی‌قاعده است؛ شکل گذشتهٔ آن ate است.','Eat is irregular; its past form is ate.'],
  ['پس از did از شکل سادهٔ فعل stay استفاده می‌کنیم.','After did, use the base form stay.'],
  ['yesterday زمان گذشته را نشان می‌دهد؛ شکل گذشتهٔ call، called است.','Yesterday signals the past; the past form of call is called.']
 ]
];

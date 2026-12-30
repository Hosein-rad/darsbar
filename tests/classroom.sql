insert into login_identifiers select username,id,'username' from users;
insert into classes(name) values ('A'),('B'),('Other');
insert into class_memberships(class_id,student_id) select id,case when name='Other' then 's2' else 's1' end from classes;
insert into teacher_student_grants values ('t1','s1'),('t2','s1');
insert into subjects(name) values ('English');
insert into courses(subject_id,name,grade) select id,'Prospect '||n,6+n from subjects,generate_series(1,3) n;
insert into lessons(course_id,position,name) select id,n,'Lesson '||n from courses, lateral generate_series(1,15-grade) n;
insert into questions(creator_id) values ('t1'),('t2');
insert into question_versions(editor_id,question_id,lesson_id,skill,prompt,option_a,option_b,option_c,option_d,correct_choice)
select creator_id,id,(select id from lessons order by name,course_id limit 1),'grammar','Original','A','B','C','D',1 from questions;
insert into exercises(creator_id) values ('t1');
insert into exercise_versions(editor_id,exercise_id,title,subject_id,primary_course_id)
select 't1',e.id,'Original',c.subject_id,c.id from exercises e,courses c where grade=7;
insert into exercise_items select e.id,case when q.editor_id='t1' then 1 else 2 end,q.id,case when q.editor_id='t1' then 14 else 6 end from exercise_versions e,question_versions q;
insert into assignments(teacher_id,exercise_version_id,opens_at,start_closes_at,receipt_closes_at)
select teacher_id,id,now(),now()+interval '24 hours',now()+interval '96 hours' from teacher_student_grants,exercise_versions;
insert into assignment_recipients select distinct id,exercise_version_id,student_id from assignments,class_memberships where teacher_id='t1' and student_id='s1';

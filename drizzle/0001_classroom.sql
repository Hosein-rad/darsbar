CREATE TABLE "resource_acknowledgments" (
	"student_id" text NOT NULL,
	"resource_id" uuid NOT NULL,
	"acknowledged_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resource_acknowledgments_student_id_resource_id_pk" PRIMARY KEY("student_id","resource_id")
);
--> statement-breakpoint
CREATE TABLE "attempt_answers" (
	"attempt_id" uuid NOT NULL,
	"exercise_version_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"choice" integer,
	CONSTRAINT "attempt_answers_attempt_id_position_pk" PRIMARY KEY("attempt_id","position"),
	CONSTRAINT "answer_or_skip" CHECK ("attempt_answers"."choice" is null or "attempt_answers"."choice" between 1 and 4)
);
--> statement-breakpoint
CREATE TABLE "assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"teacher_id" text NOT NULL,
	"exercise_version_id" uuid NOT NULL,
	"opens_at" timestamp with time zone NOT NULL,
	"start_closes_at" timestamp with time zone NOT NULL,
	"receipt_closes_at" timestamp with time zone NOT NULL,
	CONSTRAINT "assignments_id_exercise_version_id_unique" UNIQUE("id","exercise_version_id"),
	CONSTRAINT "ordered_window" CHECK ("assignments"."opens_at"<"assignments"."start_closes_at" and "assignments"."start_closes_at"<"assignments"."receipt_closes_at")
);
--> statement-breakpoint
CREATE TABLE "classes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid,
	"name" text NOT NULL,
	"grade" integer,
	"section" text,
	"code" text,
	"period" text,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "grade_corrections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attempt_id" uuid NOT NULL,
	"admin_id" text NOT NULL,
	"reason" text NOT NULL,
	"corrected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"old_score" numeric(5, 3) NOT NULL,
	"new_score" numeric(5, 3) NOT NULL,
	CONSTRAINT "valid_correction" CHECK ("grade_corrections"."old_score" between 0 and 20 and "grade_corrections"."new_score" between 0 and 20)
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_id" uuid NOT NULL,
	"name" text NOT NULL,
	"grade" integer,
	CONSTRAINT "courses_subject_id_name_unique" UNIQUE("subject_id","name"),
	CONSTRAINT "courses_id_subject_id_unique" UNIQUE("id","subject_id")
);
--> statement-breakpoint
CREATE TABLE "recipient_excuses" (
	"assignment_id" uuid NOT NULL,
	"student_id" text NOT NULL,
	"exercise_version_id" uuid NOT NULL,
	"admin_id" text NOT NULL,
	"reason" text NOT NULL,
	"excused_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recipient_excuses_student_id_exercise_version_id_pk" PRIMARY KEY("student_id","exercise_version_id")
);
--> statement-breakpoint
CREATE TABLE "exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creator_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "teacher_student_grants" (
	"teacher_id" text NOT NULL,
	"student_id" text NOT NULL,
	CONSTRAINT "teacher_student_grants_teacher_id_student_id_pk" PRIMARY KEY("teacher_id","student_id"),
	CONSTRAINT "distinct_people" CHECK ("teacher_student_grants"."teacher_id" <> "teacher_student_grants"."student_id")
);
--> statement-breakpoint
CREATE TABLE "login_identifiers" (
	"normalized_key" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	CONSTRAINT "login_identifiers_user_id_kind_unique" UNIQUE("user_id","kind"),
	CONSTRAINT "identifier_kind" CHECK ("login_identifiers"."kind" in ('username','persian','student_number') and btrim("login_identifiers"."normalized_key") <> '')
);
--> statement-breakpoint
CREATE TABLE "question_invalidations" (
	"question_version_id" uuid PRIMARY KEY NOT NULL,
	"admin_id" text NOT NULL,
	"reason" text NOT NULL,
	"invalidated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exercise_items" (
	"exercise_version_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"question_version_id" uuid NOT NULL,
	"weight" numeric(9, 3) NOT NULL,
	CONSTRAINT "exercise_items_exercise_version_id_position_pk" PRIMARY KEY("exercise_version_id","position"),
	CONSTRAINT "exercise_items_exercise_version_id_question_version_id_unique" UNIQUE("exercise_version_id","question_version_id"),
	CONSTRAINT "valid_item" CHECK ("exercise_items"."position">0 and "exercise_items"."weight">0 and "exercise_items"."weight"<=20)
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "lessons_course_id_position_unique" UNIQUE("course_id","position"),
	CONSTRAINT "lesson_position" CHECK ("lessons"."position">0)
);
--> statement-breakpoint
CREATE TABLE "class_memberships" (
	"class_id" uuid NOT NULL,
	"student_id" text NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "class_memberships_class_id_student_id_pk" PRIMARY KEY("class_id","student_id")
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "org_kind" CHECK ("organizations"."kind" in ('school','institute'))
);
--> statement-breakpoint
CREATE TABLE "question_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"editor_id" text NOT NULL,
	"change_reason" text,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"question_id" uuid NOT NULL,
	"lesson_id" uuid NOT NULL,
	"skill" text NOT NULL,
	"difficulty" text,
	"prompt" text NOT NULL,
	"option_a" text NOT NULL,
	"option_b" text NOT NULL,
	"option_c" text NOT NULL,
	"option_d" text NOT NULL,
	"correct_choice" integer NOT NULL,
	CONSTRAINT "four_options" CHECK ("question_versions"."correct_choice" between 1 and 4 and btrim("question_versions"."option_a")<>'' and btrim("question_versions"."option_b")<>'' and btrim("question_versions"."option_c")<>'' and btrim("question_versions"."option_d")<>''),
	CONSTRAINT "question_skill" CHECK ("question_versions"."skill" in ('grammar','vocabulary','reading','writing','speaking','listening'))
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creator_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assignment_recipients" (
	"assignment_id" uuid NOT NULL,
	"exercise_version_id" uuid NOT NULL,
	"student_id" text NOT NULL,
	CONSTRAINT "assignment_recipients_student_id_exercise_version_id_pk" PRIMARY KEY("student_id","exercise_version_id"),
	CONSTRAINT "assignment_recipients_assignment_id_student_id_exercise_version_id_unique" UNIQUE("assignment_id","student_id","exercise_version_id")
);
--> statement-breakpoint
CREATE TABLE "practice_release" (
	"exercise_version_id" uuid PRIMARY KEY NOT NULL,
	"opens_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requirements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_version_id" uuid,
	"assignment_id" uuid,
	"position" integer NOT NULL,
	"required" boolean DEFAULT true NOT NULL,
	"required_version_id" uuid,
	"resource_id" uuid,
	CONSTRAINT "requirements_owner_version_id_position_unique" UNIQUE("owner_version_id","position"),
	CONSTRAINT "requirements_assignment_id_position_unique" UNIQUE("assignment_id","position"),
	CONSTRAINT "requirement_shape" CHECK (num_nonnulls("requirements"."owner_version_id","requirements"."assignment_id")=1 and num_nonnulls("requirements"."required_version_id","requirements"."resource_id")=1 and "requirements"."position">0 and ("requirements"."owner_version_id" is null or "requirements"."required_version_id" is distinct from "requirements"."owner_version_id"))
);
--> statement-breakpoint
CREATE TABLE "resources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"local_key" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subjects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "subjects_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "exercise_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"editor_id" text NOT NULL,
	"change_reason" text,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"exercise_id" uuid NOT NULL,
	"title" text NOT NULL,
	"subject_id" uuid NOT NULL,
	"primary_course_id" uuid
);
--> statement-breakpoint
CREATE TABLE "exercise_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" text NOT NULL,
	"exercise_version_id" uuid NOT NULL,
	"assignment_id" uuid,
	"mode" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"received_at" timestamp with time zone,
	"score" numeric(5, 3),
	CONSTRAINT "exercise_attempts_id_exercise_version_id_unique" UNIQUE("id","exercise_version_id"),
	CONSTRAINT "attempt_mode" CHECK (("exercise_attempts"."mode"='official' and "exercise_attempts"."assignment_id" is not null) or ("exercise_attempts"."mode"='practice' and "exercise_attempts"."assignment_id" is null)),
	CONSTRAINT "confirmed_grade" CHECK (("exercise_attempts"."received_at" is null and "exercise_attempts"."score" is null) or ("exercise_attempts"."received_at" is not null and "exercise_attempts"."received_at">="exercise_attempts"."started_at" and "exercise_attempts"."score" is not null and "exercise_attempts"."score" between 0 and 20))
);
--> statement-breakpoint
ALTER TABLE "resource_acknowledgments" ADD CONSTRAINT "resource_acknowledgments_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "resource_acknowledgments" ADD CONSTRAINT "resource_acknowledgments_resource_id_resources_id_fk" FOREIGN KEY ("resource_id") REFERENCES "public"."resources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempt_answers" ADD CONSTRAINT "attempt_answers_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempt_answers" ADD CONSTRAINT "attempt_answers_attempt_id_exercise_version_id_exercise_attempts_id_exercise_version_id_fk" FOREIGN KEY ("attempt_id","exercise_version_id") REFERENCES "public"."exercise_attempts"("id","exercise_version_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempt_answers" ADD CONSTRAINT "attempt_answers_exercise_version_id_position_exercise_items_exercise_version_id_position_fk" FOREIGN KEY ("exercise_version_id","position") REFERENCES "public"."exercise_items"("exercise_version_id","position") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grade_corrections" ADD CONSTRAINT "grade_corrections_attempt_id_exercise_attempts_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."exercise_attempts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grade_corrections" ADD CONSTRAINT "grade_corrections_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipient_excuses" ADD CONSTRAINT "recipient_excuses_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipient_excuses" ADD CONSTRAINT "recipient_excuses_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipient_excuses" ADD CONSTRAINT "recipient_excuses_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipient_excuses" ADD CONSTRAINT "recipient_excuses_assignment_id_student_id_exercise_version_id_assignment_recipients_assignment_id_student_id_exercise_version_id_fk" FOREIGN KEY ("assignment_id","student_id","exercise_version_id") REFERENCES "public"."assignment_recipients"("assignment_id","student_id","exercise_version_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_creator_id_users_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_student_grants" ADD CONSTRAINT "teacher_student_grants_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_student_grants" ADD CONSTRAINT "teacher_student_grants_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "login_identifiers" ADD CONSTRAINT "login_identifiers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_invalidations" ADD CONSTRAINT "question_invalidations_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_invalidations" ADD CONSTRAINT "question_invalidations_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_items" ADD CONSTRAINT "exercise_items_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_items" ADD CONSTRAINT "exercise_items_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_memberships" ADD CONSTRAINT "class_memberships_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_memberships" ADD CONSTRAINT "class_memberships_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_versions" ADD CONSTRAINT "question_versions_editor_id_users_id_fk" FOREIGN KEY ("editor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_versions" ADD CONSTRAINT "question_versions_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_versions" ADD CONSTRAINT "question_versions_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_creator_id_users_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment_recipients" ADD CONSTRAINT "assignment_recipients_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment_recipients" ADD CONSTRAINT "assignment_recipients_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment_recipients" ADD CONSTRAINT "assignment_recipients_assignment_id_exercise_version_id_assignments_id_exercise_version_id_fk" FOREIGN KEY ("assignment_id","exercise_version_id") REFERENCES "public"."assignments"("id","exercise_version_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_release" ADD CONSTRAINT "practice_release_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_owner_version_id_exercise_versions_id_fk" FOREIGN KEY ("owner_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_assignment_id_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."assignments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_required_version_id_exercise_versions_id_fk" FOREIGN KEY ("required_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_resource_id_resources_id_fk" FOREIGN KEY ("resource_id") REFERENCES "public"."resources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_versions" ADD CONSTRAINT "exercise_versions_editor_id_users_id_fk" FOREIGN KEY ("editor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_versions" ADD CONSTRAINT "exercise_versions_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_versions" ADD CONSTRAINT "exercise_versions_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_versions" ADD CONSTRAINT "exercise_versions_primary_course_id_courses_id_fk" FOREIGN KEY ("primary_course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_versions" ADD CONSTRAINT "exercise_versions_primary_course_id_subject_id_courses_id_subject_id_fk" FOREIGN KEY ("primary_course_id","subject_id") REFERENCES "public"."courses"("id","subject_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD CONSTRAINT "exercise_attempts_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD CONSTRAINT "exercise_attempts_exercise_version_id_exercise_versions_id_fk" FOREIGN KEY ("exercise_version_id") REFERENCES "public"."exercise_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_attempts" ADD CONSTRAINT "exercise_attempts_assignment_id_student_id_exercise_version_id_assignment_recipients_assignment_id_student_id_exercise_version_id_fk" FOREIGN KEY ("assignment_id","student_id","exercise_version_id") REFERENCES "public"."assignment_recipients"("assignment_id","student_id","exercise_version_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "teacher_work" ON "assignments" USING btree ("teacher_id","opens_at");--> statement-breakpoint
CREATE INDEX "version_windows" ON "assignments" USING btree ("exercise_version_id","start_closes_at");--> statement-breakpoint
CREATE INDEX "classes_org" ON "classes" USING btree ("organization_id","grade","section");--> statement-breakpoint
CREATE INDEX "correction_history" ON "grade_corrections" USING btree ("attempt_id","corrected_at");--> statement-breakpoint
CREATE INDEX "affected_items" ON "exercise_items" USING btree ("question_version_id");--> statement-breakpoint
CREATE INDEX "student_classes" ON "class_memberships" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "question_history" ON "question_versions" USING btree ("question_id","published_at");--> statement-breakpoint
CREATE INDEX "bank_filter" ON "question_versions" USING btree ("lesson_id","skill");--> statement-breakpoint
CREATE INDEX "exercise_history" ON "exercise_versions" USING btree ("exercise_id","published_at");--> statement-breakpoint
CREATE INDEX "course_versions" ON "exercise_versions" USING btree ("primary_course_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_official" ON "exercise_attempts" USING btree ("student_id","exercise_version_id") WHERE "exercise_attempts"."assignment_id" is not null;--> statement-breakpoint
CREATE INDEX "student_history" ON "exercise_attempts" USING btree ("student_id","exercise_version_id","started_at");
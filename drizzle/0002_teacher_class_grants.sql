CREATE TABLE "teacher_class_grants" (
	"teacher_id" text NOT NULL,
	"class_id" uuid NOT NULL,
	CONSTRAINT "teacher_class_grants_teacher_id_class_id_pk" PRIMARY KEY("teacher_id","class_id")
);
--> statement-breakpoint
ALTER TABLE "teacher_class_grants" ADD CONSTRAINT "teacher_class_grants_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_class_grants" ADD CONSTRAINT "teacher_class_grants_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "class_teachers" ON "teacher_class_grants" USING btree ("class_id");
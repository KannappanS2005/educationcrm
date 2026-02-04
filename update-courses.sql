-- First, update course names to match Google Form exactly
UPDATE "Course" SET name = 'Data science' WHERE code = 'DS-202';

-- Add Digital Marketing course if it doesn't exist
INSERT INTO "Course" (id, name, code, fees, description, "facultyId")
VALUES (
    gen_random_uuid(),
    'Digital Marketing',
    'DM-505',
    35000,
    NULL,
    NULL
)
ON CONFLICT (code) DO NOTHING;

-- Now get the course IDs
DO $$
DECLARE
    fullstack_id UUID;
    datascience_id UUID;
    java_id UUID;
    graphical_id UUID;
    digital_id UUID;
BEGIN
    -- Get course IDs
    SELECT id INTO fullstack_id FROM "Course" WHERE code = 'FS-101';
    SELECT id INTO datascience_id FROM "Course" WHERE code = 'DS-202';
    SELECT id INTO java_id FROM "Course" WHERE code = 'JV-303';
    SELECT id INTO graphical_id FROM "Course" WHERE code = 'GD-404';
    SELECT id INTO digital_id FROM "Course" WHERE code = 'DM-505';

    -- Update leads to distribute across these 4 main courses
    -- Update 25% of leads to Full Stack
    UPDATE "Lead" 
    SET "interestedCourseId" = fullstack_id
    WHERE id IN (
        SELECT id FROM "Lead" 
        ORDER BY "createdAt"
        LIMIT (SELECT COUNT(*) / 4 FROM "Lead")
    );

    -- Update next 25% to Data science
    UPDATE "Lead" 
    SET "interestedCourseId" = datascience_id
    WHERE id IN (
        SELECT id FROM "Lead" 
        WHERE "interestedCourseId" IS NULL OR "interestedCourseId" != fullstack_id
        ORDER BY "createdAt"
        LIMIT (SELECT COUNT(*) / 4 FROM "Lead")
    );

    -- Update next 25% to Java
    UPDATE "Lead" 
    SET "interestedCourseId" = java_id
    WHERE id IN (
        SELECT id FROM "Lead" 
        WHERE "interestedCourseId" IS NULL OR "interestedCourseId" NOT IN (fullstack_id, datascience_id)
        ORDER BY "createdAt"
        LIMIT (SELECT COUNT(*) / 4 FROM "Lead")
    );

    -- Update remaining to Graphical Design
    UPDATE "Lead" 
    SET "interestedCourseId" = graphical_id
    WHERE "interestedCourseId" IS NULL OR "interestedCourseId" NOT IN (fullstack_id, datascience_id, java_id);

    RAISE NOTICE 'Updated all leads with course interests!';
END $$;

-- Show summary
SELECT 
    c.name as course_name,
    COUNT(l.id) as lead_count
FROM "Course" c
LEFT JOIN "Lead" l ON l."interestedCourseId" = c.id
GROUP BY c.name
ORDER BY c.name;

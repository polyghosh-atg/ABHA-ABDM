INSERT INTO "Facility" (id, name, "hfrId", "hipId", "hiuId", active)
VALUES (gen_random_uuid(), 'LORDSSOFT Test Hospital', 'IN1910027023', 'IN1910027023', 'IN1910027023', true)
ON CONFLICT ("hfrId") DO UPDATE SET "hipId"='IN1910027023', "hiuId"='IN1910027023';
INSERT INTO "SoftwareSystem" (id, "facilityId", type, name, "patientKey")
SELECT gen_random_uuid(), f.id, s.type, s.name, s.pkey
FROM "Facility" f CROSS JOIN (VALUES ('HIS','LORDSSOFT HIS','mrn'),('LIMS','LORDSSOFT LIMS','labId'),('RIS','LORDSSOFT RIS','radId'),('PHARMACY','LORDSSOFT Pharmacy','rxId')) AS s(type,name,pkey)
WHERE f."hfrId"='IN1910027023'
ON CONFLICT ("facilityId", type, name) DO NOTHING;
SELECT f.name, f."hipId", s.type, s.name FROM "Facility" f LEFT JOIN "SoftwareSystem" s ON s."facilityId"=f.id WHERE f."hfrId"='IN1910027023';

-- AlterTable: сначала необязательная колонка и backfill для существующих строк
ALTER TABLE "game_sessions" ADD COLUMN "start_date" DATE,
ADD COLUMN "end_date" DATE;

-- Backfill: существующие сессии считаются начавшимися в день миграции
UPDATE "game_sessions" SET "start_date" = CURRENT_DATE WHERE "start_date" IS NULL;

-- Обязательная дата начала
ALTER TABLE "game_sessions" ALTER COLUMN "start_date" SET NOT NULL;

-- CreateEnum
CREATE TYPE "session_format" AS ENUM ('one_shot', 'campaign');

-- CreateTable
CREATE TABLE "game_sessions" (
    "id" UUID NOT NULL,
    "master_id" UUID NOT NULL,
    "format" "session_format" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "max_players" INTEGER NOT NULL,
    "planned_sessions" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "game_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "game_sessions_master_id_idx" ON "game_sessions"("master_id");

-- AddForeignKey
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_master_id_fkey" FOREIGN KEY ("master_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

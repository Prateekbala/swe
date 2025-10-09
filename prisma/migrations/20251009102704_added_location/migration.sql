/*
  Warnings:

  - Added the required column `location` to the `WaterQuality` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "WaterQuality" ADD COLUMN     "location" TEXT NOT NULL;

/*
  Warnings:

  - A unique constraint covering the columns `[CPF]` on the table `Vote` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Vote_CPF_key" ON "Vote"("CPF");

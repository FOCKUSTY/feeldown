-- AlterTable
ALTER TABLE "User" ADD COLUMN     "canPost" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isAdmin" BOOLEAN NOT NULL DEFAULT false;

-- DropEnum
DROP TYPE "FriendshipStatus";

import { prisma } from '@/server/prisma';
import { isUserAdmin } from '@/server/strategies';
import { ExpressUser } from '@/server/types';
import { HttpStatusCode } from '@angular/common/http';
import { Router } from 'express';
import { body, validationResult } from 'express-validator';

export const router: Router = Router();

router.get('/', async (request, response) => {
  const user = request.user as ExpressUser | undefined;
  if (!user) {
    response.sendStatus(HttpStatusCode.Unauthorized);
    return;
  }

  const rights = await prisma.user.findUnique({
    where: {
      id: user.auth.userId,
    },
    select: {
      isAdmin: true,
      canPost: true,
    },
  });

  if (!rights) {
    response.sendStatus(HttpStatusCode.NotFound);
    return;
  }

  response.json({
    data: {
      isAdmin: rights.isAdmin,
      canPost: rights.canPost,
    },
  });
});

router.post(
  '/',
  body('username').isString().trim().notEmpty(),
  body('canPost').isBoolean(),
  async (request, response) => {
    const user = request.user as ExpressUser | undefined;
    if (!user) {
      response.sendStatus(HttpStatusCode.Unauthorized);
      return;
    }

    if (!isUserAdmin(user)) {
      response.sendStatus(HttpStatusCode.Forbidden);
      return;
    }

    const errors = validationResult(request);
    if (!errors.isEmpty()) {
      response.status(400).json({ errors: errors.array() });
      return;
    }

    const { username, canPost } = request.body;

    const publisher = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });
    if (!publisher) {
      response
        .status(HttpStatusCode.NotFound)
        .json({ text: `user with username ${username} not found` });

      return;
    }

    const updated = await prisma.user.update({
      where: { username },
      data: { canPost },
    });

    response.json({ data: updated });
  },
);

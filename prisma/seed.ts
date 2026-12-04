import { auth } from "@/core/identity/container";
import { prisma } from "@/core/shared/infrastructure/prisma/prismaClient";

// Development user. Created through Better Auth so the password is hashed exactly as in a real sign-up.
const DEV_USER = {
    name: "AutoFork Dev",
    email: "dev@autofork.test",
    password: "autofork-dev",
};

async function seedDevUser() {
    const existing = await prisma.user.findUnique({ where: { email: DEV_USER.email } });
    if (existing) {
        console.log(`Seed: ${DEV_USER.email} already exists, skipping.`);
        return;
    }
    await auth.api.signUpEmail({ body: DEV_USER });
    await prisma.user.update({ where: { email: DEV_USER.email }, data: { emailVerified: true } });
    console.log(`Seed: created ${DEV_USER.email} (password: ${DEV_USER.password}).`);
}

seedDevUser()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());

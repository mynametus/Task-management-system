import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

function hash(password: string) {
  return bcrypt.hashSync(password, 10);
}

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      password: hash("admin123"),
      role: "ADMIN",
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@example.com" },
    update: {},
    create: {
      email: "manager@example.com",
      name: "Manager User",
      password: hash("manager123"),
      role: "MANAGER",
    },
  });

  const member1 = await prisma.user.upsert({
    where: { email: "member1@example.com" },
    update: {},
    create: {
      email: "member1@example.com",
      name: "Member One",
      password: hash("member123"),
      role: "MEMBER",
    },
  });

  const member2 = await prisma.user.upsert({
    where: { email: "member2@example.com" },
    update: {},
    create: {
      email: "member2@example.com",
      name: "Member Two",
      password: hash("member123"),
      role: "MEMBER",
    },
  });

  const project1 = await prisma.project.upsert({
    where: { id: "seed-project-1" },
    update: {},
    create: {
      id: "seed-project-1",
      name: "Website Redesign",
      description: "Redesign company website with modern stack",
      ownerId: manager.id,
      members: {
        create: [
          { userId: manager.id, role: "MANAGER" },
          { userId: member1.id, role: "MEMBER" },
          { userId: member2.id, role: "MEMBER" },
        ],
      },
    },
    include: { members: true },
  });

  const project2 = await prisma.project.upsert({
    where: { id: "seed-project-2" },
    update: {},
    create: {
      id: "seed-project-2",
      name: "Mobile App",
      description: "New mobile application project",
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: "MANAGER" },
          { userId: manager.id, role: "MEMBER" },
        ],
      },
    },
    include: { members: true },
  });

  await prisma.task.deleteMany({
    where: { projectId: { in: [project1.id, project2.id] } },
  });

  const now = new Date();
  const inAWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  await prisma.task.createMany({
    data: [
      { title: "Design new landing page", description: "Create modern landing page", status: "TODO", priority: "HIGH", projectId: project1.id, assigneeId: member1.id, dueDate: inAWeek },
      { title: "Implement auth flow", description: "Login, register, JWT", status: "IN_PROGRESS", priority: "HIGH", projectId: project1.id, assigneeId: manager.id, dueDate: inTwoWeeks },
      { title: "Setup API documentation", description: "Swagger/OpenAPI for backend", status: "REVIEW", priority: "MEDIUM", projectId: project1.id, assigneeId: member2.id, dueDate: now },
      { title: "Fix responsive layout", description: "Mobile and tablet breakpoints", status: "DONE", priority: "MEDIUM", projectId: project1.id, assigneeId: member1.id },
      { title: "App onboarding flow", description: "First-time user onboarding", status: "TODO", priority: "HIGH", projectId: project2.id, assigneeId: manager.id, dueDate: inTwoWeeks },
      { title: "Push notifications", description: "Integrate push notification service", status: "IN_PROGRESS", priority: "MEDIUM", projectId: project2.id, assigneeId: member2.id, dueDate: inAWeek },
    ],
  });

  console.log("Seed completed:");
  console.log("  Users: admin@example.com (admin123), manager@example.com (manager123), member1@example.com, member2@example.com (member123)");
  console.log("  Projects: Website Redesign, Mobile App");
  console.log("  Tasks: 6 tasks across projects");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

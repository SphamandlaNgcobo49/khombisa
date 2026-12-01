const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  let project = await prisma.project.findFirst();
  if (!project) {
    project = await prisma.project.create({
      data: {
        name: "Acme CRM",
        allowedDomains: "*",
      },
    });
  }

  const existingGuides = await prisma.guide.findMany({
    where: { projectId: project.id },
  });

  if (existingGuides.length === 0) {
    await prisma.guide.create({
      data: {
        projectId: project.id,
        title: "Acme CRM Quick Start",
        description: "Essential setup tour for new team members",
        targetRoles: "all",
        autoStartNewUsers: true,
        steps: {
          create: [
            {
              stepOrder: 1,
              selector: '[data-testid="create-project-btn"]',
              title: "Create Your First Project",
              content: "Click this button to spin up a new CRM pipeline workspace for your team.",
              advanceOn: "click",
            },
            {
              stepOrder: 2,
              selector: '[data-testid="analytics-nav"]',
              title: "Track Team Analytics",
              content: "Monitor user activity, sales pipelines, and conversion metrics in real-time.",
              advanceOn: "next_button",
            },
            {
              stepOrder: 3,
              selector: '[data-testid="billing-card"]',
              title: "Manage Subscription & Seats",
              content: "Keep track of active team seats and manage billing invoices directly here.",
              advanceOn: "next_button",
            },
          ],
        },
      },
    });

    await prisma.guide.create({
      data: {
        projectId: project.id,
        title: "Admin Account Configuration",
        description: "Configure workspace settings and permissions",
        targetRoles: "admin",
        autoStartNewUsers: false,
        steps: {
          create: [
            {
              stepOrder: 1,
              selector: '[data-testid="settings-nav"]',
              title: "Open Settings",
              content: "Configure workspace branding, invite team members, and manage access roles.",
              advanceOn: "next_button",
            },
            {
              stepOrder: 2,
              selector: '[data-testid="billing-card"]',
              title: "Seats & Licenses",
              content: "Review active growth seats and download VAT invoice receipts.",
              advanceOn: "next_button",
            },
          ],
        },
      },
    });

    console.log("Seeded sample guides successfully!");
  } else {
    console.log(`Project has ${existingGuides.length} existing guides.`);
  }

  const existingResources = await prisma.resourceLink.findMany({
    where: { projectId: project.id },
  });

  if (existingResources.length === 0) {
    await prisma.resourceLink.createMany({
      data: [
        {
          projectId: project.id,
          title: "Acme CRM Official Documentation",
          url: "https://example.com/docs",
          category: "documentation",
          description: "Comprehensive guide to configuring pipelines, webhooks, and team roles.",
        },
        {
          projectId: project.id,
          title: "Sales Pipeline Video Masterclass",
          url: "https://youtube.com",
          category: "video",
          description: "A 5-minute video walkthrough on closing deals and forecasting revenue.",
        },
        {
          projectId: project.id,
          title: "Support Help Desk",
          url: "https://example.com/support",
          category: "support",
          description: "Contact the support team 24/7 or submit a ticket.",
        },
      ],
    });
    console.log("Seeded sample resources successfully!");
  } else {
    console.log(`Project has ${existingResources.length} existing resources.`);
  }
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());

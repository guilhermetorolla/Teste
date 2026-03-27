import type { IWhiteLabelRepository, WhiteLabelConfig } from "@domain/repositories/IWhiteLabelRepository";
import { prisma } from "./client";

export class PrismaWhiteLabelRepository implements IWhiteLabelRepository {
  async getConfig(): Promise<WhiteLabelConfig> {
    let config = await prisma.whiteLabel.findUnique({ where: { id: "default" } });

    if (!config) {
      config = await prisma.whiteLabel.create({
        data: {
          id: "default",
          companyName: "IbiúNET Reconhece",
          companyLogo: "https://api.dicebear.com/8.x/initials/svg?seed=IR",
          primaryColor: "#1e3a5f",
          secondaryColor: "#f59e0b",
          accentColor: "#10b981",
          textColor: "#1f2937",
          backgroundColor: "#f9fafb",
          favicon: "https://api.dicebear.com/8.x/initials/svg?seed=IR",
          customCss: "",
        },
      });
    }

    return config as WhiteLabelConfig;
  }

  async updateConfig(data: Partial<Omit<WhiteLabelConfig, 'id' | 'updatedAt'>>, updatedBy?: string): Promise<WhiteLabelConfig> {
    const config = await prisma.whiteLabel.upsert({
      where: { id: "default" },
      update: {
        ...data,
        updatedBy,
      },
      create: {
        id: "default",
        companyName: data.companyName || "IbiúNET Reconhece",
        companyLogo: data.companyLogo,
        primaryColor: data.primaryColor || "#1e3a5f",
        secondaryColor: data.secondaryColor || "#f59e0b",
        accentColor: data.accentColor || "#10b981",
        textColor: data.textColor || "#1f2937",
        backgroundColor: data.backgroundColor || "#f9fafb",
        favicon: data.favicon,
        customCss: data.customCss,
        updatedBy,
      },
    });

    return config as WhiteLabelConfig;
  }

  async resetToDefaults(): Promise<WhiteLabelConfig> {
    const config = await prisma.whiteLabel.upsert({
      where: { id: "default" },
      update: {
        companyName: "IbiúNET Reconhece",
        companyLogo: "https://api.dicebear.com/8.x/initials/svg?seed=IR",
        primaryColor: "#1e3a5f",
        secondaryColor: "#f59e0b",
        accentColor: "#10b981",
        textColor: "#1f2937",
        backgroundColor: "#f9fafb",
        favicon: "https://api.dicebear.com/8.x/initials/svg?seed=IR",
        customCss: "",
      },
      create: {
        id: "default",
        companyName: "IbiúNET Reconhece",
        companyLogo: "https://api.dicebear.com/8.x/initials/svg?seed=IR",
        primaryColor: "#1e3a5f",
        secondaryColor: "#f59e0b",
        accentColor: "#10b981",
        textColor: "#1f2937",
        backgroundColor: "#f9fafb",
        favicon: "https://api.dicebear.com/8.x/initials/svg?seed=IR",
        customCss: "",
      },
    });

    return config as WhiteLabelConfig;
  }
}

import { defineConfig } from "@prisma/config";

export default defineConfig({
  earlyAccess: true,
  schema: {
    datasource: {
      url: "file:./prisma/dev.db",
    },
  },
});

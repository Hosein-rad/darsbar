import createNextIntlPlugin from "next-intl/plugin";

export default createNextIntlPlugin()(
  process.env.DARSBAR_DESK === "1"
    ? { agentRules: false, experimental: { agentUpgrade: false } }
    : {},
);

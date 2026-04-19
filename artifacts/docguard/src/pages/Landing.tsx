import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, FileCheck, AlertTriangle, BarChart3, Globe, Zap, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const features = [
  { icon: Shield, title: "AI Forensic Analysis", desc: "Claude AI performs deep forensic analysis — fonts, seals, signatures, metadata." },
  { icon: FileCheck, title: "Explainable Verdicts", desc: "Every finding explained in plain English with severity levels and annotated regions." },
  { icon: BarChart3, title: "Risk Score 0-100", desc: "Color-coded risk gauge: green for Authentic, yellow for Suspicious, red for Forged." },
  { icon: Globe, title: "Multi-Language UI", desc: "Full support for English, Hindi, Tamil, Telugu, and Bengali." },
  { icon: AlertTriangle, title: "Batch Analysis", desc: "Verify up to 5 documents at once with a summary verdict table." },
  { icon: Zap, title: "Instant Reports", desc: "Download professional PDF forensic reports or export raw JSON data." },
];

const docTypes = [
  "Marksheet", "Certificate", "Aadhaar Card", "PAN Card",
  "Passport", "Degree Certificate", "Income Proof", "Other",
];

export default function Landing() {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen"
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 dark:from-indigo-950 dark:via-slate-900 dark:to-cyan-950 text-white py-24 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
            className="flex justify-center mb-8"
          >
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="bg-indigo-500/20 border border-indigo-400/30 rounded-full p-6"
              >
                <Shield className="w-16 h-16 text-cyan-400" />
              </motion.div>
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-cyan-400/30"
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-6xl font-black tracking-tight mb-4"
          >
            DocGuard <span className="text-cyan-400">AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl md:text-2xl font-semibold text-indigo-200 mb-4"
          >
            {t("landing.hero")}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            {t("landing.subtitle")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/upload">
              <Button size="lg" className="bg-indigo-500 hover:bg-indigo-600 text-white px-8 py-3 text-base font-semibold rounded-xl shadow-lg shadow-indigo-500/25">
                <Shield className="w-5 h-5 mr-2" />
                {t("landing.startVerification")}
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8 py-3 text-base font-semibold rounded-xl backdrop-blur-sm">
                {t("landing.viewDemo")}
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { value: "10,000+", label: t("landing.stat1") },
              { value: "98.2%", label: t("landing.stat2") },
              { value: "8", label: t("landing.stat3") },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-4"
              >
                <div className="text-2xl md:text-4xl font-black text-primary">{stat.value}</div>
                <div className="text-xs md:text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Forensic Intelligence, Explained
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Every analysis is powered by Claude AI and designed to give verification officers clear, actionable verdicts.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  className="p-6 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all"
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Document Types */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="text-2xl font-bold mb-2">Supported Document Types</h2>
            <p className="text-muted-foreground">DocGuard AI auto-detects and analyzes all major Indian and international document formats</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex flex-wrap gap-3 justify-center"
          >
            {docTypes.map((type) => (
              <span key={type} className="px-4 py-2 rounded-full bg-card border border-border text-sm font-medium">
                {type}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-center">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Lock className="w-12 h-12 mx-auto mb-4 opacity-80" />
            <h2 className="text-3xl font-bold mb-4">Ready to verify a document?</h2>
            <p className="text-indigo-100 mb-8 max-w-xl mx-auto">Upload any document and get a detailed forensic analysis in seconds.</p>
            <Link href="/upload">
              <Button size="lg" className="bg-white text-indigo-600 hover:bg-indigo-50 font-semibold px-8 rounded-xl">
                Start Verification
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}

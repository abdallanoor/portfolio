import { useTranslations } from "next-intl";
import SectionHeader from "../section-header";
import ContactLinks from "../contact-links";
import { ScrollReveal } from "@/components/scroll-reveal";

export default function Contact() {
  const t = useTranslations("contact");
  return (
    // Same editorial grid as About / Projects (header start, content end).
    // The bottom padding is trimmed so the footer follows the last row
    // instead of floating under a big empty band.
    <section
      className="section container pb-8 md:pb-10 lg:pb-12"
      id="contact"
    >
      <div className="md:col-span-2">
        <ScrollReveal width="100%" delay={0.4}>
          <SectionHeader title={t("title")} description={t("description")} />
        </ScrollReveal>
      </div>
      <div className="md:col-span-3">
        <ContactLinks delay={0.6} />
      </div>
    </section>
  );
}

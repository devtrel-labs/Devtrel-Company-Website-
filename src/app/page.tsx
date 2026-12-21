import Directory from "@/components/agency/Directory";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Pillars from "@/components/Pillars";
import Services from "@/components/Services";
import Process from "@/components/chapters/Process";
import Studio from "@/components/Studio";
import Handoff from "@/components/chapters/Handoff";
import Quality from "@/components/Quality";
import FAQ from "@/components/chapters/FAQ";
import Footer from "@/components/Footer";
import BookingSection from "@/components/booking/BookingSection";
import ProjectDialogs from "@/components/dialogs/ProjectDialogs";
import MotionController from "@/components/motion/MotionController";
import ChapterMotion from "@/components/chapters/ChapterMotion";

import "@/styles/main.css";
import "@/styles/services.css";
import "@/styles/dialogs.css";
import "@/styles/typography.css";
import "@/styles/chapters.css";
import "@/styles/home.css";
import "@/styles/pillars.css";
import "@/styles/social.css";

import "@/styles/directory.css";
export default function Home() {
  return (
    <>
      <Header home />
      <main id="top">
        <Hero />
        <Pillars />
        <Services />
        <Process />
        <Studio />
        <Handoff />
        <Quality />
        <FAQ />
        <BookingSection
          id="book-a-meeting"
          label="Book a meeting"
          title="Ready to talk? Pick a time."
          tone="dark"
        />
      </main>
      <Footer />
      <Directory />
      <ProjectDialogs />
      <MotionController />
      <ChapterMotion />
    </>
  );
}

import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { LogoMarquee } from '../components/LogoMarquee';
import ProjectsSection from '../components/ProjectsSection';
import { ServicesSection } from '../components/ServicesSection';
import { ProblemsSection } from '../components/ProblemsSection';
import { AboutSection } from '../components/AboutSection';
import { InvestorsSection } from '../components/InvestorsSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <LogoMarquee />
      <ProjectsSection />        
      <ServicesSection />
      <ProblemsSection />
      <AboutSection />
      <InvestorsSection />
    </>
  );
}

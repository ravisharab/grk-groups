
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Contact from './components/Contact';
import KidsGame from './components/KidsGame';
import FounderBadge from './components/FounderBadge';

import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import FashionPage from './pages/FashionPage';
import FashionAdminPage from './pages/FashionAdminPage';
import ProductDetailsPage from './pages/ProductDetailsPage';

// GRK Tech Academy

import InterviewPrepPage from './pages/InterviewPrepPage';
import InterviewQuestionsPage from './pages/InterviewQuestionsPage';

// Analytics

import { Analytics } from '@vercel/analytics/react';
import VisitorAnalytics from './components/VisitorAnalytics';
import JobsPage from './pages/JobsPage';
import SopiralaPage from './pages/sopirala/SopiralaPage';
import KidsPythonPage from './pages/KidsPythonPage';

// Existing GRK Groups Homepage

function HomePage() {
  return (
    <main>

      <Hero />

      <About />

      <Services />

      <section
        id="projects"
        className="bg-white px-6 py-24 text-center"
      >

        <h2 className="text-4xl font-bold text-slate-900">

          Our Projects

        </h2>

        <p className="mt-5 text-slate-600">

          Explore our upcoming business solutions.

        </p>

      </section>

      <Contact />

    </main>
  );
}

export default function App() {
  return (
  <>

      {/* Global Navigation */}

      <Navbar />

      {/* Global Founder Photograph */}

      <FounderBadge />

      {/* Website Routes */}

      <Routes>

        {/* Homepage */}

        <Route
          path="/"
          element={<HomePage />}
        />

        {/* About Us */}

        <Route
          path="/about"
          element={<AboutPage />}
        />

        {/* Services */}

        <Route
          path="/services"
          element={<ServicesPage />}
        />

        {/* GRK Fashion */}

        <Route
          path="/fashion"
          element={<FashionPage />}
        />

        {/* Fashion Product Details */}

        <Route
          path="/fashion/product/:slug"
          element={<ProductDetailsPage />}
        />

        {/* Fashion Admin Portal */}

        <Route
          path="/fashion/admin"
          element={<FashionAdminPage />}
        />

        {/* GRK Tech Academy Landing Page */}

        <Route
          path="/interview"
          element={<InterviewPrepPage />}
        />

        {/* Technology Interview Questions */}

        <Route
          path="/interview/:technology"
          element={<InterviewQuestionsPage />}
        />
        <Route
  path="/sopirala"
  element={<SopiralaPage />}
/>

        <Route path="/kids-python" element={<KidsPythonPage />} />
        <Route path="/jobs" element={<JobsPage />} />
      </Routes>

      {/* Website Footer */}

     <footer className="flex h-[100px] shrink-0 items-start justify-center bg-[#06152f] px-4 pt-3 text-center text-xs text-slate-300">
  © {new Date().getFullYear()} GRK Groups. All rights reserved.
</footer>

      {/* Existing Kids Gaming Zone */}

      <KidsGame />

      {/* Vercel Analytics */}

      <Analytics />

      {/* Visitor Analytics Dashboard */}

      <VisitorAnalytics />
      {/* Global Interview Voice Player */}

      </>
  );
}

import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  HeartHandshake,
  TestTube,
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  MapPin,
  Sparkles,
  Award,
  Users,
  Info,
  ArrowRight,
  ShieldAlert,
  Activity,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { Region12TestingCenters } from './Region12TestingCenters';

export const HIVInformationModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'nature' | 'transmission' | 'testing' | 'centers' | 'stigma'>('nature');

  const localHubs = [
    {
      name: 'South Cotabato Provincial Hospital - Social Hygiene Clinic',
      location: 'Koronadal City, South Cotabato',
      services: 'Free Confidential Testing, ART Refill, CD4 Count, Pre/Post-Test Counseling',
      contact: '(083) 228-2385',
      type: 'Primary Treatment Hub',
    },
    {
      name: 'Dr. Jorge P. Royeca Hospital HIV Treatment Hub',
      location: 'General Santos City',
      services: 'Comprehensive ART, Confirmatory GeneXpert, Infectious Disease Specialists',
      contact: '(083) 552-3152',
      type: 'Regional Treatment Hub',
    },
    {
      name: 'Koronadal City Health Office - RHU',
      location: 'City Proper, Koronadal',
      services: 'Rapid HIV Testing, PrEP / PEP Counseling, Community Screening',
      contact: '(083) 228-3920',
      type: 'Community Screening Facility',
    },
    {
      name: 'Polomolok & Surallah Municipal Health Centers',
      location: 'Polomolok & Surallah, South Cotabato',
      services: 'HIV Rapid Testing Kits, Referral & Social Worker Guidance',
      contact: 'Local RHU Health Desks',
      type: 'Municipal Health Unit',
    },
  ];

  return (
    <div id="section-info" className="bg-[#1E293B] border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl mb-8 transition-all">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/15 text-indigo-400 rounded-xl border border-indigo-500/20 shadow-inner">
              <BookOpen className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                  Public Health Module
                </span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  Region 12 Directory Included
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                HIV Education, Testing Protocols & Regional Testing Hubs
              </h2>
            </div>
          </div>
          <p className="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
            Essential epidemiological knowledge, step-by-step kit submission guidelines, social stigma reduction, and nearest DOH testing centers per municipality across Region XII (SOCCSKSARGEN).
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap bg-[#0B0E14] p-1.5 rounded-xl border border-slate-800 gap-1.5 w-full lg:w-auto">
          <button
            onClick={() => setActiveTab('nature')}
            className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'nature'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Info className="w-4 h-4 text-indigo-300" />
            <span>Nature of HIV</span>
          </button>

          <button
            onClick={() => setActiveTab('transmission')}
            className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'transmission'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-300" />
            <span>Transmission & Myths</span>
          </button>

          <button
            onClick={() => setActiveTab('testing')}
            className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'testing'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <TestTube className="w-4 h-4 text-teal-300" />
            <span>Testing Kits & Protocol</span>
          </button>

          <button
            onClick={() => setActiveTab('centers')}
            className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'centers'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <MapPin className="w-4 h-4 text-emerald-300" />
            <span>Nearest Testing Centers</span>
          </button>

          <button
            onClick={() => setActiveTab('stigma')}
            className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'stigma'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <HeartHandshake className="w-4 h-4 text-amber-300" />
            <span>Negating The Stigma</span>
          </button>
        </div>
      </div>

      {/* TAB 1: NATURE OF HIV */}
      {activeTab === 'nature' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between shadow-md">
              <div>
                <div className="flex items-center gap-3 text-indigo-400 mb-3">
                  <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                    <Activity className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-white">What is HIV?</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong>HIV (Human Immunodeficiency Virus)</strong> is a virus that targets and weakens the body&apos;s immune system by destroying <strong>CD4 helper T-cells</strong>, which defend against infections.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Viral Pathogen</span>
                <span className="text-indigo-400 font-semibold">Immunology</span>
              </div>
            </div>

            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between shadow-md">
              <div>
                <div className="flex items-center gap-3 text-emerald-400 mb-3">
                  <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-white">HIV vs AIDS</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  HIV is the virus itself. <strong>AIDS (Acquired Immunodeficiency Syndrome)</strong> is the advanced clinical stage occurring only if HIV remains untreated over many years and CD4 drops below 200.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Clinical Stages</span>
                <span className="text-emerald-400 font-semibold">Treatable</span>
              </div>
            </div>

            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between shadow-md">
              <div>
                <div className="flex items-center gap-3 text-teal-400 mb-3">
                  <div className="p-2.5 bg-teal-500/10 rounded-xl border border-teal-500/20">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-white">U = U Science</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong>Undetectable = Untransmittable.</strong> Individuals adhering to daily Antiretroviral Therapy (ART) with an undetectable viral load <em>cannot sexually transmit HIV</em> to anyone.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Global Medical Fact</span>
                <span className="text-teal-400 font-semibold">WHO & DOH Consensus</span>
              </div>
            </div>
          </div>

          {/* Detailed Clinical Continuum */}
          <div className="bg-[#0B0E14] p-6 sm:p-7 rounded-2xl border border-slate-800 space-y-5">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              The Modern Healthcare Continuum & Daily ART Management
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-slate-300 leading-relaxed">
              <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700/80 shadow-sm">
                <div className="flex items-center gap-2 text-indigo-300 font-bold mb-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">1</span>
                  <h4>Early Screening & Rapid ART Initiation</h4>
                </div>
                <p className="text-slate-300">
                  When diagnosed early, modern single-pill daily ART regimens suppress viral replication within 1 to 3 months, preventing immune deterioration and maintaining high quality of life.
                </p>
              </div>

              <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700/80 shadow-sm">
                <div className="flex items-center gap-2 text-emerald-300 font-bold mb-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">2</span>
                  <h4>Normal Life Expectancy</h4>
                </div>
                <p className="text-slate-300">
                  People living with HIV who take prescribed medications consistently have identical life expectancies, career outcomes, and family planning possibilities as uninfected individuals.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSMISSION & MYTHS */}
      {activeTab === 'transmission' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Transmission Modes */}
            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800">
              <h3 className="text-base font-bold text-rose-400 mb-5 flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
                Proven Transmission Pathways
              </h3>

              <div className="space-y-4">
                <div className="p-4 bg-[#1E293B] rounded-xl border border-slate-700 flex items-start gap-3.5">
                  <div className="p-2.5 bg-rose-500/15 text-rose-400 rounded-xl shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Unprotected Intercourse</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Condomless intercourse with a partner who has an unsuppressed HIV viral load. Suppressed partners on ART cannot transmit HIV.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-[#1E293B] rounded-xl border border-slate-700 flex items-start gap-3.5">
                  <div className="p-2.5 bg-rose-500/15 text-rose-400 rounded-xl shrink-0">
                    <TestTube className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Blood-to-Blood Exposure</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Sharing unsterilized syringes, needles, tattoo equipment, or direct exposure to unmonitored blood products.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-[#1E293B] rounded-xl border border-slate-700 flex items-start gap-3.5">
                  <div className="p-2.5 bg-rose-500/15 text-rose-400 rounded-xl shrink-0">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Mother-to-Child (Vertical)</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Transmission during pregnancy, delivery, or breastfeeding if the mother is not on ART. Proper ART reduces risk to &lt;1%.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Myths Debunked */}
            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800">
              <h3 className="text-base font-bold text-emerald-400 mb-5 flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                How HIV CANNOT Be Transmitted (Myths Debunked)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  'Hugging, holding hands, or handshakes',
                  'Sharing plates, utensils, or water glasses',
                  'Mosquitoes, ticks, or insect bites',
                  'Using public toilets, pools, or gym showers',
                  'Saliva, tears, sweat, coughing, or sneezing',
                  'Working, living, or studying in the same space',
                ].map((myth, idx) => (
                  <div key={idx} className="p-3.5 bg-[#1E293B] rounded-xl border border-slate-700 flex items-center gap-3">
                    <XCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span className="text-xs text-slate-200 font-medium">{myth}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300 leading-relaxed flex items-start gap-2.5">
                <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Epidemiological Fact:</strong> HIV dies rapidly when exposed to air and cannot live or reproduce outside human body fluids.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TESTING KITS & HUBS */}
      {activeTab === 'testing' && (
        <div className="space-y-6">
          {/* Step-by-Step Self-Testing Guidance */}
          <div className="bg-[#0B0E14] p-6 sm:p-7 rounded-2xl border border-slate-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2.5">
                <TestTube className="w-5 h-5 text-teal-400" />
                HIV Self-Testing Kit Usage & Protocol
              </h3>
              <span className="text-xs font-semibold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20">
                15-Minute Rapid Result
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-[#1E293B] rounded-2xl border border-slate-700/80 flex flex-col justify-between hover:border-slate-600 transition">
                <div>
                  <div className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center font-extrabold text-sm mb-3 border border-teal-500/30">
                    1
                  </div>
                  <h4 className="font-bold text-sm text-white mb-1.5">Kit Preparation</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Check the expiration date on the package. Ensure oral swab or sterile lancet seal is unbroken.
                  </p>
                </div>
              </div>

              <div className="p-5 bg-[#1E293B] rounded-2xl border border-slate-700/80 flex flex-col justify-between hover:border-slate-600 transition">
                <div>
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-extrabold text-sm mb-3 border border-indigo-500/30">
                    2
                  </div>
                  <h4 className="font-bold text-sm text-white mb-1.5">Swab or Blood Drop</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Swab upper and lower gums once with the collector, OR touch a single blood drop with the buffer strip.
                  </p>
                </div>
              </div>

              <div className="p-5 bg-[#1E293B] rounded-2xl border border-slate-700/80 flex flex-col justify-between hover:border-slate-600 transition">
                <div>
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-extrabold text-sm mb-3 border border-purple-500/30">
                    3
                  </div>
                  <h4 className="font-bold text-sm text-white mb-1.5">Wait 15–20 Minutes</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Insert stick upright in developer buffer. Wait 15 to 20 minutes for lines to resolve cleanly.
                  </p>
                </div>
              </div>

              <div className="p-5 bg-[#1E293B] rounded-2xl border border-slate-700/80 flex flex-col justify-between hover:border-slate-600 transition">
                <div>
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-extrabold text-sm mb-3 border border-emerald-500/30">
                    4
                  </div>
                  <h4 className="font-bold text-sm text-white mb-1.5">Reading & Linkage</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong>1 Line:</strong> Non-Reactive.<br />
                    <strong>2 Lines:</strong> Reactive — visit local hub below for 100% free confirmatory test.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Local Testing Hubs Directory */}
          <div className="bg-[#0B0E14] p-6 sm:p-7 rounded-2xl border border-slate-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2.5">
                  <MapPin className="w-5 h-5 text-indigo-400" />
                  DOH-Accredited HIV Treatment Hubs in South Cotabato & Region XII
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  All centers offer confidential testing, free ART medication refills, and counseling.
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 whitespace-nowrap">
                100% Free & Anonymous
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {localHubs.map((hub, idx) => (
                <div key={idx} className="p-5 bg-[#1E293B] rounded-xl border border-slate-700/80 hover:border-indigo-500/50 transition">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-bold text-sm text-white">{hub.name}</h4>
                    <span className="text-xs bg-slate-800 text-indigo-300 px-2 py-0.5 rounded-full font-mono font-medium shrink-0 border border-slate-700">
                      {hub.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    {hub.location}
                  </p>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    <strong className="text-slate-200">Services:</strong> {hub.services}
                  </p>
                  <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                    <span className="text-teal-400 font-semibold">📞 {hub.contact}</span>
                    <span className="text-slate-400 text-[11px]">Walk-Ins Welcome</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Prompt to view full Region 12 Municipality Directory */}
            <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-300">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Looking for centers in other municipalities across Region 12?</h4>
                  <p className="text-xs text-slate-300">Explore complete health center listings for South Cotabato, Gensan, Cotabato Province, Sultan Kudarat, Sarangani & Cotabato City.</p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('centers')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 whitespace-nowrap shrink-0 shadow-md shadow-indigo-600/30"
              >
                <span>Browse Region 12 Directory</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: NEAREST TESTING CENTERS (REGION 12) */}
      {activeTab === 'centers' && (
        <Region12TestingCenters />
      )}

      {/* TAB 5: NEGATING THE STIGMA */}
      {activeTab === 'stigma' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-purple-950/80 p-6 sm:p-8 rounded-2xl border border-indigo-500/30 shadow-xl">
            <div className="flex items-center gap-3 text-indigo-300 mb-3">
              <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-400 border border-indigo-500/30">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-white">Negating The Stigma: Empowering Communities</h3>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed max-w-4xl">
              Social fear and societal stigma are the primary obstacles keeping individuals from knowing their status early. When testing is normalized like any routine medical check, individuals seek early diagnosis, start ART immediately, and protect themselves and their partners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
              <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Normalizing HIV Screening
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Treating HIV testing like routine blood pressure or sugar tests eliminates anxiety and encourages proactive personal health management.
              </p>
            </div>

            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
              <div className="flex items-center gap-2.5 text-purple-400 font-bold text-sm">
                <Lock className="w-5 h-5 text-purple-400" />
                Legal Protection (RA 11166)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Under the Philippine HIV Policy Act, testing is strictly confidential. Mandatory disclosure, workplace firing, or medical service denial is unlawful.
              </p>
            </div>

            <div className="bg-[#0B0E14] p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                <Users className="w-5 h-5 text-amber-400" />
                Supportive Community Words
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Using respectful terminology (&quot;People Living with HIV&quot;) builds an inclusive culture where everyone feels safe getting tested.
              </p>
            </div>
          </div>

          {/* Action Callout */}
          <div className="bg-[#0B0E14] p-6 sm:p-7 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="font-bold text-sm sm:text-base text-white flex items-center justify-center sm:justify-start gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Know Your Status — Protect Yourself & Loved Ones
              </h4>
              <p className="text-xs text-slate-400">
                Testing across South Cotabato is free, confidential, and friendly. Take control of your health today.
              </p>
            </div>

            <a
              href="https://doh.gov.ph"
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Visit DOH Health Portal</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};


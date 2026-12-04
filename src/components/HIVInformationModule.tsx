import React, { useState } from 'react';
import {
  ShieldCheck,
  HeartPulse,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  BookOpen,
  PhoneCall,
  Stethoscope,
  Activity,
  Lock,
  Building2,
} from 'lucide-react';
import { Region12TestingCenters } from './Region12TestingCenters';

export const HIVInformationModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'prevention' | 'testing' | 'centers'>(
    'overview'
  );

  return (
    <div className="studio-card p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-bold text-rose-600 dark:text-rose-400">
              Public Health Clinical Reference
            </span>
            <span aria-hidden="true">·</span>
            <span>RA 11166 Compliant</span>
            <span aria-hidden="true">·</span>
            <span>Region XII Protocols</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            HIV Education, Prevention &amp; Care Continuum
          </h3>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center bg-[#F4F3EE] dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>HIV Basics &amp; Stages</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('prevention')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'prevention'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Prevention &amp; Transmission</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('testing')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'testing'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Testing &amp; ART Care</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('centers')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'centers'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Region XII Facilities</span>
          </button>
        </div>
      </div>

      {/* TAB 1: OVERVIEW & STAGES */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide">
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 studio-panel">
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>What is HIV and how does it differ from AIDS?</span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                <strong className="text-slate-900 dark:text-white">
                  HIV (Human Immunodeficiency Virus)
                </strong>{' '}
                targets the body&apos;s immune system, specifically CD4 T-lymphocyte cells, which
                coordinate the immune response against infections.
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-white">
                  AIDS (Acquired Immunodeficiency Syndrome)
                </strong>{' '}
                is the late clinical stage of HIV infection that occurs only when the immune system
                is severely compromised. With modern daily{' '}
                <strong className="text-teal-700 dark:text-teal-400">
                  Antiretroviral Therapy (ART)
                </strong>
                , people living with HIV achieve viral suppression and live long, healthy lives
                without progressing to AIDS.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 studio-panel">
                <span className="text-[11px] font-mono font-bold text-blue-700 dark:text-blue-400">
                  01 · ACUTE STAGE
                </span>
                <h5 className="font-extrabold text-slate-900 dark:text-white text-sm mt-1 mb-1">
                  Early Viral Replication
                </h5>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Occurs 2–4 weeks post-exposure. Individuals may experience flu-like symptoms
                  (fever, rash, sore throat) while viral load is elevated.
                </p>
              </div>

              <div className="p-4 studio-panel">
                <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400">
                  02 · CLINICAL LATENCY
                </span>
                <h5 className="font-extrabold text-slate-900 dark:text-white text-sm mt-1 mb-1">
                  Chronic Asymptomatic
                </h5>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  HIV remains active but reproduces at lower levels. Individuals often have no
                  symptoms for years, making routine screening critical.
                </p>
              </div>

              <div className="p-4 studio-panel">
                <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400">
                  03 · ADVANCED STAGE
                </span>
                <h5 className="font-extrabold text-slate-900 dark:text-white text-sm mt-1 mb-1">
                  Late Immunodeficiency
                </h5>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Without ART treatment, CD4 cell counts drop below 200 cells/mm³, increasing
                  vulnerability to opportunistic infections.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 studio-panel p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 text-xs font-bold mb-2">
                <Activity className="w-4 h-4" />
                <span>Clinical Consensus: U=U Principle</span>
              </div>
              <h4 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                Undetectable = Untransmittable
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                Extensive clinical evidence confirms that a person living with HIV who takes
                Antiretroviral Therapy (ART) daily as prescribed and maintains an{' '}
                <strong className="text-slate-900 dark:text-white">undetectable viral load</strong>{' '}
                (&lt;200 copies/mL) has effectively zero risk of sexually transmitting HIV to their
                partners.
              </p>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span className="text-slate-700 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Free ART Medication:</strong>{' '}
                    Provided at no cost at all DOH-designated Treatment Hubs in Region XII.
                  </span>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                  <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-slate-700 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">
                      Strict Confidentiality (RA 11166):
                    </strong>{' '}
                    Philippine law guarantees confidential testing and prohibits discrimination.
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                DOH Region XII CHD Hotline
              </span>
              <span className="font-mono font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>(083) 228-4526</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PREVENTION & TRANSMISSION */}
      {activeTab === 'prevention' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide">
          <div className="lg:col-span-6 studio-panel p-5 space-y-3">
            <h4 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Verified Modes of HIV Transmission</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              HIV is transmitted only through specific body fluids (blood, semen, pre-seminal fluid,
              rectal fluids, vaginal fluids, and breast milk) from a person with a detectable viral
              load:
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">
                  1. Unprotected Sexual Contact
                </strong>
                <span className="text-slate-600 dark:text-slate-400">
                  Anal or vaginal sex without consistent condom use or PrEP protection remains the
                  primary transmission vector in Region XII.
                </span>
              </div>
              <div className="p-3 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">
                  2. Sharing Needles or Syringes
                </strong>
                <span className="text-slate-600 dark:text-slate-400">
                  Direct blood-to-blood exposure via shared injection equipment.
                </span>
              </div>
              <div className="p-3 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">
                  3. Perinatal (Mother-to-Child)
                </strong>
                <span className="text-slate-600 dark:text-slate-400">
                  During pregnancy, childbirth, or breastfeeding—preventable when maternal ART is
                  initiated early.
                </span>
              </div>
            </div>
            <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Not Transmitted By:</strong>{' '}
              Saliva, sweat, tears, casual contact, hugging, sharing food/utensils, mosquito bites,
              or swimming pools.
            </div>
          </div>

          <div className="lg:col-span-6 studio-panel p-5 space-y-3">
            <h4 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>Evidence-Based Prevention Protocols</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Combination prevention layers biomedical and behavioral interventions to reduce
              transmission risk by up to 99%:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-teal-700 dark:text-teal-400 font-bold block mb-1">
                  PrEP (Pre-Exposure Prophylaxis)
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Daily or event-driven oral medication taken by HIV-negative individuals that
                  reduces sexual HIV acquisition risk by ~99%.
                </p>
              </div>
              <div className="p-3.5 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-blue-700 dark:text-blue-400 font-bold block mb-1">
                  PEP (Post-Exposure Prophylaxis)
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Emergency 28-day antiretroviral course started within 72 hours of a potential
                  high-risk exposure.
                </p>
              </div>
              <div className="p-3.5 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-amber-700 dark:text-amber-400 font-bold block mb-1">
                  Consistent Barrier Protection
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Correct and consistent use of condoms and water/silicone-based lubricants prevents
                  both HIV and other STIs.
                </p>
              </div>
              <div className="p-3.5 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-rose-700 dark:text-rose-400 font-bold block mb-1">
                  Routine Quarterly Screening
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Regular confidential testing every 3–6 months at local RHUs, Social Hygiene Clinics,
                  or Treatment Hubs.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TESTING & CARE CONTINUUM */}
      {activeTab === 'testing' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-slide">
          <div className="p-5 studio-panel flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                STEP 01
              </span>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-base mt-1 mb-2">
                Confidential Counseling &amp; Consent
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Visit any accredited RHU, Social Hygiene Clinic, or Treatment Hub. Under RA 11166,
                individuals aged 15 and older can consent to HIV testing without parental approval.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Duration: ~10–15 minutes
            </div>
          </div>

          <div className="p-5 studio-panel flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                STEP 02
              </span>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-base mt-1 mb-2">
                Rapid HIV Screening Assay
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                A simple finger-prick or venous blood sample is tested for HIV antibodies and p24
                antigen. Rapid screening is free at public health facilities.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Results ready in 15–20 minutes
            </div>
          </div>

          <div className="p-5 studio-panel flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                STEP 03
              </span>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-base mt-1 mb-2">
                Confirmatory rHIVda Testing
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                If a screening test is reactive, the sample is processed via Rapid HIV Diagnostic
                Algorithm (rHIVda) at a certified hub (such as SGH, CRMC, or SCPH) for confirmation.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Same-day / rapid hub turnaround
            </div>
          </div>

          <div className="p-5 studio-panel flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400">
                STEP 04
              </span>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-base mt-1 mb-2">
                Immediate ART &amp; Viral Suppression
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Enrollment into free Antiretroviral Therapy (ART), baseline CD4/viral load
                monitoring, and peer navigation support to achieve U=U status.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-teal-700 dark:text-teal-400 font-bold flex items-center gap-1">
              <HeartPulse className="w-3.5 h-3.5" />
              <span>100% DOH &amp; PhilHealth OHAT Covered</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EMBEDDED DIRECTORY */}
      {activeTab === 'centers' && (
        <div className="animate-fade-slide">
          <Region12TestingCenters />
        </div>
      )}
    </div>
  );
};

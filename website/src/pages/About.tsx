import { Link } from "react-router-dom";
import {
  ArrowRight,
  FlaskConical,
  Leaf,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { Seo } from "../seo/Seo";

const QUALITY_PILLARS = [
  {
    title: "Lab-tested purity",
    text: "Batches are checked for purity, potency, and safety—no contaminants and no compromises on what reaches your home.",
    Icon: FlaskConical,
  },
  {
    title: "Farm to formulation",
    text: "Traceability from trusted growers through formulation so you know the journey behind every product.",
    Icon: Leaf,
  },
  {
    title: "Trusted wellness",
    text: "Built for families who want natural, straightforward care they can rely on day after day.",
    Icon: Users,
  },
  {
    title: "Science-backed Ayurveda",
    text: "Classical Ayurvedic principles paired with modern checks—tradition with discipline, not hype.",
    Icon: Sparkles,
  },
] as const;

const LEADERS = [
  {
    name: "Shrawan Daga",
    role: "Founder & CEO",
    text: "Focused on making high-quality, trustworthy Ayurveda accessible and practical in daily life.",
  },
  {
    name: "Krishna Daga",
    role: "Co-Founder",
    text: "Leads transparent sourcing, fair pricing, and delivery practices customers can trust.",
  },
  {
    name: "Nikhil Daga",
    role: "Co-Founder",
    text: "Shapes formulations for consistent, effective wellness outcomes you can feel.",
  },
  {
    name: "Gaurav Daga",
    role: "Co-Founder",
    text: "Drives quality execution—from operations to the standards behind every dispatch.",
  },
] as const;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AboutPage() {
  return (
    <main className="flex-1">
      <Seo
        title="About us"
        description="Learn how DeepaHerbal brings lab-tested Ayurvedic and herbal products from trusted sources to your home—with transparency and care."
      />
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-emerald-100 bg-gradient-to-b from-emerald-50 via-white to-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          aria-hidden
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23059669' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-800">DeepaHerbal</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Honest Ayurveda for everyday wellness
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              We believe Ayurveda deserves clarity, transparency, and uncompromising quality. From herbs sourced with
              care to formulations validated by experts and labs, every step is built so you can choose natural
              wellness with confidence.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Shop products
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-full border border-emerald-200 bg-white px-6 py-3 text-sm font-semibold text-emerald-900 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        {/* Vision / mission */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="absolute right-4 top-4 opacity-[0.07]" aria-hidden>
              <Leaf className="h-24 w-24 text-emerald-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Our vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              To make authentic Ayurveda easy to understand, easy to access, and worthy of long-term trust—without
              confusing jargon or unverified claims.
            </p>
          </article>
          <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="absolute right-4 top-4 opacity-[0.07]" aria-hidden>
              <ShieldCheck className="h-24 w-24 text-emerald-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">What we stand for</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Straightforward products that blend tradition with disciplined testing—wellness you can feel good about
              recommending to family and friends.
            </p>
          </article>
        </section>

        {/* Quality promise */}
        <section className="mt-12 md:mt-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Our quality promise</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Four pillars guide how we formulate, source, and deliver—so you always know what you are bringing home.
            </p>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-6">
            {QUALITY_PILLARS.map(({ title, text, Icon }) => (
              <li
                key={title}
                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Founder story */}
        <section className="mt-12 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/90 to-white px-6 py-8 sm:mt-16 sm:px-10 sm:py-10">
          <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Founder&apos;s story</h2>
          <blockquote className="mt-4 border-l-4 border-emerald-600 pl-5 text-sm italic leading-relaxed text-slate-700 sm:text-base">
            DeepaHerbal was born from a simple goal: offer Ayurveda that people can trust—clear labels, honest sourcing,
            and products made for real routines, not trends.
          </blockquote>
          <p className="mt-6 text-sm leading-relaxed text-slate-600 sm:text-base">
            From our base in Jodhpur, we continue to invest in in-house checks, practical innovation, and support that
            respects your time. Whether you are new to herbs or have grown up with them, we are here to make natural
            wellness feel approachable and dependable.
          </p>
        </section>

        {/* Leadership */}
        <section className="mt-12 sm:mt-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Leadership</h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              A family-led team united around quality, transparency, and care for every customer.
            </p>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
            {LEADERS.map((person) => (
              <li
                key={person.name}
                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm"
              >
                <div
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-700 to-emerald-900 text-lg font-semibold text-white shadow-inner ring-4 ring-emerald-50"
                  aria-hidden
                >
                  {initials(person.name)}
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{person.name}</h3>
                <p className="mt-1 text-sm font-medium text-emerald-800">{person.role}</p>
                <p className="mt-3 text-left text-sm leading-relaxed text-slate-600">{person.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Bottom CTA */}
        <section className="mt-12 sm:mt-16">
          <div className="rounded-2xl bg-emerald-900 px-6 py-10 text-center sm:px-10 sm:py-12">
            <h2 className="text-xl font-semibold text-white sm:text-2xl">Ready to explore our range?</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-emerald-100 sm:text-base">
              Browse formulations crafted with the same values you read about here—natural, tested, and made with care.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-900"
            >
              View all products
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

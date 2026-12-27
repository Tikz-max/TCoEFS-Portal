import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, FileCheck2, Receipt, Save } from "lucide-react";
import { VerifyForm } from "@/components/site/VerifyForm";
import { CapsTitle, PhotoCard, PillLink, Tag } from "@/components/site/ui";
import { getPublicPostgraduateCatalogue } from "@/features/postgraduate/catalogue";
import { getPublicTrainingCatalogue } from "@/features/training/catalogue";
import { upcoming } from "@/lib/dates";
import { coursePhoto, programmePhoto } from "@/lib/photos";

/** Read when visited, so a database outage cannot block a deployment. */
export const dynamic = "force-dynamic";

const paths = [
  {
    title: "Postgraduate study",
    text: "Read what each programme covers and requires, then apply online and follow your application to a decision.",
    href: "/postgraduate",
    cta: "See programmes",
    image: "/images/field/lab-microscope.webp",
    alt: "A trainee looking into a microscope",
    focus: "35% 50%",
  },
  {
    title: "Training",
    text: "Practical short courses for farmers, students and professionals. Register, pay and collect your materials here.",
    href: "/training",
    cta: "See courses",
    image: "/images/field/postharvest-sorting.webp",
    alt: "Participants sorting tomatoes and peppers on a training table",
    focus: "60% 60%",
  },
  {
    title: "E-learning",
    text: "Online courses you take at your own pace, with quizzes along the way and a certificate at the end.",
    href: "/elearning",
    cta: "See online courses",
    image: "/images/field/classroom.webp",
    alt: "A class following a presentation in the Centre's training room",
    focus: "50% 60%",
  },
];

const steps = [
  { title: "Choose a programme", text: "Create an account and pick the programme you want." },
  { title: "Give your details", text: "Your name, phone number and personal statement." },
  { title: "Upload documents", text: "Transcript, degree certificate, NYSC certificate, passport photo and two referees' letters." },
  { title: "Pay the application fee", text: "Transfer to the University account shown and upload the receipt." },
  { title: "Submit", text: "Check everything, send it, and watch for the decision on your dashboard." },
];

const benefits = [
  { icon: Save, title: "Save and come back", text: "Your application is kept as you go. Sign in later and carry on where you stopped." },
  { icon: FileCheck2, title: "See what is missing", text: "A checklist shows which documents are in and which are still needed." },
  { icon: Receipt, title: "Follow your payment", text: "Upload a receipt and see when it has been checked and approved." },
  { icon: BadgeCheck, title: "Keep your certificates", text: "Certificates stay in your account, each with a number anyone can verify." },
];

/** The home page must open even when the course list cannot be read. */
async function firstThree<T>(load: () => Promise<T[]>): Promise<T[]> {
  try {
    return (await load()).slice(0, 3);
  } catch (error) {
    console.error("Home page list could not be loaded:", error);
    return [];
  }
}

export default async function HomePage() {
  const [programmes, trainings] = await Promise.all([
    firstThree(getPublicPostgraduateCatalogue),
    firstThree(async () => (await getPublicTrainingCatalogue()).filter((t) => t.status === "Open")),
  ]);

  return (
    <>
      <section className="bg-white pt-4 sm:pt-6">
        <div className="shell">
          <div className="relative isolate overflow-hidden rounded-[8px] bg-forest text-white">
            <Image
              src="/images/field/training-group.webp"
              alt="Trainees and staff outside the University of Jos training building"
              fill
              priority
              sizes="(min-width: 1344px) 1248px, 100vw"
              className="-z-10 object-cover"
              style={{ objectPosition: "50% 70%" }}
            />
            <div className="flex min-h-[clamp(30rem,calc(100svh-13rem),42rem)] flex-col justify-end pt-28">
              <div className="on-photo on-photo-wide px-6 pb-10 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14">
                <h1 className="max-w-3xl text-balance text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.01em]">
                  Study, train and learn with the Centre
                </h1>
                <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-white/85 sm:text-[1.25rem]">
                  One account for postgraduate applications, short courses and online learning in food security at the University of Jos.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <PillLink href="/postgraduate" variant="white">
                    Apply for a programme
                  </PillLink>
                  <PillLink href="/login" variant="outlineWhite">
                    Sign in
                  </PillLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="paths" className="py-16 sm:py-20">
        <div className="shell">
          <h2 id="paths" className="title-caps text-forest">
            <CapsTitle text="What would you *like to do?*" />
          </h2>
          <ul className="mt-8 grid gap-4 lg:grid-cols-3">
            {paths.map((p) => (
              <li key={p.href} className="group relative isolate flex min-h-[23rem] flex-col justify-end overflow-hidden rounded-[8px] bg-forest text-white sm:min-h-[25rem]">
                <Image
                  src={p.image}
                  alt={p.alt}
                  fill
                  sizes="(min-width:1024px) 420px, 100vw"
                  className="-z-10 object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                  style={{ objectPosition: p.focus }}
                />
                <div className="on-photo p-6 sm:p-7">
                  <h3 className="text-[1.5rem] font-bold leading-tight">
                    <Link href={p.href} className="after:absolute after:inset-0">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-2 leading-relaxed text-white/85">{p.text}</p>
                  <span aria-hidden="true" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-[0.9375rem] font-bold text-leaf">
                    {p.cta} <ArrowRight className="size-4" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="how" className="bg-mist py-16 sm:py-20">
        <div className="shell">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 id="how" className="title-caps text-forest">
              <CapsTitle text="How to *apply for a programme*" />
            </h2>
            <Link href="/help" className="link-rule self-start text-[0.9375rem] text-leaf md:self-auto">
              Read the full guide
            </Link>
          </div>
          <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-[3px] border-pine pt-4">
                <span className="text-[1.75rem] font-bold leading-none text-pine">{i + 1}</span>
                <h3 className="mt-3 text-[1.0625rem] font-bold leading-snug text-forest">{s.title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-stone">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {programmes.length > 0 && (
        <section aria-labelledby="programmes" className="py-16 sm:py-20">
          <div className="shell">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <h2 id="programmes" className="title-caps text-forest">
                <CapsTitle text="Postgraduate *programmes*" />
              </h2>
              <Link href="/postgraduate" className="link-rule self-start text-[0.9375rem] text-leaf md:self-auto">
                All programmes
              </Link>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {programmes.map((p) => (
                <PhotoCard
                  key={p.slug}
                  href={`/postgraduate/${p.slug}`}
                  image={programmePhoto(p.title)}
                  kicker={p.code}
                  title={p.title}
                  facts={[
                    { label: "Study", value: p.mode.split(";")[0] },
                    { label: "Application fee", value: p.fee },
                    { label: "Apply by", value: upcoming(p.deadline) },
                  ]}
                  cta="View programme"
                />
              ))}
            </ul>
          </div>
        </section>
      )}

      {trainings.length > 0 && (
        <section aria-labelledby="trainings" className="pb-16 sm:pb-20">
          <div className="shell">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <h2 id="trainings" className="title-caps text-forest">
                <CapsTitle text="Training *open now*" />
              </h2>
              <Link href="/training" className="link-rule self-start text-[0.9375rem] text-leaf md:self-auto">
                All training
              </Link>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {trainings.map((t) => (
                <PhotoCard
                  key={t.slug}
                  href={`/training/${t.slug}`}
                  image={coursePhoto(`${t.title} ${t.category}`)}
                  kicker={t.category}
                  title={t.title}
                  tag={<Tag>{t.status}</Tag>}
                  facts={[
                    { label: "Dates", value: upcoming(t.dates) },
                    { label: "Fee", value: t.fee },
                  ]}
                  cta="View course"
                />
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="account" className="bg-forest text-white">
        <div className="shell grid gap-10 py-16 sm:py-20 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[8px] lg:col-span-5 lg:aspect-[4/5]">
            <Image src="/images/field/workshop-certificate.webp" alt="A participant receiving a certificate at the close of a workshop" fill sizes="(min-width:1024px) 500px, 100vw" className="object-cover" style={{ objectPosition: "35% 30%" }} />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 id="account" className="title-caps">
              <CapsTitle text="Everything *in one account*" />
            </h2>
            <ul className="mt-8 space-y-6">
              {benefits.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10">
                    <Icon aria-hidden="true" className="size-5 text-lime" />
                  </span>
                  <div>
                    <h3 className="text-[1.0625rem] font-bold">{title}</h3>
                    <p className="mt-0.5 leading-relaxed text-white/75">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <PillLink href="/register" variant="white" className="mt-9">
              Create your account
            </PillLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="verify" className="py-16 sm:py-20">
        <div className="shell grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h2 id="verify" className="title-caps text-forest">
              <CapsTitle text="Verify *a certificate*" />
            </h2>
            <p className="mt-3 max-w-lg text-[1.0625rem] leading-relaxed text-stone">
              Employers and institutions can confirm a TCoEFS certificate here, using the number printed on it.
            </p>
          </div>
          <div className="lg:col-span-6">
            <VerifyForm />
          </div>
        </div>
      </section>
    </>
  );
}

import type { Direction } from "./PropertyOpening";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Plus } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { HomeHeroShowcase } from "@/components/HomeHeroShowcase";
import { HomeMapSection, Selection } from "@/components/HomeMapSection";
import { Photo } from "@/components/Photo";
import { Consultant } from "@/components/Consultant";
import { agencyConfig as agency } from "@/lib/agency-config";
import editorial from "@/data/editorial.json";

const services = [
  [
    "Rent",
    "Compare homes and workspaces by budget, neighbourhood and daily commute.",
    "/properties?purpose=Rent",
  ],
  [
    "Buy & sell",
    "Shortlist properties for a visit or speak with us about a property you want to sell.",
    "/contact",
  ],
  [
    "Investment",
    "Discuss location, rental demand and how long you plan to hold your property.",
    "/contact",
  ],
];
export function AgencyHome({ direction }: { direction: Direction }) {
  return (
    <PublicShell>
      <HomeHeroShowcase direction={direction} />
      <Selection />
      <HomeMapSection />
      <section className="dark-band agency" id="about">
        <figure>
          <img
            src="/villa.webp"
            srcSet="/villa-small.webp 1100w, /villa.webp 1942w"
            sizes="(max-width: 860px) 100vw, 50vw"
            loading="lazy"
            width={1942}
            height={809}
            alt=""
          />
          <figcaption>Architectural illustration</figcaption>
        </figure>
        <div>
          <p className="kicker">About {agency.name}</p>
          <h2>
            Local guidance.
            <br />
            <em>Personal service.</em>
          </h2>
          <p>
            From our head office in Karachi, we help families, businesses and
            investors find the right property across Karachi, Islamabad and
            Lahore.
          </p>
          <nav aria-label="Consultancy services">
            {services.map(([name, copy, url], i) => (
              <Link href={url} key={name} className="service">
                <span>0{i + 1}</span>
                <div>
                  <h3>{name}</h3>
                  <p>{copy}</p>
                </div>
                <ArrowUpRight size={21} />
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <section className="team">
        <div className="wrap block-space">
          <div className="row-title">
            <div>
              <p className="kicker">Our consultants</p>
              <h2>
                Meet the <em>team</em>
              </h2>
            </div>
            <p className="muted">Sample profiles and portraits</p>
          </div>
          <div className="people">
            {editorial.agents.map((a) => (
              <Consultant key={a.name} agent={a} />
            ))}
          </div>
        </div>
      </section>
      <section className="wrap block-space journal">
        <p className="kicker">Short guides</p>
        <h2>
          Property <em>guidance</em>
        </h2>
        <div className="guide-index">
          {editorial.guides.map((g) => (
            <details key={g.title}>
              <summary>
                <Photo
                  src={g.image}
                  alt=""
                  sizes="(max-width: 850px) 90vw, 45vw"
                />
                <span>
                  <small>{g.category}</small>
                  {g.title}
                </span>
                <Plus size={20} />
              </summary>
              <p>{g.excerpt}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="invitation">
        <div className="wrap">
          <h2>
            Tell us what you’re <em>looking for.</em>
          </h2>
          <Link className="action cream" href="/contact">
            Get in touch <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}

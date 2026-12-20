import Link from "next/link";

const REASSURANCE_ITEMS = [
  { line1: "SERVICE DE", line2: "LIVRAISON" },
  { line1: "PAIEMENT", line2: "SÉCURISÉ" },
  { line1: "RETOURS", line2: "GRATUITS" },
  { line1: "SERVICE", line2: "E-RÉSERVATION" },
  { line1: "POINTS", line2: "DE VENTES" },
];

export function SiteFooter() {
  return (
    <footer className="font-serif">
      {/* Band 1: Reassurance strip */}
      <div className="bg-[#efede6] px-4 py-10 sm:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 text-center sm:grid-cols-3 lg:grid-cols-5">
          {REASSURANCE_ITEMS.map((item) => (
            <div
              key={`${item.line1}-${item.line2}`}
              className="text-xs font-medium uppercase tracking-[0.14em] text-[#222222]"
            >
              <p>{item.line1}</p>
              <p>{item.line2}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Band 2: Newsletter & Social */}
      <div className="bg-[#444a4c] px-4 py-6 text-white sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em]">
              Inscrivez-vous à la newsletter
            </p>
            <p className="mt-1 text-xs text-white/80">
              Recevez nos actualités et offres personnalisées
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/contact"
              className="text-xs uppercase tracking-[0.1em] text-white/90 hover:text-white"
            >
              Rejoignez la famille Floor&amp;Design
            </Link>
          </div>
        </div>
      </div>

      {/* Band 3: Main black footer */}
      <div className="bg-[#0d0d0d] px-4 py-12 text-white sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_auto_1fr_1fr_1fr]">
          <div>
            <h3 className="text-base font-medium">Nous contacter :</h3>
            <ul className="mt-4 space-y-2 text-xs text-white/80">
              <li>
                <a
                  href="mailto:flooranddesign@Floor-and-design.fr"
                  className="hover:text-white"
                >
                  flooranddesign@Floor-and-design.fr
                </a>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Atelier : Béjaïa, Algérie
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contactez-Nous
                </Link>
              </li>
            </ul>
          </div>

          {/* Center vertical emblem */}
          <div className="hidden flex-col items-center justify-center gap-3 lg:flex">
            <span className="h-10 w-px bg-white/30" />
            <svg
              width="40"
              height="46"
              viewBox="0 0 44 50"
              fill="none"
              aria-hidden="true"
            >
              <polygon
                points="22,2 42,13.5 42,36.5 22,48 2,36.5 2,13.5"
                fill="#ffffff"
              />
              <text
                x="22"
                y="30"
                textAnchor="middle"
                fill="#0d0d0d"
                fontSize="15"
                fontFamily="Georgia, serif"
              >
                F&amp;D
              </text>
            </svg>
            <span className="h-10 w-px bg-white/30" />
          </div>

          <div>
            <h3 className="text-base font-medium">Nos carreaux</h3>
            <ul className="mt-4 space-y-1.5 text-xs text-white/80">
              <li>
                <Link href="/catalogue?categorie=carre" className="hover:text-white">
                  › Carré
                </Link>
              </li>
              <li>
                <Link href="/catalogue?categorie=hexagone" className="hover:text-white">
                  › Hexagone
                </Link>
              </li>
              <li>
                <Link href="/catalogue?categorie=ethnique" className="hover:text-white">
                  › Ethnique
                </Link>
              </li>
              <li>
                <Link href="/catalogue?categorie=frise" className="hover:text-white">
                  › Frise
                </Link>
              </li>
              <li>
                <Link href="/catalogue?categorie=prestige" className="hover:text-white">
                  › Prestige
                </Link>
              </li>
              <li>
                <Link href="/catalogue?categorie=baguette" className="hover:text-white">
                  › Baguette
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-medium">Sur Mesure</h3>
            <ul className="mt-4 space-y-1.5 text-xs text-white/80">
              <li>
                <Link href="/catalogue" className="hover:text-white">
                  › Catalogue
                </Link>
              </li>
              <li>
                <Link href="/simulateur" className="hover:text-white">
                  › Simulateur photo
                </Link>
              </li>
              <li>
                <Link href="/devis" className="hover:text-white">
                  › Devis
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-medium">Autres Liens</h3>
            <ul className="mt-4 space-y-1.5 text-xs text-white/80">
              <li>
                <Link href="/a-propos" className="hover:text-white">
                  › Qui sommes-nous
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white">
                  › Journal
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  › Où nous trouver
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Band 4: Legal copyright bar */}
      <div className="bg-[#353839] px-4 py-4 text-xs text-white/80 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p>© 2026 FLOOR and DESIGN – Tous droits réservés</p>
          <div className="flex flex-wrap justify-center gap-5">
            <Link href="/a-propos" className="hover:text-white">
              Notre histoire
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact
            </Link>
            <Link href="/devis" className="hover:text-white">
              Demande de devis
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

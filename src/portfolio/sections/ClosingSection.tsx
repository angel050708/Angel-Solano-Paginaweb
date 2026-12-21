import { contactLinks, person, type ContactId } from "@/content/facts";
import { useContent } from "@/content/language";
import { rooms, WHOLE_PLAN } from "../house/plan";
import { PlanDrawing } from "../plan2d/PlanDrawing";
import { ExternalLink } from "./ExternalLink";
import styles from "./sections.module.css";

const EVERY_ROOM = rooms.map(({ id }) => id);
const CONTACT_ORDER: ContactId[] = ["github", "email", "linkedin"];

function ContactList() {
  const { contact } = useContent();
  return (
    <dl className={styles.contacts}>
      {CONTACT_ORDER.map((id) => {
        const link = contactLinks[id];
        return (
          <div key={id} data-pending={link === null}>
            <dt>{contact.labels[id]}</dt>
            <dd>{link ? <ExternalLink href={link.href}>{link.label}</ExternalLink> : contact.comingSoon}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** De noche, con el sable del estudio encendido: el lema y el contacto. */
export function ClosingSection({ showDrawing }: { showDrawing: boolean }) {
  const { contact, location, ui } = useContent();
  return (
    <section className={styles.closing} data-stop="noche">
      <div id="contacto" className={styles.finale} tabIndex={-1}>
        {showDrawing && <div className={styles.stillSaber} aria-hidden="true" />}
        <div className={styles.farewell} data-text>
          <h2 className={styles.srOnly}>{contact.title}</h2>
          <p className={styles.motto} lang="en">
            {person.motto}
          </p>
          <ContactList />
          <a href="#inicio" className={styles.backToStart}>
            {ui.backToStart}
          </a>
        </div>
        {showDrawing && <PlanDrawing view={WHOLE_PLAN} colored={EVERY_ROOM} />}
        <footer className={styles.footer}>
          <p>{person.fullName}</p>
          <p>{location}</p>
        </footer>
      </div>
    </section>
  );
}

import React, { useState } from 'react';
import './EBoard.css';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

interface EBoardMember {
  name: string;
  position: string;
  major: string;
  /** Trimmed, web-sized cut-out in public/images/eboard/cutouts */
  photo: string;
  /** Where the head sits across the photo, in %, so it can be centred in a narrow panel */
  headX: number;
  flag: string;
}

const members: EBoardMember[] = [
  { name: 'Andile Khumalo', position: 'Co-president', major: "Mathematics/ Statistics '26", photo: 'andile', headX: 46, flag: 'south-african-flag' },
  { name: 'Colin J. Emmanuel', position: 'Co-president', major: "Computer Science '26", photo: 'colin', headX: 62, flag: 'tanzania-flag' },
  { name: 'Eunice Akoth', position: 'Vice President', major: "Political Science/Human Rights '26", photo: 'eunice', headX: 51, flag: 'kenya-flag' },
  { name: 'Fatoumata Gaku', position: 'Research and Forum Chair', major: "Psychology/Africana studies '27", photo: 'fatoumata-gaku', headX: 52, flag: 'gambia-flag' },
  { name: 'Anjelica Young', position: 'Treasurer', major: "Neuroscience '28", photo: 'anjelica', headX: 53, flag: 'kenya-flag2' },
  { name: 'Fatoumata Niangadou', position: 'Research Chair', major: "Economics '27", photo: 'fatoumata-niangadou', headX: 48, flag: 'Mali2-flag' },
  { name: 'Ebebe Lionel', position: 'Secretary', major: "Computer Science '27", photo: 'lionel', headX: 43, flag: 'cameroon-flag' },
  { name: 'Rokhiyatou Diawara', position: 'Research Chair', major: "Sociology '27", photo: 'rokhiyatou', headX: 54, flag: 'senegal-flag' },
  { name: 'Victoria Afolabi', position: 'Public Relations Chair', major: "Economics/Political Science '27", photo: 'victoria', headX: 56, flag: 'nigeria-flag' },
];

/**
 * The board as a line-up of tall panels. One panel is open at a time: pointing
 * at, focusing or tapping another opens it. On small screens every panel is
 * open and the row scrolls sideways instead (see EBoard.css).
 */
const EBoard: React.FC = () => {
  const reveal = useScrollAnimation();
  const [open, setOpen] = useState(0);

  return (
    <section
      id="eboard"
      ref={reveal.elementRef}
      className={`eboard ${reveal.isVisible ? 'is-visible' : ''}`}
      aria-labelledby="eboard-title"
    >
      <h2 id="eboard-title" className="section-header eboard__title">E-BOARD</h2>

      <ul className="lineup">
        {members.map((member, index) => {
          const isOpen = index === open;
          return (
            <li
              key={member.photo}
              className={`panel ${isOpen ? 'is-open' : ''}`}
              style={{ '--head': `${member.headX}%`, '--i': index } as React.CSSProperties}
              onMouseEnter={() => setOpen(index)}
            >
              <img className="panel__flag" src={`/images/eboard/${member.flag}.jpeg`} alt={`${member.name} flag`} loading="lazy" />
              <img className="panel__photo" src={`/images/eboard/cutouts/${member.photo}.webp`} alt={member.name} loading="lazy" />

              <span className="panel__spine" aria-hidden="true">{member.name}</span>

              <div className="panel__details">
                <p className="panel__position">{member.position}</p>
                <h3 className="panel__name">{member.name}</h3>
                <p className="panel__major">{member.major}</p>
              </div>

              <button
                type="button"
                className="panel__trigger"
                aria-label={`Show ${member.name}`}
                aria-pressed={isOpen}
                onFocus={() => setOpen(index)}
                onClick={() => setOpen(index)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default EBoard;

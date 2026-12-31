import Image from "next/image";
import SheetShell from "./SheetShell";
import { profile, skills } from "@/content/profile";

export default function About() {
  return (
    <SheetShell id="about">
      <div className="intro">
        <div>
          <p className="big">{profile.intro}</p>
          <div className="nt" data-ar="photo">
            {profile.photoNote}
          </div>
        </div>
        <figure id="photo">
          <Image src={profile.photo.src} alt={profile.photo.alt} width={720} height={720} sizes="250px" />
          <figcaption>{profile.photo.caption}</figcaption>
        </figure>
      </div>
      <div className="grip" data-box />
      <div className="box" data-box>
        <h3>{skills.title}</h3>
        {skills.groups.map((g) => (
          <div className="dr" key={g.label} data-box data-pull>
            <b>{g.label}</b>
            <span>{g.items.join(", ")}</span>
          </div>
        ))}
      </div>
    </SheetShell>
  );
}
